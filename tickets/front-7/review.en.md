# Code review: PB-107, the words written by hand

One screen wrote its plural, its count and its dates on its own, and all three went wrong. Here is the reference approach, so you can compare it with yours.

## Why it happened

- A plural written as text works for every count but one, and that one is the most common result of a search by name.
- `` `${count}` `` writes a number the JavaScript way, with no separator. `Intl.NumberFormat('en-US')` writes it the American way.
- `navigator.language` is the browser's language, not the app's. PulseBoard is written in American English, so its formats are too: a German date in an English sentence is neither.
- The table kept its own copy of a date formatter, so a change made to the copy reached no other screen, and no test of the shared formatter caught it.

## Why the reference fix is right

- `plural` writes the count with its comma and the right noun, and the verb follows the count.
- The shared `formatDay` writes every day of the app, with the language and the time zone fixed in it; the table's copy is gone, so the next change reaches every screen at once.
- The regression test runs in a browser that speaks German, where the old code fails.

## Compare with your fix

- Did you write `total === 1 ? 'customer matches' : 'customers match'` with the number as it comes? The plural is right; "1955" still has no comma.
- Did you only change `navigator.language` to `'en-US'` in the table's copy? The date is right, and the app still has two date formatters that can drift apart.
- Did you use `Intl.PluralRules`? It works, and it says the same as `plural` with more code; the app already had the helper.
