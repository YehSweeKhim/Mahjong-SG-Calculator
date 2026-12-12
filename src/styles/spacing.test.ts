// @vitest-environment node
import { describe, expect, it } from 'vitest';
import * as surfaces from '@/lib/surfaces';

// Spacing and surfaces, the same way as the type scale and the colours: one scale, and shared roles built from it.
//   Tailwind's spacing is one theme variable times a number (p-3.5 is 14px), so a space is a step of it, never a typed px.
//   Panels, rows and recessed blocks are defined once in lib/surfaces.ts, so every screen's panel is the same panel.
const sources = import.meta.glob(['../**/*.{ts,tsx}', '!../**/*.test.{ts,tsx}', '!../test/**'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

const SPACING =
  /(?<![\w-])-?(?:p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y|inset|inset-x|inset-y|top|bottom|left|right|scroll-mt|scroll-mb)-\[-?[\d.]+px\]/g;

const found = (pattern: RegExp, allow: (file: string) => boolean = () => false) =>
  Object.entries(sources)
    .filter(([file]) => !allow(file))
    .flatMap(([file, text]) => [...String(text).matchAll(pattern)].map((m) => `${file.replace('../', '')}: ${m[0]}`));

describe('Spacing is a step of the scale', () => {
  it('has no typed px in a margin, padding, gap or offset: 3px is 0.75, 14px is 3.5', () => {
    expect(found(SPACING)).toEqual([]);
  });
});

describe('Surfaces are defined once', () => {
  it('has the panel, the recessed block and the red packet look as roles', () => {
    expect(Object.keys(surfaces).sort()).toEqual(['INSET', 'INSET_TABLE', 'PANEL', 'PANEL_PADDING', 'RED_PACKET']);
  });

  it('makes a panel one shape on every screen, with a smaller corner on a phone', () => {
    expect(surfaces.PANEL).toContain('rounded-panel');
    expect(surfaces.PANEL).toContain('max-tablet:rounded-panel-compact');
    expect(surfaces.PANEL).toContain('shadow-surface');
    expect(surfaces.PANEL_PADDING).toContain('max-tablet:px-3.5');
  });

  it('writes no panel or recessed block by hand: use PANEL, INSET and INSET_TABLE', () => {
    const own = (file: string) => file.endsWith('lib/surfaces.ts') || file.endsWith('lib/tokens.ts');
    expect(found(/rounded-panel(?!-)|rounded-\[20px\]|rounded-card bg-muted/g, own)).toEqual([]);
  });
});
