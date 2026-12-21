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
  isOnline: async () => queue.online,
}));
const queue = vi.hoisted(() => ({
  refused: [] as QueuedClaim[],
  enqueueClaim: vi.fn(),
  online: false,
  removeRefusedClaim: vi.fn(),
  replay: vi.fn(),
  listeners: new Set<(event: QueueEvent) => void>(),
}));
vi.mock('@/lib/offline-queue', () => ({
  isOfflineQueueEnabled: () => true,
  readRefusedClaims: async () => ({ ok: true, items: queue.refused }),
  enqueueClaim: queue.enqueueClaim,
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
  queue.removeRefusedClaim.mockReset().mockImplementation(async (id: string) => {
    queue.refused = [];
    queue.listeners.forEach((listener) => listener({ type: 'removed', id, remaining: 0 }));
    return true;
  });
  queue.online = false;
  queue.replay.mockReset();
  queue.listeners.clear();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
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

const tell = (event: QueueEvent) =>
  act(async () => queue.listeners.forEach((listener) => listener(event)));

describe('a claim waiting on this device', () => {
  const sent = () => screen.queryByRole('region', { name: 'Claim submitted successfully' });

  it('becomes a receipt when that claim is sent, not when another one is', async () => {
    await submitDraft('');
    expect(await screen.findByText(/has not been sent yet/)).toBeVisible();
    await tell({ type: 'replay-success', id: 'q_other', remaining: 1, claimId: 'claim-1' });
    expect(sent()).toBeNull();
    await tell({ type: 'replay-success', id: 'q_new', remaining: 0, claimId: 'claim-2' });
    expect(sent()).toBeVisible();
    expect(screen.queryByText(/has not been sent yet/)).toBeNull();
  });

  it('no longer promises to send a claim that was refused', async () => {
    await submitDraft('');
    await tell({ type: 'replay-deadletter', id: 'q_new', error: 'HTTP 400' });
    expect(screen.queryByText(/send it automatically/)).toBeNull();
    expect(screen.getByText(/has to be corrected before we can send it/)).toBeVisible();
  });
});

describe('a claim the server refused', () => {
  async function correct(payload: Record<string, unknown> = answers) {
    queue.refused = [refused(payload)];
    render(<ClaimFormClient />);
    await screen.findByLabelText('Full Name *');
    fireEvent.change(await screen.findByLabelText(/email address or phone number on the claim/i), {
      target: { value: 'joe@example.test' },
    });
    await press('Show this claim');
    await press('Correct this claim');
  }

  it('becomes the draft on this device before it leaves the refused claims, then is sent like any other', async () => {
    const order: string[] = [];
    vi.mocked(saveDraft).mockImplementation(async () => void order.push('saved'));
    const take = queue.removeRefusedClaim.getMockImplementation()!;
    queue.removeRefusedClaim.mockImplementation((id: string) => {
      order.push('taken');
      return take(id);
    });
    await correct();
    expect(order.slice(0, 2)).toEqual(['saved', 'taken']);
    expect(vi.mocked(saveDraft).mock.calls[0][0].formData).toMatchObject(answers);
    const box = screen.getByLabelText(/Assessor Details/);
    expect(box).toHaveValue('a'.repeat(1001));
    expect(screen.getByText(/Please shorten the assessor details/)).toBeVisible();
    fireEvent.change(box, { target: { value: 'Alex, Tuesday' } });
    await press('Next Step');
    await press('Proceed to Final Review');
    tickFee();
    queue.online = true;
    const send = vi.fn(async () => Response.json({ success: true, claimId: 'claim-77' }));
    vi.stubGlobal('fetch', send);
    await press('Submit Claim');
    expect(
      await screen.findByRole('region', { name: 'Claim submitted successfully' }),
    ).toBeVisible();
    const [, request] = send.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(request.body))).toMatchObject({ assessorDetails: 'Alex, Tuesday' });
    expect(clearDraft).toHaveBeenCalled();
  });

  it('stays with the refused claims when the draft could not be saved', async () => {
    vi.mocked(saveDraft).mockRejectedValue(new Error('full'));
    await correct();
    expect(queue.removeRefusedClaim).not.toHaveBeenCalled();
    expect(screen.getByText(/could not open this claim/)).toBeVisible();
    expect(screen.getByLabelText('Full Name *')).toHaveValue('');
  });

  it('is not opened twice: another tab took it first', async () => {
    queue.removeRefusedClaim.mockResolvedValue(false);
    await correct();
    expect(clearDraft).toHaveBeenCalled();
    expect(screen.getByText(/opened, sent or removed in another tab/)).toBeVisible();
    expect(screen.getByLabelText('Full Name *')).toHaveValue('');
  });

  it('opens from the waiting screen, and is saved on this device from then on', async () => {
    await submitDraft('');
    await tell({ type: 'replay-deadletter', id: 'q_new', error: 'HTTP 400' });
    queue.refused = [refused()];
    await tell({ type: 'removed', id: 'x', remaining: 0 });
    fireEvent.change(await screen.findByLabelText(/email address or phone number on the claim/i), {
      target: { value: 'joe@example.test' },
    });
    await press('Show this claim');
    await press('Correct this claim');
    expect(screen.getByLabelText(/Assessor Details/)).toHaveValue('a'.repeat(1001));
    expect(screen.queryByText(/isn.t being saved on this device/)).toBeNull();
  });

  it('opens at the agreements when one of them is missing', async () => {
    await correct({ ...answers, assessorDetails: '', privacyCollectionNotice: undefined });
    expect(screen.getByRole('button', { name: 'Proceed to Final Review' })).toBeVisible();
  });

  it('never replaces a claim being typed', async () => {
    queue.refused = [refused()];
    render(<ClaimFormClient />);
    fireEvent.change(await screen.findByLabelText('Full Name *'), { target: { value: 'Mary' } });
    fireEvent.change(await screen.findByLabelText(/email address or phone number on the claim/i), {
      target: { value: 'joe@example.test' },
    });
    await press('Show this claim');
    await press('Correct this claim');
    expect(screen.getByLabelText('Full Name *')).toHaveValue('Mary');
    expect(screen.getByText(/finish the other claim on this device first/)).toBeVisible();
    expect(saveDraft).not.toHaveBeenCalled();
  });
});

describe('while a claim is being sent', () => {
  it('nothing on the form can be changed or left', async () => {
    queue.online = true;
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    );
    await submitDraft('');
    for (const control of [
      screen.getByRole('button', { name: 'Previous' }),
      screen.getByRole('checkbox', { name: CALLOUT_FEE_ACK_LABEL }),
    ])
      expect(control).toBeDisabled();
  });

  it.each([
    { success: 'false', claimId: 'x' },
    { success: true, claimId: '  ' },
  ])('%j is not a receipt, so the draft is kept', async (reply) => {
    queue.online = true;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json(reply)),
    );
    await submitDraft('');
    expect(screen.queryByRole('region', { name: 'Claim submitted successfully' })).toBeNull();
    expect(clearDraft).not.toHaveBeenCalled();
  });
});
