# PB-205: The customer search does not find "José" when you type "jose"

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Bug |
| Status | To Do |
| Priority | High |
| Reporter | Dana Castillo (Sales manager) |
| Track | Back-end |
| Affects version | 1.0 |
| Component | API (customers) |
| Labels | `customers`, `search` |
| Sprint | PB Sprint 21 |
| Created | Dec 15, 2026 10:40 |

## Description

Half of our customers have a name with an accent: José, Peña, Añejo, Zoë. Nobody types the accents on a phone. Since the last version, the **Customers** search only finds a name when you type it exactly as it is written: `anejo` finds nothing, while Café Añejo Roasters is one of our oldest customers. `jose alvarez` finds nothing either, and typing `José` with the accent misses every Jose written without one.

The search box says it searches the company, the contact and the city "whatever the accents and the capitals". It used to.

## Steps to reproduce

1. Open **Customers** and type `anejo`: nothing.
2. Type `pena sons`: nothing, but Peña & Sons Dental is a customer.
3. Type `José`, then `jose`: two different counts.

Through the API:

```sh
curl -s 'localhost:3001/api/customers?q=anejo' | grep -o '"total":[0-9]*'
curl -s 'localhost:3001/api/customers?q=Jos%C3%A9' | grep -o '"total":[0-9]*'
curl -s 'localhost:3001/api/customers?q=jose' | grep -o '"total":[0-9]*'
```

## Expected result

- `anejo` finds **Café Añejo Roasters**; `jose alvarez` finds it too (its contact is José Álvarez); `pena sons` finds **Peña & Sons Dental**; `bronte` finds **Brontë Bookkeeping**.
- `José` and `jose` find the same customers.
- Capitals do not matter, every word must match, and `%`, `_` and `'` are still searched as text.

## Actual result

- `anejo` finds nothing; `José` finds only the names written with the accent.

## Acceptance criteria

- [ ] A word typed without accents finds the names written with them, in the company, the contact and the city.
- [ ] A word typed with an accent finds the names written with it and without it.
- [ ] `%`, `_` and `'` are still searched as text, and every word still has to match.

## Environment

- PulseBoard 1.0, full sample data (`npm run db:reset`)
- `PULSEBOARD_TODAY=2026-12-15`

## Activity

**Elena Sokolova** · Dec 15, 2026 11:00
> The database has had `unaccent` installed since the first version, for exactly this.
