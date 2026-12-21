/** Claims and bookings have ids that are not UUIDs, and the ledger's correlation_id column refuses anything else. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { executeRaw } = vi.hoisted(() => {
  process.env.COMPLIANCE_EVENTS_ENABLED = 'true'; // read once, when the module loads
  return { executeRaw: vi.fn() };
});
vi.mock('@/lib/prisma', () => ({ prisma: { $executeRaw: executeRaw } }));

const { logComplianceEvent } = await import('../events');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

async function written(correlationId: string) {
  executeRaw.mockClear();
  await logComplianceEvent({
    eventType: 'claim_intake_created',
    correlationId,
    correlationType: 'claim',
    metadata: { outcome: 'saved' },
  });
  const [, , correlation, ...rest] = executeRaw.mock.calls[0];
  return {
    correlation,
    metadata: JSON.parse(rest.find((v: unknown) => String(v).startsWith('{'))),
  };
}

beforeEach(() => executeRaw.mockResolvedValue(1));

describe('logComplianceEvent', () => {
  it('writes a claim id the column can hold, the same one every time, and keeps the id itself', async () => {
    const claim = 'cmxx4l7x100007tq0l9j8wop6';
    const first = await written(claim);
    expect(first.correlation).toMatch(UUID);
    expect(first.metadata).toEqual({ outcome: 'saved', correlation_ref: claim });
    expect((await written(claim)).correlation).toBe(first.correlation);
    expect((await written('cmxx4l7x100007tq0l9j8wop7')).correlation).not.toBe(first.correlation);
  });

  it('leaves a UUID as it is', async () => {
    const id = '3f2b8a52-6a0e-4d53-9d61-0c7a1f6f2b10';
    expect(await written(id)).toEqual({ correlation: id, metadata: { outcome: 'saved' } });
  });
});
