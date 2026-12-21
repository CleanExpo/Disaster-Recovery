/** The journey tests write to and drop tables in their database, so it can only be the throwaway one here. */
import { Client } from 'pg';
import { afterEach, expect, it, vi } from 'vitest';
import { localDatabase } from '../../tests/e2e/journeys/isolated-env';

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
