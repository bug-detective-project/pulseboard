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
