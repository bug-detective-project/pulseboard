import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Avatar } from './Avatar';
import { DataTable } from './DataTable';
import { ErrorPanel } from './ErrorPanel';
import { Indicator } from './Indicator';
import { Pager } from './Pager';
import { StatusDot } from './StatusDot';

describe('the shared pieces', () => {
  it('the pager says "Showing 1 to 50 of 10,412" and disables Previous on the first page', async () => {
    const onPage = vi.fn();
    const onPageSize = vi.fn();
    render(<Pager page={1} pageSize={50} total={10_412} note="newest first" onPage={onPage} onPageSize={onPageSize} />);

    expect(screen.getByText('Showing 1 to 50 of 10,412 · newest first')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(onPage).toHaveBeenCalledWith(2);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Rows per page' }), '200 rows');
    expect(onPageSize).toHaveBeenCalledWith(200);
  });

  it('the pager disables Next on the last page and hides the size without a way to change it', () => {
    render(<Pager page={2} pageSize={25} total={30} onPage={vi.fn()} />);

    expect(screen.getByText('Showing 26 to 30 of 30')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('a table cell carries its column\'s name', () => {
    render(
      <DataTable
        caption="Latest sales"
        rows={[{ id: 1, customer: 'Café Añejo Roasters', total: '$84.00' }]}
        rowKey={(row) => row.id}
        columns={[
          { key: 'customer', header: 'Customer', main: true, cell: (row) => row.customer },
          { key: 'total', header: 'Total', align: 'right', cell: (row) => row.total },
        ]}
      />,
    );

    const table = screen.getByRole('table', { name: 'Latest sales' });
    const cells = within(table).getAllByRole('cell');
    expect(cells.map((cell) => cell.getAttribute('data-label'))).toEqual(['Customer', 'Total']);
    expect(within(table).getByRole('columnheader', { name: 'Total' })).toBeInTheDocument();
  });

  it('an indicator shows an up or a down change with its sign in words for a screen reader', () => {
    const { rerender } = render(<Indicator label="Revenue" value="$412,380.25" delta={6.2} note="against the 30 days before" />);

    expect(screen.getByText('Revenue')).toBeInTheDocument();
    expect(screen.getByText('$412,380.25')).toBeInTheDocument();
    expect(screen.getByText('up')).toHaveClass('sr-only');
    expect(screen.getByText(/6\.2%/)).toBeInTheDocument();

    rerender(<Indicator label="Average sale" value="$167.23" delta={-0.4} note="against the 30 days before" />);
    expect(screen.getByText('down')).toHaveClass('sr-only');
    expect(screen.getByText(/0\.4%/)).toBeInTheDocument();
  });

  it('the error panel offers to try again', async () => {
    const onRetry = vi.fn();
    render(<ErrorPanel message="The API is not answering." onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('The API is not answering.');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('a status is a dot and a word, and a person has initials', () => {
    render(
      <>
        <StatusDot status="refunded" />
        <Avatar name="Café Añejo Roasters" />
      </>,
    );

    expect(screen.getByText('Refunded')).toBeInTheDocument();
    expect(screen.getByText('CA')).toHaveAttribute('aria-hidden', 'true');
  });
});
