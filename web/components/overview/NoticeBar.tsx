'use client';

import { useState } from 'react';
import { Icon } from '../ui/Icon';

/**
 * The notice at the top of the overview, in the page the server sends. Dismissing it hides the
 * text but keeps its room, so the panels below do not move.
 */
export function NoticeBar({ title, text }: { title: string; text: string }) {
  const [dismissed, setDismissed] = useState(false);
  return (
    <div
      role="status"
      style={dismissed ? { visibility: 'hidden' } : undefined}
      className="flex min-h-14 items-center gap-3 rounded-panel border border-border bg-raised panel-edge py-2 pr-2 pl-4 text-sm text-muted"
    >
      <span className="grid size-8 flex-none place-items-center rounded-control border border-border-strong bg-sunken text-warn">
        <Icon name="alert" />
      </span>
      <span>
        <b className="font-medium text-ink">{title}</b> {text}
      </span>
      <button type="button" aria-label="Dismiss the notice" onClick={() => setDismissed(true)} className="ml-auto grid size-8 flex-none cursor-pointer place-items-center rounded-control text-muted hover:bg-lifted hover:text-ink">
        <Icon name="x" />
      </button>
    </div>
  );
}
