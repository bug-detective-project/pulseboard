import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

/** The components and pages of the site, without their tests. */
function sources(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      return sources(path);
    }
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

/** A colour written by hand: #5b6b7d, #fff, rgb(…), rgba(…). */
const COLOUR = /#[0-9a-fA-F]{3,8}\b|\brgba?\(/;

/** The code of a line without its comment: a colour named in a comment ("React error #418") is not one. */
function codeOf(line: string): string {
  const trimmed = line.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
    return '';
  }
  return line.replace(/\s\/\/.*$/, '').replace(/\/\*.*?\*\//g, '');
}

/** The lines of `source` that write a colour by hand, numbered from 1. */
function handWritten(source: string): { line: string; number: number }[] {
  return source
    .split('\n')
    .map((line, index) => ({ line, number: index + 1 }))
    .filter(({ line }) => COLOUR.test(codeOf(line)));
}

describe('the colours of the site', () => {
  it('live in the tokens of globals.css: no component or page writes one by hand', () => {
    const files = [...sources(join(WEB, 'components')), ...sources(join(WEB, 'app'))];

    expect(files.length).toBeGreaterThan(20);
    const written = files.flatMap((file) =>
      handWritten(readFileSync(file, 'utf8')).map(({ line, number }) => `${relative(WEB, file)}:${number} ${line.trim()}`),
    );
    expect(written).toEqual([]);
  });

  it('counts a colour in the code, never one named in a comment', () => {
    const source = [
      '// React error #418: the text of the server and of the browser differ.',
      '/* #fff on #000 was too strong */',
      ' * rgb(0, 0, 0) in a doc comment',
      'const a = 1; // #add is a word here',
      '<p className="text-[#5b6b7d]">',
      "const style = { color: 'rgb(1, 2, 3)' };",
    ].join('\n');

    expect(handWritten(source).map(({ number }) => number)).toEqual([5, 6]);
  });
});
