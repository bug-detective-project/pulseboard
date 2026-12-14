import type { ButtonHTMLAttributes } from 'react';

interface Look {
  /** The one action that matters most on the screen is filled with the accent. */
  variant?: 'default' | 'primary';
  size?: 'md' | 'sm';
}

/** The classes of a button, also for a link that looks like one. */
export function buttonClass({ variant = 'default', size = 'md' }: Look = {}): string {
  const base
    = 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border text-sm font-medium whitespace-nowrap no-underline disabled:cursor-default disabled:opacity-45';
  const look
    = variant === 'primary'
      ? 'border-brand bg-brand text-pop-ink hover:border-brand-hover hover:bg-brand-hover'
      : 'border-border bg-raised text-ink hover:bg-lifted disabled:hover:bg-raised';
  return `${base} ${look} ${size === 'sm' ? 'h-7 px-2.5 text-[13px]' : 'h-9 px-3.5'}`;
}

/** A rectangle with 8px corners and a sentence-case label; never a pill. */
export function Button({ variant, size, className = '', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & Look) {
  return <button type={type} className={`${buttonClass({ variant, size })} ${className}`} {...props} />;
}
