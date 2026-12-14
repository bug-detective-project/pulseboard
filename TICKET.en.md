# PB-201: A page of sales costs 202 queries

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Improvement |
| Status | To Do |
| Priority | High |
| Reporter | Elena Sokolova (IT lead) |
| Track | Back-end |
| Affects version | 1.0 |
| Component | API (sales) |
| Labels | `performance`, `database`, `sales` |
| Sprint | PB Sprint 21 |
| Created | Dec 14, 2026 13:30 |

## Description

Our database has `pg_stat_statements` turned on, and I look at it every Monday. Last week one endpoint stood out: `GET /api/sales`, the list on the **Sales** screen. A page of 50 sales costs **202 queries**. A page of 200, the largest the screen offers, costs **802**.

The database is next to the API, so each query is fast, but they add up: the page of 200 takes about **300 ms** where it used to take under 10, and every person who opens Sales sends hundreds of small queries to a database the reports share.

The cost of a page should not depend on how many rows it has. The list used to do it in **2 queries**.

## How to measure

In the workspace terminal, with `npm run dev` or `npm run preview` running:

```sh
psql "$DATABASE_URL" -c "select pg_stat_statements_reset()"
curl -s 'localhost:3001/api/sales?pageSize=50' > /dev/null
psql "$DATABASE_URL" -c "select calls, left(query, 80) from pg_stat_statements where query ilike 'select%' order by calls desc"
```

The `calls` column says how many times each query ran during that one request. Do the same with `pageSize=200`, and time a request with `curl -s -o /dev/null -w '%{time_total}\n' 'localhost:3001/api/sales?pageSize=200'`.

## Expected result

- A page of sales costs the same small number of queries for 50, 100 or 200 rows.
- The answer does not change: every row keeps its customer, its seller and region, its items and its total.

## Actual result

- 202 queries for 50 rows, 802 for 200: two for the page, then four for each sale.

## Acceptance criteria

- [ ] `GET /api/sales` costs the same number of queries for `pageSize=50` and `pageSize=200`, and at most 6. QA counts them in `pg_stat_statements` on the full sample data.
- [ ] Every row keeps its customer, its seller with the region, its number of items and its total.
- [ ] The filters, the sorting and the paging of the list keep working.

## Environment

- PulseBoard 1.0, full sample data (`npm run db:reset`)
- `PULSEBOARD_TODAY=2026-12-15`
- PostgreSQL 17 with `pg_stat_statements`

## Activity

**Dana Castillo** · Dec 14, 2026 14:00
> I do not know what a query is, but the Sales screen did feel snappier last month.
