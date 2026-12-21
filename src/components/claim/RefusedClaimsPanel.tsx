'use client';

/**
 * Claims sent from this device's queue that the server refused, claims queued by an older version of the form included.
 * Others may use this device, so whose claim it is, and what is in it, is shown only to a person who gives the email
 * address or phone number on it. Then it says why it was refused, and opens in the claim form to be corrected.
 *
 * Gated behind NEXT_PUBLIC_IOS_NATIVE_BRIDGE_ENABLED; renders null when off.
 */

import { useCallback, useEffect, useState } from 'react';
import ContactCheck from '@/components/claim/ContactCheck';
import { isTheirs } from '@/lib/claims/claim-contact';
import { claimProblem } from '@/lib/claims/claim-payload';
import {
  canUseQueue,
  isOfflineQueueEnabled,
  onQueueEvent,
  readRefusedClaims,
  removeRefusedClaim,
  type QueuedClaim,
} from '@/lib/offline-queue';

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

const BUTTON = 'rounded-lg px-4 py-2 font-semibold disabled:opacity-50';
const PLAIN_BUTTON = `${BUTTON} border border-gray-300 bg-white text-gray-700`;

/** busy: the form holds another claim. gone: another tab took this one. failed: this device could not store it. */
export type Opened = 'opened' | 'busy' | 'gone' | 'failed';

const NOT_OPENED: Record<Exclude<Opened, 'opened'>, string> = {
  busy: 'Please finish the other claim on this device first. This one stays saved here.',
  gone: 'This claim was opened, sent or removed in another tab. Reload the page to check, or call 1300 309 361.',
  failed:
    'We could not open this claim. It is still saved on this device. Please try again, or call 1300 309 361.',
};

interface Props {
  /** Makes the claim the draft in the form. */
  onCorrect: (claim: QueuedClaim) => Promise<Opened>;
}

export default function RefusedClaimsPanel({ onCorrect }: Props): JSX.Element | null {
  const [readable, setReadable] = useState(true);
  const [refused, setRefused] = useState<QueuedClaim[]>([]);
  const [shown, setShown] = useState<string[]>([]);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [error, setError] = useState<{ id: string; message: string } | null>(null);

  const refresh = useCallback(async () => {
    const read = await readRefusedClaims();
    setReadable(read.ok);
    if (read.ok) setRefused(read.items);
  }, []);

  useEffect(() => {
    if (!isOfflineQueueEnabled() || !canUseQueue()) return;
    void refresh();
    return onQueueEvent(() => void refresh());
  }, [refresh]);

  const show = (claim: QueuedClaim, contact: string) => {
    const theirs = isTheirs(claim.payload, contact);
    if (theirs) setShown((all) => [...all, claim.id]);
    return theirs;
  };

  const correct = async (claim: QueuedClaim) => {
    const outcome = await onCorrect(claim);
    setError(outcome === 'opened' ? null : { id: claim.id, message: NOT_OPENED[outcome] });
  };

  const remove = async (claim: QueuedClaim) => {
    const removed = await removeRefusedClaim(claim.id);
    setConfirmRemove(null);
    setError(
      removed
        ? null
        : {
            id: claim.id,
            message: 'We couldn’t remove this claim from your device. Please try again.',
          },
    );
    await refresh();
  };

  // OfflineQueueBanner speaks for every claim where the queue cannot be used.
  if (!isOfflineQueueEnabled() || !canUseQueue()) return null;
  if (!readable) {
    return (
      <div
        role="status"
        className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
      >
        We couldn’t check this device for claims that still need to be corrected. Reload the page to
        try again, or call 1300 309 361.
      </div>
    );
  }
  if (refused.length === 0) return null;

  return (
    <section
      aria-label="Claims to correct"
      className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950"
    >
      <h2 className="mb-2 text-base font-bold">
        {refused.length === 1
          ? 'A claim saved on this device was not sent'
          : `${refused.length} claims saved on this device were not sent`}
      </h2>
      <ul className="space-y-4">
        {refused.map((claim) => {
          const { payload } = claim;
          if (!shown.includes(claim.id)) {
            return (
              <li
                key={claim.id}
                className="rounded-lg border border-amber-200 bg-white p-3 text-sm text-gray-900"
              >
                <ContactCheck
                  id={`refused-contact-${claim.id}`}
                  label="To see it, enter the email address or phone number on the claim"
                  onGiven={(contact) => show(claim, contact)}
                />
              </li>
            );
          }
          const problem = error?.id === claim.id && (
            <p role="alert" className="mt-2 text-amber-900">
              {error.message}
            </p>
          );
          const place = [payload.suburb, payload.state, payload.postcode].map(text);
          return (
            <li
              key={claim.id}
              className="rounded-lg border border-amber-200 bg-white p-3 text-sm text-gray-900"
            >
              <p className="font-semibold">{text(payload.fullName) || 'Saved claim'}</p>
              <p className="text-gray-700">{place.filter(Boolean).join(' ')}</p>
              <p className="mt-2">
                {claimProblem(payload)?.message ??
                  claim.refusal ??
                  'Please open it and check your answers.'}
              </p>
              {problem}
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void correct(claim)}
                  className={`${BUTTON} bg-blue-600 text-white`}
                >
                  Correct this claim
                </button>
                {confirmRemove === claim.id ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void remove(claim)}
                      className={`${BUTTON} border border-red-300 bg-white text-red-800`}
                    >
                      Yes, remove it
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmRemove(null)}
                      className={PLAIN_BUTTON}
                    >
                      Keep it
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmRemove(claim.id)}
                    className={PLAIN_BUTTON}
                  >
                    Remove from this device
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
