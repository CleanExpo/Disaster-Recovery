import { randomInt, randomUUID } from 'node:crypto';
import path from 'node:path';

import {
  expect,
  test as base,
  type APIRequestContext,
  type Locator,
  type Page,
  type Response,
} from '@playwright/test';
import { Client } from 'pg';

import { localDatabase } from './isolated-env';

/** Words a customer must never be shown: server field names, codes and log lines. */
export const SERVER_WORDS =
  /[a-z]_[a-z]|failed to|validation error|invalid request|internal server|undefined|null|exception|\b(http|status|code|error) [45]\d\d\b/i;

export type Row = Record<string, unknown>;

export class Database {
  constructor(private readonly client: Client) {}
  async rows(table: string, column: string, value: string): Promise<Row[]> {
    return (await this.client.query(`SELECT * FROM "${table}" WHERE "${column}" = $1`, [value]))
      .rows;
  }
  /** The compliance ledger's entries for one saved record. */
  async ledger(id: unknown): Promise<Row[]> {
    const sql = `SELECT * FROM compliance_events WHERE metadata->>'correlation_ref' = $1`;
    return (await this.client.query(sql, [id])).rows;
  }
  /** The database refuses any row holding this marker until heal() is called with it. */
  async fail(marker: string) {
    await this.client.query('INSERT INTO journey.outage VALUES ($1) ON CONFLICT DO NOTHING', [
      marker,
    ]);
  }
  async heal(marker: string) {
    await this.client.query('DELETE FROM journey.outage WHERE marker = $1', [marker]);
  }
}

export class Mailbox {
  constructor(private readonly request: APIRequestContext) {}
  async to(address: string): Promise<{ subject: string; html: string }[]> {
    const res = await this.request.get(
      `http://127.0.0.1:54497/__mail?to=${encodeURIComponent(address)}`,
    );
    expect(res.ok()).toBeTruthy();
    return res.json();
  }
}

/** A documentation-range address for each test, so the per-address rate limits never decide another test's result. */
function testAddress(): string {
  const part = () => randomInt(1, 65535).toString(16);
  return `2001:db8:${part()}:${part()}::${part()}`;
}

export const test = base.extend<{ db: Database; mailbox: Mailbox; unique: string }>({
  unique: async ({}, use) => {
    await use(randomUUID().slice(0, 8));
  },
  db: async ({}, use) => {
    const client = new Client({ connectionString: localDatabase() });
    await client.connect();
    await use(new Database(client));
    await client.end();
  },
  mailbox: async ({ playwright }, use) => {
    const request = await playwright.request.newContext();
    await use(new Mailbox(request));
    await request.dispose();
  },
  context: async ({ context }, use) => {
    await context.setExtraHTTPHeaders({ 'x-forwarded-for': testAddress() });
    // Only this machine may be reached from the browser: no analytics, payment, email or maps.
    await context.route(/^https?:\/\/(?!localhost:|127\.0\.0\.1:)/, (route) => route.abort());
    await use(context);
  },
});

export { expect };

/** React has attached to this element; before that a click does nothing or is a plain browser submit. */
export async function ready(target: Locator) {
  // While a page streams in, a hidden second copy of it is there for an instant.
  await expect(target.page().locator('div[hidden][id^="S:"]')).toHaveCount(0);
  await expect
    .poll(() =>
      target.first().evaluate((el) => Object.keys(el).some((k) => k.startsWith('__reactProps'))),
    )
    .toBe(true);
}

/** Two presses in the same instant, faster than any button can be greyed out. */
export async function pressTwiceAtOnce(button: Locator) {
  await button.evaluate((el: HTMLElement) => {
    el.click();
    el.click();
  });
}

/** The API reply to the next submit. */
export function replyFrom(page: Page, apiPath: string): Promise<Response> {
  return page.waitForResponse(
    (r) => new URL(r.url()).pathname === apiPath && r.request().method() === 'POST',
  );
}

/** Counts posts to an API, to prove a refused form sent nothing. */
export function countPosts(page: Page, apiPath: string): () => number {
  let n = 0;
  page.on('request', (r) => {
    if (new URL(r.url()).pathname === apiPath && r.method() === 'POST') n += 1;
  });
  return () => n;
}

/** The customer can see all of it without scrolling. */
export async function seenWithoutScrolling(target: Locator) {
  await expect(target).toBeVisible();
  await expect(target).toBeInViewport({ ratio: 1 });
}

export async function noSidewaysScroll(page: Page) {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(extra, 'page scrolls sideways').toBeLessThanOrEqual(0);
}

/** Saves the matrix cell's picture when AUDIT_EVIDENCE_DIR is set. */
export async function evidence(page: Page, cell: string) {
  const dir = process.env.AUDIT_EVIDENCE_DIR;
  if (dir)
    await page.screenshot({ path: path.join(dir, `${cell}.jpg`), type: 'jpeg', quality: 60 });
}
