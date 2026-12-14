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
    <header className="flex min-h-14 flex-wrap items-center gap-2 border-b border-border px-6 py-3 max-md:px-4">
      <label className="relative block flex-[1_1_220px]">
        <span className="sr-only">Search customers</span>
        <Icon name="search" className="absolute top-2.5 left-3 size-4 text-muted" />
        <input
          type="search"
          aria-label="Search customers"
          placeholder="Company, contact or city"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          className="h-9 w-full rounded-control border border-border bg-surface pr-3 pl-9 text-sm placeholder:text-muted"
        />
      </label>
      <label className="inline-flex h-9 items-center rounded-control border border-border bg-raised px-3 text-muted hover:bg-lifted">
        <span className="sr-only">Account owner</span>
        <select
          aria-label="Account owner"
          value={ownerId ?? ''}
          onChange={(event) => onOwner(event.target.value === '' ? undefined : Number(event.target.value))}
          className="h-full border-0 bg-transparent p-0 text-sm font-medium text-ink"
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
