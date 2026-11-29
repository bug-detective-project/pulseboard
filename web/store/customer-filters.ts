import { create } from 'zustand';
import type { Params } from '../lib/api/errors';

export interface CustomerFilters {
  q: string;
  ownerId?: number;
  sort: 'name' | 'lastPurchase';
  dir: 'asc' | 'desc';
  page: number;
}

type FilterKey = 'q' | 'ownerId';

interface CustomerActions {
  /** A new filter shows its first page. */
  setFilter: <K extends FilterKey>(key: K, value: CustomerFilters[K]) => void;
  setPage: (page: number) => void;
  /** Names start at A and purchases with the most recent; the same column again turns around. */
  sortBy: (sort: CustomerFilters['sort']) => void;
  reset: () => void;
}

const DEFAULTS: CustomerFilters = { q: '', ownerId: undefined, sort: 'name', dir: 'asc', page: 1 };
const FIRST_DIR = { name: 'asc', lastPurchase: 'desc' } as const;

/** What the customer list is asked for; the Customers screen keeps it while the app is open. */
export const useCustomerFilters = create<CustomerFilters & CustomerActions>()((set) => ({
  ...DEFAULTS,
  setFilter: (key, value) => set({ [key]: value, page: 1 }),
  setPage: (page) => set({ page }),
  sortBy: (sort) =>
    set((state) => ({
      sort,
      dir: state.sort === sort ? (state.dir === 'asc' ? 'desc' : 'asc') : FIRST_DIR[sort],
      page: 1,
    })),
  reset: () => set(DEFAULTS),
}));

/** The parameters of GET /api/customers, with the region of the address. */
export function toCustomerQuery(state: CustomerFilters, regionId: number | undefined): Params {
  return { page: state.page, q: state.q, ownerId: state.ownerId, sort: state.sort, dir: state.dir, regionId };
}
