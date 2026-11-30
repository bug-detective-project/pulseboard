# Code review: PB-103, the list that loaded everything

The sales list fetched and drew the whole period so it would scroll "without waiting". Here is the reference approach, so you can compare it with yours.

## Why it happened

- Loading everything up front moves all the waiting to the start: about 40 requests in a row, each waiting for the one before, and nothing on screen until the last one.
- Every row is real work for the browser. Seventy-nine thousand elements have to be styled, laid out and painted, and they make every later change to the page slower, scrolling included.
- The data was never needed at once: a person reads a page, filters, or jumps to the end with a sort.

## Why the reference fix is right

- One request for the page the reader is on, with the size the API already offers (50, 100 or 200).
- The pager says where the rows are in the whole list and gets to any other part of it. The store already kept the page and reset it when a filter or the region changed.
- It was measured on both sides: the first row from 34 s to about 4 s on mobile throttling, and from about 79,000 elements to about 700.

## Compare with your fix

- Did you keep fetching everything and only draw the first 200? The 40 requests stay, and the rest of the period can no longer be reached.
- Did you add `content-visibility: auto` to the rows? Painting gets cheaper, but the 40 requests and the 79,000 elements are still there.
- Did you build an infinite scroll that keeps appending rows? It starts small and grows back to thousands of rows as the reader scrolls: the limit is for the whole visit, not only the first screen.
- Did you virtualize the list? That works when only the rows in view are in the document; weigh a new dependency against a pager the project already had.
