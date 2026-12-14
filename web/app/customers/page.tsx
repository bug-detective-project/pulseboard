import { CustomerTable } from '../../components/customers/CustomerTable';
import { FILL_PAGE } from '../../components/ui/fill';
import { apiGet } from '../../lib/api/server';
import type { CustomerPage } from '../../lib/api/types';
import { formatCount } from '../../lib/format/plural';
import { regionName } from '../../lib/regions';
import { readParams } from '../../lib/search-params';

/** "2,000 companies buy from Harbor & Pine." — the table says what went wrong when the API is down. */
async function headline(regionId?: number): Promise<string> {
  try {
    const { total } = await apiGet<CustomerPage>('/customers', { regionId });
    const region = regionName(regionId);
    return `${formatCount(total)} companies ${region ? `in the ${region} region ` : ''}buy from Harbor & Pine.`;
  } catch {
    return 'The companies that buy from Harbor & Pine.';
  }
}

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { regionId } = readParams(await searchParams);
  return (
    <div className={FILL_PAGE}>
      <div>
        <h1>Customers</h1>
        <p className="mt-0.5 text-[13px] text-muted">{await headline(regionId)}</p>
      </div>
      <CustomerTable regionId={regionId} />
    </div>
  );
}
