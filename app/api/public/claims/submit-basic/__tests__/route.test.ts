/** The claim form without JavaScript: only a claim number with a yes is a receipt. */
import { NextRequest } from 'next/server';
import { afterEach, expect, it, vi } from 'vitest';
import { POST } from '../route';

afterEach(() => vi.unstubAllGlobals());

it.each([
  [{ success: true, claimId: 'claim-1' }, '/track/claim-1'],
  [{ success: false, claimId: 'claim-1' }, '/claim?error=submit_failed'],
  [{ success: true, claimId: ' ' }, '/claim?error=submit_failed'],
])('%j goes to %s', async (reply, page) => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json(reply)),
  );
  const request = new NextRequest('http://localhost/api/public/claims/submit-basic', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'fullName=Joe',
  });
  const answer = await POST(request);
  expect(answer.headers.get('location')).toBe('http://localhost' + page);
});
