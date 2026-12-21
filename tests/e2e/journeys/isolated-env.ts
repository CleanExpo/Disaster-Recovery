import { existsSync } from 'node:fs';
import path from 'node:path';

/** What Node and npm need to start. Everything else on this machine is blanked. */
const KEEP = ['PATH', 'HOME', 'TMPDIR', 'SHELL', 'USER', 'LANG'];

/**
 * The environment for the server under test. Playwright adds the host environment to whatever it is given, so each host
 * value is blanked, not just left out: a real mail or payment key on this machine can never reach a test.
 */
export function isolatedEnv(values: Record<string, string>): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [name, value] of Object.entries(process.env))
    env[name] = KEEP.includes(name) ? (value ?? '') : '';
  return { ...env, ...values };
}

/** Next.js also reads these files, and they can hold real keys. */
export function refuseEnvFiles(appDir: string) {
  const found = ['.env', '.env.local', '.env.production', '.env.production.local'].filter((f) =>
    existsSync(path.join(appDir, f)),
  );
  if (found.length > 0) {
    throw new Error(
      `The journey tests send real forms, so they do not run beside ${found.join(', ')}. Use a clean worktree.`,
    );
  }
}

/** The journeys write to this database, so it has to be a throwaway one on this machine. */
export function localDatabase(): string {
  const url = process.env.JOURNEYS_DATABASE_URL ?? 'postgresql://postgres@127.0.0.1:54498/journeys';
  const { hostname, pathname } = new URL(url);
  if (hostname !== '127.0.0.1' || pathname !== '/journeys') {
    throw new Error(
      'JOURNEYS_DATABASE_URL must be a throwaway database named "journeys" on 127.0.0.1',
    );
  }
  return url;
}
