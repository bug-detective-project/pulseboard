# Code review: PB-202, the month that hid from the index

A filter written on an expression of the column read the whole table for one month. Here is the reference approach, so you can compare it with yours.

## Why it happened

- A B-tree index on `sold_at` keeps the rows in the order of `sold_at`. A condition like `sold_at >= a and sold_at < b` is a slice of that order. `date_trunc('month', …) = x` is not: the index knows nothing about the result of the function.
- Without a usable index, the plan reads every page and evaluates the expression for each row. With two years of sales that is about 500 pages per query, and it grows every month.
- The numbers were right, so nothing failed. Only the plan and the blocks read showed the cost.

## Why the reference fix is right

- A month in Portland becomes a range of instants, the same shape the other periods of the service already use, so one filter serves every period.
- No new index, no migration: the index that was already there serves the range.
- It was measured on both sides: 1,502 blocks before, about 100 after, the same numbers in the answer.

## Compare with your fix

- Did you create an index on the expression (`date_trunc('month', sold_at at time zone 'America/Los_Angeles')`)? It is a valid fix: PostgreSQL can index it, because the time zone is fixed. It is a second index on the same column, written to on every sale, for a question the first one already answers.
- Did you fix only the rows query? The refunds and the previous month still read the whole table: count the blocks of every query of the request.
- Did you compare `sold_at::date` with the days of the month? The cast uses the server's time zone, not Portland's, and it is an expression again.
