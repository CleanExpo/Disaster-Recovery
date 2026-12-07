'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ASSESSMENT_MESSAGE,
  INDICATION_DISCLAIMER,
  formatAud,
  getPriceIndication,
  type AreaChoice,
} from '@/config/bio-forensic-pricing';

const CHOICES: { value: AreaChoice; label: string }[] = [
  { value: 1, label: '1 area' },
  { value: 2, label: '2 areas' },
  { value: 3, label: '3 or more areas' },
];

/**
 * Price indication for bio-forensic cleaning. All figures come from
 * src/config/bio-forensic-pricing.ts; none are typed here.
 */
export default function BioForensicPriceCalculator() {
  const [areas, setAreas] = useState<AreaChoice>(1);
  const indication = getPriceIndication(areas);

  return (
    <div className="rounded-lg border border-gray-300 bg-white p-6" data-testid="bio-forensic-price-calculator">
      <h3 className="text-xl font-semibold text-gray-900">Price indication</h3>
      <p className="mt-2 text-gray-700">
        Choose how many separate areas of the property are affected. Rooms, a hallway or a vehicle each count as one area.
      </p>

      <div className="mt-4" role="radiogroup" aria-label="Affected areas">
        <p className="text-sm font-medium text-gray-900">Affected areas</p>
        <div className="mt-2 flex flex-wrap gap-3">
          {CHOICES.map((choice) => {
            const selected = areas === choice.value;
            return (
              <button
                key={choice.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setAreas(choice.value)}
                style={{
                  minHeight: 44,
                  padding: '8px 16px',
                  borderRadius: 6,
                  fontSize: 16,
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: selected ? '2px solid #1d4ed8' : '1px solid #9ca3af',
                  background: selected ? '#1d4ed8' : '#ffffff',
                  color: selected ? '#ffffff' : '#111827',
                }}
              >
                {choice.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6" aria-live="polite">
        {indication.kind === 'range' ? (
          <>
            <p className="text-3xl font-bold text-gray-900">
              {formatAud(indication.lowIncGst)} to {formatAud(indication.highIncGst)}
              <span className="ml-2 text-base font-medium text-gray-700">including GST</span>
            </p>
            <p className="mt-1 text-gray-700">
              Minimum charge {formatAud(indication.minimumIncGst)} including GST.
            </p>
          </>
        ) : (
          <>
            <p className="text-2xl font-bold text-gray-900">{ASSESSMENT_MESSAGE}</p>
            <p className="mt-1 text-gray-700">
              Minimum charge {formatAud(indication.minimumIncGst)} including GST.
            </p>
          </>
        )}
      </div>

      <p className="mt-4 text-sm font-medium text-gray-800">{INDICATION_DISCLAIMER}</p>
      <p className="mt-1 text-sm text-gray-700">The attending contractor bills you directly.</p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <a
          href="tel:1300309361"
          className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-blue-700 px-5 py-3 font-bold text-white hover:bg-blue-800"
          aria-label="Call Disaster Recovery on 1300 309 361"
          style={{ color: '#ffffff' }}
        >
          Call 1300 309 361
        </a>
        <Link
          href="/claim"
          className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-blue-700 px-5 py-3 font-bold text-blue-700 hover:bg-blue-50"
        
          style={{ color: '#1d4ed8' }}
        >
          Start a claim online
        </Link>
      </div>
    </div>
  );
}
