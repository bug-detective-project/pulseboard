import type { AddressInfo } from 'node:net';
import { today } from './clock';
import { port } from './config';
import { createApp } from './create-app';
import { closeDataSource, isInitialized } from './db/data-source';
import { resetDatabase } from './seed/seed';

async function main() {
  // The first start on a new database: the tables and the sample company.
  if (!(await isInitialized())) {
    console.log('Creating the sample data of Harbor & Pine Supply...');
    await resetDatabase(today());
  }
  await closeDataSource();
  const app = await createApp();
  await app.listen(port, '0.0.0.0');
  // With PORT=0 the system picks the port: print the one the API got.
  const { port: listening } = app.getHttpServer().address() as AddressInfo;
  console.log(`PulseBoard API on http://localhost:${listening}`);
}

void main();
