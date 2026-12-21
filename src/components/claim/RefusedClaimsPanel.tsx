'use client';

/**
 * Claims sent from this device's queue that the server refused, claims queued by an older version of the form included.
 * Each one says why, and opens in the claim form to be corrected. It stays on this device until it is sent or removed.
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

interface Props {
  /** Opens the claim in the form. False when the form holds another claim that would be lost. */
  onCorrect: (claim: QueuedClaim) => boolean;
}

export default function RefusedClaimsPanel({ onCorrect }: Props): JSX.Element | null {
  const [readable, setReadable] = useState(true);
  const [refused, setRefused] = useState<QueuedClaim[]>([]);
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

  const correct = (claim: QueuedClaim) => {
    const opened = onCorrect(claim);
    setError(
      opened
        ? null
        : {
            id: claim.id,
            message: 'Please send the claim below first. This one stays saved on this device.',
          },
    );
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
              {error?.id === claim.id && (
                <p role="alert" className="mt-2 text-amber-900">
                  {error.message}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => correct(claim)}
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
