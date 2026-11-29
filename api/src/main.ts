import type { AddressInfo } from 'node:net';
import { port } from './config';
import { createApp } from './create-app';

async function main() {
  const app = await createApp();
  await app.listen(port, '0.0.0.0');
  // With PORT=0 the system picks the port: print the one the API got.
  const { port: listening } = app.getHttpServer().address() as AddressInfo;
  console.log(`PulseBoard API on http://localhost:${listening}`);
}

void main();
