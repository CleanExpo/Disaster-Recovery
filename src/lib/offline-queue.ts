/**
 * Offline claim submission queue — iOS App Store Phase 2 PR #5 (RA-1633).
 *
 * When the user submits `/claim` while offline (detected via
 * `isOnline()` from `src/lib/native-bridge.ts`), the payload is
 * serialised and queued in IndexedDB. When the network returns, the
 * queue is replayed in FIFO order to the existing `/api/claims/submit`
 * endpoint.
 *
 * Feature-gated behind `NEXT_PUBLIC_IOS_NATIVE_BRIDGE_ENABLED`. When
 * the flag is off (default), `enqueueClaim()` returns `{ ok: false,
 * reason: 'flag-off' }` and callers must fall back to the normal
 * online POST path — zero runtime footprint on the web surface.
 *
 * APP 3 note: we only persist what the user already typed into the
 * form. No extra fields collected. Payload lives on-device only until
 * replay succeeds (or the dead-letter store for a persistent 4xx).
 *
 * No npm deps — hand-rolled IDB wrapper below (~40 lines).
 */

import { receipt } from '@/lib/validation/receipt';

const DB_NAME = 'dr-offline-queue';
const DB_VERSION = 1;
const STORE_PENDING = 'pending';
const STORE_DEAD = 'deadletter';
const CLAIM_SUBMIT_URL = '/api/claims/submit';

const FLAG_ENABLED =
  typeof process !== 'undefined' && process.env.NEXT_PUBLIC_IOS_NATIVE_BRIDGE_ENABLED === 'true';

export interface QueuedClaim {
  id: string;
  payload: Record<string, unknown>;
  queuedAt: number;
  attempts: number;
  lastError?: string;
  /** What the server asked the customer to check when it refused this claim. */
  refusal?: string;
  /**
   * Set when the server accepted this item but deleting it afterwards failed.
   * Replay never sends an accepted item again; it only retries the delete.
   */
  acceptedAt?: number;
}

export type QueueEvent =
  | { type: 'enqueued'; id: string; size: number }
  | { type: 'replay-start'; size: number }
  | { type: 'replay-success'; id: string; remaining: number; claimId: string }
  | { type: 'replay-retry'; id: string; error: string }
  | { type: 'replay-deadletter'; id: string; error: string; refusal?: string }
  | { type: 'replay-held'; id: string; reason: 'callout-fee-acknowledgement-missing' }
  | { type: 'removed'; id: string; remaining: number }
  | { type: 'replay-complete'; successes: number; failures: number };

type EventListener = (event: QueueEvent) => void;
const listeners = new Set<EventListener>();

// The queue belongs to every tab of the site, so what one tab did to it is told to them all.
const otherTabs =
  FLAG_ENABLED && typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel(DB_NAME)
    : null;
if (otherTabs) otherTabs.onmessage = ({ data }) => tell(data as QueueEvent);

function emit(event: QueueEvent): void {
  tell(event);
  try {
    otherTabs?.postMessage(event);
  } catch {
    /* the other tabs read the queue again when they are next opened */
  }
}

function tell(event: QueueEvent): void {
  listeners.forEach((cb) => {
    try {
      cb(event);
    } catch {
      /* ignore listener errors */
    }
  });
}

/** Subscribe to queue events. Returns an unsubscribe fn. */
export function onQueueEvent(cb: EventListener): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

// ── IndexedDB wrapper ───────────────────────────────────────────────────

function hasIDB(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!hasIDB()) {
      reject(new Error('IndexedDB not available'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PENDING)) {
        db.createObjectStore(STORE_PENDING, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_DEAD)) {
        db.createObjectStore(STORE_DEAD, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IDB open failed'));
  });
}

/**
 * Run one request in its own transaction. Resolves only when the transaction
 * COMMITS (oncomplete), never at request success: a write whose transaction
 * then aborts has not happened, and must not be reported as done (DR-966).
 */
function tx<T>(
  storeName: string,
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(storeName, mode);
        const request = run(t.objectStore(storeName));
        t.oncomplete = () => resolve(request.result);
        t.onabort = () => reject(t.error ?? request.error ?? new Error('IDB transaction aborted'));
        t.onerror = () => reject(t.error ?? request.error ?? new Error('IDB transaction failed'));
      }),
  );
}

