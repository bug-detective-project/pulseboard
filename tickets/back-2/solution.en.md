# Solution: Filter the month as a range the index can serve

**Root cause.** `ReportsService` in `api/src/reports/reports.service.ts` filters a month with `date_trunc('month', s.sold_at at time zone 'America/Los_Angeles') = $1`. The index on `sales (sold_at)` is ordered by `sold_at`; a condition on an expression computed from it cannot use that order, so each of the report's queries reads every page of the table and computes the expression row by row. Three queries of the report do it (the rows, the refunds and the previous month's revenue): about 500 blocks each, 1,502 in all.

## Step by step

1. **Measure.** Reset `pg_stat_statements`, request the report of November, and list the queries by blocks: three of them read about 500 blocks each.
2. **Read the plan.** `EXPLAIN (ANALYZE, BUFFERS)` of the rows query: `Seq Scan on sales`, `Filter: (date_trunc('month', timezone('America/Los_Angeles', sold_at)) = …)`, `Rows Removed by Filter` in the tens of thousands.
3. **Filter by a range.** A month in Portland is a range of instants: from its first midnight to the next month's. `instants(monthPeriod(month))` from `api/src/periods.ts` gives both, and the year-to-date and all-time periods already use them:

   ```ts
   const { start, end } = instants(range);
   // … where s.status = 'paid' and s.sold_at >= $1 and s.sold_at < $2 and ${IN_REGION}
   ```

   with `[start, end, region]` as parameters, in the rows query, the refunds query and the previous month's revenue. The `inPeriod` helper and the month branch can go.
4. **Fix the comment** above the rows query: it said a month filter cannot use the index. The range does; the reference says so.
5. **Measure again.** About 100 blocks for the whole report, and the same numbers as before.

The reference also adds a regression test, `api/src/reports/reportBlocks.test.ts`: with 5,000 sales over two years, all the queries of the report of November that read the sales, together, read fewer pages than one read of the whole table.

Then run `npm test`, measure once more, and move the card to **In QA**.
