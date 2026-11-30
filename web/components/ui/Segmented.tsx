import Link from 'next/link';

interface Option<T extends string> {
  value: T;
  label: string;
  /** With an address the option is a link (the choice lives in the address); without, a button. */
  href?: string;
}

const ITEM
  = 'flex cursor-pointer items-center border-r border-border px-3 text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap text-muted uppercase no-underline last:border-r-0';
const CHOSEN = 'bg-sunken text-ink shadow-[inset_0_-2px_0_var(--color-chart)]';

/** A choice among a few: the chosen one is underlined with the accent. */
export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T; onChange?: (value: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex h-8 overflow-hidden rounded-panel border border-border-strong bg-raised">
      {options.map((option) =>
        option.href
          ? (
              <Link key={option.value} href={option.href} prefetch={false} aria-current={option.value === value ? 'true' : undefined} className={`${ITEM} ${option.value === value ? CHOSEN : ''}`}>
                {option.label}
              </Link>
            )
          : (
              <button key={option.value} type="button" aria-pressed={option.value === value} onClick={() => onChange?.(option.value)} className={`${ITEM} ${option.value === value ? CHOSEN : ''}`}>
                {option.label}
              </button>
            ))}
    </div>
  );
}
