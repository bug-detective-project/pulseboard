# PB-106: Thanksgiving is missing from the chart of the days

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Bug |
| Status | To Do |
| Priority | Medium |
| Reporter | Ruth Adeyemi (Finance controller) |
| Track | Front-end |
| Affects version | 1.0 |
| Component | Web (overview, chart) |
| Labels | `overview`, `chart` |
| Sprint | PB Sprint 21 |
| Created | Dec 15, 2026 08:15 |

## Description

I was preparing the monthly note for the owners with the chart of the last 30 days. We were closed on Thanksgiving, Thursday Nov 26, and sold nothing. The chart does not show that day at all: the bar of Wednesday Nov 25 sits right next to the bar of Friday Nov 27, and the chart looks like we sold every single day.

The note above the chart even says "Every day of the period has a bar, also a day with no sale". A day with no sale should be there, as a zero, with the dashed mark the legend shows for it.

The people who read the chart with a screen reader get the same story: its description does not mention a day with no sale.

## Steps to reproduce

1. Open the overview with **30 days** chosen.
2. Count the bars of **Sales by day**, or hover them from Nov 24 to Nov 28.
3. Read the chart's description: DevTools → **Elements**, select the chart, then the **Accessibility** pane shows its name.

The API sends only the days with sales:

```sh
curl -s 'localhost:3001/api/overview?days=30' | grep -o '"day":"2026-11-2[5-7]"'
```

## Expected result

- 30 bars, one for each day from Nov 16 to Dec 15; Thursday, Nov 26 is a zero, drawn with the dashed mark.
- The chart's description says "No sale on Thursday, Nov 26".

## Actual result

- 29 bars; Nov 25 is followed by Nov 27.
- The description mentions no day without sales.

## Acceptance criteria

- [ ] The chart of the days has a bar for every day of the period, and a day with no sale is a zero with its mark.
- [ ] The chart's description, which screen readers read, names Thursday, Nov 26 as a day with no sale.
- [ ] The table of the days for screen readers keeps one row a day.

## Environment

- PulseBoard 1.0
- `PULSEBOARD_TODAY=2026-12-15`
- Any browser

## Activity

**Dana Castillo** · Dec 15, 2026 08:40
> Funny, I looked at that chart every morning and never noticed the gap. That is exactly the problem.
