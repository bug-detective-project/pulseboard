# Solution: One page at a time

**Root cause.** `SalesTable` fetches every page of 200 of the period, one after the other, and keeps them all in one list. For the last 90 days that is about 40 requests in a row before anything shows, and then 7,861 rows drawn at once: about 79,000 elements the browser has to lay out, paint and keep while you scroll. The pager that used to sit under the table was removed, so the store's `page` and `pageSize` are no longer used.

## Step by step

1. **Measure.** `npm run preview`, open Sales with the Network panel recording: a long line of `/api/sales?page=…&pageSize=200` requests. In the Console, `document.querySelectorAll('tbody tr').length` says 7,861.
2. **Find where the requests come from.** The `useEffect` of `SalesTable.tsx` runs a loop: the first page, then `page = 2, 3, …` while `(page - 1) * ALL_AT_ONCE < first.total`.
3. **Ask for one page.** The query of the effect already carries the store's `page` and `pageSize`; send it as it is:

   ```tsx
   apiGet<SalePage>('/sales', JSON.parse(queryKey)).then(
   ```

   and drop the loop and `ALL_AT_ONCE`.
4. **Bring the way through the list back.** Under the table, render the pager with the store's actions:

   ```tsx
   <Pager
     page={filters.page}
     pageSize={filters.pageSize}
     total={shown.total}
     note={ORDER[`${filters.sort}-${filters.dir}`]}
     onPage={setPage}
     onPageSize={(size) => setPageSize(size as SalesFilters['pageSize'])}
   />
   ```

   with `ORDER` naming the order of the rows ("newest first", "oldest first", "highest first", "lowest first") and `setPage` and `setPageSize` taken from the store again.
5. **Measure again.** One request when the list opens, 50 rows, about 700 elements; the first row shows in about 4 s on Lighthouse's mobile throttling, and **Next** reaches the oldest sale.

The reference also adds a regression test, `web/components/sales/salesPaged.test.tsx`: the list asks only for the first 50, says "Showing 1 to 50 of 10,412", goes to the next page and to 100 rows a page, and a new region starts again from the first page.

Then run `npm test`, measure once more on `npm run preview`, and move the card to **In QA**.
