/** A claim the server would refuse stays in the form. One it did refuse stays in the queue, and the page says only what is known. */
import React, { Suspense } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { forget } from '@/lib/validation/send-form';
import { clearDraft, loadDraft, saveDraft } from '@/lib/offline-store';
import { CALLOUT_FEE_ACK_LABEL } from '@/lib/claims/callout-fee-notice';
import type { ClaimPlace, QueuedClaim, QueueEvent } from '@/lib/offline-queue';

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
  place: 'waiting' as ClaimPlace,
  replay: vi.fn(),
  listeners: new Set<(event: QueueEvent) => void>(),
}));
vi.mock('@/lib/offline-queue', () => ({
  isOfflineQueueEnabled: () => true,
  canUseQueue: () => true,
  whereIsClaim: async () => queue.place,
  readRefusedClaims: async () => ({ ok: true, items: queue.refused }),
  enqueueClaim: queue.enqueueClaim,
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
const refused = (payload: Record<string, unknown>): QueuedClaim => ({
  id: 'q_new',
  payload,
  queuedAt: 1,
  attempts: 1,
  answeredNo: 1,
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
  localStorage.clear();
  queue.refused = [];
  queue.place = 'waiting';
  queue.enqueueClaim.mockReset().mockResolvedValue({ ok: true, id: 'q_new' });
  queue.online = false;
  queue.replay.mockReset();
  queue.listeners.clear();
});
afterEach(() => {
  cleanup();
  forget('claim');
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function submitDraft(assessorDetails: string, others: object = {}) {
  vi.mocked(loadDraft).mockResolvedValue({
    id: 'current',
    formData: { ...answers, assessorDetails, ...others },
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

it.each([
  'privacyCollectionNotice',
  'understandPlatformRole',
  'acceptContractorCommunication',
  'agreeToTerms',
])(
  'a resumed claim without %s is not saved to be sent, and the page asks for it',
  async (missing) => {
    await submitDraft('', { [missing]: false });
    expect(screen.getByText(/please confirm the privacy notice and agreements/)).toBeVisible();
    expect(queue.enqueueClaim).not.toHaveBeenCalled();
    expect(clearDraft).not.toHaveBeenCalled();
  },
);

const tell = (event: QueueEvent) =>
  act(async () => queue.listeners.forEach((listener) => listener(event)));

describe('a claim sent online', () => {
  const answer = async (reply: () => Promise<Response>) => {
    queue.online = true;
    vi.stubGlobal('fetch', vi.fn(reply));
    await submitDraft('');
  };

  it.each([
    ['the connection drops', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['the reply is cut off', async () => new Response('{"succ', { status: 201 })],
    ['a gateway gives up', async () => new Response('<html>', { status: 504 })],
    ['a gateway is busy', async () => new Response('<html>', { status: 503 })],
  ])('is not said to be unsent when %s, and nothing typed is lost', async (_, reply) => {
    await answer(reply);
    expect(await screen.findByText(/check that your claim reached us/)).toHaveTextContent(
      '1300 309 361',
    );
    expect(screen.queryByText(/not sent|could not save|try again/i)).toBeNull();
    expect(clearDraft).not.toHaveBeenCalled();
  });

  it('is said to be unsaved when the server says so', async () => {
    await answer(async () =>
      Response.json({ success: false, error: 'We could not save your claim.' }, { status: 500 }),
    );
    expect(await screen.findByText('We could not save your claim.')).toBeVisible();
  });

  it('is not said to be unsent because the device was offline a moment before', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    await answer(() => Promise.reject(new TypeError('Failed to fetch')));
    expect(await screen.findByText(/check that your claim reached us/)).toBeVisible();
    expect(screen.queryByText(/not sent/i)).toBeNull();
  });
});

describe('a claim waiting on this device', () => {
  it('is told at the top of the page, where the person can see it', async () => {
    let scrolledTo = '';
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {
      scrolledTo = document.body.textContent ?? '';
    });
    await submitDraft('');
    expect(scrolledTo).toMatch(/has not been sent yet/);
  });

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

  it('is not said to be unsent once a send was tried', async () => {
    await submitDraft('');
    queue.place = 'tried';
    await tell({ type: 'replay-retry', id: 'q_new', error: 'HTTP 504' });
    expect(screen.queryByText(/not been sent|not sent/i)).toBeNull();
    expect(screen.getByText(/could not confirm that it arrived/)).toHaveTextContent('1300 309 361');
  });

  it('shows no receipt without a claim number', async () => {
    await submitDraft('');
    queue.place = 'gone';
    await tell({ type: 'replay-success', id: 'q_new', remaining: 0, claimId: undefined });
    expect(sent()).toBeNull();
    expect(screen.getByText(/no longer waiting on this device/)).toBeVisible();
  });

  it('no longer promises to send a claim that was refused, and says how to make it', async () => {
    await submitDraft('');
    queue.place = 'refused';
    queue.refused = [refused({ ...answers, assessorDetails: '' })];
    await tell({ type: 'replay-deadletter', id: 'q_new', error: 'HTTP 400' });
    expect(screen.queryByText(/send it automatically/)).toBeNull();
    expect(screen.getByText(/was not accepted, so please start a new one/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Start a new claim' })).toHaveAttribute(
      'href',
      '/claim',
    );
    expect(await screen.findByLabelText(/email address on the claim/i)).toBeVisible();
  });

  it('does not say to start again when an earlier try may have arrived', async () => {
    await submitDraft('');
    queue.place = 'refused-unsure';
    queue.refused = [{ ...refused({ ...answers, assessorDetails: '' }), attempts: 2 }];
    await tell({ type: 'replay-deadletter', id: 'q_new', error: 'HTTP 400', unsure: true });
    expect(screen.getByText(/an earlier try may have reached us/)).toHaveTextContent(
      /Before you make another claim, please call 1300 309 361/,
    );
    expect(screen.queryByRole('link', { name: 'Start a new claim' })).toBeNull();
    expect(screen.queryByText(/was not accepted, so/)).toBeNull();
    expect(await screen.findByLabelText(/email address on the claim/i)).toBeVisible();
  });

  const gone = () => {
    expect(screen.queryByText(/not been sent|not sent|saved on this device/i)).toBeNull();
    expect(screen.getByText(/no longer waiting on this device/)).toHaveTextContent('1300 309 361');
  };

  it('no longer says it is saved once it has left this device, whatever is heard later', async () => {
    await submitDraft('');
    queue.place = 'gone';
    await tell({ type: 'removed', id: 'q_new', remaining: 0 });
    gone();
    await tell({ type: 'replay-deadletter', id: 'q_new', error: 'HTTP 400' });
    gone();
  });

  it.each([
    ['this tab is looked at again', () => document.dispatchEvent(new Event('visibilitychange'))],
    ['the device is online again', () => window.dispatchEvent(new Event('online'))],
  ])('is looked up again when %s, with no word from the other tab', async (_, again) => {
    await submitDraft('');
    expect(screen.getByText(/has not been sent yet/)).toBeVisible();
    queue.place = 'gone';
    await act(async () => void again());
    gone();
  });

  it('shows the refused claim too when the refusal was only found by looking again', async () => {
    await submitDraft('');
    queue.place = 'refused';
    queue.refused = [refused({ ...answers, assessorDetails: '' })];
    await act(async () => void document.dispatchEvent(new Event('visibilitychange')));
    expect(await screen.findByLabelText(/email address on the claim/i)).toBeVisible();
  });

  it('says so when the device cannot be read', async () => {
    await submitDraft('');
    queue.place = 'unknown';
    await tell({ type: 'replay-start', size: 1 });
    expect(screen.queryByText(/has not been sent yet/)).toBeNull();
    expect(screen.getByText(/couldn.t check whether your claim/)).toHaveTextContent('1300 309 361');
  });

  it.each([
    { type: 'removed', id: 'q_new', remaining: 0 },
    { type: 'replay-deadletter', id: 'q_new', error: 'HTTP 400' },
  ] as const)('keeps the receipt whatever comes after it: $type', async (later) => {
    await submitDraft('');
    await tell({ type: 'replay-success', id: 'q_new', remaining: 0, claimId: 'claim-2' });
    queue.place = 'gone';
    await tell(later);
    expect(sent()).toBeVisible();
  });
});

describe('a claim the server refused', () => {
  it('stays in the queue: the form neither takes it nor changes it, whatever the server says later', async () => {
    queue.refused = [refused({ ...answers, assessorDetails: '' })];
    render(<ClaimFormClient />);
    fireEvent.change(await screen.findByLabelText('Full Name *'), { target: { value: 'Mary' } });
    fireEvent.change(await screen.findByLabelText(/email address on the claim/i), {
      target: { value: 'joe@example.test' },
    });
    await press('Show this claim');
    expect(screen.queryByRole('button', { name: 'Correct this claim' })).toBeNull();
    expect(screen.getByText('42 Example Street')).toBeVisible();
    await tell({ type: 'replay-success', id: 'q_new', remaining: 0, claimId: 'claim-9' });
    expect(screen.getByLabelText('Full Name *')).toHaveValue('Mary');
    expect(clearDraft).not.toHaveBeenCalled();
  });
});

describe('offline, when this browser cannot keep a claim to send later', () => {
  it('says it was not sent, keeps the answers and gives the phone number', async () => {
    queue.enqueueClaim.mockResolvedValue({ ok: false, reason: 'no-locks' });
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await submitDraft('');
    const notice = screen.getByText(/Your claim was not sent\. Your answers are still here/);
    // Said only because nothing was tried.
    expect(fetch).not.toHaveBeenCalled();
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

describe('a second try, after the reply to the first was lost', () => {
  const lost = async () => {
    queue.online = true;
    const fetched = vi.fn<() => Promise<Response>>();
    fetched.mockResolvedValueOnce(new Response('{"succ', { status: 201 }));
    vi.stubGlobal('fetch', fetched);
    await submitDraft('');
    await screen.findByText(/check that your claim reached us/);
    return fetched;
  };
  const stillUnsure = async () => {
    expect(await screen.findByText(/last try was not accepted/)).toHaveTextContent(
      /earlier one may have been.*1300 309 361/,
    );
    expect(screen.queryByText(/not sent|not saved|could not save/i)).toBeNull();
  };

  it.each([
    [429, null],
    [400, { success: false, error: 'Your claim was not saved.' }],
    [503, { success: false, error: 'We could not save your claim.' }],
  ])('a %s does not make the page call the claim unsent', async (status, body) => {
    (await lost()).mockResolvedValueOnce(new Response(JSON.stringify(body), { status }));
    await press('Submit Claim');
    await stillUnsure();
  });

  it('the doubt outlives the page, like the draft it belongs to', async () => {
    await lost();
    cleanup();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 429 })),
    );
    await submitDraft('');
    await stillUnsure();
  });

  it('made offline, the queue is told that the claim may have arrived', async () => {
    await lost();
    queue.online = false;
    await press('Submit Claim');
    expect(queue.enqueueClaim).toHaveBeenCalledWith(expect.anything(), { triedBefore: true });
  });

  it('made offline, the page never says unsent while it looks the claim up', async () => {
    await lost();
    queue.online = false;
    queue.place = new Promise(() => {}) as never; // The look-up is slow.
    await press('Submit Claim');
    expect(await screen.findByText(/could not confirm that it arrived/)).toBeVisible();
    expect(screen.queryByText(/not been sent/i)).toBeNull();
  });

  it('someone else’s claim, made offline, is not called tried', async () => {
    await lost();
    cleanup();
    queue.online = false;
    await submitDraft('', { email: 'kim@example.test', phone: '0412 345 679' });
    expect(queue.enqueueClaim).toHaveBeenCalledWith(expect.anything(), { triedBefore: false });
    // And the first person's try is still remembered.
    cleanup();
    await submitDraft('');
    expect(queue.enqueueClaim).toHaveBeenLastCalledWith(expect.anything(), { triedBefore: true });
  });

  it('the saved claim is not offered as unsent', async () => {
    await lost();
    cleanup();
    render(<ClaimFormClient />);
    const offer = await screen.findByRole('region', { name: 'Saved claim found' });
    expect(offer).toHaveTextContent(/may already have reached us.*1300 309 361/);
    expect(offer).not.toHaveTextContent(/not been sent/);
  });

  it('made offline where nothing can be kept, still says that the first may have arrived', async () => {
    await lost();
    queue.online = false;
    queue.enqueueClaim.mockResolvedValue({ ok: false, reason: 'no-locks' });
    await press('Submit Claim');
    expect(await screen.findByText(/can.t keep your claim to send it later/)).toHaveTextContent(
      /check that your claim reached us.*1300 309 361/,
    );
    expect(screen.queryByText(/not sent/i)).toBeNull();
  });
});
