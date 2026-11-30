# PB-109: Add the goal of the month to the overview, within the performance budget

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Story |
| Status | To Do |
| Priority | Medium |
| Reporter | Dana Castillo (Sales manager) |
| Track | Front-end |
| Affects version | 1.0 |
| Component | Web (overview) |
| Labels | `overview`, `goal`, `performance-budget` |
| Sprint | PB Sprint 21 |
| Created | Dec 15, 2026 10:00 |

## Description

Ruth sets the sales goal of each month in **Settings**, and the API already answers it with the revenue so far: `GET /api/goals/current`. But the overview, the page we all read every morning, does not show it. I want to see at a glance how far along the month is against its goal, and whether we are keeping pace with the calendar.

Elena's condition: the overview took work to get fast, and the card must not undo it. She wrote the budget below in numbers.

## What the card shows

A fourth indicator in the band of the overview, after **Average sale**:

```
◎ DECEMBER GOAL
50%
$211,578.65 of $420,000.00
[■■■■■■■■■■□□□□□□□□□□]
On pace: 48% of the month is gone
```

- The label is the name of the month and "goal": **December goal**.
- The value is the revenue of the month so far against the goal, as a whole percent: `round(revenueCents / goalCents × 100)`.
- The line under it: **$211,578.65 of $420,000.00**.
- A gauge filled to that percent (capped at 100%), described to screen readers as **"50% of the goal, with 48% of the month gone"**.
- The pace: **On pace** when the percent of the goal is at least the percent of the month gone (`round(dayOfMonth / daysInMonth × 100)`), **Behind** otherwise, followed by **": 48% of the month is gone"**.
- With a region chosen, the indicators show that region but the goal is still the company's: the label says **December company goal**, and the line ends with **" · all regions"**.
- A month with no goal shows **Not set**, with a link **Set the goal in Settings** to `/settings`.

## The budget

Measured today on the overview, without the card:

| Measure | Today | With the card, at most |
| --- | --- | --- |
| Script the overview downloads (compressed) | 259.7 kB | **275 kB** |
| Requests from the browser to `/api` while it loads | 0 | **1** |

How to measure: `npm run preview`, open the overview with DevTools → **Network** recording, **Disable cache** ticked. Filter by **JS** and read the transferred size at the bottom (wait for the chart to show), then filter by **Fetch/XHR** and count the requests to `/api`.

## Acceptance criteria

- [ ] The overview shows the goal card as described above, with the numbers of `GET /api/goals/current`.
- [ ] With a region chosen, the card says **December company goal** and **· all regions**.
- [ ] A month with no goal shows **Not set** and the link to Settings.
- [ ] The overview downloads at most 275 kB of script and sends at most 1 request to the API while it loads. QA measures both.
- [ ] The card fits the band at every width the overview supports, down to 375 px.

## Environment

- PulseBoard 1.0, `npm run preview`
- `PULSEBOARD_TODAY=2026-12-15` (the sample's December goal is $420,000.00)

## Activity

**Elena Sokolova** · Dec 15, 2026 10:20
> The numbers are already on the server when the overview is drawn. How you use that is up to you, as long as the budget holds.
