import { create } from 'zustand';
import type { Params } from '../lib/api/errors';

export interface SalesFilters {
  q: string;
  /** The last 7, 30, 90 or 365 days ("Last 12 months"). */
  days: 7 | 30 | 90 | 365;
  sellerId?: number;
  status?: 'paid' | 'refunded';
  sort: 'date' | 'total';
  dir: 'asc' | 'desc';
  page: number;
  pageSize: 50 | 100 | 200;
  /** The region these filters were chosen in; a seller belongs to one region. */
  region?: number;
}

type FilterKey = 'q' | 'days' | 'sellerId' | 'status';

interface SalesActions {
  /** A new filter shows its first page. */
  setFilter: <K extends FilterKey>(key: K, value: SalesFilters[K]) => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: SalesFilters['pageSize']) => void;
  /** A new column starts with the highest (or newest) first; the same column again turns around. */
  sortBy: (sort: SalesFilters['sort']) => void;
  /** Another region: the seller chosen is not in it, and the pages are others. */
  forRegion: (regionId: number | undefined) => void;
  reset: () => void;
}

const DEFAULTS: SalesFilters = { q: '', days: 90, sellerId: undefined, status: undefined, sort: 'date', dir: 'desc', page: 1, pageSize: 50, region: undefined };

/** What the sales list is asked for; the Sales screen keeps it while the app is open. */
export const useSalesFilters = create<SalesFilters & SalesActions>()((set) => ({
  ...DEFAULTS,
  setFilter: (key, value) => set({ [key]: value, page: 1 }),
  setPage: (page) => set({ page }),
  setPageSize: (pageSize) => set({ pageSize, page: 1 }),
  sortBy: (sort) => set((state) => ({ sort, dir: state.sort === sort && state.dir === 'desc' ? 'asc' : 'desc', page: 1 })),
  forRegion: (regionId) => set((state) => (state.region === regionId ? state : inRegion(state, regionId))),
  reset: () => set(DEFAULTS),
}));

/** The filters as they stand in a region: the same, or without the seller and on the first page. */
export function inRegion(state: SalesFilters, regionId: number | undefined): SalesFilters {
  return state.region === regionId ? state : { ...state, region: regionId, sellerId: undefined, page: 1 };
}

/** The parameters of GET /api/sales, with the region of the address. */
export function toQuery(state: SalesFilters, regionId: number | undefined): Params {
  return {
    page: state.page,
    pageSize: state.pageSize,
    days: state.days,
    sellerId: state.sellerId,
    status: state.status,
    q: state.q,
    sort: state.sort,
    dir: state.dir,
    regionId,
  };
}
