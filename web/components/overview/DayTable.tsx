import type { DayRevenue } from '../../lib/api/types';
import { formatDay } from '../../lib/format/dates';
import { formatMoney } from '../../lib/format/money';

/** The chart's numbers for a screen reader: one row a day, in the page the server sends. */
export function DayTable({ days }: { days: DayRevenue[] }) {
  return (
    <div className="sr-only">
      <table>
        <caption>Sales by day, one row a day</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Revenue</th>
            <th scope="col">Sales</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.day}>
              <td>{formatDay(day.day)}</td>
              <td>{formatMoney(day.revenueCents)}</td>
              <td>{day.sales}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
