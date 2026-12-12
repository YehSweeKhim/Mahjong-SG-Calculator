import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WithChinese } from './WithChinese';

// jsdom has no file URLs, so the stylesheet is found from the project root, where the tests run
const chineseCss = readFileSync(join(process.cwd(), 'src/styles/chinese.css'), 'utf8');

describe('WithChinese', () => {
  it('wraps each run of Chinese in the class that lines it up, and marks it as Chinese', () => {
    const { container } = render(
      <p>
        <WithChinese>Men Qing (门清) and Zi Mo (自摸)</WithChinese>
      </p>,
    );

    const runs = [...container.querySelectorAll('.chinese-aligned')];
    expect(runs.map((run) => run.textContent)).toEqual(['门清', '自摸']);
    expect(runs.every((run) => run.getAttribute('lang') === 'zh')).toBe(true);
    expect(container.textContent).toBe('Men Qing (门清) and Zi Mo (自摸)');
  });

  it('leaves plain English alone', () => {
    const { container } = render(
      <p>
        <WithChinese>Ping Hu</WithChinese>
      </p>,
    );

    expect(container.querySelector('.chinese-aligned')).toBeNull();
  });

  it('uses classes the stylesheet defines, so a rename in one place can’t leave the other behind', () => {
    expect(chineseCss).toMatch(/\.chinese-aligned\s*\{/);
    expect(chineseCss).toMatch(/\.chinese-aligned\.chinese-beside-title\s*\{/);
  });
});
