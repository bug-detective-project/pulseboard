# Solution: One query for the whole page

**Root cause.** `SalesService.page` in `api/src/sales/sales.service.ts` reads the page in two steps: one query for the ids and plain columns of the sales, then a loop that asks, for each sale, for its customer, its seller, the seller's region and the sum of its items. Four queries a row: 2 + 4 × 50 = 202 for a page of 50, 802 for 200. This is the N + 1 queries problem: the cost grows with the size of the page.

## Step by step

1. **Measure.** Reset `pg_stat_statements`, request `/api/sales?pageSize=50`, and list the queries by `calls`: four short queries with 50 calls each (`customers where id = $1`, `sellers where id = $1`, `regions where id = $1`, `sale_items where sale_id = $1`), plus the count and the list with 1 each.
2. **Find the loop.** After the list, `for (const sale of list)` runs the four queries for each row.
3. **Join instead of looping.** The file already has the pieces: `SALE_COLUMNS` (the sale with the customer's company, the seller's name and the region's name), `SALE_TABLES` (the joins) and `ITEMS_COLUMN` (the sum of the items as a subquery). One query brings the page:

   ```ts
   const rows: FlatSale[] = await this.db.query(
     `select ${SALE_COLUMNS}, ${ITEMS_COLUMN}
      ${SALE_TABLES}
      ${where}
      ${orderSql(filters)}
      limit $${parameters.length + 1} offset $${parameters.length + 2}`,
     [...parameters, pageSize, (page - 1) * pageSize],
   );
   ```

   and `rows.map(nested)` turns each flat row into the answer's shape. Drop the first list and the loop.
4. **Fix the comment** above the query: it said one query per sale kept the memory low. A page is at most 200 rows either way; the reference says what the query does.
5. **Measure again.** 2 queries for 50 rows and 2 for 200; the page of 200 answers in under 10 ms.

The reference also adds a regression test, `api/src/sales/salesQueries.test.ts`: with 210 sales, a page of 50 and a page of 200 cost the same number of queries, at most 3.

Then run `npm test`, measure once more, and move the card to **In QA**.