async function putItem(storeName: string, item: QueuedClaim): Promise<void> {
  await tx<IDBValidKey>(storeName, 'readwrite', (s) => s.put(item));
}

/**
 * Change one item only if it is still there, reading and writing it in ONE
 * readwrite transaction, so a stale copy read earlier can never be written
 * back over a delete. `change` returns the new item, or null to leave it.
 * Resolves true only once the write has committed.
 */
function updateExisting(
  storeName: string,
  id: string,
  change: (item: QueuedClaim) => QueuedClaim | null,
): Promise<boolean> {
  return openDb().then(
    (db) =>
      new Promise<boolean>((resolve, reject) => {
        const t = db.transaction(storeName, 'readwrite');
        const store = t.objectStore(storeName);
        let written = false;
        const get = store.get(id);
        get.onsuccess = () => {
          const current = get.result as QueuedClaim | undefined;
          const next = current ? change(current) : null;
          if (!next) return;
          written = true;
          store.put(next);
        };
        t.oncomplete = () => resolve(written);
        t.onabort = () => reject(t.error ?? new Error('IDB transaction aborted'));
        t.onerror = () => reject(t.error ?? new Error('IDB transaction failed'));
      }),
  );
}

/** Delete one item from both stores in one transaction. */
function deleteEverywhere(id: string): Promise<void> {
  return openDb().then(
    (db) =>
      new Promise<void>((resolve, reject) => {
        const t = db.transaction([STORE_PENDING, STORE_DEAD], 'readwrite');
        t.objectStore(STORE_PENDING).delete(id);
        t.objectStore(STORE_DEAD).delete(id);
        t.oncomplete = () => resolve();
        t.onabort = () => reject(t.error ?? new Error('IDB transaction aborted'));
        t.onerror = () => reject(t.error ?? new Error('IDB transaction failed'));
      }),
  );
}

/**
 * Delete one item only if it exists (and passes `keep`), in one transaction.
 * Resolves true only once the delete has committed; false otherwise.
 */
function deleteExisting(
  storeName: string,
  id: string,
  only: (item: QueuedClaim) => boolean = () => true,
): Promise<boolean> {
  return openDb().then(
    (db) =>
      new Promise<boolean>((resolve, reject) => {
        const t = db.transaction(storeName, 'readwrite');
        const store = t.objectStore(storeName);
        let found = false;
        const get = store.get(id);
        get.onsuccess = () => {
          if (get.result === undefined || !only(get.result as QueuedClaim)) return;
          found = true;
          store.delete(id);
        };
        t.oncomplete = () => resolve(found);
        t.onabort = () => reject(t.error ?? new Error('IDB transaction aborted'));
        t.onerror = () => reject(t.error ?? new Error('IDB transaction failed'));
      }),
  );
}

/**
 * Move one item between stores in ONE transaction, so it is never in both and never in neither. Resolves true only
 * once the move has committed; false when the item was not there, or `change` returned null to leave it.
 */
function moveItem(
  from: string,
  to: string,
  id: string,
  change: (item: QueuedClaim) => QueuedClaim | null,
): Promise<boolean> {
  return openDb().then(
    (db) =>
      new Promise<boolean>((resolve, reject) => {
        const t = db.transaction([from, to], 'readwrite');
        let found = false;
        const get = t.objectStore(from).get(id);
        get.onsuccess = () => {
          const current = get.result as QueuedClaim | undefined;
          const next = current ? change(current) : null;
          if (!next) return;
          found = true;
          t.objectStore(to).put(next);
          t.objectStore(from).delete(id);
        };
        t.oncomplete = () => resolve(found);
        t.onabort = () => reject(t.error ?? new Error('IDB transaction aborted'));
        t.onerror = () => reject(t.error ?? new Error('IDB transaction failed'));
      }),
  );
}

// ── Receipts for claims that are no longer here ─────────────────────────
// When the server accepts a claim another page has already taken over, the claim number is kept, so that page can show
// it instead of sending the claim again.

