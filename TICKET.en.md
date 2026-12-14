# PB-204: The total of the sales report is not the sum of its rows

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Bug |
| Status | To Do |
| Priority | Highest |
| Reporter | Ruth Adeyemi (Finance controller) |
| Track | Back-end |
| Affects version | 1.0 |
| Component | API (reports) |
| Labels | `reports`, `totals`, `csv` |
| Sprint | PB Sprint 21 |
| Created | Dec 15, 2026 08:00 |

## Description

I closed November in the spreadsheet the way I do every month: export the report from **Reports** and add up the column of each seller. The rows give **$402,635.94** from **2,485** sales. The total at the top of the report, and the **All sellers** line at the bottom of the CSV, say **$410,179.45** from **2,531** sales. That is **$7,543.51** and 46 sales more than the rows.

The report also shows the refunds apart: 46 refunds, $7,543.51. The same numbers. Refunds are not revenue: the owners read the total, and it is wrong by exactly the money we gave back.

## Steps to reproduce

1. Open **Reports**, choose **November 2026**.
2. Compare the **Revenue** at the top with the sum of the **Revenue** column of the sellers, or export the CSV and add it up.

Or through the API:

```sh
curl -s 'localhost:3001/api/reports/sales?period=2026-11'
curl -s 'localhost:3001/api/reports/sales.csv?period=2026-11' | tail -2
```

And in the database:

```sh
psql "$DATABASE_URL" -c "select status, count(*), sum(total_cents) from sales where sold_at >= '2026-11-01 00:00 America/Los_Angeles' and sold_at < '2026-12-01 00:00 America/Los_Angeles' group by status"
```

## Expected result

- Revenue **$402,635.94** from **2,485** sales: the paid sales of November, the sum of the sellers' rows.
- The **All sellers** line of the CSV says the same.
- Refunds only in their own figure: 46, $7,543.51.

## Actual result

- Revenue $410,179.45 from 2,531 sales, on the page and in the CSV: the paid sales plus the refunds.

## Acceptance criteria

- [ ] The revenue and the number of sales of the report are the sum of the rows by seller, and equal the paid sales of the period in the database. QA compares them for November.
- [ ] The **All sellers** line of the CSV has the same numbers.
- [ ] Refunds stay apart, in the refunds figure only.

## Environment

- PulseBoard 1.0, full sample data (`npm run db:reset`)
- `PULSEBOARD_TODAY=2026-12-15`

## Activity

**Elena Sokolova** · Dec 15, 2026 08:30
> The total used to be added up from the rows. Someone made it "one query instead of adding up the rows again".
