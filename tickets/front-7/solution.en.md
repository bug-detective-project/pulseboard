# Solution: The app's own formats on the Customers screen

**Root cause.** `web/components/customers/CustomerTable.tsx` writes its words by hand. The summary of a search is `` `${shown.total} customers match "${filters.q}"` ``: a fixed plural and a number with no thousands separator. The table also keeps its own `formatDay`, which builds an `Intl.DateTimeFormat` with `navigator.language`, so a browser in German writes "10. Dez. 2026". The rest of the app uses the shared helpers, which are written in American English.

## Step by step

1. **Reproduce it.** On Customers, search `Saguaro Distillery`: "1 customers match". Search `a`: "1955 customers match". With DevTools → Sensors → Locale `de-DE`, the last purchase reads "10. Dez. 2026".
2. **Find the summary.** The `Pager` of the table gets `summary={filters.q ? \`${shown.total} customers match …\` : undefined}`.
3. **Count with the app's helper.** `plural` from `web/lib/format/plural.ts` writes the count with `en-US` and picks the noun:

   ```tsx
   summary={filters.q ? `${plural(shown.total, 'customer', 'customers')} ${shown.total === 1 ? 'matches' : 'match'} "${filters.q}"` : undefined}
   ```

4. **Write the date with the app's formatter.** Remove the table's own `formatDay` and import the shared one, which writes a day in American English at noon UTC, so no language and no time zone moves it:

   ```tsx
   import { formatDay } from '../../lib/format/dates';
   ```

5. **Check again**, in the German browser too: "1 customer matches", "1,955 customers match", "Dec 10, 2026".

The reference also adds a regression test, `web/components/customers/customerWords.test.tsx`: "1 customer matches" for one, "1,204 customers match" with its comma, and "Dec 10, 2026" when the browser speaks German.

Then run `npm test` and move the card to **In QA**.
