import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * unaccent lets the customer search find "José" when someone types "Jose". pg_stat_statements
 * counts the queries every request makes (the server loads it: services.json).
 */
export class SearchAndStats1764100000000 implements MigrationInterface {
  name = 'SearchAndStats1764100000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      create extension if not exists unaccent;
      create extension if not exists pg_stat_statements;
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      drop extension pg_stat_statements;
      drop extension unaccent;
    `);
  }
}
