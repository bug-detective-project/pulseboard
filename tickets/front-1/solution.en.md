# Solution: Draw the overview on the server

**Root cause.** `web/app/page.tsx` renders `OverviewLoader`, a client component. On the server it has no data yet, so the HTML carries only the skeleton of `app/loading.tsx`. In the browser the numbers wait for a chain: the HTML, then the scripts, then hydration, then the two requests that `useEffect` sends (`/api/overview` and `/api/goals/current`). On a phone with a slow network and a slow CPU, that chain is the 3.8 seconds.

## Step by step

1. **Measure.** `npm run preview`, then Lighthouse in mobile mode: LCP about 3.8 s. The LCP element is a text of the overview, and almost all its time is in the last phase, the render delay: the element exists only after the data comes.
2. **Read the HTML.** `curl -s localhost:5173/ | grep -o 'Quarter close on Friday'` prints nothing. The server sent no numbers.
3. **Follow the page.** `page.tsx` renders `OverviewLoader` (`'use client'`), which fetches in a `useEffect` with the browser's `apiGet` and shows `<Loading />` until then.
4. **Find the reader on the server.** `web/lib/overview/load.ts` has `loadOverview`: the same two answers, read through `lib/api/server.ts` (the API itself, next to the server), with an API error turned into the message the view shows. Nothing calls it.
5. **Let the page read and draw:**

   ```tsx
   import { OverviewView } from '../components/overview/OverviewView';
   import { loadOverview } from '../lib/overview/load';
   import { readParams } from '../lib/search-params';

   // read and drawn on the server: the first HTML already has the overview in it
   export default async function OverviewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
     return <OverviewView data={await loadOverview(readParams(await searchParams))} />;
   }
   ```

   The comment above the page said the opposite; the reference rewrites it too.
6. **Delete `OverviewLoader.tsx`.** The skeleton of `app/loading.tsx` still shows while the server reads, when you move between tabs.
7. **Measure again.** The `curl` finds the notice, and LCP falls to about 1.5 s.

The reference also adds a regression test, `web/app/overviewServerRender.test.tsx`: the page, awaited, reads through `loadOverview` and draws the indicators and the latest sales at once, with no skeleton, while nothing the browser could fetch ever answers.

Then run `npm test`, measure once more on `npm run preview`, and move the card to **In QA**.
