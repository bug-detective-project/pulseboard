# PB-206: The API documentation shows an email the customers endpoint does not return

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Bug |
| Status | To Do |
| Priority | Medium |
| Reporter | Elena Sokolova (IT lead) |
| Track | Back-end |
| Affects version | 1.0 |
| Component | API (documentation, customers) |
| Labels | `openapi`, `docs`, `customers` |
| Sprint | PB Sprint 21 |
| Created | Dec 15, 2026 11:30 |

## Description

Our partner that sends the catalog mailings reads our customers through the API, with a client generated from our documentation at `/api/docs`. Their developer wrote to me: the documentation of `GET /api/customers` says each customer has an **email** (`jose.alvarez@cafeanejo.com` in the example), and their code reads it, but the field never comes. Their mailing went out with empty addresses.

We stopped returning contact emails months ago, when the contacts were reduced to a name. The documentation is generated from our code, so the code still says the field exists.

## Steps to reproduce

1. Open `localhost:3001/api/docs` and look at the schema **CustomerRow**: it has `email`.
2. Ask for the customers:

```sh
curl -s 'localhost:3001/api/customers' | head -c 400
curl -s 'localhost:3001/api/docs-json' | grep -o '"email":{[^}]*}'
```

The first answer has no `email` in any customer; the second shows it documented.

## Expected result

- The documentation describes exactly the fields each endpoint returns: no field documented that never comes, and no field returned that is not documented.

## Actual result

- `CustomerRow` documents `email`; `GET /api/customers` never returns it.

## Acceptance criteria

- [ ] For every endpoint that reads (`GET` with a JSON answer), the fields documented in `/api/docs-json` are the fields of the real answer, in both directions, nested objects included. QA compares them on the full sample data.
- [ ] The interface at `/api/docs` still works.
- [ ] The answers of the endpoints do not change.

## Environment

- PulseBoard 1.0, `npm run preview` or `npm run dev`
- `PULSEBOARD_TODAY=2026-12-15`

## Activity

**Dana Castillo** · Dec 15, 2026 11:50
> We do not have their emails anymore. Please do not make the API invent them.
