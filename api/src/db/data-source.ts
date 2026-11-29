import 'reflect-metadata';
import { types } from 'pg';
import { DataSource, type DataSourceOptions } from 'typeorm';
import { databaseUrl } from '../config';
import { Customer } from '../entities/customer.entity';
import { Goal } from '../entities/goal.entity';
import { Product } from '../entities/product.entity';
import { Region } from '../entities/region.entity';
import { SaleItem } from '../entities/sale-item.entity';
import { Sale } from '../entities/sale.entity';
import { Seller } from '../entities/seller.entity';
import { Init1764000000000 } from '../migrations/1764000000000-Init';
import { SearchAndStats1764100000000 } from '../migrations/1764100000000-SearchAndStats';

// Counts and sums of cents arrive as int8, which pg hands over as text; every one of them fits a
// JavaScript number.
types.setTypeParser(types.builtins.INT8, Number);

export const ENTITIES = [Region, Seller, Customer, Product, Sale, SaleItem, Goal];
export const MIGRATIONS = [Init1764000000000, SearchAndStats1764100000000];

/** How to reach the database, for the API (DatabaseModule) and for the scripts and the tests. */
export function dataSourceOptions(url = databaseUrl()): DataSourceOptions {
  return { type: 'postgres', url, entities: ENTITIES, migrations: MIGRATIONS, migrationsTableName: 'migrations' };
}

let shared: Promise<DataSource> | undefined;

/** The connection of the scripts and the tests, opened on first use. The API opens its own. */
export function getDataSource(): Promise<DataSource> {
  shared ??= new DataSource(dataSourceOptions()).initialize().catch((error: unknown) => {
    shared = undefined;
    throw error;
  });
  return shared;
}

export async function closeDataSource(): Promise<void> {
  const open = shared;
  shared = undefined;
  if (open) {
    await (await open).destroy();
  }
}

/** Applies the migrations that were not applied yet, and keeps the data. */
export async function migrate(): Promise<void> {
  await (await getDataSource()).runMigrations();
}

/** Drops every table, and the record of the migrations with them, and builds the schema again. */
export async function rebuildSchema(): Promise<void> {
  const db = await getDataSource();
  await db.query('drop schema public cascade; create schema public;');
  await db.runMigrations();
}

/** True once the tables exist: the API creates the sample data on its first start. */
export async function isInitialized(): Promise<boolean> {
  const [row] = await (await getDataSource()).query(`select to_regclass('public.sales') is not null as ready`);
  return row.ready;
}