const RECEIPTS_KEY = 'dr-offline-queue-receipts';
const RECEIPTS_KEPT = 20;
const receiptsThisPage = new Map<string, string>();

function readReceipts(): Map<string, string> {
  const kept = new Map<string, string>();
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(RECEIPTS_KEY) ?? '[]');
    for (const entry of Array.isArray(parsed) ? parsed : []) {
      if (Array.isArray(entry) && typeof entry[0] === 'string' && typeof entry[1] === 'string')
        kept.set(entry[0], entry[1]);
    }
  } catch {
    /* localStorage unavailable or corrupt: this page's own receipts still apply */
  }
  receiptsThisPage.forEach((claimId, id) => kept.set(id, claimId));
  return kept;
}

function keepReceipt(id: string, claimId: string): void {
  receiptsThisPage.set(id, claimId);
  try {
    localStorage.setItem(RECEIPTS_KEY, JSON.stringify([...readReceipts()].slice(-RECEIPTS_KEPT)));
  } catch {
    /* best effort; this page still has it, and the other tabs are told */
  }
}

/** The claim number the server gave a claim after it was taken out of this queue, if it did. */
export function receiptFor(id: string): string | undefined {
  return readReceipts().get(id);
}

// ── Accepted-claim markers ──────────────────────────────────────────────
// When this queue is finished with a claim (the server accepted it, or it is
// now the draft in the form) but IndexedDB cannot delete it, the claim must
// still never be sent or offered again. `retire` is the only way out of both
// stores, and nothing brings a retired claim back. The marker is written
// BEFORE the delete, to storage independent of IndexedDB (localStorage, plus
// memory for this page), and removed only after a delete is confirmed or a
// successful read shows the item gone. A failed read never removes a marker.

const ACCEPTED_KEY = 'dr-offline-queue-accepted';
const acceptedThisPage = new Set<string>();

function readAccepted(): Set<string> {
  const ids = new Set(acceptedThisPage);
  try {
    const raw = localStorage.getItem(ACCEPTED_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      parsed.forEach((id) => {
        if (typeof id === 'string') ids.add(id);
      });
    }
  } catch {
    /* localStorage unavailable or corrupt: the memory set still applies */
  }
  return ids;
}

function writeAccepted(ids: Set<string>): void {
  try {
    if (ids.size === 0) localStorage.removeItem(ACCEPTED_KEY);
    else localStorage.setItem(ACCEPTED_KEY, JSON.stringify([...ids]));
  } catch {
    /* best effort; the memory set still guards this page */
  }
}

function markAccepted(id: string): void {
  acceptedThisPage.add(id);
  const ids = readAccepted();
  ids.add(id);
  writeAccepted(ids);
}

function forgetAccepted(remove: string[]): void {
  if (remove.length === 0) return;
  remove.forEach((id) => acceptedThisPage.delete(id));
  const ids = readAccepted();
  remove.forEach((id) => ids.delete(id));
  writeAccepted(ids);
}

/** This queue is finished with a claim, wherever a copy of it is. */
async function retire(id: string): Promise<void> {
  markAccepted(id);
  await deleteEverywhere(id).then(
    () => forgetAccepted([id]),
    () => {
      const mark = (item: QueuedClaim) => ({ ...item, acceptedAt: Date.now() });
      return Promise.all(
        [STORE_PENDING, STORE_DEAD].map((store) =>
          updateExisting(store, id, mark).catch(() => false),
        ),
      );
    },
  );
}

const isRetired = (item: QueuedClaim) =>
  item.acceptedAt !== undefined || readAccepted().has(item.id);

async function listItems(storeName: string): Promise<QueuedClaim[]> {
  return tx<QueuedClaim[]>(storeName, 'readonly', (s) => s.getAll() as IDBRequest<QueuedClaim[]>);
}

/** Whether either store holds the claim. False when it could not be read. */
async function isHere(id: string): Promise<boolean> {
  try {
    const items = [...(await listItems(STORE_PENDING)), ...(await listItems(STORE_DEAD))];
    return items.some((item) => item.id === id);
  } catch {
    return false;
  }
}

