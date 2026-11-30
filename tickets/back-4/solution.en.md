# Solution: The total is the sum of the rows

**Root cause.** `ReportsService.salesReport` in `api/src/reports/reports.service.ts` reads the rows by seller from the paid sales only (`s.status = 'paid'`), and the refunds apart (`s.status = 'refunded'`). But the totals come from a third query, added "instead of adding up the rows again", whose `where` has no condition on the status: it adds the refunded sales to the revenue and to the count. The report's controller writes the **All sellers** line of the CSV from those same totals, so the error reaches the export too.

## Step by step

1. **Reproduce it.** `curl -s 'localhost:3001/api/reports/sales?period=2026-11'`: `revenueCents` 41,017,945 and `sales` 2,531, while the rows of `bySeller` add up to 40,263,594 and 2,485.
2. **Check the database.** The `group by status` of the card: 2,485 paid for 40,263,594 cents, 46 refunded for 754,351. The total is paid plus refunded.
3. **Find the totals.** In `salesReport`, `const [totals] = await this.db.query(…)` reads `sum(s.total_cents)` and `count(*)` with `where s.sold_at >= $1 and s.sold_at < $2 and …`, no status.
4. **Add up the rows instead:**

   ```ts
   const bySeller = groupBySeller(rows, sellers);
   const revenueCents = bySeller.reduce((sum, row) => sum + row.revenueCents, 0);
   const sales = bySeller.reduce((sum, row) => sum + row.sales, 0);
   ```

   and remove the totals query. The total can no longer disagree with the rows, whatever the next change to the filters.
5. **Check again.** $402,635.94 from 2,485 sales on the page and in the CSV; the refunds stay in their own figure.

The reference also adds a regression test, `api/src/reports/reportTotals.test.ts`: with a refund in the month, the totals count the paid sales only and equal the sum of the rows, also filtered by region, and the CSV's last line says the same.

Then run `npm test` and move the card to **In QA**.
