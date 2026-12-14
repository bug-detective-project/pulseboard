const DOLLARS = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Cents as dollars: 120490 is "$1,204.90", and a negative amount starts with a minus sign. */
export function formatMoney(cents: number): string {
  const text = DOLLARS.format(Math.abs(cents) / 100);
  return cents < 0 ? `−${text}` : text;
}
