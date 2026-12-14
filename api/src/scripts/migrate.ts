import { closeDataSource, migrate } from '../db/data-source';

/** npm run db:migrate: applies the migrations that were not applied yet, and keeps the data. */
async function main() {
  await migrate();
  await closeDataSource();
  console.log('The database is up to date.');
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
