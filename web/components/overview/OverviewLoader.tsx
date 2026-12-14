'use client';

import { useEffect, useState } from 'react';
import Loading from '../../app/loading';
import { apiGet } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import type { CurrentGoal, Overview } from '../../lib/api/types';
import type { OverviewResult } from '../../lib/overview/load';
import type { PageParams } from '../../lib/search-params';
import { OverviewView } from './OverviewView';

/** Fetches the overview and the goal of the month, then draws them. */
export function OverviewLoader({ params }: { params: PageParams }) {
  const { days, regionId } = params;
  const [data, setData] = useState<OverviewResult>();

  useEffect(() => {
    let current = true;
    Promise.all([apiGet<Overview>('/overview', { days, regionId }), apiGet<CurrentGoal>('/goals/current')]).then(
      ([overview, goal]) => current && setData({ overview, goal, days, regionId }),
      (error: unknown) => current && setData({ error: error instanceof ApiError ? error.message : 'The overview could not be loaded.', days, regionId }),
    );
    return () => {
      current = false;
    };
  }, [days, regionId]);

  return data ? <OverviewView data={data} /> : <Loading />;
}
