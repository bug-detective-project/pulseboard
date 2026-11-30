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

describe('the colours of the site', () => {
  it('live in the tokens of globals.css: no component or page writes one by hand', () => {
    const files = [...sources(join(WEB, 'components')), ...sources(join(WEB, 'app'))];

    expect(files.length).toBeGreaterThan(20);
    const written = files.flatMap((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .map((line, index) => ({ line, at: `${relative(WEB, file)}:${index + 1}` }))
        .filter(({ line }) => COLOUR.test(line))
        .map(({ line, at }) => `${at} ${line.trim()}`),
    );
    expect(written).toEqual([]);
  });
});
