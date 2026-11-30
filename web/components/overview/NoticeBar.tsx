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
      className="flex min-h-10 items-center gap-2.5 rounded-r-panel border-l-[3px] border-warn bg-warn-soft py-1.5 pr-2 pl-3 text-[13px] text-warn"
    >
      <Icon name="alert" />
      <span>
        <b>{title}</b> {text}
      </span>
      <button type="button" aria-label="Dismiss the notice" onClick={() => setDismissed(true)} className="ml-auto grid h-8 cursor-pointer place-items-center px-1.5">
        <Icon name="x" />
      </button>
    </div>
  );
}
