'use client';

import { useEffect, useState } from 'react';
import { apiGet } from '../../lib/api/client';
import type { Overview } from '../../lib/api/types';
import { Icon } from '../ui/Icon';

/**
 * The notice at the top of the overview. It asks the API for it, so a notice published today shows
 * without a new build. Dismissing it hides the text but keeps its room.
 */
export function NoticeBar({ days, regionId }: { days: number; regionId?: number }) {
  const [notice, setNotice] = useState<Overview['notice']>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let current = true;
    apiGet<Overview>('/overview', { days, regionId }).then(
      (overview) => current && setNotice(overview.notice),
      () => undefined,
    );
    return () => {
      current = false;
    };
  }, [days, regionId]);

  if (!notice) {
    return null;
  }
  const { title, text } = notice;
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
