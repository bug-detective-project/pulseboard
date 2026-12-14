import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // SWC compiles the tests as Node runs the API: with the decorators and their metadata, which NestJS
  // needs to inject a service into a controller.
  plugins: [swc.vite({ module: { type: 'es6' } })],
  test: {
    name: 'api',
    environment: 'node',
    // Every test file resets the same test database: one file at a time.
    fileParallelism: false,
  },
});
