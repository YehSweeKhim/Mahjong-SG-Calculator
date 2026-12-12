// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = String(readFileSync(new URL('./compass.css', import.meta.url), 'utf8'));
const rule = (selector: string) => css.match(new RegExp(`(?:^|\\n)${selector.replace('.', '\\.')} \\{([^}]*)\\}`))?.[1] ?? '';

describe('The compass seats stay centred on their side, however big they grow', () => {
  // `scale` is applied outside `transform`, so a percentage translate in `transform` is scaled with it: a seat grown
  // 1.28× lands about 4px past its mark. Centring with auto margins doesn't move when the seat scales.
  it.each(['.seat-west', '.seat-east', '.seat-south', '.seat-north'])('%s is centred without a percentage translate', (seat) => {
    expect(rule(seat)).not.toMatch(/translate[XY]?\(-?50%/);
    expect(rule(seat)).toMatch(/margin-(inline|block): auto/);
  });

  it('keeps the lift off the dial: translateZ only', () => {
    for (const seat of ['.seat-west', '.seat-east', '.seat-south', '.seat-north'])
      expect(rule(seat)).toMatch(/transform: translateZ\(14px\)/);
  });
});
