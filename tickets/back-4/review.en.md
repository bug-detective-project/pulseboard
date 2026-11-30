# Code review: PB-204, two answers to the same question

The report asked the database for its total in a second place, and the second place forgot a condition. Here is the reference approach, so you can compare it with yours.

## Why it happened

- The rows and the total answered the same question, "what did we sell", in two queries. Two queries means two `where` clauses that have to stay the same, and nothing keeps them so.
- The new query was written to save a sum in code. The sum over 40 rows costs nothing; the second query costs a scan of the month and a chance to disagree.
- The refunds were in the report already, apart, which made the error easy to see once someone added the rows by hand, and easy to miss for everyone else.

## Why the reference fix is right

- The total is computed from the rows the report shows, so by construction it is their sum, filters and status included.
- One query less on every report.
- The CSV's total line comes from the same numbers, so the export is right with no change to the controller.
- The regression test puts a refund in the month, which is exactly the case the old tests did not have.

## Compare with your fix

- Did you add `s.status = 'paid'` to the totals query? The numbers are right today, and the report still has two queries that must keep the same conditions forever.
- Did you subtract the refunds from the totals? The revenue is right and the count is not, and the next status (a cancelled order, say) breaks it again.
- Did you fix the CSV in the controller only? The page keeps the wrong total.
