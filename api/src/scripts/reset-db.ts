import { today } from '../clock';
import { closeDataSource } from '../db/data-source';
import { resetDatabase } from '../seed/seed';

/** npm run db:reset: drops everything and loads the full sample again. */
async function main() {
  const started = Date.now();
  await resetDatabase(today());
  await closeDataSource();
  console.log(`The sample data of ${today()} is ready (${((Date.now() - started) / 1000).toFixed(1)} s).`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
