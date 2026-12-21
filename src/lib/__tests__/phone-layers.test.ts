import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const root = process.cwd();
const sheets = [
  ...readFileSync(path.join(root, 'app/layout.tsx'), 'utf8').matchAll(/import '([^']+\.css)'/g),
].map(([, file]) =>
  path.join(root, file.startsWith('@/') ? file.replace('@/', 'src/') : path.join('app', file)),
);

// `.absolute` places a layer inside its own box. A sheet that made it `fixed` on phones stretched the background of the
// contact form's button over the whole page, so nothing on the page could be tapped.
describe('phone styles', () => {
  it('reads the style sheets every page loads', () => {
    expect(sheets.length).toBeGreaterThan(1);
  });

  it.each(sheets)('%s never moves an `absolute` layer out of its box', (sheet) => {
    const css = readFileSync(sheet, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const moved = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter(
        ([, selectors, body]) =>
          selectors.split(',').some((s) => s.trim() === '.absolute') && /position\s*:/.test(body),
      )
      .map(([, selectors]) => selectors.trim());
    expect(moved).toEqual([]);
  });

  // A full-width rule for every button stretched "show password" over the whole password box.
  it.each(sheets)('%s never stretches a button that sits inside a box', (sheet) => {
    const css = readFileSync(sheet, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const stretched = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter(
        ([, selectors, body]) =>
          selectors.split(',').some((s) => s.trim() === 'button') &&
          /(^|[;\s])width\s*:\s*100%/.test(body),
      )
      .map(([, selectors]) => selectors.trim());
    expect(stretched).toEqual([]);
  });
});
