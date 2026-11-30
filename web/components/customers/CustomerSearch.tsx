'use client';

import { useEffect, useState } from 'react';
import type { SellerList } from '../../lib/api/types';
import { TYPING_PAUSE_MS } from '../../lib/typing';
import { Icon } from '../ui/Icon';

interface CustomerSearchProps {
  text: string;
  owners: SellerList['sellers'];
  ownerId?: number;
  /** Called when the typing stops (TYPING_PAUSE_MS), with the text trimmed. */
  onSearch: (text: string) => void;
  onOwner: (ownerId: number | undefined) => void;
}

/** The search by company, contact or city, and the account owner. */
export function CustomerSearch({ text, owners, ownerId, onSearch, onOwner }: CustomerSearchProps) {
  const [typed, setTyped] = useState(text);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (typed.trim() !== text) {
        onSearch(typed.trim());
      }
    }, TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [typed, text, onSearch]);

  return (
    <header className="flex min-h-10 flex-wrap items-center gap-2 border-b border-border bg-sunken/50 px-3.5 py-[5px]">
      <label className="relative block flex-[1_1_220px]">
        <span className="sr-only">Search customers</span>
        <Icon name="search" className="absolute top-2 left-[9px] size-4 text-muted" />
        <input
          type="search"
          aria-label="Search customers"
          placeholder="Company, contact or city"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          className="h-8 w-full rounded-panel border border-border-strong bg-surface pr-2.5 pl-8 text-[13px]"
        />
      </label>
      <label className="inline-flex h-8 items-center rounded-panel border border-border-strong bg-raised px-2 text-muted">
        <span className="sr-only">Account owner</span>
        <select
          aria-label="Account owner"
          value={ownerId ?? ''}
          onChange={(event) => onOwner(event.target.value === '' ? undefined : Number(event.target.value))}
          className="h-full border-0 bg-transparent p-0 text-xs font-semibold text-ink"
        >
          <option value="">Every seller</option>
          {owners.map((owner) => (
            <option key={owner.id} value={owner.id}>
              {owner.name}
            </option>
          ))}
        </select>
      </label>
    </header>
  );
}
