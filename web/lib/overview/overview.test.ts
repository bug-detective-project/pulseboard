import { describe, expect, it } from 'vitest';
import { fillDays } from './fill-days';

describe('the numbers of the overview', () => {
  it('fills every day of the period, with zero where nothing was sold', () => {
    const days = fillDays(
      [
        { day: '2026-11-16', revenueCents: 1000, sales: 2 },
        { day: '2026-11-27', revenueCents: 5000, sales: 3 },
      ],
      '2026-11-16',
      '2026-12-15',
    );

    expect(days).toHaveLength(30);
    expect(days[0]).toEqual({ day: '2026-11-16', revenueCents: 1000, sales: 2 });
    expect(days.find((day) => day.day === '2026-11-26')).toEqual({ day: '2026-11-26', revenueCents: 0, sales: 0 });
    expect(days.at(-1)).toEqual({ day: '2026-12-15', revenueCents: 0, sales: 0 });
  });

  it('keeps the days in order', () => {
    const days = fillDays(
      [
        { day: '2026-12-01', revenueCents: 300, sales: 1 },
        { day: '2026-11-29', revenueCents: 100, sales: 1 },
      ],
      '2026-11-28',
      '2026-12-02',
    );

    expect(days.map((day) => [day.day, day.revenueCents])).toEqual([
      ['2026-11-28', 0],
      ['2026-11-29', 100],
      ['2026-11-30', 0],
      ['2026-12-01', 300],
      ['2026-12-02', 0],
    ]);
  });
});
