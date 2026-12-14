import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { SCENE_CONTENT } from './scene-content';

const SUBPAGES = [
  'animal-waste',
  'blood-cleanup',
  'bodily-fluids',
  'crime-scene-cleanup',
  'drug-lab-cleanup',
  'hoarding-cleanup',
  'infectious-disease',
  'sharps-disposal',
  'suicide-cleanup',
  'unattended-death',
];

function readPage(slug: string): string {
  return readFileSync(path.join(process.cwd(), 'app/services/biohazard-cleaning', slug, 'page.tsx'), 'utf8');
}

describe('biohazard sub-pages are not templated', () => {
  it('has content for exactly the ten sub-pages', () => {
    expect(SCENE_CONTENT.map((s) => s.slug).sort()).toEqual([...SUBPAGES].sort());
  });

  it('gives every page a unique title and a unique description', () => {
    const titles = SCENE_CONTENT.map((s) => s.title.toLowerCase());
    const descriptions = SCENE_CONTENT.map((s) => s.description.toLowerCase());
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it('gives every page a unique opening paragraph and hero subtitle', () => {
    const openings = SCENE_CONTENT.map((s) => s.intro[0]);
    const subtitles = SCENE_CONTENT.map((s) => s.heroSubtitle);
    expect(new Set(openings).size).toBe(openings.length);
    expect(new Set(subtitles).size).toBe(subtitles.length);
  });

  it('keeps titles and descriptions within search display limits', () => {
    for (const s of SCENE_CONTENT) {
      expect(s.title.length).toBeLessThanOrEqual(60);
      expect(s.description.length).toBeGreaterThan(80);
      expect(s.description.length).toBeLessThanOrEqual(175);
    }
  });

  it('has none of the old template phrasing in titles or descriptions', () => {
    for (const s of SCENE_CONTENT) {
      expect(`${s.title} ${s.description}`).not.toMatch(/services services|across Australia\. 24\/7 emergency response for/i);
    }
  });

  it('wires every page file to the shared content, not its own copy', () => {
    for (const slug of SUBPAGES) {
      const src = readPage(slug);
      expect(src).toContain(`getSceneContent('${slug}')`);
      expect(src).toContain(`getBioSceneSections('${slug}')`);
      expect(src).not.toContain('getServiceChildSections');
    }
  });
});
