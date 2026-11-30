# PB-202: The monthly report reads the whole sales table

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Improvement |
| Status | To Do |
| Priority | Medium |
| Reporter | Elena Sokolova (IT lead) |
| Track | Back-end |
| Affects version | 1.0 |
| Component | API (reports) |
| Labels | `performance`, `database`, `reports` |
| Sprint | PB Sprint 21 |
| Created | Dec 14, 2026 15:10 |

## Description

The report of a month (**Reports**, or `GET /api/reports/sales?period=2026-11`) got slower since the last version, and it gets slower every month, because the sales table only grows. I ran its queries with `EXPLAIN (ANALYZE, BUFFERS)`: each one reads the **whole sales table**, two years of it, to keep one month. There is an index on `sold_at`; the plan does not use it.

`pg_stat_statements` agrees: the report of November reads **1,502 blocks** of 8 kB in all its queries. Reading only November's part of the table takes about **100**. Our target is **under 300**.

## How to measure

In the workspace terminal, with the API running:

```sh
psql "$DATABASE_URL" -c "select pg_stat_statements_reset()"
curl -s 'localhost:3001/api/reports/sales?period=2026-11' > /dev/null
psql "$DATABASE_URL" -c "select calls, shared_blks_hit + shared_blks_read as blocks, left(query, 100) from pg_stat_statements where query ilike 'select%' order by blocks desc"
```

Then take the heaviest query, put `EXPLAIN (ANALYZE, BUFFERS)` in front of it (with the month in place of its parameters), and read the plan: a `Seq Scan on sales` reads every page of the table; an `Index Scan` or a `Bitmap Heap Scan` reads only the pages it needs. `Buffers: shared hit=…` is the number of blocks.

## Expected result

- The report of a month reads only that month's part of the table: a few hundred blocks at most, whatever the size of the table.
- The numbers of the report do not change.

## Actual result

- Every query of the report reads the whole table: 1,502 blocks for November.

## Acceptance criteria

- [ ] All the queries of `GET /api/reports/sales?period=2026-11` together read fewer than 300 blocks. QA counts them in `pg_stat_statements` on the full sample data.
- [ ] The report keeps the paid sales and the refunds of the month in Portland's time, as before: QA compares them with the database.
- [ ] The other periods (year to date, all) keep working.

## Environment

- PulseBoard 1.0, full sample data (`npm run db:reset`)
- `PULSEBOARD_TODAY=2026-12-15`
- PostgreSQL 17 with `pg_stat_statements`

## Activity

**Ruth Adeyemi** · Dec 14, 2026 15:40
> The numbers are right, at least. I checked November against the bank by hand.
