# Code review: PB-106, the day that was not there

A chart drawn from the API's rows left out the day nobody sold. Here is the reference approach, so you can compare it with yours.

## Why it happened

- A `GROUP BY day` has no row for a day without rows. The API answers what was sold, and a day with nothing sold is simply not in the answer.
- A bar chart with a category axis draws the categories it receives, evenly spaced. A missing day does not leave a gap: its neighbours close in, and the chart looks complete.
- The overview had the full list already, and two of its three parts used it. The third got the raw rows.

## Why the reference fix is right

- One list of days for the whole overview: the indicators' sparklines, the chart and the table of the days all read `filled`, so they cannot disagree.
- The chart already knew how to draw a zero day and how to describe it; it only needed the day in its data.
- The regression test checks what the chart receives from the overview, so a new part of the page cannot go back to the raw rows unnoticed.

## Compare with your fix

- Did you fill the days inside the chart? It works, and the overview now fills the same days twice in two places.
- Did you make the API return the days with no sale? Every reader of `byDay` changes, and the overview still has two lists of days.
- Did you switch the axis to a time scale so the gap shows as space? The day is still missing: no bar, no mark, nothing in the description.
