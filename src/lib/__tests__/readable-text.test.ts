import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import tailwind from '../../../tailwind.config';

const root = process.cwd();
const read = (file: string) =>
  readFileSync(path.join(root, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** The sheets every page loads, with the sheets they import. */
function sheets(): string[] {
  const found = [...read('app/layout.tsx').matchAll(/import '@\/([^']+\.css)'/g)].map(
    ([, file]) => `src/${file}`,
  );
  for (const sheet of found) {
    for (const [, file] of read(sheet).matchAll(/@import ['"]\.\/([^'"]+)['"]/g)) {
      found.push(path.posix.join(path.posix.dirname(sheet), file));
    }
  }
  return found;
}

const rules = (sheet: string) =>
  [...read(sheet).matchAll(/([^{};]+)\{([^{}]*)\}/g)].map(([, selectors, body]) => ({
    selectors: selectors.split(',').map((s) => s.trim()),
    body,
  }));

const holdsScreens = (dir: string): boolean =>
  readdirSync(path.join(root, dir), { withFileTypes: true }).some((entry) =>
    entry.isDirectory() ? holdsScreens(path.join(dir, entry.name)) : entry.name.endsWith('.tsx'),
  );

// The contact form was white text on a white page, and an answer typed on the booking form could not be seen.
describe('text can be read on every page', () => {
  it.each(['app', 'src/components'])('makes the styles for the classes used in %s', (dir) => {
    expect(holdsScreens(dir)).toBe(true);
    const globs = tailwind.content as string[];
    expect(globs.some((glob) => glob.startsWith(`./${dir}/**/`))).toBe(true);
  });

  it('follows the sheets that a sheet imports', () => {
    expect(sheets()).toContain('src/styles/ui-fixes.css');
  });

  it.each(sheets())('%s leaves the colours of a box to its own page', (sheet) => {
    const coloured = rules(sheet)
      .filter(
        ({ selectors, body }) =>
          selectors.some((s) =>
            /^(input(\[type="\w+"\])?|textarea|select)(:hover|::placeholder)?$/.test(s),
          ) && /(^|[;\s])(color|background|background-color)\s*:/.test(body),
      )
      .map(({ selectors }) => selectors[0]);
    expect(coloured).toEqual([]);
  });

  it.each(sheets())('%s never paints a blurred panel another colour', (sheet) => {
    const painted = rules(sheet)
      .filter(
        ({ selectors, body }) =>
          selectors.some((s) => s.startsWith('.backdrop-blur')) &&
          /(^|[;\s])background(-color)?\s*:/.test(body),
      )
      .map(({ selectors }) => selectors[0]);
    expect(painted).toEqual([]);
  });
});
