import { describe, expect, it } from 'vitest';
import { readParams } from './search-params';

describe('readParams', () => {
  it('has 30 days, every region and the default month when nothing is asked', () => {
    expect(readParams({})).toEqual({ regionId: undefined, days: 30, period: undefined });
  });

  it('reads the region, the days and the period of the address', () => {
    expect(readParams({ region: '2', days: '7', period: '2026-10' })).toEqual({ regionId: 2, days: 7, period: '2026-10' });
    expect(readParams(new URLSearchParams('region=4&days=90&period=ytd'))).toEqual({ regionId: 4, days: 90, period: 'ytd' });
    expect(readParams({ period: 'all' }).period).toBe('all');
  });

  it('falls back to the default for a value it does not know', () => {
    expect(readParams({ region: 'west', days: '14', period: 'last month' })).toEqual({ regionId: undefined, days: 30, period: undefined });
    expect(readParams({ region: '9', days: '0', period: '2026-13' })).toEqual({ regionId: undefined, days: 30, period: undefined });
    expect(readParams({ region: ['2', '3'], days: ['7'] })).toEqual({ regionId: 2, days: 7, period: undefined });
  });
});
