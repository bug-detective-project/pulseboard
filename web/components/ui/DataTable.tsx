import type { ReactNode } from 'react';

export interface Column<T> {
  key: string;
  /** The heading; a node (a sort button) needs `label` for the blocks of narrow screens. */
  header: ReactNode;
  label?: string;
  align?: 'right';
  /** The cell that heads a row's block on narrow screens, without its column's name. */
  main?: boolean;
  /** For a sortable column: the order the rows are in. */
  sort?: 'ascending' | 'descending' | 'none';
  cell: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  /** What the table is, for a screen reader (the panel shows its name). */
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  /** The row that adds up the others. */
  footer?: ReactNode;
  empty?: string;
}

const CELL
  = 'border-b border-border px-3.5 py-[9px] align-middle text-[13.5px] [tbody_tr:last-child_&]:border-b-0 max-lg:flex max-lg:items-center max-lg:justify-between max-lg:gap-3 max-lg:border-0 max-lg:px-0 max-lg:py-0.5 max-lg:text-right max-lg:before:label max-lg:before:text-left max-lg:before:text-[10px] max-lg:before:content-[attr(data-label)]';
const MAIN = 'max-lg:block max-lg:pb-1.5 max-lg:text-left max-lg:before:content-none';

/**
 * A dense table. Below 1024px every row becomes a block in which each cell names its column, so
 * nothing scrolls sideways.
 */
export function DataTable<T>({ caption, columns, rows, rowKey, footer, empty = 'Nothing to show' }: DataTableProps<T>) {
  const label = (column: Column<T>) => column.label ?? (typeof column.header === 'string' ? column.header : column.key);
  return (
    // Wide enough that no column has to wrap its text.
    <table className="w-full min-w-[880px] border-collapse max-lg:block">
      <caption className="sr-only">{caption}</caption>
      <thead className="max-lg:hidden">
        <tr>
          {columns.map((column) => (
            <th
              key={column.key}
              scope="col"
              aria-sort={column.sort}
              className={`label border-b border-border px-3.5 py-2 whitespace-nowrap ${column.align === 'right' ? 'text-right' : 'text-left'}`}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="max-lg:block">
        {rows.length === 0 ? (
          <tr className="max-lg:block">
            <td colSpan={columns.length} className="px-3.5 py-6 text-center text-muted max-lg:block">
              {empty}
            </td>
          </tr>
        ) : (
          rows.map((row) => (
            <tr
              key={rowKey(row)}
              className="hover:bg-chart/6 hover:shadow-[inset_2px_0_0_var(--color-chart)] max-lg:block max-lg:border-b max-lg:border-border max-lg:px-3.5 max-lg:py-2.5 max-lg:last:border-b-0"
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  data-label={label(column)}
                  className={`${CELL} ${column.align === 'right' ? 'text-right tabular-nums' : ''} ${column.main ? MAIN : ''}`}
                >
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
      {footer && (
        <tfoot className="bg-sunken/50 font-semibold max-lg:block max-lg:border-t max-lg:border-border-strong [&_td]:border-t [&_td]:border-border-strong">
          {footer}
        </tfoot>
      )}
    </table>
  );
}
