const WHOLE = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** The money of the report: 120490 cents is "$1,204.90". */
export function formatMoney(cents: number): string {
  const sign = cents < 0 ? '−' : '';
  const positive = Math.abs(cents);
  const dollars = WHOLE.format(Math.floor(positive / 100));
  const rest = String(positive % 100).padStart(2, '0');
  return `${sign}$${dollars}.${rest}`;
}
