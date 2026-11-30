import type { ButtonHTMLAttributes } from 'react';

interface Look {
  /** The one action that matters most on the screen is filled with the accent. */
  variant?: 'default' | 'primary';
  size?: 'md' | 'sm';
}

/** The classes of a button, also for a link that looks like one. */
export function buttonClass({ variant = 'default', size = 'md' }: Look = {}): string {
  const base
    = 'inline-flex cursor-pointer items-center justify-center gap-[7px] rounded-panel border text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap uppercase no-underline disabled:cursor-default disabled:opacity-45';
  const look
    = variant === 'primary'
      ? 'border-chart bg-chart text-pop-ink hover:brightness-110'
      : 'border-border-strong bg-raised hover:border-chart hover:text-brand-text disabled:hover:border-border-strong disabled:hover:text-inherit';
  return `${base} ${look} ${size === 'sm' ? 'h-7 px-[9px]' : 'h-8 px-3'}`;
}

/** A rectangle with a small uppercase label. */
export function Button({ variant, size, className = '', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & Look) {
  return <button type={type} className={`${buttonClass({ variant, size })} ${className}`} {...props} />;
}
