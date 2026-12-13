import type { ReactNode } from 'react';

/** A row of a ranked list: who or what, how much, and a bar of its size against the largest. */
export function BarRow({ label, value, ratio }: { label: ReactNode; value: string; ratio: number }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b border-border px-6 py-3.5 last:border-b-0 max-md:px-4">
      {label}
      <b className="font-semibold tabular-nums">{value}</b>
      <span className="col-span-full h-1 overflow-hidden rounded-full bg-sunken">
        <i className="block h-full rounded-full bg-soft/60" style={{ width: `${ratio * 100}%` }} />
      </span>
    </li>
  );
}
