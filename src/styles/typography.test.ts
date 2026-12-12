// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GROUP_TITLE, HINT, ITEM_TEXT, ITEM_TITLE, PANEL_TITLE } from '@/lib/typography';
import { RADII, SHADOWS, TEXT_SIZES } from '@/lib/tokens';

// One design system, in the same three layers as the colours (see colours.test.ts):
//   palette.css  the raw values: --font-size-* sizes, --border-radius-* corners
//   theme.css    the roles Tailwind turns into classes: text-body, rounded-box, each size with its line height
//   typography.ts  the shared text roles built from them (an item's title, a hint)
// Every size and corner used anywhere has to be a step of it; sources are read as text, so a class added anywhere is checked.
const sources = import.meta.glob(['../**/*.{ts,tsx}', '!../**/*.test.{ts,tsx}', '!../test/**'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

// Stylesheets are blanked out in these tests, so they are read from disk
const readCss = (name: string): string => String(readFileSync(new URL(`./${name}`, import.meta.url), 'utf8'));
const palette = readCss('palette.css');
const theme = readCss('theme.css');

// Sizes that sit outside the scale on purpose: the brand, a crash screen, big figures, and labels that live inside a tile
// or on a small coin, where there is no room for a scale step
const OFF_SCALE_ON_PURPOSE = new Set(['8.5', '9', '9.5', '10', '10.5', '18', '21', '22', '28']);

const findings = (pattern: RegExp, allowed: (value: string) => boolean) =>
  Object.entries(sources).flatMap(([file, text]) =>
    [...String(text).matchAll(pattern)].filter((m) => !allowed(m[1] as string)).map((m) => `${file.replace('../', '')}: ${m[0]}`),
  );

describe('The type scale: raw values in palette.css', () => {
  const sizes = Object.fromEntries([...palette.matchAll(/--font-size-(\w+): (\d+)px;/g)].map((m) => [m[1], Number(m[2])]));

  it('has seven steps, each larger than the one before', () => {
    expect(sizes).toEqual({ caption: 12, small: 13, body: 14, label: 15, lead: 16, title: 17, heading: 19 });
  });

  it('is the list class merging knows, so no step is mistaken for a colour and dropped', () => {
    expect(Object.keys(sizes)).toEqual([...TEXT_SIZES]);
  });
});

describe('The type scale: roles in theme.css', () => {
  it('turns each step into a class, pointing at the palette and not repeating its px', () => {
    for (const name of TEXT_SIZES) expect(theme, name).toContain(`--text-${name}: var(--font-size-${name});`);
    expect(theme).not.toMatch(/--text-\w+: \d/);
  });

  it('gives each step its own line height, so a role never has to repeat one', () => {
    const heights = Object.fromEntries([...theme.matchAll(/--text-(\w+)--line-height: ([\d.]+);/g)].map((m) => [m[1], Number(m[2])]));
    expect(Object.keys(heights)).toEqual([...TEXT_SIZES]);
    // short lines (titles) sit tight, running text opens up
    expect(heights.heading).toBeLessThan(heights.body!);
    expect(heights.title).toBeLessThan(heights.body!);
  });

  it('removes Tailwind’s own sizes, so text-sm and text-xl can’t be used by mistake', () => {
    expect(theme).toMatch(/--text-\*: initial;/);
  });

  it('keeps raw values out of the mapping: no static theme of literals', () => {
    expect(theme).not.toMatch(/@theme static/);
  });
});

describe('Using the scale', () => {
  it('leaves no px size outside it in a class', () => {
    expect(findings(/text-\[(\d+(?:\.\d+)?)px\]/g, (size) => OFF_SCALE_ON_PURPOSE.has(size))).toEqual([]);
  });

  it('leaves no half-pixel sizes: 12.5, 13.5 and 14.5 are 12, 13 and 14', () => {
    expect(findings(/text-\[(\d+\.5)px\]/g, (size) => size === '8.5' || size === '9.5' || size === '10.5')).toEqual([]);
  });

  it('is used by the stylesheets too: the payout card takes its sizes from the palette, except its big figures', () => {
    const payout = readCss('payout-card.css');
    expect([...payout.matchAll(/font-size: (\d+(?:\.\d+)?)px/g)].map((m) => Number(m[1])).filter((px) => px < 100)).toEqual([]);
    expect(payout).toMatch(/font-size: var\(--font-size-small\)/);
  });

  it('builds every shared text role from steps of the scale', () => {
    for (const role of [ITEM_TITLE, ITEM_TEXT, PANEL_TITLE, GROUP_TITLE, HINT]) {
      const sizeClass = role
        .match(/\btext-(\w+)\b/g)
        ?.map((c) => c.slice(5))
        .filter((c) => (TEXT_SIZES as readonly string[]).includes(c));
      expect(sizeClass, role).toHaveLength(1);
      // the size brings its line height; a role doesn't set its own
      expect(role).not.toMatch(/leading-\[/);
    }
  });
});

describe('The token lists class merging uses (lib/tokens.ts) match the theme', () => {
  const names = (prefix: string) =>
    [...theme.matchAll(new RegExp(`--${prefix}-([\\w-]+):`, 'g'))].flatMap((m) => (m[1] && !m[1].includes('--') ? [m[1]] : []));

  it('has every text size, and no other', () => {
    expect(names('text').filter((n) => !n.endsWith('line-height'))).toEqual([...TEXT_SIZES]);
  });

  it('has every corner, and no other', () => {
    expect(names('radius').sort()).toEqual([...RADII].sort());
  });

  it('has every named shadow, and no other', () => {
    expect(names('shadow').sort()).toEqual([...SHADOWS].sort());
  });
});

describe('Corners: raw values in palette.css, roles in theme.css', () => {
  it('has four corners, from panel down to chip', () => {
    const radii = Object.fromEntries([...palette.matchAll(/--border-radius-(\w+): (\d+)px;/g)].map((m) => [m[1], Number(m[2])]));
    expect(radii).toEqual({ lg: 24, md: 16, sm: 12, xs: 8 });
  });

  it('names the two small ones, box and chip, from the palette', () => {
    expect(theme).toContain('--radius-box: var(--border-radius-sm);');
    expect(theme).toContain('--radius-chip: var(--border-radius-xs);');
    expect(theme).not.toMatch(/--radius-(box|chip): \d/);
  });

  it('uses them, and no typed radius at all: a corner is rounded-panel, -card, -box, -chip, or Tailwind’s own -sm and -xs for a detail', () => {
    expect(findings(/rounded(?:-[a-z]+)?-\[(\d+(?:\.\d+)?)px\]/g, () => false)).toEqual([]);
  });
});
