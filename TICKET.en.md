# PB-203: The report of all time takes 7 seconds to group by seller

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Improvement |
| Status | To Do |
| Priority | High |
| Reporter | Ruth Adeyemi (Finance controller) |
| Track | Back-end |
| Affects version | 1.0 |
| Component | API (reports) |
| Labels | `performance`, `reports` |
| Sprint | PB Sprint 21 |
| Created | Dec 14, 2026 16:20 |

## Description

When I choose **All time** on **Reports**, to see how much each seller sold in the two years, the page takes about **7 seconds**. **Year to date** takes almost 2. A single month is quick. **Settings** is slow too: its numbers of the database come from the same report.

Elena checked the database first: its queries for the report of all time take a few milliseconds and read about a thousand blocks, the same as before. The time goes somewhere else, after the database answers.

The report of all time has about 59,000 paid sales from 40 sellers. It answered in about 40 ms in the last version. Our limit: **under 1 second**.

## How to measure

In the workspace terminal, with the API running:

```sh
curl -s -o /dev/null -w '%{time_total}\n' 'localhost:3001/api/reports/sales?period=all'
curl -s -o /dev/null -w '%{time_total}\n' 'localhost:3001/api/reports/sales?period=2026-11'
```

Compare with the time the database spends on the same request:

```sh
psql "$DATABASE_URL" -c "select pg_stat_statements_reset()"
curl -s -o /dev/null 'localhost:3001/api/reports/sales?period=all'
psql "$DATABASE_URL" -c "select calls, round(total_exec_time) as ms, left(query, 80) from pg_stat_statements where query ilike 'select%' order by ms desc"
```

If the database takes milliseconds and the request takes seconds, the time is in the API's own code: a `console.time` around each step of the report, or Node's profiler (`node --cpu-prof`), shows which one.

## Expected result

- The report of all time answers in well under a second, and the time grows in step with the number of sales, not faster.
- The numbers by seller do not change.

## Actual result

- About 7.2 s for all time, 1.7 s for the year to date, with only milliseconds of it in the database.

## Acceptance criteria

- [ ] `GET /api/reports/sales?period=all` answers in under 1 second on the full sample data. QA times the whole request, the best of three after a warm-up.
- [ ] Every seller keeps the same number of sales and revenue, as the database has them, and the totals are the sum of the sellers.
- [ ] The other periods and Settings keep working.

## Environment

- PulseBoard 1.0, full sample data (`npm run db:reset`)
- `PULSEBOARD_TODAY=2026-12-15`

## Activity

**Elena Sokolova** · Dec 14, 2026 16:45
> Twice the sales will not take twice as long. It will take four times. That is what worries me.
