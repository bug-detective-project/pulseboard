# PB-104: Every page downloads the chart library, Settings included

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Improvement |
| Status | To Do |
| Priority | Medium |
| Reporter | Elena Sokolova (IT lead) |
| Track | Front-end |
| Affects version | 1.0 |
| Component | Web (layout, charts) |
| Labels | `performance`, `bundle` |
| Sprint | PB Sprint 21 |
| Created | Dec 14, 2026 11:20 |

## Description

The sellers open PulseBoard on their phones, on the road, often on a weak signal, so we keep an eye on how much each page downloads. I opened **Settings** with the network panel recording: **258 kB of script**, compressed. Settings has a form and four numbers. It has no chart.

The difference is the chart library. Only the overview draws a chart, and it used to load the library on its own, after the rest of the page. Now every page downloads it, Customers and Reports too (about 260 kB each).

Our budget for a page without a chart is **170 kB of script**. Settings used to be about 144 kB.

## How to measure

1. In the workspace terminal, run `npm run preview`, and open **Settings** in Chrome.
2. DevTools → **Network**: tick **Disable cache**, filter by **JS** and reload. The bar at the bottom says how much was transferred.
3. To see what is in those files, DevTools → **Coverage** (in the ⋮ menu, More tools) shows how much of each script the page never ran; Lighthouse lists the same under **Reduce unused JavaScript**.

## Expected result

- Settings, Customers, Sales and Reports download no chart code.
- Settings stays within 170 kB of script.
- The overview still draws its chart of the days.

## Actual result

- Settings downloads 258 kB of script; Customers and the overview about 260 kB.

## Acceptance criteria

- [ ] The scripts that Settings asks for, compressed, add up to at most 170 kB. QA opens Settings in a fresh browser and adds up every script it downloads.
- [ ] The overview still draws the chart of the days, with its description for screen readers.
- [ ] Every page still works as before.

## Environment

- PulseBoard 1.0, `npm run preview`
- `PULSEBOARD_TODAY=2026-12-15`
- Chrome, cache disabled

## Activity

**Dana Castillo** · Dec 14, 2026 11:45
> I do not know what a kilobyte is, but I know the sellers in Montana complain that the app eats their data plan.
