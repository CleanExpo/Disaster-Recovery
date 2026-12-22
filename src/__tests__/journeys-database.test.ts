/** The journey tests write to and drop tables in their database, so it can only be the throwaway one here. */
import { readFileSync } from 'node:fs';
import { Client } from 'pg';
import { afterEach, expect, it, vi } from 'vitest';
import { localDatabase } from '../../tests/e2e/journeys/isolated-env';
import { throwaway } from '../../tests/e2e/journeys/throwaway.mjs';

afterEach(() => vi.unstubAllEnvs());

it('connects to the throwaway database on this machine, whatever address it is given', () => {
  vi.stubEnv('JOURNEYS_DATABASE_URL', 'postgresql://127.0.0.1/journeys?host=example.invalid');
  const { host, database } = new Client({ connectionString: localDatabase() });
  expect([host, database]).toEqual(['127.0.0.1', 'journeys']);
});

it.each(['5432?host=example.invalid', '54498@example.invalid', '0', '0000', '70000', 'x'])(
  'refuses the port %s',
  (port) => {
    vi.stubEnv('JOURNEYS_DATABASE_PORT', port);
    expect(() => localDatabase()).toThrow(/JOURNEYS_DATABASE_PORT/);
  },
);

/** A database that has these tables outside Postgres's own, with or without the journeys' mark. */
const database = (marked: boolean, tables: number) => ({
  query: vi.fn(async (sql: string) => ({
    rows: sql.startsWith('SELECT') ? [{ marked, tables }] : [],
  })),
});
const changes = (db: ReturnType<typeof database>) =>
  db.query.mock.calls.map(([sql]) => sql).filter((sql) => !sql.startsWith('SELECT'));

it('refuses a database that holds tables and is not marked as the throwaway one, changing nothing', async () => {
  const db = database(false, 12);
  await expect(throwaway(db)).rejects.toThrow(/throwaway/);
  expect(changes(db)).toEqual([]);
});

it('marks an empty database, and takes one it marked before', async () => {
  const empty = database(false, 0);
  await throwaway(empty);
  // In one request, which Postgres does as a whole or not at all: a half-made mark would lock the database out.
  expect(changes(empty)).toEqual([
    expect.stringMatching(
      /^CREATE SCHEMA journey; COMMENT ON SCHEMA journey IS 'Disaster Recovery journeys/,
    ),
  ]);
  // A schema that only has the name is somebody else's: the comment is asked for too.
  expect(empty.query.mock.calls[0][0]).toMatch(
    /obj_description\(oid, 'pg_namespace'\) = 'Disaster/,
  );
  const known = database(true, 30);
  await throwaway(known);
  expect(changes(known)).toEqual([]);
});

it('looks before anything is built, pushed or dropped', () => {
  const config = readFileSync('tests/e2e/journeys/playwright.config.ts', 'utf8');
  const push = /command: `(.*)prisma db push/.exec(config)?.[1];
  expect(push).toBe('node tests/e2e/journeys/throwaway.mjs && ${build}npx ');
});
