/** True only when the server said it did what was asked. */
export const confirmed = (ok: boolean, reply: unknown): boolean =>
  ok && (reply as { success?: unknown } | null)?.success === true;

/**
 * The number of the record the server saved, or null when the reply does not prove that it saved one. Every form that says
 * "received", and the queue that deletes a claim once it is sent, asks here.
 */
export function receipt(ok: boolean, reply: unknown, id: unknown): string | null {
  return confirmed(ok, reply) && typeof id === 'string' && id.trim() ? id.trim() : null;
}

/** True only when the server said it did not save it. A lost, cut-off or gateway reply (502, 504, 408) proves nothing. */
export function notSaved(status: number, reply: unknown): boolean {
  const said = (reply as { success?: unknown } | null)?.success === false;
  return said || (status >= 400 && status < 500 && status !== 408);
}

/**
 * True when some send of a queued claim got no definite no, so the server may hold it whatever a later send was told.
 * A claim queued by an older version has no count, and that version did not write down a send that was cut off: once such
 * a claim is sent, it always may have arrived before.
 */
export const mayHaveArrived = (claim: { attempts: number; answeredNo?: number }): boolean =>
  claim.attempts > (claim.answeredNo ?? 0);

/**
 * For the server: false only when a failed save is known to have saved nothing. Any other fault, also one nobody thought of,
 * may have come after the record was written, so the reply must not say that it was not saved.
 */
export function mayBeSaved(error: unknown): boolean {
  const { code, message } = (error ?? {}) as { code?: unknown; message?: unknown };
  // Prisma never reached the database (P1000, P1001, P1003), or was told no (P2xxx). P2028 can follow a commit.
  if (/^(P100[013]|P2(?!028)\d{3})$/.test(String(code))) return false;
  // The database itself refused the row. Classes 08 and 57 and code 40003 mean it was cut off, which proves nothing.
  const refusal = /PostgresError \{ code: "([0-9A-Z]{5})"/.exec(String(message))?.[1];
  return !refusal || /^(08|57|40003)/.test(refusal);
}

/** What a form says when it cannot know: the record may be saved, and sending it again may save a second one. */
export const unconfirmed = (what: 'claim' | 'request' | 'booking') =>
  `We couldn\u2019t check that your ${what} reached us. Your answers are still here. Before you send it again, please call 1300 309 361.`;

/** What goes with every definite no: it answers one try, and nobody here can know whether there was an earlier one. */
export const earlierTry = (next: 'send it again' | 'make another claim') =>
  `If an earlier try got no answer, it may have reached us, so please call 1300 309 361 before you ${next}.`;
