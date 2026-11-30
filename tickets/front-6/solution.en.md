# Solution: Give the chart every day of the period

**Root cause.** The API sends `byDay` with only the days that had sales, so Thanksgiving is not in it. `OverviewView` already builds `filled` with `fillDays(overview.byDay, overview.from, overview.to)`: every day of the period, with zeros for the days with no sale. The indicators and the table of the days get `filled`, but the chart gets `overview.byDay`, the list with the gap. The chart draws the days it is given, so Nov 25 and Nov 27 end up side by side, and its description has no day without sales to name.

## Step by step

1. **Reproduce it.** On the overview with 30 days, hover the bars around the end of November: Nov 25, then Nov 27.
2. **Check the data.** `curl -s 'localhost:3001/api/overview?days=30'`: `byDay` has 29 rows, none for 2026-11-26.
3. **Follow the days.** In `web/components/overview/OverviewView.tsx`, `filled` goes to `IndicatorBand` and `DayTable`, and `overview.byDay` goes to `SalesChartFrame`.
4. **Hand the chart the full list:**

   ```tsx
   <SalesChartFrame days={filled} />
   ```

   `SalesChart` marks a day whose `sales` is 0 as a zero day, with the dashed mark, and `describeDays` names it: "No sale on Thursday, Nov 26."
5. **Check again.** 30 bars, Thanksgiving drawn as a zero.

The reference also adds a regression test, `web/components/overview/chartEveryDay.test.tsx`: the overview hands its chart the 30 days from Nov 16 to Dec 15, Thursday, Nov 26 among them.

Then run `npm test` and move the card to **In QA**.
