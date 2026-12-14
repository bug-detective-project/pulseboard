import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// The tests run in UTC, so a formatter that read the computer's time zone would fail here instead of
// on a player's computer. The formats' test also runs them in a German process in Tokyo.
process.env.TZ = 'UTC';

export default defineConfig({
  plugins: [react()],
  test: {
    name: 'web',
    environment: 'jsdom',
    setupFiles: ['./test/setup.ts'],
  },
});
