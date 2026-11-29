import type { Overview } from '../../lib/api/types';
import { formatMoney } from '../../lib/format/money';
import { Panel } from '../ui/Panel';

/** The revenue of each region and its share, each with a bar against the highest. */
export function ByRegion({ regions }: { regions: Overview['byRegion'] }) {
  const total = regions.reduce((sum, region) => sum + region.revenueCents, 0);
  const top = Math.max(...regions.map((region) => region.revenueCents), 1);
  return (
    <Panel title="By region">
      <ol className="m-0 list-none p-0">
        {regions.map((region) => (
          <li key={region.regionId} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 border-b border-border px-3.5 py-2.5 last:border-b-0">
            <span>
              <b className="font-semibold">{region.name}</b> <span className="text-xs text-muted">{total === 0 ? 0 : Math.round((region.revenueCents / total) * 100)}%</span>
            </span>
            <b className="font-semibold tabular-nums">{formatMoney(region.revenueCents)}</b>
            <span className="col-span-full h-[3px] bg-sunken">
              <i className="block h-full bg-chart" style={{ width: `${(region.revenueCents / top) * 100}%` }} />
            </span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
