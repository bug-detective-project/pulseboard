import { describe, expect, it } from 'vitest';
import { addDays, dayOf, endOfDay, monthOf, startOfDay, today } from './clock';

const HOUR_MS = 60 * 60 * 1000;

describe('the clock', () => {
  it('is December 15, 2026 unless PULSEBOARD_TODAY says another day', () => {
    expect(today({})).toBe('2026-12-15');
    expect(today({ PULSEBOARD_TODAY: '2026-11-30' })).toBe('2026-11-30');
    expect(today({ PULSEBOARD_TODAY: 'next tuesday' })).toBe('2026-12-15');
  });

  it('puts 11:30 PM of Portland on the same day', () => {
    expect(dayOf(new Date('2026-12-01T07:30:00Z'))).toBe('2026-11-30');
    expect(dayOf(new Date('2026-12-01T08:00:00Z'))).toBe('2026-12-01');
  });

  it('gives the instants a day starts and ends at in Portland', () => {
    expect(startOfDay('2026-12-15').toISOString()).toBe('2026-12-15T08:00:00.000Z');
    expect(endOfDay('2026-12-15').toISOString()).toBe('2026-12-16T08:00:00.000Z');
    // Summer time: seven hours behind UTC.
    expect(startOfDay('2026-07-04').toISOString()).toBe('2026-07-04T07:00:00.000Z');
    // The clocks go back on Sunday, November 1, 2026: that day has 25 hours.
    expect(endOfDay('2026-11-01').getTime() - startOfDay('2026-11-01').getTime()).toBe(25 * HOUR_MS);
  });

  it('moves by days across months and years, and names the month of a day', () => {
    expect(addDays('2026-12-15', -29)).toBe('2026-11-16');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(monthOf('2026-12-15')).toBe('2026-12');
  });
});
