# Code review: PB-104, the provider that carried a library

A provider "registered once for the whole app" put the chart library in every page. Here is the reference approach, so you can compare it with yours.

## Why it happened

- The bundler splits code by its imports. What the root layout imports, directly or through the files it imports, is part of every page's scripts.
- A context provider at the top of the tree is a common pattern for things every page needs (a theme, the signed-in user). The chart parts are needed by one component of one page.
- `next/dynamic` only keeps a library in a separate file when nothing else imports that library statically. One static import from the layout was enough to undo it.

## Why the reference fix is right

- The chart imports its own parts. It is loaded through `next/dynamic` with `ssr: false`, so the library downloads only on the overview, after the page is painted, while the frame keeps the chart's room.
- The layout imports nothing it does not draw, and the regression test follows its imports to keep it that way.
- It was measured on both sides: Settings from 258 kB to about 144 kB of script.

## Compare with your fix

- Did you lazy-load the provider in the layout with `next/dynamic`? Every page still downloads the library, only later.
- Did you import single parts from deep paths of the library to make it smaller? Every page still carries chart code it never draws.
- Did you move the provider into the overview's page? That works too; the provider no longer adds anything the chart's own imports do not.
- Did you check only the overview? The budget is for the pages that draw no chart: measure Settings.
