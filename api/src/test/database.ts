import pg from 'pg';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import { databaseUrl } from '../config';
import { closeDataSource, getDataSource, rebuildSchema } from '../db/data-source';

/** The tests never touch the database of DATABASE_URL: they use this one, on the same server. */
const TEST_DATABASE = 'pulseboard_test';

/** The address of the test database, created the first time it is asked for. */
async function testDatabaseUrl(serverUrl: string): Promise<string> {
  const url = new URL(serverUrl);
  const client = new pg.Client({ connectionString: url.toString() });
  await client.connect();
  try {
    const found = await client.query('select 1 from pg_database where datname = $1', [TEST_DATABASE]);
    if (found.rowCount === 0) {
      await client.query(`create database ${TEST_DATABASE} template template0`);
    }
  } finally {
    await client.end();
  }
  url.pathname = `/${TEST_DATABASE}`;
  return url.toString();
}

/**
 * Points the code under test at the test database, with the schema of the last migration. With
 * `emptyEachTest` (the default) every test starts with empty tables and builds its own rows.
 */
export function useTestDatabase({ emptyEachTest = true }: { emptyEachTest?: boolean } = {}) {
  let saved: string | undefined;

  beforeAll(async () => {
    saved = process.env.DATABASE_URL;
    process.env.DATABASE_URL = await testDatabaseUrl(databaseUrl());
    await rebuildSchema();
  }, 60_000);
  if (emptyEachTest) {
    beforeEach(async () => {
      const db = await getDataSource();
      await db.query('truncate sale_items, sales, customers, products, sellers, regions, goals restart identity cascade');
    });
  }
  afterAll(async () => {
    await closeDataSource();
    process.env.DATABASE_URL = saved;
  });
}
