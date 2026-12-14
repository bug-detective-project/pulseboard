import { REGIONS } from './regions';

/** The parameters of a page's address: what Next.js hands a page, or the browser's search params. */
export type SearchInput = URLSearchParams | Record<string, string | string[] | undefined>;

export interface PageParams {
  /** Every region when undefined. */
  regionId?: number;
  days: 7 | 30 | 90;
  /** A month (2026-11), ytd or all; undefined lets the API pick the month before the app's month. */
  period?: string;
}

const DAYS = [7, 30, 90] as const;
const PERIOD = /^(\d{4}-(0[1-9]|1[0-2])|ytd|all)$/;

/** The first value of a parameter. */
export function param(input: SearchInput, name: string): string | undefined {
  if (input instanceof URLSearchParams) {
    return input.get(name) ?? undefined;
  }
  const value = input[name];
  return Array.isArray(value) ? value[0] : value;
}

/** The region, the days and the period of the address; a value the app does not know is left out. */
export function readParams(input: SearchInput): PageParams {
  const region = Number(param(input, 'region'));
  const days = DAYS.find((option) => String(option) === param(input, 'days'));
  const period = param(input, 'period');
  return {
    regionId: REGIONS.some((known) => known.id === region) ? region : undefined,
    days: days ?? 30,
    period: period && PERIOD.test(period) ? period : undefined,
  };
}
