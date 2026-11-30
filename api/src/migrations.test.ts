import { describe, expect, it } from 'vitest';
import { getDataSource } from './db/data-source';
import { useTestDatabase } from './test/database';

describe('the migrations', () => {
  useTestDatabase({ emptyEachTest: false });

  it('builds the schema from the first migration to the last', async () => {
    const db = await getDataSource();
    await db.query('drop schema public cascade; create schema public;');

    const applied = await db.runMigrations();

    // The project's migrations come first, in order; a later one (a new index, say) may follow them.
    expect(applied.map((migration) => migration.name).slice(0, 2)).toEqual(['Init1764000000000', 'SearchAndStats1764100000000']);
    const tables = await db.query(`select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by 1`);
    expect(tables.map((row: { table_name: string }) => row.table_name)).toEqual([
      'customers',
      'goals',
      'migrations',
      'products',
      'regions',
      'sale_items',
      'sales',
      'sellers',
    ]);
    const indexes = await db.query(`select indexname from pg_indexes where schemaname = 'public' and indexname like '%_idx' order by 1`);
    expect(indexes.map((row: { indexname: string }) => row.indexname)).toEqual(
      expect.arrayContaining(['sale_items_sale_id_idx', 'sales_customer_id_idx', 'sales_seller_id_idx', 'sales_sold_at_idx']),
    );
    // The entities describe the schema the migrations build: TypeORM would change nothing.
    const changes = await db.driver.createSchemaBuilder().log();
    expect(changes.upQueries.map((change) => change.query)).toEqual([]);
  });

  it('has the unaccent and pg_stat_statements extensions', async () => {
    const db = await getDataSource();
    const extensions = await db.query('select extname from pg_extension');
    expect(extensions.map((row: { extname: string }) => row.extname)).toEqual(expect.arrayContaining(['pg_stat_statements', 'unaccent']));
  });
});
