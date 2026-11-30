# Code review: PB-109, a feature with a budget

A new card on a page that had just been made fast, and a budget written in numbers before the first line of code. Here is the reference approach, so you can compare it with yours.

## What the budget asked

- A performance budget turns "do not make it slower" into numbers someone can check: here, the script the page downloads and the requests it sends while loading.
- Writing it down before the work changes the design. The question stops being "how do I draw a card" and becomes "where do the numbers come from, and what does that cost the reader".
- The overview already read the API on the server. Anything read there arrives in the HTML for free.

## Why the reference is right

- The goal is read in `loadOverview`, in parallel with the overview, so the page waits for both at once, not one after the other.
- `GoalCard` is a server component built on the band's own `Indicator`: same label, value and note as its neighbours, so it looks like part of the band, and it adds no script.
- The arithmetic lives in `goalProgress`, a plain function with its own tests (0% without a goal, never a division by zero).
- It was measured: 259.7 kB and no request, the same as before the card.

## Compare with your solution

- Did you fetch the goal in the browser, in a client component? It fits the budget (one request), and the card shows a moment after the rest of the band, which can also move the layout.
- Did you add a chart library or a gauge component for the meter? Check the bytes: a few lines of CSS do the same.
- Did you compute the percent with `Math.floor`, or let a goal of zero divide by zero? The card's rules say `round`, and a month without a goal says Not set.
- Did you forget the region? The indicators follow the region and the goal does not; the label has to say so.
