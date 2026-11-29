import { formatDay, formatShortDay, formatWeekdayLong } from '../../lib/format/dates';
import { fillDays } from '../../lib/overview/fill-days';
import type { OverviewResult } from '../../lib/overview/load';
import { REGIONS } from '../../lib/regions';
import { buttonClass } from '../ui/Button';
import { ErrorPanel } from '../ui/ErrorPanel';
import { Icon } from '../ui/Icon';
import { Panel } from '../ui/Panel';
import { ByRegion } from './ByRegion';
import { DayTable } from './DayTable';
import { IndicatorBand } from './IndicatorBand';
import { LatestSales } from './LatestSales';
import { NoticeBar } from './NoticeBar';
import { overviewHref, PeriodTabs } from './PeriodTabs';
import { SalesChartFrame } from './SalesChartFrame';
import { TopSellers } from './TopSellers';

function regionName(regionId?: number): string {
  return REGIONS.find((region) => region.id === regionId)?.name ?? 'all regions';
}

/** The overview of the period: the notice, the indicators, the days, the latest sales, the sellers, the regions. */
export function OverviewView({ data }: { data: OverviewResult }) {
  if ('error' in data) {
    return (
      <>
        <h1>Overview</h1>
        <ErrorPanel message={data.error} retryHref={overviewHref(data.days, data.regionId)} />
      </>
    );
  }
  const { overview, goal, days, regionId } = data;
  const filled = fillDays(overview.byDay, overview.from, overview.to);
  const exportHref = `/api/sales.csv?days=${days}${regionId ? `&regionId=${regionId}` : ''}`;
  return (
    <>
      {overview.notice && <NoticeBar title={overview.notice.title} text={overview.notice.text} />}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1>Overview</h1>
          <p className="mt-0.5 text-[13px] text-muted">
            Sales from {formatWeekdayLong(overview.from)}, {formatShortDay(overview.from)} to {formatWeekdayLong(overview.to)}, {formatDay(overview.to)} · {regionName(regionId)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PeriodTabs days={days} region={regionId} />
          <a href={exportHref} download className={buttonClass()}>
            <Icon name="download" />
            Export
          </a>
        </div>
      </div>

      <IndicatorBand overview={overview} goal={goal} days={days} filled={filled} />

      <Panel title="Sales by day" aside={<span className="text-[11px] text-muted">Every day of the period has a bar, also a day with no sale</span>}>
        <SalesChartFrame days={filled} />
        <p className="flex flex-wrap gap-[18px] px-3.5 pt-2.5 pb-3.5 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <i className="inline-block size-2.5 bg-chart" />
            Revenue of the day
          </span>
          <span className="flex items-center gap-1.5">
            <i className="inline-block size-2.5 bg-[repeating-linear-gradient(135deg,var(--color-chart-2)_0_3px,transparent_3px_5px)] outline outline-chart-2" />
            Today, so far
          </span>
          <span className="flex items-center gap-1.5">
            <i className="inline-block h-1.5 w-2.5 border-b-2 border-dashed border-warn" />
            A day with no sale
          </span>
        </p>
        <DayTable days={filled} />
      </Panel>

      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start gap-4 max-wide:grid-cols-1">
        <LatestSales sales={overview.latest} region={regionId} />
        <div className="grid content-start gap-4">
          <TopSellers sellers={overview.topSellers} days={days} />
          <ByRegion regions={overview.byRegion} />
        </div>
      </div>
    </>
  );
}
