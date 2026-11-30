# Solution: Keep the chart library with the chart

**Root cause.** `web/app/layout.tsx` wraps every page in `ChartsProvider`, a client component in `web/app/charts-provider.tsx` that imports the chart parts from `recharts` to hand them down through a context. What the root layout imports goes into the scripts of every page, so Settings, Customers and Reports download the whole chart library and never use it. `SalesChartFrame` still loads `SalesChart` with `next/dynamic`, but the library is no longer inside that separate file: it came in with the layout.

## Step by step

1. **Measure.** `npm run preview`, open Settings with Network on JS and the cache disabled: 258 kB transferred. Coverage shows a large script that Settings barely runs.
2. **Find who imports it.** Search the project for `recharts`: `web/app/charts-provider.tsx` and nothing else. The layout renders `<ChartsProvider>` around `<main>`.
3. **Import the parts where they are drawn.** In `web/components/overview/SalesChart.tsx`:

   ```tsx
   import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
   ```

   and draw `<BarChart>`, `<CartesianGrid>`, `<XAxis>`, `<YAxis>`, `<Tooltip>`, `<Bar>` and `<ResponsiveContainer>` instead of `kit.…`, without `useChartKit()`.
4. **Take the provider out.** Remove `<ChartsProvider>` and its import from `layout.tsx`, and delete `charts-provider.tsx`. `SalesChart` is only loaded through `next/dynamic` in `SalesChartFrame`, so the library now travels in that file, which only the overview asks for, after its first paint.
5. **Measure again.** Settings transfers about 144 kB of script; the overview still draws its chart.

The reference also adds a regression test, `web/app/layoutWithoutCharts.test.ts`: it follows the static imports of the root layout, file by file, and checks that none of them imports `recharts`.

Then run `npm test`, measure once more on `npm run preview`, and move the card to **In QA**.
