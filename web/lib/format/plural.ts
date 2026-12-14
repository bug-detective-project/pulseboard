const COUNT = new Intl.NumberFormat('en-US');

/** A count the American way: "10,412". */
export function formatCount(count: number): string {
  return COUNT.format(count);
}

/** A count and its noun: "1 item", "0 items", "2,466 sales". */
export function plural(count: number, one: string, many: string): string {
  return `${formatCount(count)} ${count === 1 ? one : many}`;
}
