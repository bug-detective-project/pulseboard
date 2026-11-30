'use client';

import { useRouter } from 'next/navigation';
import { monthLabel, monthsBefore } from '../../lib/months';

/** The period of the report: a month, the year to date or all time; it lives in the address. */
export function PeriodPicker({ today, value, region }: { today: string; value: string; region?: number }) {
  const router = useRouter();
  return (
    <label className="inline-flex h-8 items-center rounded-panel border border-border-strong bg-raised px-2 text-muted">
      <span className="sr-only">Period</span>
      <select
        aria-label="Period"
        value={value}
        onChange={(event) => router.push(`/reports?period=${event.target.value}${region ? `&region=${region}` : ''}`)}
        className="h-full border-0 bg-transparent p-0 text-xs font-semibold text-ink"
      >
        {monthsBefore(today).map((month) => (
          <option key={month} value={month}>
            {monthLabel(month)}
          </option>
        ))}
        <option value="ytd">Year to date</option>
        <option value="all">All time</option>
      </select>
    </label>
  );
}
