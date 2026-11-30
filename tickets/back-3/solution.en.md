# Solution: Group in one pass

**Root cause.** `groupBySeller` in `api/src/reports/group-by-seller.ts` loops over the rows and, for each one, filters the whole list again to find the same seller's sales, then adds them up. With n rows that is n × n steps: for the report of all time, about 59,000 × 59,000, some 3.5 billion comparisons. The database answers in milliseconds; the API then spends seconds in this loop. Twice the sales would take four times as long.

## Step by step

1. **Measure.** `curl -w '%{time_total}'` on `period=all`: about 7 s. `pg_stat_statements` for the same request: a few milliseconds. The time is in the API's code.
2. **Find the step.** A `console.time` around `groupBySeller(rows, sellers)` in `ReportsService.salesReport` shows almost all the seconds there.
3. **Read the loop.** `for (const row of rows) { const sameSeller = rows.filter((other) => other.sellerId === row.sellerId); … }`: a pass over every row, inside a pass over every row.
4. **Keep running totals instead.** One pass, one lookup in a `Map` per row:

   ```ts
   const totals = new Map<number, { sales: number; revenueCents: number }>();
   let revenue = 0;
   for (const row of rows) {
     const seller = totals.get(row.sellerId) ?? { sales: 0, revenueCents: 0 };
     seller.sales += 1;
     seller.revenueCents += row.totalCents;
     totals.set(row.sellerId, seller);
     revenue += row.totalCents;
   }
   ```

   The rest of the function (the rows by seller, the averages, the shares, the order) stays.
5. **Measure again.** About 40 ms for the report of all time, with the same numbers by seller.

The reference also adds a regression test, `api/src/reports/groupFast.test.ts`: 60,000 rows of 40 sellers are grouped in under 100 ms, with every sale and every cent accounted for.

Then run `npm test`, measure once more, and move the card to **In QA**.
