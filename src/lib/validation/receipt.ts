/**
 * The number of the record the server saved, or null when the reply does not prove that it saved one. Every form that says
 * "received", and the queue that deletes a claim once it is sent, asks here.
 */
export function receipt(ok: boolean, reply: unknown, id: unknown): string | null {
  const saved = ok && (reply as { success?: unknown } | null)?.success === true;
  return saved && typeof id === 'string' && id.trim() ? id.trim() : null;
}
