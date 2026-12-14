import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const HERE = dirname(fileURLToPath(import.meta.url));

/** The modules a file imports by name, statically: `import … from`, `import '…'` and `export … from`. */
function staticImports(source: string): string[] {
  const names: string[] = [];
  for (const match of source.matchAll(/(?:^|\n)\s*(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|(?:^|\n)\s*import\s*['"]([^'"]+)['"]/g)) {
    names.push(match[1] ?? match[2]);
  }
  return names;
}

/** The file a relative import points at. */
function fileOf(from: string, name: string): string | undefined {
  const base = resolve(dirname(from), name);
  return [base, `${base}.tsx`, `${base}.ts`, `${base}/index.tsx`, `${base}/index.ts`].find((path) => existsSync(path) && !path.endsWith('/'));
}

/** Every file the layout reaches through static imports of the project's own files, with what each one imports. */
function reachedFrom(entry: string): Map<string, string[]> {
  const reached = new Map<string, string[]>();
  const waiting = [entry];
  while (waiting.length > 0) {
    const file = waiting.pop()!;
    if (reached.has(file) || !/\.tsx?$/.test(file)) {
      continue;
    }
    const names = staticImports(readFileSync(file, 'utf8'));
    reached.set(file, names);
    for (const name of names.filter((imported) => imported.startsWith('.'))) {
      const next = fileOf(file, name);
      if (next) {
        waiting.push(next);
      }
    }
  }
  return reached;
}

describe('the root layout', () => {
  it('does not bring the chart library to every page: nothing it imports, near or far, imports recharts', () => {
    const reached = reachedFrom(resolve(HERE, 'layout.tsx'));

    expect(reached.size).toBeGreaterThan(3);
    const withCharts = [...reached].filter(([, names]) => names.some((name) => name === 'recharts' || name.startsWith('recharts/'))).map(([file]) => file.slice(HERE.length - 3));
    expect(withCharts).toEqual([]);
  });
});
