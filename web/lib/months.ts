import { formatMonthName } from './format/dates';

/** The month before ('2026-01' → '2025-12'). */
export function previousMonth(month: string): string {
  const [year, number] = month.split('-').map(Number);
  return number === 1 ? `${year - 1}-12` : `${year}-${String(number - 1).padStart(2, '0')}`;
}

/** The twelve whole months before the month of a day, newest first. */
export function monthsBefore(today: string): string[] {
  const months = [previousMonth(today.slice(0, 7))];
  while (months.length < 12) {
    months.push(previousMonth(months[months.length - 1]));
  }
  return months;
}

/** "November 2026". */
export function monthLabel(month: string): string {
  return `${formatMonthName(month)} ${month.slice(0, 4)}`;
}
