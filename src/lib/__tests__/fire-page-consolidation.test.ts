/**
 * Guard test: one national fire damage page.
 *
 * /services/fire-damage and /services/fire-damage-restoration competed for the
 * same searches (Search Console, 27/09/2026 to 25/12/2026). The second now
 * redirects to the first. A link to the old address, or a second page, would
 * split them again.
 */

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import nextConfig from '../../../next.config.mjs';
import { copyFiles } from './guide-claims-scan';

const ROOT = join(__dirname, '..', '..', '..');
const OLD = '/services/fire-damage-restoration';
const KEPT = '/services/fire-damage';
/** The old address as a link or full URL, not an image file name. */
const OLD_LINK = /\/services\/fire-damage-restoration(?=['"`?#/)\s])/;

describe('national fire damage page', () => {
  it('permanently redirects the old address to the kept page', async () => {
    const redirects = await nextConfig.redirects!();
    expect(redirects.filter((r) => r.source === OLD)).toEqual([
      { source: OLD, destination: KEPT, permanent: true },
    ]);
    expect(redirects.some((r) => r.source === KEPT)).toBe(false);
  });

  it('keeps only one page file', () => {
    expect(existsSync(join(ROOT, 'app/services/fire-damage/page.tsx'))).toBe(true);
    expect(existsSync(join(ROOT, 'app/services/fire-damage-restoration/page.tsx'))).toBe(false);
  });

  it('has no internal link to the old address', () => {
    expect(OLD_LINK.test(`href: '${OLD}'`)).toBe(true);
    expect(OLD_LINK.test(`'/images${OLD}.webp'`)).toBe(false);
    const extra = ['app/api/search/route.ts', 'src/lib/voice/sarah-kb.ts'];
    const paths = [...copyFiles().map((f) => f.path), ...extra];
    const linking = paths.filter((p) => OLD_LINK.test(readFileSync(join(ROOT, p), 'utf8')));
    expect(linking).toEqual([]);
  });

  it('links to a real page for every city it lists', () => {
    const page = readFileSync(join(ROOT, 'app/services/fire-damage/page.tsx'), 'utf8');
    const cities = [...page.matchAll(/'(\/fire-damage-restoration-[a-z-]+)'/g)].map((m) => m[1]);
    expect(cities.length).toBeGreaterThan(10);
    expect(cities.filter((c) => !existsSync(join(ROOT, 'app', c, 'page.tsx')))).toEqual([]);
  });
});
