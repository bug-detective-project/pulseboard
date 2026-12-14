import { ApiError } from '../api/errors';
import { apiGet } from '../api/server';
import type { SalesReport } from '../api/types';
import type { PageParams } from '../search-params';

export interface ReportData {
  report: SalesReport;
  /** The app's day: the picker offers the twelve months before it. */
  today: string;
  period?: string;
  regionId?: number;
}

export type ReportResult = ReportData | { error: string; period?: string; regionId?: number };

/** The report of the period and the app's day, both read on the server. */
export async function loadReport({ period, regionId }: PageParams): Promise<ReportResult> {
  try {
    const [report, { today }] = await Promise.all([apiGet<SalesReport>('/reports/sales', { period, regionId }), apiGet<{ today: string }>('/today')]);
    return { report, today, period, regionId };
  } catch (error) {
    if (error instanceof ApiError) {
      return { error: error.message, period, regionId };
    }
    throw error;
  }
}
