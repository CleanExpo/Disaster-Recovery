/**
 * The number of the record the server saved, or null when the reply does not prove that it saved one. Every form that says
 * "received", and the queue that deletes a claim once it is sent, asks here.
 */
export function receipt(ok: boolean, reply: unknown, id: unknown): string | null {
  const saved = ok && (reply as { success?: unknown } | null)?.success === true;
  return saved && typeof id === 'string' && id.trim() ? id.trim() : null;
}

/** True only when the server said it did not save it. A lost, cut-off or gateway reply (502, 504, 408) proves nothing. */
export function notSaved(status: number, reply: unknown): boolean {
  const said = (reply as { success?: unknown } | null)?.success === false;
  return said || (status >= 400 && status < 500 && status !== 408);
}

/** What a form says when it cannot know: the record may be saved, and sending it again may save a second one. */
export const unconfirmed = (what: 'claim' | 'request' | 'booking') =>
  `We couldn\u2019t check that your ${what} reached us. Your answers are still here. Before you send it again, please call 1300 309 361.`;
