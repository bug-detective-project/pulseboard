import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DataSource } from 'typeorm';
import { getDataSource, rebuildSchema } from '../db/data-source';
import { SAMPLE_NAMES } from './names';

/** The sales of the full sample: two years of a company with forty sellers. */
export const FULL_SALES = 60_000;

const SAMPLE_SQL = readFileSync(join(__dirname, 'sample.sql'), 'utf8');

/** Fills an empty schema with the sample company, counted back from `today`. */
export async function seedSample(db: DataSource, today: string, sales = FULL_SALES): Promise<void> {
  await db.transaction(async (manager) => {
    await manager.query(
      `select set_config('pulseboard.today', $1, true), set_config('pulseboard.sales', $2, true), set_config('pulseboard.names', $3, true)`,
      [today, String(sales), JSON.stringify(SAMPLE_NAMES)],
    );
    await manager.query(SAMPLE_SQL);
  });
}

/**
 * The sample company from nothing: every migration, then the sample data counted from `today`.
 * The tests ask for fewer sales; `npm run db:reset` loads the full sample.
 */
export async function resetDatabase(today: string, { sales = FULL_SALES }: { sales?: number } = {}): Promise<void> {
  await rebuildSchema();
  const db = await getDataSource();
  await seedSample(db, today, sales);
  // The planner needs the statistics of the new rows to pick the indexes.
  await db.query('analyze');
  // Inside Bug Detective the database keeps its files in memory: a checkpoint lets PostgreSQL
  // reuse the log of this reset instead of piling it up until the memory runs out.
  await db.query('checkpoint');
}
