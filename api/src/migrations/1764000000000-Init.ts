import type { MigrationInterface, QueryRunner } from 'typeorm';

/** The tables of the dashboard. Money is in cents; the indexes are the ones the screens read by. */
export class Init1764000000000 implements MigrationInterface {
  name = 'Init1764000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      create table regions (
        id serial primary key,
        name text not null
      );
      create table sellers (
        id serial primary key,
        name text not null,
        region_id integer not null references regions (id)
      );
      create table customers (
        id serial primary key,
        company text not null,
        contact text not null,
        city text not null,
        state text not null,
        owner_id integer not null references sellers (id)
      );
      create table products (
        id serial primary key,
        name text not null,
        price_cents integer not null
      );
      create type sale_status as enum ('paid', 'refunded');
      create table sales (
        id serial primary key,
        number text not null unique,
        customer_id integer not null references customers (id),
        seller_id integer not null references sellers (id),
        sold_at timestamptz not null,
        status sale_status not null,
        total_cents integer not null
      );
      create index sales_sold_at_idx on sales (sold_at);
      create index sales_seller_id_idx on sales (seller_id);
      create index sales_customer_id_idx on sales (customer_id);
      create table sale_items (
        id serial primary key,
        sale_id integer not null references sales (id),
        product_id integer not null references products (id),
        quantity integer not null,
        unit_cents integer not null
      );
      create index sale_items_sale_id_idx on sale_items (sale_id);
      create table goals (
        month text primary key,
        goal_cents integer not null
      );
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      drop table goals, sale_items, sales, products, customers, sellers, regions;
      drop type sale_status;
    `);
  }
}
