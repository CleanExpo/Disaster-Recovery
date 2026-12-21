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
  takeRefusedClaim: vi.fn(),
  retireClaim: vi.fn(),
  receipts: {} as Record<string, string>,
  replay: vi.fn(),
  listeners: new Set<(event: QueueEvent) => void>(),
}));
vi.mock('@/lib/offline-queue', () => ({
  isOfflineQueueEnabled: () => true,
  canUseQueue: () => true,
  receiptFor: (id: string) => queue.receipts[id],
  readRefusedClaims: async () => ({ ok: true, items: queue.refused }),
  enqueueClaim: queue.enqueueClaim,
  takeRefusedClaim: queue.takeRefusedClaim,
  retireClaim: queue.retireClaim,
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
  queue.receipts = {};
  queue.enqueueClaim.mockReset().mockResolvedValue({ ok: true, id: 'q_new' });
  queue.takeRefusedClaim
    .mockReset()
    .mockImplementation(async (id: string, keep: () => Promise<void>) => {
      await keep();
      queue.refused = [];
      queue.listeners.forEach((listener) => listener({ type: 'removed', id, remaining: 0 }));
      return 'taken';
    });
  queue.retireClaim.mockReset().mockResolvedValue(undefined);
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

  it('no longer says it is saved once it has left this device', async () => {
    await submitDraft('');
    await tell({ type: 'removed', id: 'q_new', remaining: 0 });
    expect(screen.queryByText(/saved on this device/i)).toBeNull();
    expect(screen.getByText(/no longer waiting here/)).toBeVisible();
  });

  it.each([
    { type: 'removed', id: 'q_new', remaining: 0 },
    { type: 'replay-deadletter', id: 'q_new', error: 'HTTP 400' },
  ] as const)('keeps the receipt whatever comes after it: $type', async (later) => {
    await submitDraft('');
    await tell({ type: 'replay-success', id: 'q_new', remaining: 0, claimId: 'claim-2' });
    await tell(later);
    expect(sent()).toBeVisible();
  });
});

const giveContact = async (contact: string) => {
  fireEvent.change(
    await screen.findByLabelText(/email address or phone number on (the claim|it)/i),
    {
      target: { value: contact },
    },
  );
  await press('Show this claim');
};

describe('a corrected claim on the next visit', () => {
  const saved = (more: object = {}) =>
    vi.mocked(loadDraft).mockResolvedValue({
      id: 'current',
      formData: { ...answers, assessorDetails: '' },
      step: 4,
      savedAt: Date.now(),
      synced: false,
      from: 'q_1',
      ...more,
    });

  it('opens with the email address or phone number on it', async () => {
    saved();
    render(<ClaimFormClient />);
    await giveContact('someone@example.test');
    expect(screen.getByText(/does not match this claim/)).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Resume' })).toBeNull();
    expect(document.body.textContent).not.toMatch(/Joe|42 Example/);
    await giveContact('0412 345 678');
    await press('Resume');
    expect(screen.getByRole('region', { name: 'Final review & submit' })).toBeVisible();
  });

  it('opens with the contact it was sent with, when that has been corrected since', async () => {
    saved({
      formData: { ...answers, email: '', phone: '' },
      contact: { email: 'joe@example.test', phone: '0412345678', state: 'QLD' },
    });
    render(<ClaimFormClient />);
    await giveContact('joe@example.test');
    expect(screen.getByRole('button', { name: 'Resume' })).toBeVisible();
  });

  it('stays saved when a new claim is started without opening it', async () => {
    saved();
    render(<ClaimFormClient />);
    await screen.findByLabelText(/email address or phone number on it/i);
    await press('Start a new claim without saving');
    fireEvent.change(await screen.findByLabelText('Full Name *'), { target: { value: 'Mary' } });
    await act(() => new Promise((done) => setTimeout(done, 700)));
    expect(clearDraft).not.toHaveBeenCalled();
    expect(saveDraft).not.toHaveBeenCalled();
    expect(screen.getByText(/isn.t being saved on this device/)).toBeVisible();
  });

  it('shows its receipt, and is not sent again, when the server had accepted it after all', async () => {
    saved();
    queue.receipts = { q_1: 'claim-9' };
    const send = vi.fn();
    vi.stubGlobal('fetch', send);
    render(<ClaimFormClient />);
    await giveContact('joe@example.test');
    await press('Resume');
    expect(
      await screen.findByRole('region', { name: 'Claim submitted successfully' }),
    ).toBeVisible();
    expect(send).not.toHaveBeenCalled();
    expect(clearDraft).toHaveBeenCalled();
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

  it('becomes the draft on this device, which says where it came from, then is sent like any other', async () => {
    await correct();
    expect(vi.mocked(saveDraft).mock.calls[0][0].formData).toMatchObject(answers);
    expect(vi.mocked(saveDraft).mock.calls[0][0].from).toBe('q_1');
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
    // Whatever stopped the refused copy leaving earlier, it must not be offered after the receipt.
    expect(queue.retireClaim).toHaveBeenCalledWith('q_1');
  });

  it('becomes a receipt when the server accepts it while it is being corrected', async () => {
    await correct();
    await tell({ type: 'replay-success', id: 'q_other', remaining: 0, claimId: 'claim-1' });
    expect(screen.getByLabelText(/Assessor Details/)).toBeVisible();
    await tell({ type: 'replay-success', id: 'q_1', remaining: 0, claimId: 'claim-9' });
    expect(screen.getByRole('region', { name: 'Claim submitted successfully' })).toBeVisible();
    expect(clearDraft).toHaveBeenCalled();
  });

  it('is not sent when its receipt is already here', async () => {
    await correct({ ...answers, assessorDetails: '' });
    tickFee();
    queue.online = true;
    const send = vi.fn();
    vi.stubGlobal('fetch', send);
    queue.receipts = { q_1: 'claim-9' };
    await press('Submit Claim');
    expect(screen.getByRole('region', { name: 'Claim submitted successfully' })).toBeVisible();
    expect(send).not.toHaveBeenCalled();
    expect(queue.enqueueClaim).not.toHaveBeenCalled();
  });

  it('a receipt that arrives while it is being sent is shown on the next press, and nothing more is sent', async () => {
    await correct({ ...answers, assessorDetails: '' });
    tickFee();
    queue.online = true;
    let answer = (_reply: Response) => {};
    const send = vi.fn(() => new Promise<Response>((done) => (answer = done)));
    vi.stubGlobal('fetch', send);
    await press('Submit Claim');
    await tell({ type: 'replay-success', id: 'q_1', remaining: 0, claimId: 'claim-9' });
    await act(async () => answer(new Response('{}', { status: 500 })));
    expect(screen.getByText(/Your claim was not sent/)).toBeVisible();
    await press('Submit Claim');
    expect(screen.getByRole('region', { name: 'Claim submitted successfully' })).toBeVisible();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('keeps where it came from, and the contact it was sent with, on every later save', async () => {
    await correct();
    fireEvent.change(screen.getByLabelText(/Assessor Details/), { target: { value: 'Alex' } });
    await waitFor(() => expect(vi.mocked(saveDraft).mock.calls.length).toBeGreaterThan(1));
    for (const [draft] of vi.mocked(saveDraft).mock.calls) {
      expect(draft.from).toBe('q_1');
      expect(draft.contact).toEqual({
        email: 'joe@example.test',
        phone: '0412345678',
        state: 'QLD',
      });
    }
  });

  it('closed half way through: the saved draft is the claim, so its refused copy goes', async () => {
    vi.mocked(loadDraft).mockResolvedValue({
      id: 'current',
      formData: answers,
      step: 2,
      savedAt: Date.now(),
      synced: false,
      from: 'q_1',
    });
    render(<ClaimFormClient />);
    await giveContact('joe@example.test');
    expect(await screen.findByRole('button', { name: 'Resume' })).toBeVisible();
    expect(queue.retireClaim).toHaveBeenCalledWith('q_1');
  });

  it('a draft too old to offer never takes the refused claim with it', async () => {
    vi.mocked(loadDraft).mockResolvedValue({
      id: 'current',
      formData: answers,
      step: 2,
      savedAt: 1,
      synced: false,
      from: 'q_1',
    });
    render(<ClaimFormClient />);
    await screen.findByLabelText('Full Name *');
    expect(queue.retireClaim).not.toHaveBeenCalled();
  });

  it('stays with the refused claims when the draft could not be saved', async () => {
    vi.mocked(saveDraft).mockRejectedValue(new Error('full'));
    await correct();
    expect(queue.refused).toHaveLength(1);
    expect(screen.getByText(/could not open this claim/)).toBeVisible();
    expect(screen.getByLabelText('Full Name *')).toHaveValue('');
  });

  it('is not opened twice: another tab took it first', async () => {
    queue.takeRefusedClaim.mockResolvedValue('gone');
    await correct();
    expect(saveDraft).not.toHaveBeenCalled();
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

describe('offline, when this browser cannot keep a claim to send later', () => {
  it('says it was not sent, keeps the answers and gives the phone number', async () => {
    queue.enqueueClaim.mockResolvedValue({ ok: false, reason: 'no-locks' });
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await submitDraft('');
    const notice = screen.getByText(/Your claim was not sent\. Your answers are still here/);
    expect(notice).toHaveTextContent('1300 309 361');
    expect(screen.getByRole('button', { name: 'Submit Claim' })).toBeEnabled();
    expect(clearDraft).not.toHaveBeenCalled();
    expect(screen.queryByText(/send it automatically/)).toBeNull();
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
