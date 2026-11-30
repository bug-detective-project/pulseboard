import type { ReactNode } from 'react';

/** A panel: a hairline box with its name on a strip, and what the strip carries on its right. */
export function Panel({ title, aside, children, className = '' }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-panel border border-border bg-raised ${className}`}>
      <header className="flex min-h-10 flex-wrap items-center justify-between gap-2.5 border-b border-border bg-sunken/50 px-3.5 py-[5px]">
        <h2 className="label text-ink">{title}</h2>
        {aside}
      </header>
      {children}
    </section>
  );
}
