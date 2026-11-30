import { ApiError } from '../api/errors';
import { apiGet } from '../api/server';
import type { Overview } from '../api/types';
import type { PageParams } from '../search-params';

export interface OverviewData {
  overview: Overview;
  days: PageParams['days'];
  regionId?: number;
}

/** The data of the overview, or what the API said when it could not give it. */
export type OverviewResult = OverviewData | { error: string; days: PageParams['days']; regionId?: number };

/** The overview of the period, read on the server. */
export async function loadOverview({ days, regionId }: PageParams): Promise<OverviewResult> {
  try {
    const overview = await apiGet<Overview>('/overview', { days, regionId });
    return { overview, days, regionId };
  } catch (error) {
    if (error instanceof ApiError) {
      return { error: error.message, days, regionId };
    }
    throw error;
  }
}
