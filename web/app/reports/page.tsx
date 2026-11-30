import { ReportView } from '../../components/reports/ReportView';
import { loadReport } from '../../lib/reports/load';
import { readParams } from '../../lib/search-params';

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ReportView data={await loadReport(readParams(await searchParams))} />;
}
