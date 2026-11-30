# Code review: PB-203, a loop inside a loop

A grouping that looked through every row for every row took seconds on two years of sales. Here is the reference approach, so you can compare it with yours.

## Why it happened

- `rows.filter(…)` inside `for (const row of rows)` is a pass over the list for each element of the list: quadratic work. With the 30 rows of a test it is instant; with 59,000 it is 3.5 billion steps.
- The comment said a line is "complete as soon as it exists". It is, and it is rebuilt from scratch for every one of the seller's sales, about 1,500 times each.
- The database was not the problem, and the queries looked the same as before. Measuring the steps of the request is what pointed at the code.

## Why the reference fix is right

- One pass with running totals in a `Map`: each row is touched once, so the time grows in step with the sales.
- The output does not change: the same rows by seller, averages, shares and order, which the unit tests and the comparison with the database confirm.
- It was measured on both sides: about 7.2 s before, about 40 ms after.

## Compare with your fix

- Did you move the grouping into SQL (`group by seller_id` with `count` and `sum`)? It is a valid fix and the database is good at it; keep the averages and the shares the same, and remember the region filter.
- Did you sort the rows by seller and then group the runs? It works, in n log n; the `Map` does it in one pass without the sort.
- Did you cache the report? The first reader still waits seven seconds, and the cache has to forget it whenever a sale changes.
- Did you parallelize the loop? The work is the same 3.5 billion steps, spread around.
