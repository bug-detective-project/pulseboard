# PB-105: The times of the latest sales flash and change after the page loads

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Bug |
| Status | To Do |
| Priority | Medium |
| Reporter | Dana Castillo (Sales manager) |
| Track | Front-end |
| Affects version | 1.0 |
| Component | Web (overview, latest sales) |
| Labels | `overview`, `dates`, `time-zone` |
| Sprint | PB Sprint 21 |
| Created | Dec 15, 2026 07:05 |

## Description

I am at our Boston office this week, with the Northeast team. When I open the overview, the **When** column of **Latest sales** shows one time and, a blink later, another one. And the time it settles on is not ours: the order that Cedar Ridge Clinic placed at 9:57 in the morning in Portland shows as **12:57 PM**.

Every time in PulseBoard is Portland's: the day, the reports, the goal. The sellers in four time zones compare the same numbers, so a sale has one time for all of us.

Elena saw an error in the browser console about the page not matching what the server sent.

## Steps to reproduce

1. Run `npm run preview` and open the overview in Chrome.
2. Pretend to be somewhere else: DevTools → ⋮ → **More tools** → **Sensors** → **Location**, choose **Tokyo** (or type `Asia/Tokyo` in **Timezone ID**). Keep DevTools open and reload.
3. Look at the **When** column of **Latest sales**, and at the **Console**.

Compare with what the server sends:

```sh
curl -s localhost:5173/ | grep -o 'Dec 1[56], 2026, [0-9:]* [AP]M' | head -3
```

## Expected result

- The latest sales show Portland's time for every reader: Cedar Ridge Clinic, **Dec 15, 2026, 9:57 AM**.
- The server and the browser write the same text, so nothing changes after the page loads, and the console has no hydration error.

## Actual result

- In Tokyo, Cedar Ridge Clinic shows **Dec 16, 2026, 2:57 AM**; in Boston, 12:57 PM.
- The console reports that the text of the page did not match the server's.

## Acceptance criteria

- [ ] The **When** column of **Latest sales** shows Portland's time in any browser time zone (QA opens the page in Tokyo).
- [ ] The page hydrates with no hydration error in the console.
- [ ] The other times of the app keep Portland's time too.

## Environment

- PulseBoard 1.0, `npm run preview`
- `PULSEBOARD_TODAY=2026-12-15`
- Chrome with the time zone changed in DevTools → Sensors

## Activity

**Elena Sokolova** · Dec 15, 2026 07:30
> On my computer in Portland it looks right, which is why it took a trip to Boston to notice.
