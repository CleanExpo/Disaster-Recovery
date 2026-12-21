/** A New Zealand customer is never given an Australian state's contacts as their own. */
import { expect, it } from 'vitest';
import { generateClaimSupportPackEmail } from '../claim-support-pack';

const pack = (state: string) => {
  const { html, text } = generateClaimSupportPackEmail({
    claimId: 'c-1',
    clientName: 'Sam',
    email: 'sam@example.test',
    propertyAddress: '1 Example Street',
    suburb: 'Example',
    state,
    postcode: '1011',
    damageTypes: ['Mould Growth'],
    urgencyLevel: 'standard',
  });
  return [html, text];
};

it('names no Australian state for New Zealand, and still does for Queensland', () => {
  for (const part of pack('NZ'))
    expect(part).not.toMatch(/NSW Fair Trading|Your state \(|State Consumer Affairs/);
  for (const part of pack('QLD')) expect(part).toMatch(/Fair Trading/i);
});
