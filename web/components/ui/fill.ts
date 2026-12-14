/*
 * A list that fills the screen: from 1024px up the page is as tall as the window under the top
 * bar, the table scrolls inside its panel with its header row held at the top, and the pager stays
 * in sight. Below 1024px the rows are blocks and the page scrolls as usual. A window shorter than
 * 560px under the bar keeps the page scrolling as well, so the table never shrinks to a slit.
 */

/** The page: its heading, then the panel taking the rest of the height. */
export const FILL_PAGE = 'grid min-w-0 content-start gap-6 max-md:gap-3.5 lg:h-[max(560px,calc(100dvh-6.5rem))] lg:grid-rows-[auto_minmax(0,1fr)]';

/** The panel and the part under its filters: columns that hand their height down. */
export const FILL_COLUMN = 'lg:flex lg:min-h-0 lg:flex-col';

/** What scrolls: the table, its header row held on top with its line under it. */
export const FILL_SCROLL
  = 'lg:min-h-0 lg:flex-1 lg:overflow-auto lg:[&_thead_th]:sticky lg:[&_thead_th]:top-0 lg:[&_thead_th]:z-[1] lg:[&_thead_th]:bg-raised lg:[&_thead_th]:shadow-[inset_0_-1px_0_var(--color-border)]';
