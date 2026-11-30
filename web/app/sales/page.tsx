import { SalesTable } from '../../components/sales/SalesTable';
import { readParams } from '../../lib/search-params';

export default async function SalesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { regionId } = readParams(await searchParams);
  return <SalesTable regionId={regionId} />;
}
