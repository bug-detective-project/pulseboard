# Solution: Widths that follow the screen, colours from the tokens

**Root cause.** Three changes made for the desktop broke the phone. `IndicatorBand` lays out its indicators in four columns of 280px at every width, 1,120px in all, so on a phone three of them are cut off by the band's `overflow-hidden`. `DataTable` got `min-w-[880px]`, which also holds when the table turns into blocks on narrow screens, so every page with a table becomes 895px wide. And `Indicator` and `Pager` write their secondary text with colours picked by hand, `#5b6b7d` and `#56677a`, which reach only 3.27:1 and 3.07:1 on the panels.

## Step by step

1. **Reproduce it.** Device toolbar at 375 px: the pages slide sideways and the band shows one and a half indicators. Lighthouse's Accessibility lists the two faint texts.
2. **Find the wide elements.** In the Console, the elements whose right edge passes `innerWidth`: the tables and the band of indicators.
3. **Let the band follow the screen** in `web/components/overview/IndicatorBand.tsx`:

   ```tsx
   <div className="grid grid-cols-4 gap-px overflow-hidden rounded-panel border border-border bg-border max-lg:grid-cols-2 max-xxs:grid-cols-1">
   ```

4. **Drop the minimum width** of the table in `web/components/ui/DataTable.tsx`: `w-full border-collapse max-lg:block`. Below `lg` the table already turns each row into a block with its labels.
5. **Use the token for secondary text.** In `Indicator.tsx` and `Pager.tsx`, `text-muted` instead of `text-[#5b6b7d]` and `text-[#56677a]`. The token's colour is defined once in `globals.css` and was chosen to pass on every panel of the theme.
6. **Check again** at 375 px: nothing slides, the indicators stack, and the audit is clean.

The reference also adds a regression test, `web/components/ui/tokensOnly.test.ts`: no component or page of the site writes a colour by hand (`#…` or `rgb(…)`) in its code, comments aside; colours live in the tokens.

Then run `npm test`, check the phone width once more, and move the card to **In QA**.
