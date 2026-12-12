// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// One colour system, in the same layers as the type scale:
//   palette.css  the raw colours, and shadows built from them (the only place a colour is written out)
//   theme.css    the roles Tailwind turns into classes: bg-card, text-cream, shadow-raised
//   components   use roles only: a colour with transparency is bg-foreground/7, a shadow is shadow-raised
const sources = import.meta.glob<string>(['../**/*.{ts,tsx}', '!../**/*.test.{ts,tsx}', '!../test/**'], {
  query: '?raw',
  import: 'default',
  eager: true,
});
const readCss = (name: string): string => String(readFileSync(new URL(`./${name}`, import.meta.url), 'utf8'));

/** Drawings with colours of their own, which no other part of the app shares: the logo and the Compass needle */
const ARTWORK = ['../components/icons.tsx', '../features/calculator/build-hand/compass/Compass.tsx'];

/** Stylesheets that draw a physical object (the dial, the red packet, tile faces, the flying tiles): their own shades live there */
const MATERIAL = ['compass.css', 'payout-card.css', 'tiles.css', 'table-pill.css', 'motion.css'];
/** The loading screen's stylesheet runs before the app (and so before the palette) exists: it writes its colours out as fallbacks */
const STANDALONE = ['flipped-table.css'];
const STYLESHEETS = ['app.css', 'base.css', 'chinese.css', 'layout.css', 'overrides.css', 'theme.css', ...MATERIAL, ...STANDALONE];

// hex codes (3, 4, 6 or 8 digits, even when an underscore or percentage follows) and rgb/hsl functions
const RAW_COLOUR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![0-9a-f])|\b(?:rgba?|hsla?)\([^)]*\)/gi;

const palette = readCss('palette.css');
const named = [...palette.matchAll(/--([\w-]+): (#[0-9a-f]{6});/gi)].map(([, name, hex]) => ({
  name: name as string,
  hex: (hex as string).toLowerCase(),
}));
const rgbOf = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

describe('Colours are named in one place', () => {
  it('no component types a colour of its own: use a role (bg-card), an opacity (bg-foreground/7) or a shadow token (shadow-raised)', () => {
    const typed = Object.entries(sources)
      .filter(([file]) => !ARTWORK.includes(file))
      .flatMap(([file, code]) => [...code.matchAll(RAW_COLOUR)].map((match) => `${file}: ${match[0]}`));

    expect(typed).toEqual([]);
  });

  it('the plain stylesheets (layout, base, theme) have none either', () => {
    const typed = ['base.css', 'chinese.css', 'layout.css', 'overrides.css', 'theme.css', 'app.css'].flatMap((file) =>
      [...readCss(file).matchAll(RAW_COLOUR)].map((match) => `${file}: ${match[0]}`),
    );

    expect(typed).toEqual([]);
  });

  it('a stylesheet that draws an object may have its own shades, but not a copy of a palette colour', () => {
    const copies = MATERIAL.flatMap((file) => {
      const css = readCss(file);
      const hexes = [...css.matchAll(/#[0-9a-f]{6}(?![0-9a-f])/gi)].flatMap(([hex]) =>
        named.filter((c) => c.hex === hex.toLowerCase()).map((c) => `${file}: ${hex} is --${c.name}`),
      );
      const rgbas = [...css.matchAll(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)/g)].flatMap(([whole, r, g, b]) =>
        named.filter((c) => rgbOf(c.hex).join() === [r, g, b].join()).map((c) => `${file}: ${whole}) is --${c.name}`),
      );
      return [...hexes, ...rgbas];
    });

    expect(copies).toEqual([]);
  });

  it('knows every stylesheet, so a new one has to be put in a group', () => {
    // a new .css file must be added to STYLESHEETS above, as plain or as a material
    const imported = [...readCss('app.css').matchAll(/@import '\.\/([\w-]+\.css)'/g)].map((m) => m[1] as string);
    const known = new Set([...STYLESHEETS, 'palette.css', 'theme.css']);
    expect(imported.filter((file) => !known.has(file))).toEqual([]);
  });
});
