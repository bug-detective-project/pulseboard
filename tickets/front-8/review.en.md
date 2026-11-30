# Code review: PB-108, a layout tuned for one screen

Fixed widths and hand-picked colours made the desktop line up and the phone break. Here is the reference approach, so you can compare it with yours.

## Why it happened

- "Four columns of the same width, so the numbers line up" is true on a wide screen. A width in pixels does not shrink, so on a phone the columns run off the edge, and the band's `overflow-hidden` hides them instead of letting them wrap.
- A minimum width on a component used everywhere reaches every page, including its phone layout, where the table is no longer a table at all.
- A grey that looks fine on one monitor can be too faint on another and outdoors. The theme's tokens exist so that contrast is checked once, where the colour is defined.

## Why the reference fix is right

- The band goes back to columns that follow the breakpoints: four on a desktop, two on a tablet, one on the narrowest phone.
- The table loses the minimum width; its block layout below `lg` is what makes it readable on a phone.
- Secondary text uses `text-muted`, and the regression test keeps colours out of the components, so the next one goes to `globals.css` too.

## Compare with your fix

- Did you add `overflow-x: auto` around the tables and the band? The page stops sliding, and the reader has to scroll each table and the indicators sideways to read them.
- Did you change the hex colours to lighter hex colours? The contrast passes today, and the next theme change misses them.
- Did you only test at 375 px? The breakpoints between 375 and 1024 matter too: check a tablet width before you call it done.
