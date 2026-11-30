import { type DatabaseNumbers, SettingsView } from '../../components/settings/SettingsView';
import { ErrorPanel } from '../../components/ui/ErrorPanel';
import { ApiError } from '../../lib/api/errors';
import { apiGet } from '../../lib/api/server';
import type { CurrentGoal, CustomerPage, SalesReport, SellerList } from '../../lib/api/types';

/** The goal of the month and the numbers of the database, from the endpoints the screens already read. */
async function loadSettings(): Promise<{ goal: CurrentGoal; numbers: DatabaseNumbers } | { error: string }> {
  try {
    const [goal, all, customers, sellers, regions] = await Promise.all([
      apiGet<CurrentGoal>('/goals/current'),
      apiGet<SalesReport>('/reports/sales', { period: 'all' }),
      apiGet<CustomerPage>('/customers'),
      apiGet<SellerList>('/sellers'),
      apiGet<{ regions: unknown[] }>('/regions'),
    ]);
    return {
      goal,
      numbers: {
        sales: all.sales + all.refundedSales,
        customers: customers.total,
        sellers: sellers.sellers.length,
        regions: regions.regions.length,
        firstSale: all.from,
      },
    };
  } catch (error) {
    if (error instanceof ApiError) {
      return { error: error.message };
    }
    throw error;
  }
}

export default async function SettingsPage() {
  const data = await loadSettings();
  if ('error' in data) {
    return (
      <>
        <h1>Settings</h1>
        <ErrorPanel message={data.error} retryHref="/settings" />
      </>
    );
  }
  return <SettingsView goal={data.goal} numbers={data.numbers} />;
}
