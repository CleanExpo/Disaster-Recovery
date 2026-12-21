/** A claim the server would refuse, or did refuse, always stays editable. */
import React, { Suspense } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearDraft, loadDraft, saveDraft } from '@/lib/offline-store';
import { CALLOUT_FEE_ACK_LABEL } from '@/lib/claims/callout-fee-notice';
import type { QueuedClaim, QueueEvent } from '@/lib/offline-queue';

vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock('next/dynamic', () => ({
  default: (load: () => Promise<{ default: React.ComponentType }>) => {
    if (!String(load).includes('RefusedClaimsPanel')) return () => null;
    const Panel = React.lazy(load);
    return function Loaded(props: object) {
      return (
        <Suspense fallback={null}>
          <Panel {...props} />
        </Suspense>
      );
    };
  },
}));
vi.mock('@/components/antigravity', () => ({
  AntigravityNavbar: () => null,
  AntigravityFooter: () => null,
  AgStepProgress: () => null,
  AgFormShell: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section aria-label={title}>{children}</section>
  ),
}));
vi.mock('@/lib/language-context', () => ({
  useLanguage: () => ({ language: 'en', isEnglish: true }),
}));
vi.mock('@/lib/offline-store', () => ({
  loadDraft: vi.fn(),
  saveDraft: vi.fn(),
  clearDraft: vi.fn(),
  getUnsynced: vi.fn().mockResolvedValue([]),
  draftOwner: () => 'me',
}));
vi.mock('@/lib/native-bridge', () => ({
  mediumTap: vi.fn(),
  heavyTap: vi.fn(),
  isOnline: async () => false,
}));
const queue = vi.hoisted(() => ({
  refused: [] as QueuedClaim[],
  enqueueClaim: vi.fn(),
  saveRefusedClaim: vi.fn(),
  resubmitRefusedClaim: vi.fn(),
  removeRefusedClaim: vi.fn(),
  replay: vi.fn(),
  listeners: new Set<(event: QueueEvent) => void>(),
}));
vi.mock('@/lib/offline-queue', () => ({
  isOfflineQueueEnabled: () => true,
  readRefusedClaims: async () => ({ ok: true, items: queue.refused }),
  enqueueClaim: queue.enqueueClaim,
  saveRefusedClaim: queue.saveRefusedClaim,
  resubmitRefusedClaim: queue.resubmitRefusedClaim,
  removeRefusedClaim: queue.removeRefusedClaim,
  replayQueue: async () => {
    queue.replay((event: QueueEvent) => queue.listeners.forEach((listener) => listener(event)));
    return { successes: 0, failures: 0, deadLettered: 0, held: 0 };
  },
  onQueueEvent: (listener: (event: QueueEvent) => void) => {
    queue.listeners.add(listener);
    return () => queue.listeners.delete(listener);
  },
}));
const { default: ClaimFormClient } = await import('./ClaimFormClient');

const answers = {
  fullName: 'Joe Smith',
  phone: '0412345678',
  email: 'joe@example.test',
  propertyAddress: '42 Example Street',
  suburb: 'Brisbane',
  state: 'QLD',
  postcode: '4000',
  propertyType: 'house',
  damageDescription: 'burst pipe in kitchen',
  damageTypes: ['Water/Flood Damage'],
  urgencyLevel: 'urgent',
  hasInsurance: true,
  assessorDetails: 'a'.repeat(1001),
  privacyCollectionNotice: true,
  understandPlatformRole: true,
  acceptContractorCommunication: true,
  agreeToTerms: true,
};
const refused = (payload: Record<string, unknown> = answers): QueuedClaim => ({
  id: 'q_1',
  payload,
  queuedAt: 1,
  attempts: 1,
  lastError: 'HTTP 400',
});

const press = async (name: string) => {
  const button = await screen.findByRole('button', { name });
  await act(async () => {
    fireEvent.click(button);
  });
};
const tickFee = () =>
  fireEvent.click(screen.getByRole('checkbox', { name: CALLOUT_FEE_ACK_LABEL }));

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  Element.prototype.scrollIntoView = vi.fn();
  vi.mocked(loadDraft).mockReset().mockResolvedValue(null);
  vi.mocked(saveDraft).mockReset().mockResolvedValue(undefined);
  vi.mocked(clearDraft).mockReset().mockResolvedValue('removed');
  queue.refused = [];
  queue.enqueueClaim.mockReset().mockResolvedValue({ ok: true, id: 'q_new' });
  queue.saveRefusedClaim.mockReset().mockResolvedValue(true);
  queue.resubmitRefusedClaim.mockReset().mockResolvedValue(true);
  queue.replay.mockReset();
  queue.listeners.clear();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

async function submitDraft(assessorDetails: string) {
  vi.mocked(loadDraft).mockResolvedValue({
    id: 'current',
    formData: { ...answers, assessorDetails },
    step: 4,
    savedAt: Date.now(),
    synced: false,
  });
  render(<ClaimFormClient />);
  await press('Resume');
  tickFee();
  await press('Submit Claim');
}

