/** Who a claim on this device belongs to, told by the email address or phone number on it. */

export interface ClaimContact {
  email?: unknown;
  phone?: unknown;
  state?: unknown;
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/** Only the contact, out of everything else a claim holds. */
export const contactOf = ({ email, phone, state }: ClaimContact): ClaimContact => ({
  email,
  phone,
  state,
});

/** The whole number with its country code. One written without a code is in the country of the claim. */
const phoneNumber = (value: string, state: unknown) => {
  const digits = value.replace(/\D/g, '').replace(/^00(?=6[14])/, '');
  const abroad = /^(6[14])0?(\d{7,})$/.exec(digits);
  return abroad ? abroad[1] + abroad[2] : (state === 'NZ' ? '64' : '61') + digits.replace(/^0/, '');
};

export function isTheirs(claim: ClaimContact, contact: string): boolean {
  const given = contact.trim().toLowerCase();
  if (given.includes('@')) return given === text(claim.email).toLowerCase();
  const number = phoneNumber(given, claim.state);
  return number.length >= 8 && number === phoneNumber(text(claim.phone), claim.state);
}
