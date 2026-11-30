# Code review: PB-105, the time that changed on the way

A formatter without a time zone wrote one time on the server and another in the browser. Here is the reference approach, so you can compare it with yours.

## Why it happened

- `Intl.DateTimeFormat` without `timeZone` reads the time zone of the machine. In a page rendered on the server and hydrated in the browser, that is two machines.
- "The reader's own time zone" sounds friendly, but this company works on Portland's clock: the day, the reports and the goal all are. A sale with a different time for each seller makes the numbers disagree.
- On a computer in Portland both sides agree, so the bug hides from whoever writes the code next to the server.

## Why the reference fix is right

- It uses `formatWhen`, the one formatter of instants of the app, with the language and the time zone written in it. The server and every browser write the same text.
- The component goes back to being a server component: no hydration for it, and no formatter in the browser's scripts.
- The regression test sets a process to Tokyo, where the old code fails.

## Compare with your fix

- Did you add `suppressHydrationWarning`? The warning goes away and the reader still sees the wrong time.
- Did you format the time in a `useEffect` after mounting? The flash stays (the server's text first, the browser's later), and the time is still the reader's.
- Did you write `timeZone: 'America/Los_Angeles'` into the component's own formatter? The time is right; the app now has two formatters of instants that can drift apart, one of them without the plain space before AM and PM.