describe('before an offline claim is saved to be sent', () => {
  it('1,001 characters: nothing is queued, the draft is kept, and the answer is on the screen', async () => {
    await submitDraft('a'.repeat(1001));
    expect(queue.enqueueClaim).not.toHaveBeenCalled();
    expect(clearDraft).not.toHaveBeenCalled();
    expect(screen.getByText(/Please shorten the assessor details to 1,000/)).toBeVisible();
    const box = screen.getByLabelText(/Assessor Details/) as HTMLTextAreaElement;
    expect(box.value).toHaveLength(1001);
    expect(box.maxLength).toBe(1000);
  });

  it('1,000 characters: queued, then the draft is cleared', async () => {
    await submitDraft('a'.repeat(1000));
    expect(queue.enqueueClaim).toHaveBeenCalledTimes(1);
    expect(await screen.findByText(/saved on this device/)).toBeVisible();
    expect(clearDraft).toHaveBeenCalled();
  });
});

describe('a claim the server refused', () => {
  async function correct(payload?: Record<string, unknown>) {
    queue.refused = [refused(payload)];
    render(<ClaimFormClient />);
    await screen.findByLabelText('Full Name *');
    await press('Correct this claim');
  }

  it('opens as an editable claim at the answer to correct, and the correction is sent', async () => {
    await correct();
    const box = screen.getByLabelText(/Assessor Details/);
    expect(box).toHaveValue('a'.repeat(1001));
    fireEvent.change(box, { target: { value: 'Alex, Tuesday' } });
    // Kept with the refused claim, so closing the page loses nothing.
    await waitFor(() =>
      expect(queue.saveRefusedClaim).toHaveBeenCalledWith(
        'q_1',
        expect.objectContaining({ assessorDetails: 'Alex, Tuesday', fullName: 'Joe Smith' }),
      ),
    );
    await press('Next Step');
    await press('Proceed to Final Review');
    tickFee();
    queue.replay.mockImplementation((tell) =>
      tell({ type: 'replay-success', id: 'q_1', remaining: 0, claimId: 'claim-77' }),
    );
    await press('Submit Claim');
    expect(queue.resubmitRefusedClaim).toHaveBeenCalledWith(
      'q_1',
      expect.objectContaining({ assessorDetails: 'Alex, Tuesday', calloutFeeAcknowledged: true }),
    );
    expect(
      await screen.findByRole('region', { name: 'Claim submitted successfully' }),
    ).toBeVisible();
    // The other saved draft on this device is not this claim.
    expect(clearDraft).not.toHaveBeenCalled();
    expect(saveDraft).not.toHaveBeenCalled();
    expect(queue.enqueueClaim).not.toHaveBeenCalled();
  });

  it('refused again: the answers and the reason are still on the screen', async () => {
    await correct({ ...answers, assessorDetails: '' });
    tickFee();
    queue.replay.mockImplementation((tell) =>
      tell({
        type: 'replay-deadletter',
        id: 'q_1',
        error: 'HTTP 400',
        refusal: 'Please check the suburb.',
      }),
    );
    await press('Submit Claim');
    expect(await screen.findByText('Please check the suburb.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Submit Claim' })).toBeEnabled();
  });

  it('a slow send is not mistaken for a change made in another tab', async () => {
    await correct({ ...answers, assessorDetails: '' });
    tickFee();
    let stored!: (moved: boolean) => void;
    queue.resubmitRefusedClaim.mockReturnValue(new Promise((done) => (stored = done)));
    await press('Submit Claim');
    await act(async () => {
      await new Promise((done) => setTimeout(done, 700));
    });
    expect(queue.saveRefusedClaim).not.toHaveBeenCalled();
    await act(async () => stored(true));
  });

  it('still no connection: it waits on this device', async () => {
    await correct({ ...answers, assessorDetails: '' });
    tickFee();
    await press('Submit Claim');
    expect(await screen.findByRole('region', { name: 'Claim saved on this device' })).toBeVisible();
  });

  it('gone from this device: nothing is claimed to be sent', async () => {
    await correct({ ...answers, assessorDetails: '' });
    tickFee();
    queue.resubmitRefusedClaim.mockResolvedValue(false);
    await press('Submit Claim');
    expect(await screen.findByText(/sent or removed in another tab/)).toBeVisible();
    expect(queue.replay).toHaveBeenCalledTimes(1); // only the one when the page opened
  });

  it('never replaces a claim being typed', async () => {
    queue.refused = [refused()];
    render(<ClaimFormClient />);
    fireEvent.change(await screen.findByLabelText('Full Name *'), { target: { value: 'Mary' } });
    await press('Correct this claim');
    expect(screen.getByLabelText('Full Name *')).toHaveValue('Mary');
    expect(screen.getByText(/Please send the claim below first/)).toBeVisible();
  });
});
