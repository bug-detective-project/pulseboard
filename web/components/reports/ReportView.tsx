import { formatDay, formatMonthName } from '../../lib/format/dates';
import { monthLabel, previousMonth } from '../../lib/months';
import { plural } from '../../lib/format/plural';
import { change } from '../../lib/overview/goal';
import type { ReportResult } from '../../lib/reports/load';
import { REGIONS } from '../../lib/regions';
import { buttonClass } from '../ui/Button';
import { ErrorPanel } from '../ui/ErrorPanel';
import { Icon } from '../ui/Icon';
import { Indicator } from '../ui/Indicator';
import { Panel } from '../ui/Panel';
import { formatMoney } from './money';
import { PeriodPicker } from './PeriodPicker';
import { SellerTable } from './SellerTable';

const COUNT = new Intl.NumberFormat('en-US');
const MONTH = /^\d{4}-\d{2}$/;

/** The address of the report for a period and a region. */
function reportHref(period?: string, region?: number): string {
  const query = new URLSearchParams();
  if (period) {
    query.set('period', period);
  }
  if (region) {
    query.set('region', String(region));
  }
  const text = query.toString();
  return text ? `/reports?${text}` : '/reports';
}

/** The monthly report: the period, the three indicators, the sellers with their total, the regions. */
export function ReportView({ data }: { data: ReportResult }) {
  if ('error' in data) {
    return (
      <>
        <h1>Monthly report</h1>
        <ErrorPanel message={data.error} retryHref={reportHref(data.period, data.regionId)} />
      </>
    );
  }
  const { report, today, regionId } = data;
  // Without a period in the address, the API reported the month before the app's month.
  const period = data.period ?? report.from.slice(0, 7);
  const month = MONTH.test(period) ? period : undefined;
  const title = month ? monthLabel(month) : period === 'ytd' ? `Year to date, from Jan 1 to ${formatDay(report.to)}` : `All time, since ${formatDay(report.from)}`;
  const region = REGIONS.find((known) => known.id === regionId)?.name ?? 'all regions';
  const exportHref = `/api/reports/sales.csv?period=${period}${regionId ? `&regionId=${regionId}` : ''}`;
  const top = Math.max(...report.byRegion.map((row) => row.revenueCents), 1);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1>Monthly report</h1>
          <p className="mt-0.5 text-[13px] text-muted">
            {title} · {region} · paid sales, refunds left out
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PeriodPicker today={today} value={period} region={regionId} />
          <a href={exportHref} download className={buttonClass()}>
            <Icon name="download" />
            Export CSV
          </a>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-px overflow-hidden rounded-panel border border-border bg-border max-md:grid-cols-1">
        <Indicator
          label="Revenue"
          value={formatMoney(report.revenueCents)}
          delta={month && report.previousRevenueCents !== null ? change(report.revenueCents, report.previousRevenueCents) : null}
          note={month && report.previousRevenueCents ? `against ${formatMonthName(previousMonth(month))}` : undefined}
        />
        <Indicator label="Sales" value={COUNT.format(report.sales)} note={`${formatMoney(report.averageCents)} on average`} />
        <Indicator label="Refunded" value={formatMoney(report.refundedCents)} note={`${plural(report.refundedSales, 'sale', 'sales')}, not counted in the revenue`} />
      </div>

      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start gap-4 max-wide:grid-cols-1">
        <Panel title="By seller" aside={<span className="text-[11px] text-muted">The last row is the sum of the sellers, and equals the revenue above</span>}>
          {/* A new period or region is a new list: its first page. */}
          <SellerTable key={`${report.from}|${report.to}|${regionId ?? ''}`} report={report} />
        </Panel>
        <Panel title="By region">
          {report.byRegion.length === 0 ? (
            <p className="px-3.5 py-6 text-center text-muted">No sales in this period</p>
          ) : (
            <ol className="m-0 list-none p-0">
              {report.byRegion.map((row) => (
                <li key={row.regionId} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 border-b border-border px-3.5 py-2.5 last:border-b-0">
                  <span>
                    <b className="font-semibold">{row.name}</b>{' '}
                    <span className="text-xs text-muted">
                      {Math.round(row.sharePercent)}% · {plural(row.sellers, 'seller', 'sellers')}
                    </span>
                  </span>
                  <b className="font-semibold tabular-nums">{formatMoney(row.revenueCents)}</b>
                  <span className="col-span-full h-[3px] bg-sunken">
                    <i className="block h-full bg-chart" style={{ width: `${(row.revenueCents / top) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>
    </>
  );
}
