import { formatCount } from '../../lib/format/plural';
import { Button } from './Button';

interface PagerProps {
  page: number;
  pageSize: number;
  total: number;
  /** The sizes a person can pick; the picker shows only with onPageSize. */
  sizes?: number[];
  /** How the rows are ordered: "newest first". */
  note?: string;
  /** A sentence in place of "Showing 1 to 50 of 10,412" (what a search found). */
  summary?: string;
  onPage: (page: number) => void;
  onPageSize?: (pageSize: number) => void;
}

/** Where the rows on screen are in the whole list, and the way to the others. */
export function Pager({ page, pageSize, total, sizes = [50, 100, 200], note, summary, onPage, onPageSize }: PagerProps) {
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);
  const where = total === 0 ? 'Nothing to show' : `Showing ${formatCount(first)} to ${formatCount(last)} of ${formatCount(total)}`;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border px-3.5 py-2 text-[11px] font-medium text-[#56677a] tabular-nums">
      <span>{summary ?? (note && total > 0 ? `${where} · ${note}` : where)}</span>
      <span className="flex flex-wrap items-center gap-2">
        {onPageSize && (
          <label className="inline-flex h-7 items-center rounded-panel border border-border-strong bg-raised px-2">
            <span className="sr-only">Rows per page</span>
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(event) => onPageSize(Number(event.target.value))}
              className="h-full border-0 bg-transparent text-xs font-semibold text-ink"
            >
              {sizes.map((size) => (
                <option key={size} value={size}>
                  {size} rows
                </option>
              ))}
            </select>
          </label>
        )}
        <Button size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </Button>
        <Button size="sm" disabled={last >= total} onClick={() => onPage(page + 1)}>
          Next
        </Button>
      </span>
    </div>
  );
}
