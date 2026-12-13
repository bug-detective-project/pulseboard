# PulseBoard

The sales dashboard of Harbor & Pine Supply, a distributor of office and breakroom supplies in Portland, Oregon: forty sellers in four regions (West, Mountain, Midwest and Northeast) sell to about two thousand businesses, and Dana Castillo, the sales manager, follows the month on these screens. The company and everyone in it are made up.

PulseBoard is one of the projects of [Bug Detective](https://github.com/bug-detective-project), a game in which the player fixes bugs in real code. This branch, `main`, is the app with every bug fixed.

## Running it

You need Node.js 26.12.1 or newer and a PostgreSQL 17 whose address is in `DATABASE_URL`, started with `shared_preload_libraries=pg_stat_statements`. Inside Bug Detective the workspace already has both.

```sh
npm install
npm run dev
```

- The site opens at <http://localhost:5173> and the API answers at <http://localhost:3001>; the site sends every `/api` request to the API.
- The first start on an empty database creates the tables and the sample company: two years of sales, about 60,000 of them. It takes a few seconds.
- There is no sign-in. The region chosen in the top bar filters every screen.

`npm run dev` is the way to work: pages are compiled when they are opened, and a change shows at once. **To measure speed, use `npm run preview`**, which builds the site for production and serves the build (with the API) on the same addresses. The development server is slow by nature and sends far more code than the build does, so a number read on it says nothing about the app.

Other commands:

| Command                                 | What it does                                                                                                                                                      |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run preview`                       | Builds the site and serves it with the API, as it would run for real                                                                                              |
| `npm test`                              | Runs the tests of the API and of the site. The API's tests use a database of their own, `pulseboard_test`, on the same PostgreSQL, and build their own small data |
| `npm run db:reset`                      | Brings the sample company back, from the first migration                                                                                                          |
| `npm run db:migrate`                    | Applies the migrations that are new and keeps the data                                                                                                            |
| `npm run lint` and `npm run format`     | `lint` checks the TypeScript files with ESLint and the types of both sides (`npm run lint:fix` fixes what ESLint can); `format` formats everything else           |
| `npm run typecheck` and `npm run build` | Checks the types of both sides, and builds the site                                                                                                               |

The API documents itself: <http://localhost:3001/api/docs> is the interface, and `/api/docs-json` the OpenAPI document. Settings has a link to it.

### The day of the app

The app's day is fixed: **Tuesday, December 15, 2026**, in the time zone of Portland. Every period counts from it ("the last 30 days" are November 16 to December 15), and the sample data is written around it: the sales of the two years before, none on Thanksgiving, today's only until 10 AM. So the numbers on the screens are the same on any computer, on any date. `PULSEBOARD_TODAY` sets another day:

```sh
PULSEBOARD_TODAY=2026-11-30 npm run db:reset
PULSEBOARD_TODAY=2026-11-30 npm run dev
```

A period is always counted in days of Portland, never in UTC: a sale at 11:30 PM of November 30 in Portland belongs to November, although in UTC it is already December 1.

## Looking at the data

```sh
psql "$DATABASE_URL"
```

| Table        | What it holds                                                                                   |
| ------------ | ----------------------------------------------------------------------------------------------- |
| `regions`    | The four regions                                                                                |
| `sellers`    | The sellers, each in one region                                                                 |
| `customers`  | The businesses that buy, with their contact, their city and the seller who looks after them     |
| `products`   | What the company sells, at its list price                                                       |
| `sales`      | Every order: its number (`SO-160412`), the customer, the seller, when, the status and the total |
| `sale_items` | The lines of an order: the product, how many, and the price of one when it was sold             |
| `goals`      | The revenue goal of each month                                                                  |

A few things about this database are worth knowing before you query it:

- **Money is whole cents** everywhere: 120490 is $1,204.90. Only a screen writes dollars.
- **Revenue is the paid sales.** A sale with the status `refunded` stays in the list, but it never counts in the revenue, the number of sales or the average.
- **`sold_at` is an instant.** To get the day of Portland, write `(sold_at at time zone 'America/Los_Angeles')::date`.

PostgreSQL can tell you what a query costs. Two tools are already there:

- `pg_stat_statements` counts every statement the database runs. To see how many queries a page of the API makes, empty it, ask for the page, and read it:

  ```sql
  select pg_stat_statements_reset();
  -- now open the page, or: curl http://localhost:3001/api/sales
  select calls, query from pg_stat_statements where query not like '%pg_stat_statements%' order by calls desc;
  ```

- `EXPLAIN (ANALYZE, BUFFERS)` runs a query and shows its plan: which index it used, how many rows it read, and how many blocks of 8 kB (`shared hit` and `read`).

  ```sql
  explain (analyze, buffers) select count(*) from sales where sold_at >= '2026-11-01 07:00+00' and sold_at < '2026-12-01 08:00+00';
  ```

## How it is organized

```text
api/   the API (NestJS, TypeORM, TypeScript)
  src/<resource>/   a controller, a service and the classes of its answers, for each screen
  src/entities/     the tables, as TypeORM entities
  src/migrations/   the schema, one file for each change, oldest first
  src/seed/         the sample company: sample.sql writes it from the lists of names.ts
  src/db/           the connection to PostgreSQL
web/   the site (Next.js with the App Router, React, Tailwind, Zustand, Recharts)
  app/              one folder for each screen; a page reads the API on the server
  components/       the screens' pieces, a folder for each screen, and ui/ for what they share
  lib/              formats, periods, what the pages load, how they reach the API
  store/            the filters of the lists (Zustand)
```

A page is a server component: it reads the API on the server and hands the data to components that draw it, so the page arrives drawn. Only what needs the browser is a client component: the chart, the lists with filters, the goal's form. The chart is loaded on its own, after the page, so the rest of the app never carries the chart library.

The rules (periods, totals, grouping, formats) are small functions with tests next to them. The tests are the best description of what the app is supposed to do.

### Screens

One dark theme, described in [DESIGN.md](DESIGN.md): near-black panels drawn with hairlines, Inter for text and figures, JetBrains Mono for times, and one lavender kept for the brand mark, the main action and focus. Both fonts come with the app; nothing is loaded from the web. The screens are supported from 375px of width up: below 1200px the side panels go under the main one, below 1024px the indicators take two rows and the tables become blocks in which every value names its column, and below 900px the sections take a row of their own under the top bar.

## License

[PolyForm Noncommercial 1.0.0](LICENSE).
