# Solution: One time zone for the server and the browser

**Root cause.** `web/components/overview/LatestSales.tsx` is a client component that formats the time with its own `Intl.DateTimeFormat`, created without a `timeZone`. A formatter without one uses the time zone of the machine running it. The server writes the HTML with the server's time zone; the browser renders the same component again with the reader's. The texts differ, React reports a hydration error and keeps the browser's text, so the time flashes and ends in the reader's time zone instead of Portland's.

## Step by step

1. **Reproduce it.** `npm run preview`, DevTools → Sensors → Location **Tokyo**, reload: Cedar Ridge Clinic shows Dec 16, 2:57 AM, and the console has a hydration error.
2. **Compare the two sides.** `curl -s localhost:5173/ | grep -o 'Dec 1[56], 2026, [0-9:]* [AP]M'` prints the server's version: another time.
3. **Find the formatter.** `LatestSales.tsx` writes the When column with `WHEN.format(new Date(sale.soldAt))`, and `WHEN` has no `timeZone`.
4. **Use the app's formatter.** `formatWhen` in `web/lib/format/dates.ts` writes an instant in `America/Los_Angeles`, with the plain space before AM and PM that every ICU version agrees on:

   ```tsx
   import { formatWhen } from '../../lib/format/dates';

   { key: 'when', header: 'When', cell: (sale) => formatWhen(sale.soldAt) },
   ```

5. **Drop `'use client'` and the local `WHEN`.** The latest sales have no state and no event: as a server component they are not rendered again in the browser at all.
6. **Check again in Tokyo.** 9:57 AM, the same as the server's HTML, and a clean console.

The reference also adds a regression test, `web/components/overview/latestTimeZone.test.tsx`: in a process set to Tokyo, the latest sales show Dec 15, 2026, 9:57 AM.

Then run `npm test` and move the card to **In QA**.
