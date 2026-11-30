# Solution: A server-rendered goal card

**The approach.** The overview is drawn on the server, from what `loadOverview` reads from the API. Reading the goal there too means the card arrives inside the first HTML, like the other indicators: no request from the browser, and, as a server component, no script either. The budget holds with room to spare.

## Step by step

1. **Measure first.** `npm run preview`, Network with the cache disabled: 259.7 kB of script, no request to `/api` from the browser.
2. **Read the goal with the overview.** In `web/lib/overview/load.ts`:

   ```ts
   const [overview, goal] = await Promise.all([apiGet<Overview>('/overview', { days, regionId }), apiGet<CurrentGoal>('/goals/current')]);
   return { overview, goal, days, regionId };
   ```

   with `goal: CurrentGoal` in `OverviewData`. An error from either request still becomes the view's message.
3. **The numbers of the card,** in `web/lib/overview/goal.ts`, next to `change`:

   ```ts
   export function goalProgress({ goalCents, revenueCents, dayOfMonth, daysInMonth }: Omit<CurrentGoal, 'month'>) {
     const percent = goalCents > 0 ? Math.round((revenueCents / goalCents) * 100) : 0;
     const pacePercent = Math.round((dayOfMonth / daysInMonth) * 100);
     return { percent, pacePercent, onPace: percent >= pacePercent };
   }
   ```

4. **The card,** `web/components/overview/GoalCard.tsx`, a server component built on `Indicator`: the label `${formatMonthName(goal.month)} goal` (or `company goal` with a region), the percent as the value, `$X of $Y` (plus ` · all regions`) as the note, then the gauge (`role="img"` with its description and a fill of `min(percent, 100)%`) and the pace line. With `goalCents === 0` it shows `Not set` and the link to Settings.
5. **Into the band.** `OverviewView` hands `goal` and `regionChosen={regionId !== undefined}` to `IndicatorBand`, which renders `<GoalCard>` after Average sale and goes back to four columns: `grid-cols-4 max-lg:grid-cols-2 max-xxs:grid-cols-1`.
6. **Measure again.** Still 259.7 kB and no request: the card is HTML.

The reference also adds a regression test, `web/components/overview/goalCard.test.tsx`: 50% on pace with 48% of the month gone, 40% behind, 0% without sales or without a goal, the card's texts and gauge, the company label with a region, and Not set.

Then run `npm test`, measure once more on `npm run preview`, and move the card to **In QA**.
