import Link from 'next/link';

interface Option<T extends string> {
  value: T;
  label: string;
  /** With an address the option is a link (the choice lives in the address); without, a button. */
  href?: string;
}

const ITEM
  = 'flex cursor-pointer items-center rounded-full px-3.5 text-sm font-medium whitespace-nowrap text-muted no-underline hover:text-ink';
const CHOSEN = 'bg-lifted text-ink shadow-[inset_0_0_0_1px_var(--color-border-strong)]';

/** A choice among a few, as a pill toggle: the chosen one is lifted. */
export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T; onChange?: (value: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex h-9 gap-0.5 rounded-full border border-border bg-surface p-1">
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
