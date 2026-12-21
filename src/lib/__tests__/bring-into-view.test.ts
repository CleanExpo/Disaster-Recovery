/** A smooth scroll stops half way when the page changes height under it, which left a phone short of the message. */
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';

import { bringIntoView } from '@/lib/bring-into-view';

it('goes straight to the message', () => {
  const scrollIntoView = vi.fn();
  bringIntoView({ scrollIntoView } as unknown as HTMLElement);
  expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'instant' });
});

it.each(['app/claim/ClaimFormClient.tsx', 'app/schedule/ScheduleClient.tsx'])(
  '%s goes straight to the top of a new step',
  (file) => expect(readFileSync(file, 'utf8')).not.toMatch(/scrollTo\([^)]*smooth/),
);
