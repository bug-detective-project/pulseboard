import type { ReactNode } from 'react';

/** A panel: a charcoal box with a hairline, its title on a row, and what that row carries on its right. */
export function Panel({ title, aside, children, className = '' }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-panel border border-border bg-raised panel-edge ${className}`}>
      <header className="flex min-h-14 flex-wrap items-center justify-between gap-2.5 border-b border-border px-6 py-4 max-md:px-4">
        <h2 className="text-[22px] leading-tight font-medium tracking-[-0.4px] text-ink max-md:text-lg">{title}</h2>
        {aside}
      </header>
      {children}
    </section>
  );
}
