/**
 * Guard test: no page on a light template sets text too pale to read.
 *
 * DR-1042: page bodies written for a dark background were moved onto templates
 * that draw sections on white or light grey. White text on white hid the city
 * names on /pricing, the facts on /facts and most of a case study.
 *
 * The test reads each page that uses one of the templates, finds every element
 * that sets its own text colour, and works out the contrast with the nearest
 * background set in the same file (or the template's light grey).
 *
 * Under 3 to 1 fails. That is the WCAG AA minimum for large text, so this
 * catches text that cannot be read. It is not a full 4.5 to 1 check.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import colors from 'tailwindcss/colors';
import ts from 'typescript';
import { describe, it, expect } from 'vitest';

const ROOT = join(__dirname, '..', '..', '..');
const TEMPLATE = /\bAg(Content|Guide|FAQ|Legal|Pricing)PageTemplate\b/;

// The template's named colours, read from the design system: --ag-primary-blue is #0F2942.
const TOKENS = new Map(
  [
    ...readFileSync(join(ROOT, 'src/styles/antigravity-design-system.css'), 'utf8').matchAll(
      /(--ag-[a-z-]+):\s*(#[0-9a-f]{6})\s*;/gi,
    ),
  ].map((m) => [m[1], m[2]]),
);
const LIGHT = TOKENS.get('--ag-background-light')!; // the darker of the two light backgrounds
const DARK = TOKENS.get('--ag-primary-blue')!; // used by background: 'dark'
const WHITE = TOKENS.get('--ag-surface-white')!; // .ag-prose--dark text
const MINIMUM = 3;

// .ag-prose sets the colour of these tags and beats a Tailwind class on them.
// An inline style still wins, so only classes are skipped. In a dark section the template
// sets these tags white, so a white card placed there would hide them.
const SET_BY_TEMPLATE = new Set(['a', 'Link', 'p', 'li', 'h2', 'h3', 'h4', 'td']);

function luminance(hex: string): number {
  const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex;
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(full.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** What the eye sees when a part see-through colour is drawn on a solid one. */
function blend(colour: string, behind: string, opacity: number): string {
  const parts = (hex: string) => {
    const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex;
    return [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16));
  };
  const under = parts(behind);
  const mixed = parts(colour).map((v, i) => Math.round(v * opacity + under[i] * (1 - opacity)));
  return `#${mixed.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** The colour a name such as gray-300, [#fff] or [color:var(--ag-text-muted)] stands for. */
function namedColour(name: string): string | undefined {
  const own = /^\[(?:color:)?(.+)\]$/.exec(name);
  if (own) return solid(own[1]);
  const match = /^([a-z]+)(?:-(\d+))?$/.exec(name);
  const entry = match && (colors as unknown as Record<string, unknown>)[match[1]];
  const value = match?.[2] ? (entry as Record<string, string> | undefined)?.[match[2]] : entry;
  return typeof value === 'string' && value.startsWith('#') ? value : undefined;
}

/**
 * The colour a class such as text-gray-300, text-white/90 or bg-[#0369A1] sets, ignoring
 * hover: and friends. Part see-through text is mixed with what is behind it. A part
 * see-through background is skipped, as an inline one is.
 */
function classColour(classes: string, kind: 'text' | 'bg', behind?: string): string | undefined {
  for (const name of classes.split(/\s+/)) {
    const match = new RegExp(`^${kind}-([^/]+)(?:/(?:(\\d+)|\\[([\\d.]+)(%?)\\]))?$`).exec(name);
    const colour = match && namedColour(match[1]);
    if (!colour) continue;
    const opacity = match[2]
      ? Number(match[2]) / 100
      : Number(match[3] ?? 1) / (match[4] ? 100 : 1);
    if (opacity >= 1) return colour;
    if (behind) return blend(colour, behind, opacity);
  }
  return undefined;
}

function literal(node: ts.Node | undefined): string | undefined {
  return node && ts.isStringLiteralLike(node) ? node.text : undefined;
}

function property(object: ts.ObjectLiteralExpression, name: string): string | undefined {
  for (const p of object.properties) {
    if (ts.isPropertyAssignment(p) && p.name.getText() === name) {
      return literal(ts.isAsExpression(p.initializer) ? p.initializer.expression : p.initializer);
    }
  }
  return undefined;
}

/** A hex colour or a named template colour. Anything see-through or worked out later is undefined. */
function solid(value: string | undefined): string | undefined {
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value ?? '')) return value;
  return TOKENS.get(/^var\((--ag-[a-z-]+)\)$/.exec(value ?? '')?.[1] ?? '');
}

function paleText(source: string, name = 'page.tsx'): string[] {
  const file = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];

  function visit(node: ts.Node, background: string, inDark: boolean): void {
    let behind = background;
    let dark = inDark;

    if (ts.isObjectLiteralExpression(node) && property(node, 'background') === 'dark') {
      behind = DARK;
      dark = true;
    }

    // A self-closing element, such as an icon, holds no text.
    if (ts.isJsxElement(node)) {
      const { classes, style } = attributes(node.openingElement);
      behind = ownBackground(classes, style) ?? behind;
      const tag = node.openingElement.tagName.getText();
      const inline = solid(style && property(style, 'color'));
      const fromTemplate = dark ? WHITE : undefined;
      const colour =
        inline ?? (SET_BY_TEMPLATE.has(tag) ? fromTemplate : classColour(classes, 'text', behind));
      if (colour && contrast(colour, behind) < MINIMUM) {
        const line = file.getLineAndCharacterOfPosition(node.getStart()).line + 1;
        found.push(
          `${name}:${line} <${tag}> ${colour} is ${contrast(colour, behind).toFixed(2)} to 1`,
        );
      }
    }
    ts.forEachChild(node, (child) => visit(child, behind, dark));
  }

  visit(file, LIGHT, false);
  return found;
}

function attributes(node: ts.JsxOpeningElement) {
  let classes = '';
  let style: ts.ObjectLiteralExpression | undefined;
  for (const a of node.attributes.properties) {
    if (!ts.isJsxAttribute(a) || !a.initializer) continue;
    const value = ts.isJsxExpression(a.initializer) ? a.initializer.expression : a.initializer;
    if (a.name.getText() === 'className') classes = literal(value) ?? '';
    if (a.name.getText() === 'style' && value && ts.isObjectLiteralExpression(value)) style = value;
  }
  return { classes, style };
}

/** A solid background set on this element. See-through ones are skipped. */
function ownBackground(classes: string, style?: ts.ObjectLiteralExpression): string | undefined {
  const inline = style && (property(style, 'background') ?? property(style, 'backgroundColor'));
  return solid(inline) ?? classColour(classes, 'bg');
}

function pages(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) pages(full, out);
    else if (name.endsWith('.tsx') && TEMPLATE.test(readFileSync(full, 'utf8'))) out.push(full);
  }
  return out;
}

describe('text on light template pages', () => {
  it('finds pale text and leaves readable text alone', () => {
    const body = (jsx: string, extra = '') =>
      paleText(`const page = { sections: [{ ${extra} body: (${jsx}) }] };`).length;

    expect(body('<span className="text-white">Sydney</span>')).toBe(1);
    expect(body('<div className="text-gray-300">Text</div>')).toBe(1);
    expect(body(`<strong style={{ color: '#fff' }}>Text</strong>`)).toBe(1);
    expect(body(`<p style={{ color: '#93c5fd' }}>Text</p>`)).toBe(1);
    expect(body('<b className="text-[color:var(--ag-surface-white)]">Text</b>')).toBe(1);
    expect(
      body(
        `<div style={{ background: 'rgba(255,255,255,0.03)' }}><b className="text-white">x</b></div>`,
      ),
    ).toBe(1);

    expect(
      body(`<b style={{ background: '#0369A1', color: 'var(--ag-primary-blue)' }}>1</b>`),
    ).toBe(1);

    expect(body('<b className="text-[#fff]">Text</b>')).toBe(1);
    expect(body('<b className="text-[color:#FFFFFF]">Text</b>')).toBe(1);
    expect(body('<b className="text-white/90">Text</b>')).toBe(1);
    expect(body('<b className="text-black/10">Text</b>')).toBe(1);
    expect(body('<b className="text-black/[0.1]">Text</b>')).toBe(1);
    expect(body('<b className="text-black/[10%]">Text</b>')).toBe(1);
    const dark = `background: 'dark' as const,`;
    expect(body('<div className="bg-white"><p>White on white</p></div>', dark)).toBe(1);
    expect(body('<a className="bg-[#fff]">White on white</a>', dark)).toBe(1);

    expect(body('<b className="text-[#111]">Text</b>')).toBe(0);
    expect(body('<b className="text-black/90">Text</b>')).toBe(0);
    expect(body('<b className="text-[14px]">A size, not a colour</b>')).toBe(0);
    expect(body('<b className="bg-[#0369A1] text-white">Text</b>')).toBe(0);
    expect(body('<b className="text-white/90">Text</b>', dark)).toBe(0);
    expect(body('<p>White on dark blue</p>', dark)).toBe(0);
    expect(body(`<p className="bg-white" style={{ color: '#111' }}>Text</p>`, dark)).toBe(0);
    expect(body('<span className="text-gray-700">Text</span>')).toBe(0);
    expect(body('<span className="text-[color:var(--ag-text-muted)]">Text</span>')).toBe(0);
    expect(body(`<b style={{ color: 'var(--ag-primary-blue)' }}>Text</b>`)).toBe(0);
    expect(body('<p className="text-gray-300">The template sets this colour</p>')).toBe(0);
    expect(body('<span className="text-gray-700 hover:text-white">Text</span>')).toBe(0);
    expect(body('<button className="bg-blue-600 text-white">Go</button>')).toBe(0);
    expect(
      body(`<div style={{ background: '#0369A1' }}><b style={{ color: '#fff' }}>1</b></div>`),
    ).toBe(0);
    expect(body('<span className="text-white">Text</span>', `background: 'dark' as const,`)).toBe(
      0,
    );
    expect(body('<Truck className="text-white" />')).toBe(0);
  });

  it('no page sets text that cannot be read', () => {
    const files = pages(join(ROOT, 'app'));
    // The template pages must really be found, or an empty result means nothing.
    expect(files.length).toBeGreaterThan(400);
    const found = files.flatMap((f) =>
      paleText(readFileSync(f, 'utf8'), relative(ROOT, f).replaceAll('\\', '/')),
    );
    expect(found).toEqual([]);
  }, 120_000); // reads every page file, which is slow on a busy disk
});
