import { onQueueEvent, replayQueue, type QueueEvent } from '@/lib/offline-queue';

export type Sent =
  | { outcome: 'sent'; claimId?: string }
  | { outcome: 'waiting' }
  | { outcome: 'not-accepted'; reason?: string };

/** Run one replay and report what happened to `id`. */
export async function sendQueuedClaim(id: string): Promise<Sent> {
  let result: Sent = { outcome: 'waiting' };
  const off = onQueueEvent((event: QueueEvent) => {
    if (!('id' in event) || event.id !== id) return;
    if (event.type === 'replay-success') result = { outcome: 'sent', claimId: event.claimId };
    // A receipt stands whatever comes after it.
    else if (event.type === 'replay-deadletter' && result.outcome !== 'sent')
      result = { outcome: 'not-accepted', reason: event.refusal };
  });
  try {
    await replayQueue();
  } catch {
    // The claim is stored; the next replay sends it.
  } finally {
    off();
  }
  return result;
}
