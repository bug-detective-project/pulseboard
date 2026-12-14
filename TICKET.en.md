# PB-101: The overview takes almost 4 seconds to show its numbers on a phone

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Improvement |
| Status | To Do |
| Priority | High |
| Reporter | Dana Castillo (Sales manager) |
| Track | Front-end |
| Affects version | 1.0 |
| Component | Web (overview) |
| Labels | `performance`, `overview` |
| Sprint | PB Sprint 21 |
| Created | Dec 14, 2026 07:50 |

## Description

I open the overview on my phone every morning before the stand-up. For a few seconds it shows grey boxes, and only then do the numbers come. The sellers on the road say the same, and some of them close the tab before it finishes.

Elena measured it with Lighthouse in its mobile mode: the **Largest Contentful Paint** of the overview is **3.8 seconds**. Google calls anything over 2.5 seconds "needs improvement", and that is our target too: **under 2.5 seconds**.

## How to measure

1. In the workspace terminal, run `npm run preview`. Do not measure on `npm run dev`: the development server is slow by nature, and a number read on it says nothing.
2. Open the overview in Chrome, then DevTools → **Lighthouse**: mode **Navigation**, device **Mobile**, category **Performance**, **Analyze page load**.
3. Read **Largest Contentful Paint**. Further down, the report names the LCP element and breaks its time into phases.

You can also look at what the server sends before any script runs:

```sh
curl -s localhost:5173/ | grep -o 'Quarter close on Friday'
```

## Expected result

- The numbers of the overview are in the first HTML the server sends: the notice, the indicators of the period and the latest sales.
- LCP under 2.5 s in Lighthouse's mobile mode.

## Actual result

- The first HTML has only the grey boxes, and the `curl` above prints nothing.
- LCP about 3.8 s with Lighthouse's mobile throttling. Your computer may give another number; the cause is the same.

## Acceptance criteria

- [ ] The HTML the server sends for the overview already has the notice, the indicators of the period and the latest sales, for any period and region chosen in the address (`/?days=7`, `/?region=2`). QA reads the HTML the server sends, as the `curl` above does.
- [ ] LCP under 2.5 s in Lighthouse's mobile mode, on `npm run preview`.
- [ ] When the API cannot answer, the overview still shows the API's message.

## Environment

- PulseBoard 1.0, `npm run preview`
- `PULSEBOARD_TODAY=2026-12-15`
- Chrome, Lighthouse in mobile mode (Slow 4G, a CPU 4 times slower)

## Activity

**Elena Sokolova** · Dec 14, 2026 08:30
> I timed the API with `curl`: it answers the overview in about 10 ms. The rest of the almost four seconds goes somewhere else.
