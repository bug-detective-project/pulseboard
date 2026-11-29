import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// The tests run in UTC and in a language other than American English, so a formatter that read the
// computer's time zone or language would fail here instead of on a player's computer.
process.env.TZ = 'UTC';

export default defineConfig({
  plugins: [react()],
  test: {
    name: 'web',
    environment: 'jsdom',
    setupFiles: ['./test/setup.ts'],
  },
});
