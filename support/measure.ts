/**
 * The measures of Gate 2. The tickets of PulseBoard that ask for speed are checked by what causes
 * it, with numbers that are the same on every computer: the bytes of script a page asks for, how
 * much the layout shifts, how many queries a request makes and how many blocks they read. Time is
 * measured for one ticket only, after a warm-up, the best of a few runs.
 */
import type { Page } from '@playwright/test';
import pg from 'pg';

/**
 * The sum of a column of pg_stat_statements over the reads (SELECT and WITH) the database of
 * DATABASE_URL answered while `run` ran. The statistics are emptied first; the measure's own
 * statements are left out.
 */
async function sumOfStatements(run: () => Promise<unknown>, column: string): Promise<number> {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await client.query('select pg_stat_statements_reset()');
    await run();
    const { rows } = await client.query<{ total: number }>(
      `select coalesce(sum(${column}), 0)::int as total
       from pg_stat_statements s
       join pg_database d on d.oid = s.dbid
       where d.datname = current_database()
         and s.query ~* '^\\s*(select|with)\\y'
         and s.query not ilike '%pg_stat_statements%'`,
    );
    return rows[0].total;
  } finally {
    await client.end();
  }
}

/** How many queries the database answered while `run` ran (a request to the API, say). */
export function countQueries(run: () => Promise<unknown>): Promise<number> {
  return sumOfStatements(run, 's.calls');
}

/** How many blocks of 8 kB those queries read, from memory or from the disk. */
export function blocksRead(run: () => Promise<unknown>): Promise<number> {
  return sumOfStatements(run, 's.shared_blks_hit + s.shared_blks_read');
}

/** The milliseconds of the fastest of `times` runs, after one run that warms everything up. */
export async function bestOf(times: number, run: () => Promise<unknown>): Promise<number> {
  await run();
  let best = Number.POSITIVE_INFINITY;
  for (let n = 0; n < times; n += 1) {
    const started = performance.now();
    await run();
    best = Math.min(best, performance.now() - started);
  }
  return best;
}

/**
 * The compressed bytes of every script a page asks for, opened in a new browser context (nothing
 * cached), until the network goes quiet.
 */
export async function scriptBytes(page: Page, path: string): Promise<number> {
  const context = await page.context().browser()!.newContext({ baseURL: process.env.QA_BASE_URL });
  try {
    const fresh = await context.newPage();
    const sizes: Promise<number>[] = [];
    fresh.on('requestfinished', (request) => {
      if (request.resourceType() === 'script') {
        sizes.push(request.sizes().then((size) => size.responseBodySize));
      }
    });
    await fresh.goto(path, { waitUntil: 'networkidle' });
    await fresh.waitForTimeout(500);
    return (await Promise.all(sizes)).reduce((sum, size) => sum + size, 0);
  } finally {
    await context.close();
  }
}

/**
 * How much the layout of the page shifted while it loaded, as the browser counts it (the sum of
 * the layout shifts that no input of the reader caused). The page is already open; this waits for
 * the network to go quiet and for anything late to land.
 */
export async function layoutShift(page: Page): Promise<number> {
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1500);
  return page.evaluate(
    () =>
      new Promise<number>((done) => {
        let total = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
            if (!entry.hadRecentInput) {
              total += entry.value;
            }
          }
        }).observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => done(total), 100);
      }),
  );
}
