# PB-102: The overview jumps down when the notice shows up

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Improvement |
| Status | To Do |
| Priority | Medium |
| Reporter | Dana Castillo (Sales manager) |
| Track | Front-end |
| Affects version | 1.0 |
| Component | Web (overview) |
| Labels | `performance`, `overview`, `notice` |
| Sprint | PB Sprint 21 |
| Created | Dec 14, 2026 09:10 |

## Description

This morning I opened the overview on my phone and went to tap **7 days**. Right then the yellow notice about the quarter close appeared at the top, everything slid down, and my finger hit **Export** instead. I got a CSV I did not want. It happens to the sellers too: the page settles, and then it jumps.

Elena ran Lighthouse in its mobile mode: the **Cumulative Layout Shift** of the overview is **0.07**, and almost all of it is the notice pushing the panels down. Google says under 0.1 is good, but we want more than "good": **nothing may move when the notice appears**, so the target is **under 0.01**.

## How to measure

1. In the workspace terminal, run `npm run preview`.
2. Open the overview in Chrome. In DevTools, set the network to **Slow 4G** and reload: watch the panels.
3. DevTools → **Rendering** → **Layout Shift Regions** paints in blue whatever moves.
4. DevTools → **Lighthouse**: mode **Navigation**, device **Mobile**, category **Performance**. Read **Cumulative Layout Shift**, and **Avoid large layout shifts** further down lists the elements that moved.

## Expected result

- The notice is in its place from the first paint, and the panels below it never move.
- CLS under 0.01 in Lighthouse's mobile mode.

## Actual result

- The page paints without the notice; a moment later the notice appears at the top and pushes everything down by its height.
- CLS about 0.07 with Lighthouse's mobile throttling (a little of it, about 0.005, is the font swapping in; the rest is the notice).

## Acceptance criteria

- [ ] Loading the overview in a phone window (412 × 823) shifts its layout by less than 0.01, also on a slow network. QA loads the page three times, with every request the browser makes to the API answering one second late, and checks each load.
- [ ] The notice still shows at the top of the overview with its title and text, and dismissing it still keeps its room.
- [ ] The fix does not trade this problem for another one: the overview does not wait longer to show, and the page does not make more requests.

## Environment

- PulseBoard 1.0, `npm run preview`
- `PULSEBOARD_TODAY=2026-12-15` (the notice of the sample data is the quarter close)
- Chrome, Lighthouse in mobile mode (Slow 4G, a CPU 4 times slower)

## Activity

**Elena Sokolova** · Dec 14, 2026 09:40
> The notice is the only thing that moves. On a fast connection you barely see it, which is why nobody caught it at the office.
