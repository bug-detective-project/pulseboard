# PB-103: The Sales screen takes half a minute and then stutters when scrolled

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Improvement |
| Status | To Do |
| Priority | High |
| Reporter | Ruth Adeyemi (Finance controller) |
| Track | Front-end |
| Affects version | 1.0 |
| Component | Web (sales list) |
| Labels | `performance`, `sales` |
| Sprint | PB Sprint 21 |
| Created | Dec 14, 2026 10:05 |

## Description

I check the sales of the quarter on the **Sales** screen at the end of every week. Since the last version, the list takes forever to show anything, and when it finally shows, scrolling it stutters so much that my laptop fan spins up. On the warehouse tablet it never finishes.

Elena looked at it with Lighthouse's mobile throttling: the first row of the last 90 days shows after **34 seconds** (it was about 4 seconds before), and the page ends up with **7,861 rows and about 79,000 elements** in the document. Lighthouse flags a page as too big at 1,400 elements.

Nobody reads 7,861 sales at once. We want the list to show a page of them quickly and let us reach any other.

## How to measure

1. In the workspace terminal, run `npm run preview`, and open **Sales** in Chrome.
2. DevTools → **Network**: reload and count the requests to `/api/sales` before the first row shows. Set the network to **Slow 4G** to feel what the tablet feels.
3. In the **Console**: `document.querySelectorAll('*').length` gives the elements in the document, and `document.querySelectorAll('tbody tr').length` the rows.
4. DevTools → **Performance**: record while you scroll the list and look for long tasks (the red corners). Lighthouse in mobile mode reports the size of the document under **Avoid an excessive DOM size**.

## Expected result

- The first rows show about as fast as the overview's.
- The document holds one page of rows, not the whole period.
- Every sale of the period can still be reached, page by page or by scrolling.

## Actual result

- One request after another to `/api/sales`, about 40 for the last 90 days, before anything shows: 34 s with Lighthouse's mobile throttling.
- 7,861 rows and about 79,000 elements in the document; scrolling drops frames.

## Acceptance criteria

- [ ] Opening the list asks the API for at most 3 pages of sales before it settles, not for the whole period. QA counts the requests to `/api/sales`.
- [ ] The sales table never holds more than 200 rows in the document, for any period, also after going through the list.
- [ ] The oldest sale of the period can be reached, by going through the pages or by scrolling the list. QA checks it on the last 7 days.
- [ ] The filters, the sorting and the export keep working, and a new region still starts the list from its beginning.

## Environment

- PulseBoard 1.0, `npm run preview`
- `PULSEBOARD_TODAY=2026-12-15` (7,861 sales in the last 90 days, 605 in the last 7)
- Chrome; Lighthouse in mobile mode (Slow 4G, a CPU 4 times slower)

## Activity

**Dana Castillo** · Dec 14, 2026 10:40
> I liked the old list better. It had pages, and it was there when I opened it.
