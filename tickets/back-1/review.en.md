# Code review: PB-201, four queries a row

A page of sales was built one row at a time, four queries for each. Here is the reference approach, so you can compare it with yours.

## Why it happened

- Reading the related rows one by one is the natural shape of a loop, and with a handful of rows it is invisible. The cost is per row: 50 rows, 200 queries; 200 rows, 800.
- Every query pays a round trip, a plan and a lock on the connection, however small it is. Hundreds of them on every page view add up, for the reader and for the database the reports share.
- "One query per sale keeps the memory low" sounds careful, but a page is at most 200 rows: the joined rows of a page fit in memory many times over.

## Why the reference fix is right

- One query with the joins brings the page with everything it shows; the count is the second. The cost no longer depends on the page size.
- It reuses the column list and the joins the service already had, so the list and the detail of a sale read the same columns.
- It was measured on both sides: 202 and 802 queries before, 2 and 2 after; about 300 ms down to under 10 for 200 rows.

## Compare with your fix

- Did you run the four queries per row in parallel with `Promise.all`? The time drops, and the database still gets 800 queries for a page.
- Did you read the customers, sellers, regions and items of the page in four batch queries (`where id = any($1)`) and join them in code? It is a valid fix: six queries for any page size. It is more code than one query with joins.
- Did you add a cache in front of the lookups? The first reader of every page still pays, and the cache now has to be kept up to date.
