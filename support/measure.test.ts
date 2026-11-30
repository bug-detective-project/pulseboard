import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bestOf, blocksRead, countQueries } from './measure.ts';

/**
 * The measures read pg_stat_statements on the database of DATABASE_URL, as Gate 2 does on the
 * app's database. These tests run against the PostgreSQL of the project's service.
 */
const url = process.env.DATABASE_URL;
const table = 'qa_measure_probe';

describe.skipIf(!url)('the measures of the database', () => {
  const client = new pg.Client({ connectionString: url });

  beforeAll(async () => {
    await client.connect();
    await client.query(`drop table if exists ${table}`);
    await client.query(`create table ${table} as select n, repeat('x', 200) as filler from generate_series(1, 5000) as n`);
  });

  afterAll(async () => {
    await client.query(`drop table if exists ${table}`);
    await client.end();
  });

  it('counts the queries a request made, and only those', async () => {
    const one = await countQueries(() => client.query(`select count(*) from ${table}`));
    const three = await countQueries(async () => {
      for (let n = 0; n < 3; n += 1) {
        await client.query(`select n from ${table} where n = $1`, [n]);
      }
    });

    expect(one).toBe(1);
    expect(three).toBe(3);
  });

  it('reads the same number of blocks for the same work, and more than zero', async () => {
    const first = await blocksRead(() => client.query(`select sum(n) from ${table}`));
    const second = await blocksRead(() => client.query(`select sum(n) from ${table}`));

    expect(first).toBeGreaterThan(50);
    expect(second).toBe(first);
  });
});

describe('bestOf', () => {
  it('gives the shortest of the runs, after one it does not count', async () => {
    const waits = [80, 40, 20, 60];
    const best = await bestOf(3, () => new Promise((done) => setTimeout(done, waits.shift())));

    expect(best).toBeGreaterThanOrEqual(15);
    expect(best).toBeLessThan(40);
  });
});
