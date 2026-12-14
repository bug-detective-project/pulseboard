import { Segmented } from '../ui/Segmented';

const PERIODS = ['7', '30', '90'] as const;

/** The address of the overview for a period and a region. */
export function overviewHref(days: number, region?: number): string {
  return `/?days=${days}${region ? `&region=${region}` : ''}`;
}

/** The last 7, 30 or 90 days, as links: the period lives in the address. */
export function PeriodTabs({ days, region }: { days: number; region?: number }) {
  return <Segmented label="Period" value={String(days)} options={PERIODS.map((period) => ({ value: period, label: `${period} days`, href: overviewHref(Number(period), region) }))} />;
}
