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
  /** The indicator that stands out (the goal). */
  pop?: boolean;
  children?: ReactNode;
}

/** One indicator of the band: its label, its number, its change and a small line of the period. */
export function Indicator({ label, value, delta, note, trend, icon, pop = false, children }: IndicatorProps) {
  return (
    <section className={`grid min-w-0 content-start gap-0.5 px-4 pt-3.5 pb-3 ${pop ? 'bg-[color-mix(in_srgb,var(--color-chart)_8%,var(--color-raised))]' : 'bg-raised'}`}>
      <p className="label flex items-center gap-1.5">
        {icon && <Icon name={icon} className="size-3.5" />}
        {label}
      </p>
      <p className={`text-[26px] leading-[1.2] font-semibold tracking-[-0.02em] tabular-nums max-xs:text-[22px] ${pop ? 'text-brand-text' : ''}`}>{value}</p>
      {(note !== undefined || (delta !== undefined && delta !== null)) && (
        <p className="text-xs text-[#5b6b7d]">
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
    <span className={`inline-flex items-center gap-[3px] text-xs font-semibold tabular-nums ${color}`}>
      {delta !== 0 && <Icon name={delta > 0 ? 'up' : 'down'} className="size-3" />}
      <span className="sr-only">{direction}</span>
      {Math.abs(delta).toFixed(1)}%
    </span>
  );
}
