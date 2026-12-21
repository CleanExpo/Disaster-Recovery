'use client';

/**
 * Claims sent from this device's queue that the server refused, claims queued by an older version of the form included.
 * Others may use this device, so whose claim it is, and what is in it, is shown only to a person who gives the email
 * address or phone number on it. Then it says why it was refused, and opens in the claim form to be corrected.
 *
 * Gated behind NEXT_PUBLIC_IOS_NATIVE_BRIDGE_ENABLED; renders null when off.
 */

import { useCallback, useEffect, useState } from 'react';
import { claimProblem } from '@/lib/claims/claim-payload';
import {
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

/** The whole number with its country code. One written without a code is in the country of the claim. */
const phoneNumber = (value: string, state: unknown) => {
  const digits = value.replace(/\D/g, '').replace(/^00(?=6[14])/, '');
  const abroad = /^(6[14])0?(\d{7,})$/.exec(digits);
  return abroad ? abroad[1] + abroad[2] : (state === 'NZ' ? '64' : '61') + digits.replace(/^0/, '');
};

const isTheirs = ({ payload }: QueuedClaim, contact: string) => {
  const given = contact.trim().toLowerCase();
  if (given.includes('@')) return given === text(payload.email).toLowerCase();
  const number = phoneNumber(given, payload.state);
  return number.length >= 8 && number === phoneNumber(text(payload.phone), payload.state);
};

interface Props {
  /** Makes the claim the draft in the form. */
  onCorrect: (claim: QueuedClaim) => Promise<Opened>;
}

export default function RefusedClaimsPanel({ onCorrect }: Props): JSX.Element | null {
  const [readable, setReadable] = useState(true);
  const [refused, setRefused] = useState<QueuedClaim[]>([]);
  const [contact, setContact] = useState<Record<string, string>>({});
  const [shown, setShown] = useState<string[]>([]);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [error, setError] = useState<{ id: string; message: string } | null>(null);

  const refresh = useCallback(async () => {
    const read = await readRefusedClaims();
    setReadable(read.ok);
    if (read.ok) setRefused(read.items);
  }, []);

  useEffect(() => {
    if (!isOfflineQueueEnabled()) return;
    void refresh();
    return onQueueEvent(() => void refresh());
  }, [refresh]);

  const show = (claim: QueuedClaim) => {
    const theirs = isTheirs(claim, contact[claim.id] ?? '');
    if (theirs) setShown((all) => [...all, claim.id]);
    setError(
      theirs
        ? null
        : {
            id: claim.id,
            message:
              'That does not match this claim. Please check it, or call 1300 309 361 for help.',
          },
    );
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

  if (!isOfflineQueueEnabled()) return null;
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
          const problem = error?.id === claim.id && (
            <p role="alert" className="mt-2 text-amber-900">
              {error.message}
            </p>
          );
          if (!shown.includes(claim.id)) {
            const contactId = `refused-contact-${claim.id}`;
            return (
              <li
                key={claim.id}
                className="rounded-lg border border-amber-200 bg-white p-3 text-sm text-gray-900"
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    show(claim);
                  }}
                >
                  <label htmlFor={contactId} className="block font-semibold">
                    To see it, enter the email address or phone number on the claim
                  </label>
                  <input
                    id={contactId}
                    value={contact[claim.id] ?? ''}
                    onChange={(e) => {
                      const { value } = e.target;
                      setContact((all) => ({ ...all, [claim.id]: value }));
                    }}
                    autoComplete="off"
                    className="mt-2 w-full rounded-lg border border-gray-500 bg-white px-3 py-2 text-gray-900"
                  />
                  {problem}
                  <button type="submit" className={`${BUTTON} mt-3 bg-blue-600 text-white`}>
                    Show this claim
                  </button>
                </form>
              </li>
            );
          }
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
