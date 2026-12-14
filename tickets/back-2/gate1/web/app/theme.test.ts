import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const APP = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(APP, 'globals.css'), 'utf8');
const layout = readFileSync(join(APP, 'layout.tsx'), 'utf8');

/** The values of the @theme block, by name without the leading dashes ("color-ink": "#f7f8f8"). */
function theme(): Record<string, string> {
  const block = /@theme\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? '';
  const values: Record<string, string> = {};
  for (const match of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    values[match[1]] = match[2].trim();
  }
  return values;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('the theme', () => {
  it('has the values of the design system', () => {
    const t = theme();
    expect(t['color-surface']).toBe('#010102');
    expect(t['color-raised']).toBe('#0f1011');
    expect(t['color-brand']).toBe('#5e6ad2');
    expect(t['color-chart']).toBe('#3e63a5');
    expect(t['radius-panel']).toBe('12px');
  });

  it('keeps every text colour at 4.5:1 on every surface', () => {
    const t = theme();
    const texts = ['ink', 'soft', 'muted', 'brand-text', 'ok', 'warn', 'danger', 'info'];
    const surfaces = ['surface', 'raised', 'sunken', 'lifted'];
    const faint = texts.flatMap((text) =>
      surfaces.filter((surface) => contrast(t[`color-${text}`], t[`color-${surface}`]) < 4.5).map((surface) => `${text} on ${surface}`));
    expect(faint).toEqual([]);
    expect(contrast(t['color-pop-ink'], t['color-brand'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t['color-pop-ink'], t['color-brand-hover'])).toBeGreaterThanOrEqual(4.5);
  });

  it('loads no font from the web', () => {
    expect(css).not.toContain('fonts.googleapis');
    expect(layout).not.toContain('next/font/google');
    expect(layout).toContain('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2');
    expect(layout).toContain('@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2');
  });

  // A font that swaps in after the first paint re-wraps the text: on a phone the overview's notice
  // grows a line and pushes every panel down. Both fonts are preloaded, and a font that is not ready
  // for the first paint is skipped for that page instead of swapped in.
  it('never swaps a font in after the page is painted', () => {
    expect(css).not.toMatch(/@import '@fontsource/);
    expect(layout).toContain('next/font/local');
    expect(layout.match(/display: 'optional'/g)).toHaveLength(2);
    expect(layout).not.toMatch(/display: '(swap|fallback|block|auto)'/);
  });
});
