import { ApiError } from '../api/errors';
import { apiGet } from '../api/server';
import type { CurrentGoal, Overview } from '../api/types';
import type { PageParams } from '../search-params';

export interface OverviewData {
  overview: Overview;
  goal: CurrentGoal;
  days: PageParams['days'];
  regionId?: number;
}

/** The data of the overview, or what the API said when it could not give it. */
export type OverviewResult = OverviewData | { error: string; days: PageParams['days']; regionId?: number };

/** The overview of the period and the goal of the month, both read on the server. */
export async function loadOverview({ days, regionId }: PageParams): Promise<OverviewResult> {
  try {
    const [overview, goal] = await Promise.all([apiGet<Overview>('/overview', { days, regionId }), apiGet<CurrentGoal>('/goals/current')]);
    return { overview, goal, days, regionId };
  } catch (error) {
    if (error instanceof ApiError) {
      return { error: error.message, days, regionId };
    }
    throw error;
  }
}
