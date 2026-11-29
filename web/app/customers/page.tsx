import { CustomerTable } from '../../components/customers/CustomerTable';
import { apiGet } from '../../lib/api/server';
import type { CustomerPage } from '../../lib/api/types';
import { REGIONS } from '../../lib/regions';
import { readParams } from '../../lib/search-params';

const COUNT = new Intl.NumberFormat('en-US');

/** "2,000 companies buy from Harbor & Pine." — the table says what went wrong when the API is down. */
async function headline(regionId?: number): Promise<string> {
  try {
    const { total } = await apiGet<CustomerPage>('/customers', { regionId });
    const region = REGIONS.find((known) => known.id === regionId);
    return `${COUNT.format(total)} companies ${region ? `in the ${region.name} region ` : ''}buy from Harbor & Pine.`;
  } catch {
    return 'The companies that buy from Harbor & Pine.';
  }
}

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { regionId } = readParams(await searchParams);
  return (
    <>
      <div>
        <h1>Customers</h1>
        <p className="mt-0.5 text-[13px] text-muted">{await headline(regionId)}</p>
      </div>
      <CustomerTable regionId={regionId} />
    </>
  );
}
