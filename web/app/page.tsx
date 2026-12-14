import { OverviewLoader } from '../components/overview/OverviewLoader';
import { readParams } from '../lib/search-params';

// rendered in the browser so the first paint is fast
export default async function OverviewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <OverviewLoader params={readParams(await searchParams)} />;
}
