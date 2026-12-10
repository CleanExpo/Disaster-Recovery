/**
 * Reddit orchestrator routes with Anthropic disabled by owner policy (10/12/2026).
 *
 * Content generation and the safety gates ran on Anthropic. Both routes must
 * now answer with a clean ai_disabled result: no 500, no exception report,
 * no database write and no network call.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  captureException: vi.fn(),
  logComplianceEvent: vi.fn(async () => {}),
  runCreate: vi.fn(),
  runUpdate: vi.fn(),
  postCreate: vi.fn(),
  postUpdate: vi.fn(),
}));

vi.mock('@/lib/observability', () => ({
  requestLogger: () => ({ requestId: 'req_test', info: vi.fn(), warn: vi.fn(), error: vi.fn() }),
  captureException: mocks.captureException,
}));
vi.mock('@/lib/compliance/events', () => ({
  logComplianceEvent: mocks.logComplianceEvent,
}));
vi.mock('@/lib/prisma', () => ({
  prisma: {
    redditOrchestratorRun: { create: mocks.runCreate, update: mocks.runUpdate },
    redditPost: { create: mocks.postCreate, update: mocks.postUpdate },
    redditSafetyAudit: { create: vi.fn() },
  },
}));

import { POST } from '../route';
import { GET as cronGET } from '../../../cron/reddit-orchestrator/route';
import { AI_DISABLED_MESSAGE } from '@/lib/ai/anthropic-disabled';

const fetchSpy = vi.fn();

function postRequest(body: unknown) {
  return new NextRequest('http://localhost/api/reddit/orchestrator', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function cronRequest(auth?: string) {
  return new NextRequest('http://localhost/api/cron/reddit-orchestrator', {
    method: 'GET',
    headers: auth ? { authorization: auth } : {},
  });
}

function expectNoSideEffects() {
  expect(mocks.runCreate).not.toHaveBeenCalled();
  expect(mocks.runUpdate).not.toHaveBeenCalled();
  expect(mocks.postCreate).not.toHaveBeenCalled();
  expect(mocks.postUpdate).not.toHaveBeenCalled();
  expect(mocks.captureException).not.toHaveBeenCalled();
  expect(fetchSpy).not.toHaveBeenCalled();
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('fetch', fetchSpy);
  delete process.env.CRON_SECRET;
  delete process.env.REDDIT_ORCHESTRATOR_ENABLED;
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.CRON_SECRET;
  delete process.env.REDDIT_ORCHESTRATOR_ENABLED;
});

describe('POST /api/reddit/orchestrator', () => {
  it('answers 503 ai_disabled without touching the database or network', async () => {
    const res = await POST(postRequest({ command: 'DAILY-AUTO', dryRun: true }));

    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      success: false,
      error: 'ai_disabled',
      message: AI_DISABLED_MESSAGE,
    });
    expectNoSideEffects();
  });

  it('still answers 500 for an unrelated failure such as a malformed body', async () => {
    const bad = new NextRequest('http://localhost/api/reddit/orchestrator', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{not json',
    });

    const res = await POST(bad);

    expect(res.status).toBe(500);
    expect(mocks.captureException).toHaveBeenCalledTimes(1);
  });
});

describe('GET /api/cron/reddit-orchestrator', () => {
  it('answers 200 skipped with ai_disabled, like the kill switch, and writes nothing', async () => {
    const res = await cronGET(cronRequest());

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      success: true,
      skipped: true,
      error: 'ai_disabled',
      message: AI_DISABLED_MESSAGE,
    });
    expectNoSideEffects();
  });

  it('keeps the CRON_SECRET check in front of the AI-disabled answer', async () => {
    process.env.CRON_SECRET = 'test-cron-secret';

    const res = await cronGET(cronRequest('Bearer wrong'));

    expect(res.status).toBe(401);
    expectNoSideEffects();
  });
});
