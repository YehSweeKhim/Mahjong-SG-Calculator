// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Stylesheets aren't loaded in these tests, so a class renamed in the CSS but not in the component (or the other way
// round) would pass every test and look broken on screen. This catches the half that can be seen from here: a class
// the CSS defines that no code uses.
const root = join(process.cwd(), 'src');
const stylesDir = join(root, 'styles');

const read = (path: string) => readFileSync(path, 'utf8');
const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });

const code =
  walk(root)
    .filter((file) => /\.(ts|tsx)$/.test(file) && !/\.test\./.test(file))
    .map(read)
    .join('\n') + read(join(root, '..', 'index.html'));

/** Classes a stylesheet defines: its selectors, without comments, imports and urls */
function definedClasses(css: string): string[] {
  const bare = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@import[^;]*;/g, '')
    .replace(/url\([^)]*\)/g, '');
  return [...new Set([...bare.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1] as string))];
}

/** A class built in code as `${prefix}${something}` can't be found by name: these prefixes are */
const BUILT_IN_CODE = ['seat-'];

describe('Every class the stylesheets define is used by the code', () => {
  it.each(readdirSync(stylesDir).filter((file) => file.endsWith('.css')))('%s', (file) => {
    const unused = definedClasses(read(join(stylesDir, file))).filter(
      (name) => !code.includes(name) && !BUILT_IN_CODE.some((prefix) => name.startsWith(prefix) && code.includes(`${prefix}\${`)),
    );

    expect(unused).toEqual([]);
  });
});
