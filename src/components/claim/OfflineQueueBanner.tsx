'use client';

/**
 * OfflineQueueBanner — iOS App Store Phase 2 PR #5 (RA-1633).
 *
 * Shown only when claims wait in the offline queue. RefusedClaimsPanel shows the ones the server refused.
 * In a browser that cannot use the queue, it speaks for every claim still in it: none can be sent from there.
 * Gated behind `NEXT_PUBLIC_IOS_NATIVE_BRIDGE_ENABLED`; renders `null`
 * when the flag is off.
 *
 * AU English throughout.
 */

import { useCallback, useEffect, useState } from 'react';
import {
  canUseQueue,
  getQueueSize,
  readUnsentCount,
  replayQueue,
  onQueueEvent,
  isOfflineQueueEnabled,
} from '@/lib/offline-queue';

export default function OfflineQueueBanner(): JSX.Element | null {
  const [pending, setPending] = useState(0);
  const [unreadable, setUnreadable] = useState(false);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (canUseQueue()) {
      setPending(await getQueueSize());
      return;
    }
    const read = await readUnsentCount();
    setUnreadable(!read.ok);
    if (read.ok) setPending(read.count);
  }, []);

  useEffect(() => {
    if (!isOfflineQueueEnabled()) return;
    void refresh();
    const off = onQueueEvent(() => {
      void refresh();
    });
    return () => {
      off();
    };
  }, [refresh]);

  const handleRetry = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      await replayQueue();
    } finally {
      setBusy(false);
      void refresh();
    }
  }, [busy, refresh]);

  if (!isOfflineQueueEnabled()) return null;
  if (!canUseQueue()) {
    if (pending === 0 && !unreadable) return null;
    const saved =
      pending === 1
        ? '1 claim saved on this device has not been sent, and cannot be sent from this browser.'
        : `${pending} claims saved on this device have not been sent, and cannot be sent from this browser.`;
    return (
      <div
        role="status"
        className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
      >
        {unreadable
          ? 'We couldn’t check this device for claims saved earlier. Reload the page to try again, or call 1300 309 361.'
          : `${saved} To send ${pending === 1 ? 'it' : 'them'}, update this browser and open this page again, or call 1300 309 361.`}
      </div>
    );
  }
  if (pending === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-4 rounded-lg border p-3 text-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
      style={{
        borderColor: '#3b82f6',
        backgroundColor: '#eff6ff',
        color: '#1e3a8a',
      }}
    >
      <p>
        {pending === 1
          ? '1 claim queued offline. We’ll send it automatically when you’re back online.'
          : `${pending} claims queued offline. We’ll send them automatically when you’re back online.`}
      </p>
      <button
        type="button"
        onClick={handleRetry}
        disabled={busy}
        className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-md font-semibold text-white disabled:opacity-60"
        style={{ backgroundColor: '#2563eb' }}
      >
        {busy ? 'Retrying…' : 'Retry now'}
      </button>
    </div>
  );
}
