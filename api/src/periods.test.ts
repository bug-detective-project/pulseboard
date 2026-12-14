import { describe, expect, it } from 'vitest';
import { lastDays, monthPeriod, yearToDate } from './periods';

describe('the periods', () => {
  it('30 days end today and include it', () => {
    expect(lastDays(30, '2026-12-15')).toEqual({ from: '2026-11-16', to: '2026-12-15', previousFrom: '2026-10-17', previousTo: '2026-11-15' });
    expect(lastDays(7, '2026-12-15')).toEqual({ from: '2026-12-09', to: '2026-12-15', previousFrom: '2026-12-02', previousTo: '2026-12-08' });
  });

  it('a month is the whole calendar month', () => {
    expect(monthPeriod('2026-11')).toEqual({ from: '2026-11-01', to: '2026-11-30' });
    expect(monthPeriod('2026-12')).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(monthPeriod('2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
  });

  it('the year to date starts on January 1', () => {
    expect(yearToDate('2026-12-15')).toEqual({ from: '2026-01-01', to: '2026-12-15' });
  });
});
