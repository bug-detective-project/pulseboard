import { OverviewView } from '../components/overview/OverviewView';
import { loadOverview } from '../lib/overview/load';
import { readParams } from '../lib/search-params';

// rendered in the browser so the first paint is fast
export default async function OverviewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <OverviewView data={await loadOverview(readParams(await searchParams))} />;
}
