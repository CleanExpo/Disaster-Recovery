'use client';

/**
 * Claims sent from this device's queue that the server refused, claims queued by an older version of the form included.
 * Others may use this device, so whose claim it is, and what is in it, is shown only to a person who gives the email
 * address on it. Then it says why it was refused and shows the answers, to give again in a new claim. The
 * refused copy itself is only ever read here, or removed.
 *
 * Gated behind NEXT_PUBLIC_IOS_NATIVE_BRIDGE_ENABLED; renders null when off.
 */

import { useCallback, useEffect, useState } from 'react';
import ContactCheck from '@/components/claim/ContactCheck';
import { claimProblem } from '@/lib/claims/claim-payload';
import { withoutHiddenInsurance } from '@/lib/claims/hidden-insurance';
import { earlierTry, mayHaveArrived } from '@/lib/validation/receipt';
import {
  canUseQueue,
  isOfflineQueueEnabled,
  onQueueEvent,
  readRefusedClaims,
  removeRefusedClaim,
  type QueuedClaim,
} from '@/lib/offline-queue';

/** The questions as the claim form asks them, in its order. */
const QUESTIONS = {
  fullName: 'Full name',
  phone: 'Phone number',
  email: 'Email address',
  preferredContact: 'Preferred contact method',
  propertyAddress: 'Property address',
  suburb: 'Suburb',
  state: 'State',
  postcode: 'Postcode',
  propertyType: 'Property type',
  accessInstructions: 'Access instructions',
  damageTypes: 'Type of damage',
  damageDate: 'Date of the damage',
  urgencyLevel: 'Urgency level',
  damageDescription: 'Description of the damage',
  hazards: 'Safety hazards',
  affectedAreas: 'Affected areas',
  insuranceCompany: 'Insurance company',
  policyNumber: 'Policy number',
  insuranceClaimNumber: 'Insurance claim number',
  excessAmount: 'Excess amount',
  assessorDetails: 'Assessor details',
};

const answersIn = (payload: Record<string, unknown>) => {
  const shown: Record<string, unknown> = withoutHiddenInsurance(payload);
  return Object.entries(QUESTIONS)
    .map(([field, question]) => [question, [shown[field] ?? []].flat().join(', ').trim()])
    .filter(([, answer]) => answer);
};

const BUTTON = 'rounded-lg px-4 py-2 font-semibold disabled:opacity-50';
const PLAIN_BUTTON = `${BUTTON} border border-gray-300 bg-white text-gray-700`;

/** By email only: an Australian and a New Zealand phone number can be the same digits. Every claim has an email address. */
const email = (value: unknown) => (typeof value === 'string' ? value.trim().toLowerCase() : '');

export default function RefusedClaimsPanel(): JSX.Element | null {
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
    const theirs = email(contact) !== '' && email(contact) === email(claim.payload.email);
    if (theirs) setShown((all) => [...all, claim.id]);
    return theirs;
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
        We couldn’t check this device for claims that were not accepted. Reload the page to try
        again, or call 1300 309 361.
      </div>
    );
  }
  if (refused.length === 0) return null;

  return (
    <section
      aria-label="Claims saved on this device that need attention"
      className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950"
    >
      <h2 className="mb-2 text-base font-bold">
        {refused.some((claim) => mayHaveArrived(claim))
          ? refused.length === 1
            ? 'A claim saved on this device needs to be checked'
            : `${refused.length} claims saved on this device need to be checked`
          : refused.length === 1
            ? 'A claim saved on this device was not accepted when we last tried to send it'
            : `${refused.length} claims saved on this device were not accepted when we last tried to send them`}
      </h2>
      <ul className="space-y-4">
        {refused.map((claim) => {
          if (!shown.includes(claim.id)) {
            return (
              <li
                key={claim.id}
                className="rounded-lg border border-amber-200 bg-white p-3 text-sm text-gray-900"
              >
                <ContactCheck
                  id={`refused-contact-${claim.id}`}
                  label="To see it, enter the email address on the claim"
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
          return (
            <li
              key={claim.id}
              className="rounded-lg border border-amber-200 bg-white p-3 text-sm text-gray-900"
            >
              <p className="font-semibold">
                {claim.refusal ??
                  claimProblem(claim.payload)?.message ??
                  'We could not accept this claim. Please call us about it.'}
              </p>
              <p className="mt-2">
                {mayHaveArrived(claim)
                  ? 'The last time we tried to send this claim it was not accepted, but an earlier try may have reached us. Before you make another claim, please call 1300 309 361 to check.'
                  : `${earlierTry('make another claim')} To make this claim again, start a new one with that corrected. When the new claim is sent, you can remove this one.`}
              </p>
              <dl className="mt-3 space-y-1">
                {answersIn(claim.payload).map(([question, answer]) => (
                  <div key={question}>
                    <dt className="inline font-semibold">{question}: </dt>
                    <dd className="inline whitespace-pre-wrap break-words">{answer}</dd>
                  </div>
                ))}
              </dl>
              {problem}
              <div className="mt-3 flex flex-wrap gap-2">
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
