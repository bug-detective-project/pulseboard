# Code review: PB-102, the notice that came late

A notice fetched in the browser pushed the whole overview down. Here is the reference approach, so you can compare it with yours.

## Why it happened

- Content inserted above content that is already painted moves it. The browser counts that move as a layout shift, weighted by how much of the screen moved and how far.
- The notice was fetched in the browser so that "a notice published today shows without a new build". The overview is rendered on every request, so the notice it reads on the server is already today's.
- On a fast network the notice lands a few milliseconds after the first paint and the jump is easy to miss. On a phone it lands seconds later, under the reader's finger.

## Why the reference fix is right

- The notice comes from the overview the server already read, so it is in the first HTML and has its place from the first paint.
- One request less: the browser no longer asks the API for an overview the page already has.
- Dismissing still hides the text with `visibility: hidden`, which keeps its room, so the fix holds after the first paint too.

## Compare with your fix

- Did you reserve a fixed height for the notice while it loads? On a phone the text wraps to two lines and the bar grows, so something still moves; and a day with no notice leaves an empty band.
- Did you make the notice `position: fixed` or an overlay? Nothing moves, but it now covers the top of the overview, the period tabs included.
- Did you hide the whole page until the notice arrives? The shift goes away and the overview takes seconds longer to show: one problem traded for another.
- Did you animate the notice in? An animated height is still a move of everything below.
