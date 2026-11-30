import type { ReactNode } from 'react';

/** A row of a ranked list: who or what, how much, and a bar of its size against the largest. */
export function BarRow({ label, value, ratio }: { label: ReactNode; value: string; ratio: number }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 border-b border-border px-3.5 py-2.5 last:border-b-0">
      {label}
      <b className="font-semibold tabular-nums">{value}</b>
      <span className="col-span-full h-[3px] bg-sunken">
        <i className="block h-full bg-chart" style={{ width: `${ratio * 100}%` }} />
      </span>
    </li>
  );
}