// ── Public API ──────────────────────────────────────────────────────────

function genId(): string {
  // Not cryptographic — an IDB key. Avoids pulling crypto in SSR paths.
  return `q_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Enqueue a claim submission for later replay. Safe to call even when
 * the flag is off — returns `{ ok: false, reason: 'flag-off' }` and
 * caller should fall back to the normal online POST.
 */
export async function enqueueClaim(
  payload: Record<string, unknown>,
): Promise<{ ok: true; id: string } | { ok: false; reason: string }> {
  if (!FLAG_ENABLED) return { ok: false, reason: 'flag-off' };
  if (!hasIDB()) return { ok: false, reason: 'no-idb' };
  if (!canUseQueue()) return { ok: false, reason: NO_LOCKS };
  const item: QueuedClaim = {
    id: genId(),
    payload,
    queuedAt: Date.now(),
    attempts: 0,
  };
  try {
    await putItem(STORE_PENDING, item);
    const size = await getQueueSize();
    emit({ type: 'enqueued', id: item.id, size });
    return { ok: true, id: item.id };
  } catch (err) {
    return {
      ok: false,
      reason: err instanceof Error ? err.message : 'idb-write-failed',
    };
  }
}

/**
 * Count of pending items that replay will send. A claim the server already
 * accepted is not waiting, and a held claim is not sent until the homeowner
 * ticks it in HeldClaimsPanel, so neither is counted: OfflineQueueBanner says
 * "we'll send it automatically" for every claim in this count.
 */
export async function getQueueSize(): Promise<number> {
  if (!FLAG_ENABLED || !hasIDB()) return 0;
  try {
    const items = await listItems(STORE_PENDING);
    const accepted = readAccepted();
    return items.filter((i) => i.acceptedAt === undefined && !accepted.has(i.id) && !isHeld(i))
      .length;
  } catch {
    return 0;
  }
}

/**
 * A queued claim saved before the call-out fee acknowledgement existed
 * (02/11/2026) lacks `calloutFeeAcknowledged: true`. The server refuses it
 * with 400, which would dead-letter it and lose the homeowner's claim, and
 * consent must never be inferred. Such items are held in the pending store
 * (never sent, never dead-lettered) until the homeowner ticks the box in the
 * claim form and resubmits.
 */
export function needsCalloutFeeAcknowledgement(item: QueuedClaim): boolean {
  return item.payload?.calloutFeeAcknowledged !== true;
}

function isHeld(item: QueuedClaim): boolean {
  return item.acceptedAt === undefined && needsCalloutFeeAcknowledgement(item);
}

/**
 * Pending items held for the homeowner's call-out fee acknowledgement, oldest
 * first. A failed read is reported as `{ ok: false }`, never as an empty list,
 * so the caller can tell "none saved" apart from "could not check".
 */
export async function readHeldClaims(): Promise<
  { ok: true; items: QueuedClaim[] } | { ok: false; reason: string }
> {
  if (!FLAG_ENABLED) return { ok: true, items: [] };
  if (!hasIDB()) return { ok: false, reason: 'no-idb' };
  try {
    const items = await listItems(STORE_PENDING);
    return { ok: true, items: items.filter(isHeld).sort((a, b) => a.queuedAt - b.queuedAt) };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'idb-read-failed' };
  }
}

/**
 * Record the homeowner's call-out fee acknowledgement on one held item. The
 * item then becomes an ordinary queued claim and the next replay sends it.
 * Returns false (and changes nothing) if the item is not held or the write
 * fails. Consent is only ever set here, from an explicit tick.
 */
export async function acknowledgeHeldClaim(id: string): Promise<boolean> {
  if (!FLAG_ENABLED || !hasIDB()) return false;
  try {
    return await exclusive(() =>
      updateExisting(STORE_PENDING, id, (item) =>
        isHeld(item)
          ? {
              ...item,
              payload: {
                ...item.payload,
                // A legacy payload may carry the old platform fee; never send it.
                paymentConfirmed: false,
                paymentAmount: 0,
                calloutFeeAcknowledged: true,
              },
            }
          : null,
      ),
    );
  } catch {
    return false;
  }
}

/**
 * Remove one pending item (the homeowner chose to delete a held claim).
 * Returns true only when the item was deleted.
 */
export async function removeQueuedClaim(id: string): Promise<boolean> {
  if (!FLAG_ENABLED || !hasIDB()) return false;
  try {
    if (!(await exclusive(() => deleteExisting(STORE_PENDING, id, isHeld)))) return false;
  } catch {
    return false;
  }
  emit({ type: 'removed', id, remaining: await getQueueSize() });
  return true;
}

/**
 * How many claims on this device have not been sent, whatever each is waiting for. A failed read is `{ ok: false }`,
 * never zero.
 */
export async function readUnsentCount(): Promise<{ ok: true; count: number } | { ok: false }> {
  if (!FLAG_ENABLED) return { ok: true, count: 0 };
  try {
    const items = [...(await listItems(STORE_PENDING)), ...(await listItems(STORE_DEAD))];
    const unsent = items.filter((item) => !isRetired(item)).map((item) => item.id);
    return { ok: true, count: new Set(unsent).size };
  } catch {
    return { ok: false };
  }
}

/** Returns all pending items — used for UI rendering / tests. */
export async function peekQueue(): Promise<QueuedClaim[]> {
  if (!FLAG_ENABLED || !hasIDB()) return [];
  try {
    const items = await listItems(STORE_PENDING);
    return items.sort((a, b) => a.queuedAt - b.queuedAt);
  } catch {
    return [];
  }
}

/** Test-only helper — wipes both stores. */
export async function __clearAllForTests(): Promise<void> {
  if (!hasIDB()) return;
  try {
    await tx<undefined>(STORE_PENDING, 'readwrite', (s) => s.clear());
    await tx<undefined>(STORE_DEAD, 'readwrite', (s) => s.clear());
  } catch {
    /* ignore */
  }
}

interface ReplayDeps {
  fetchImpl?: typeof fetch;
  now?: () => number;
}

/**
 * Replay every queued submission in FIFO order. Returns summary counts.
 * A claim the server refuses (4xx) moves to the dead-letter store, where
 * RefusedClaimsPanel offers it to be corrected. On a network error, a 5xx, or
 * a reply that only means "later", it stays in the queue for the next replay.
 *
 * Each replay tags the body with `_offlineMeta` — the server-side
 * `compliance_events` logger on `/api/claims/submit` can honour
 * `deferred_submit=true`, `offline_queued_at`, `replayed_at` without
 * any schema change. If the server ignores the field, the metadata
 * is still available in the response audit trail.
 */
export type ReplayResult = {
  successes: number;
  failures: number;
  deadLettered: number;
  held: number;
};

// Too slow, too early, too many: the claim itself was not refused.
const TRY_LATER = [408, 425, 429];

let replayRunning: Promise<ReplayResult> | null = null;
let replayFollowUp: Promise<ReplayResult> | null = null;

// Every change to the queue (replay, acknowledge, remove) runs one at a time,
// in this page and across every tab of the site. Two tabs replaying together
// would each post the same claim, and an acknowledgement or removal landing in
// the middle of a replay could bring back a claim already sent (review rounds
// 3 and 5). The Web Locks API queues other tabs; a promise chain queues this
// page. A browser without Web Locks cannot keep two tabs apart, so there the
// queue takes, sends, changes and deletes nothing (plan doc rule 3).
const QUEUE_LOCK = 'dr-offline-queue';
let pageChain: Promise<unknown> = Promise.resolve();

const NO_LOCKS = 'no-locks';

const webLocks = (): LockManager | undefined => {
  const locks =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { locks?: LockManager }).locks
      : undefined;
  return typeof locks?.request === 'function' ? locks : undefined;
};

/** False in a browser that cannot keep two tabs apart: claims queued there earlier stay as they are. */
export function canUseQueue(): boolean {
  return webLocks() !== undefined;
}

async function acrossTabs<T>(run: () => Promise<T>): Promise<T> {
  const locks = webLocks();
  if (!locks) throw new Error(NO_LOCKS);
  return locks.request(QUEUE_LOCK, { mode: 'exclusive' }, () => run()) as Promise<T>;
}

function exclusive<T>(run: () => Promise<T>): Promise<T> {
  const next = pageChain.then(() => acrossTabs(run));
  pageChain = next.catch(() => undefined);
  return next;
}

/**
 * Single-flight: only one replay runs at a time, so overlapping callers
 * (page load, the online event, the banner retry, the held-claim panel) never
 * post the same item twice. A call made during a run waits for it and then
 * runs once more, so an item acknowledged mid-run is still sent.
 */
export function replayQueue(deps: ReplayDeps = {}): Promise<ReplayResult> {
  if (!canUseQueue())
    return Promise.resolve({ successes: 0, failures: 0, deadLettered: 0, held: 0 });
  if (!replayRunning) {
    replayRunning = exclusive(() => runReplay(deps)).finally(() => {
      replayRunning = null;
    });
    return replayRunning;
  }
  if (!replayFollowUp) {
    replayFollowUp = replayRunning
      .catch(() => undefined)
      .then(() => {
        replayFollowUp = null;
        return replayQueue(deps);
      });
  }
  return replayFollowUp;
}

async function runReplay(deps: ReplayDeps): Promise<ReplayResult> {
  if (!FLAG_ENABLED) return { successes: 0, failures: 0, deadLettered: 0, held: 0 };
  if (!hasIDB()) return { successes: 0, failures: 0, deadLettered: 0, held: 0 };

  const fetchImpl = deps.fetchImpl ?? fetch;
  const now = deps.now ?? Date.now;

  let all: QueuedClaim[];
  let refused: QueuedClaim[];
  try {
    all = (await listItems(STORE_PENDING)).sort((a, b) => a.queuedAt - b.queuedAt);
    refused = await listItems(STORE_DEAD);
  } catch {
    // Could not read the queue: send nothing, and leave every marker alone.
    return { successes: 0, failures: 0, deadLettered: 0, held: 0 };
  }
  // A successful read shows these markers' items are gone: drop the markers.
  const present = new Set([...all, ...refused].map((item) => item.id));
  forgetAccepted([...readAccepted()].filter((id) => !present.has(id)));
  // Finished with earlier but not yet deleted: retry the delete only.
  const finished = new Set([...all, ...refused].filter(isRetired).map((item) => item.id));
  for (const id of finished) await retire(id);
  const items = all.filter((item) => !finished.has(item.id) && !isHeld(item));
  const heldItems = all.filter(isHeld);
  const held = heldItems.length;
  for (const item of heldItems) {
    emit({ type: 'replay-held', id: item.id, reason: 'callout-fee-acknowledgement-missing' });
  }
  if (items.length === 0) return { successes: 0, failures: 0, deadLettered: 0, held };

  emit({ type: 'replay-start', size: items.length });

  let successes = 0;
  let failures = 0;
  let deadLettered = 0;

  for (const item of items) {
    const replayedAt = now();
    const body = {
      ...item.payload,
      _offlineMeta: {
        deferred_submit: true,
        offline_queued_at: item.queuedAt,
        replayed_at: replayedAt,
        attempts: item.attempts + 1,
      },
    };

    try {
      const res = await fetchImpl(CLAIM_SUBMIT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-offline-replay': '1',
          // Stable per queued claim, so the server can refuse a repeat once it
          // records this key (follow-up: server-side idempotency).
          'x-offline-claim-id': item.id,
          'x-offline-queued-at': String(item.queuedAt),
          'x-offline-replayed-at': String(replayedAt),
        },
        body: JSON.stringify(body),
      });

      const reply: { success?: unknown; claimId?: unknown; error?: unknown } | null = await res
        .json()
        .catch(() => null);

      // Only a claim number proves the claim was saved: a network's sign-in page answers 200 too.
      const claimId = receipt(res.ok, reply, reply?.claimId);
      if (claimId) {
        // Taken out of the queue while this answer was on its way: whoever has it now needs the receipt.
        if (!(await isHere(item.id))) keepReceipt(item.id, claimId);
        await retire(item.id);
        successes += 1;
        const remaining = await getQueueSize();
        emit({ type: 'replay-success', id: item.id, remaining, claimId });
        continue;
      }

      // Refused as it stands: keep it where the customer can correct it.
      if (res.status >= 400 && res.status < 500 && !TRY_LATER.includes(res.status)) {
        const refusal = typeof reply?.error === 'string' ? reply.error : undefined;
        const error = `HTTP ${res.status}`;
        const moved = await moveItem(STORE_PENDING, STORE_DEAD, item.id, (current) =>
          isRetired(current)
            ? null
            : { ...current, attempts: item.attempts + 1, lastError: error, refusal },
        );
        // Another tab finished with it while this answer was on its way: that stands.
        if (!moved) continue;
        deadLettered += 1;
        emit({ type: 'replay-deadletter', id: item.id, error, refusal });
        continue;
      }

      // Not saved, and not refused either: keep it for the next cycle.
      await updateExisting(STORE_PENDING, item.id, (current) => ({
        ...current,
        attempts: item.attempts + 1,
        lastError: `HTTP ${res.status}`,
      }));
      failures += 1;
      emit({ type: 'replay-retry', id: item.id, error: `HTTP ${res.status}` });
    } catch (err) {
      // Network failure — keep in queue, do not dead-letter.
      const msg = err instanceof Error ? err.message : 'network-error';
      await updateExisting(STORE_PENDING, item.id, (current) => ({
        ...current,
        attempts: item.attempts + 1,
        lastError: msg,
      })).catch(() => false);
      failures += 1;
      emit({ type: 'replay-retry', id: item.id, error: msg });
    }
  }

  emit({ type: 'replay-complete', successes, failures });
  return { successes, failures, deadLettered, held };
}

/**
 * Claims the server refused, oldest first. One this queue is finished with, or will still send, is not among them. A
 * failed read is `{ ok: false }`, never an empty list.
 */
export async function readRefusedClaims(): Promise<
  { ok: true; items: QueuedClaim[] } | { ok: false; reason: string }
> {
  if (!FLAG_ENABLED) return { ok: true, items: [] };
  if (!hasIDB()) return { ok: false, reason: 'no-idb' };
  try {
    const waiting = new Set((await listItems(STORE_PENDING)).map((item) => item.id));
    const items = (await listItems(STORE_DEAD)).filter(
      (item) => !waiting.has(item.id) && !isRetired(item),
    );
    return { ok: true, items: items.sort((a, b) => a.queuedAt - b.queuedAt) };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'idb-read-failed' };
  }
}

/**
 * Hand a refused claim over: `keep` stores it elsewhere, and only then does it leave the queue. The check, `keep` and
 * the leaving are one turn, so one tab gets it and the others are told 'gone'. Rejects, with the claim still here, when
 * it could not be read or kept.
 */
export async function takeRefusedClaim(
  id: string,
  keep: () => Promise<void>,
): Promise<'taken' | 'gone'> {
  const taken = await exclusive(async () => {
    const read = await readRefusedClaims();
    if (!read.ok) throw new Error(read.reason);
    if (!read.items.some((item) => item.id === id)) return false;
    await keep();
    await retire(id);
    return true;
  });
  if (!taken) return 'gone';
  emit({ type: 'removed', id, remaining: await getQueueSize() });
  return 'taken';
}

/** The claim now lives somewhere else (the draft, or a newer send), so no copy of it may stay in this queue. */
export async function retireClaim(id: string): Promise<void> {
  if (!FLAG_ENABLED || !hasIDB()) return;
  await exclusive(() => retire(id));
  emit({ type: 'removed', id, remaining: await getQueueSize() });
}

/** Take a refused claim off this device because the customer asked. True only when it was deleted. */
export async function removeRefusedClaim(id: string): Promise<boolean> {
  if (!FLAG_ENABLED || !hasIDB()) return false;
  const removed = await exclusive(() => deleteExisting(STORE_DEAD, id)).catch(() => false);
  if (removed) emit({ type: 'removed', id, remaining: await getQueueSize() });
  return removed;
}

/** Public flag check — lets callers mirror the gating cheaply. */
export function isOfflineQueueEnabled(): boolean {
  return FLAG_ENABLED;
}
