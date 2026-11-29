import { port } from './config';
import { createApp } from './create-app';

async function main() {
  const app = await createApp();
  await app.listen(port, '0.0.0.0');
  console.log(`PulseBoard API on http://localhost:${port}`);
}

void main();
