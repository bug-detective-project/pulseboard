import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import { Sparkline } from './Sparkline';

interface IndicatorProps {
  label: string;
  value: string;
  /** The change against the period before, in percent; nothing is shown without one. */
  delta?: number | null;
  /** What the change is against, or a line about the value. */
  note?: ReactNode;
  trend?: number[];
  icon?: IconName;
  /** The indicator that stands out (the goal): its label reads a step brighter. */
  pop?: boolean;
  children?: ReactNode;
}

/** One indicator of the band: its label, its number, its change and a small line of the period. */
export function Indicator({ label, value, delta, note, trend, icon, pop = false, children }: IndicatorProps) {
  return (
    <section className="grid min-w-0 content-start gap-1.5 bg-raised px-6 pt-5 pb-4 max-md:px-4">
      <p className={`label flex items-center gap-1.5 ${pop ? 'text-soft' : ''}`}>
        {icon && <Icon name={icon} className="size-3.5" />}
        {label}
      </p>
      <p className="text-[40px] leading-[1.15] font-semibold tracking-[-1px] tabular-nums max-md:text-[32px] max-xs:text-[28px]">{value}</p>
      {(note !== undefined || (delta !== undefined && delta !== null)) && (
        <p className="text-xs text-muted">
          {delta !== undefined && delta !== null && <Change delta={delta} />} {note}
        </p>
      )}
      {children}
      {trend && <Sparkline values={trend} />}
    </section>
  );
}

function Change({ delta }: { delta: number }) {
  const direction = delta > 0 ? 'up' : delta < 0 ? 'down' : 'unchanged';
  const color = delta > 0 ? 'text-ok' : delta < 0 ? 'text-danger' : 'text-muted';
  return (
    <span className={`mr-1 inline-flex items-center gap-[3px] rounded-full border border-border bg-lifted px-2 py-0.5 text-xs font-medium tabular-nums ${color}`}>
      {delta !== 0 && <Icon name={delta > 0 ? 'up' : 'down'} className="size-3" />}
      <span className="sr-only">{direction}</span>
      {Math.abs(delta).toFixed(1)}%
    </span>
  );
}
