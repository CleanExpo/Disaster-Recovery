import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import path from 'node:path';
import nextConfig from '../../../next.config.mjs';
import sitemap from '../../sitemap';

const CANONICAL = '/services/biohazard-cleaning';
const DUPLICATES = ['/services/biohazard', '/services/biohazard-cleanup'];

describe('biohazard canonical URL', () => {
  it('permanently redirects the duplicate hub URLs to the canonical one', async () => {
    const redirects = await nextConfig.redirects();
    for (const source of DUPLICATES) {
      const rule = redirects.find((r: { source: string }) => r.source === source);
      expect(rule, `redirect for ${source}`).toBeDefined();
      expect(rule.destination).toBe(CANONICAL);
      expect(rule.permanent).toBe(true);
    }
  });

  it('no longer serves a page at the duplicate URLs', () => {
    for (const source of DUPLICATES) {
      expect(existsSync(path.join(process.cwd(), 'app', source, 'page.tsx'))).toBe(false);
    }
  });

  it('keeps the duplicates out of the sitemap and lists the canonical hub and regions', () => {
    const urls = sitemap().map((e) => e.url);
    for (const source of DUPLICATES) {
      expect(urls).not.toContain(`https://disasterrecovery.com.au${source}`);
    }
    for (const p of [CANONICAL, ...['brisbane', 'sunshine-coast', 'toowoomba', 'gold-coast'].map((s) => `${CANONICAL}/${s}`)]) {
      expect(urls).toContain(`https://disasterrecovery.com.au${p}`);
    }
  });

  it('links nowhere in the navigation to the duplicate URLs', async () => {
    const { readFileSync } = await import('node:fs');
    for (const file of [
      'src/config/landing-page-content.ts',
      'src/components/mobile/EnhancedMobileNav.tsx',
      'src/components/NavigationIndicator.tsx',
      'src/components/antigravity/AntigravityQuickAssessment.tsx',
      'src/components/LandingHeader.tsx',
    ]) {
      const src = readFileSync(path.join(process.cwd(), file), 'utf8');
      expect(src, file).not.toMatch(/\/services\/biohazard(-cleanup)?['"]/);
    }
  });
});
