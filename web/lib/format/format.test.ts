import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { formatDay, formatShortDay, formatWhen } from './dates';
import { formatMoney } from './money';
import { plural } from './plural';

describe('the formats of the screens', () => {
  const zone = process.env.TZ;

  afterEach(() => {
    process.env.TZ = zone;
  });

  it('writes money in dollars and cents', () => {
    expect(formatMoney(120_490)).toBe('$1,204.90');
    expect(formatMoney(0)).toBe('$0.00');
    expect(formatMoney(5)).toBe('$0.05');
    expect(formatMoney(4_200_000_000)).toBe('$42,000,000.00');
    expect(formatMoney(-79_400)).toBe('−$794.00');
  });

  it('writes days and instants the American way', () => {
    expect(formatDay('2026-12-15')).toBe('Dec 15, 2026');
    expect(formatShortDay('2026-11-16')).toBe('Nov 16');
    expect(formatWhen('2026-12-15T17:42:00.000Z')).toBe('Dec 15, 2026, 9:42 AM');
  });

  it('formats a time in Portland whatever the time zone of the machine', () => {
    process.env.TZ = 'Asia/Tokyo';
    // 11:30 PM of November 30 in Portland is already December 1 in UTC and in Tokyo.
    expect(formatWhen('2026-12-01T07:30:00.000Z')).toBe('Nov 30, 2026, 11:30 PM');
    expect(formatDay('2026-12-01')).toBe('Dec 1, 2026');
  });

  it('formats in American English whatever the language of the machine', () => {
    // A Node process started in German, in Tokyo, formats with the same functions.
    const script = `
      const { formatMoney } = await import(${JSON.stringify(join(__dirname, 'money.ts'))});
      const { formatDay, formatWhen } = await import(${JSON.stringify(join(__dirname, 'dates.ts'))});
      const { plural } = await import(${JSON.stringify(join(__dirname, 'plural.ts'))});
      console.log(JSON.stringify([formatMoney(120490), formatDay('2026-12-15'), formatWhen('2026-12-15T17:42:00.000Z'), plural(2466, 'sale', 'sales')]));`;
    const child = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
      env: { ...process.env, LANG: 'de_DE.UTF-8', LC_ALL: 'de_DE.UTF-8', TZ: 'Asia/Tokyo' },
      encoding: 'utf8',
    });

    expect(child.stderr).toBe('');
    expect(JSON.parse(child.stdout)).toEqual(['$1,204.90', 'Dec 15, 2026', 'Dec 15, 2026, 9:42 AM', '2,466 sales']);
  });

  it('says 1 item and 0 items', () => {
    expect(plural(1, 'item', 'items')).toBe('1 item');
    expect(plural(0, 'item', 'items')).toBe('0 items');
    expect(plural(12, 'item', 'items')).toBe('12 items');
    expect(plural(10_412, 'sale', 'sales')).toBe('10,412 sales');
  });
});
