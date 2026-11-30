# Code review: PB-205, capitals are not accents

A search that ignored capitals was taken to ignore accents too. Here is the reference approach, so you can compare it with yours.

## Why it happened

- `ILIKE` is "`LIKE` without capitals". For PostgreSQL, "ñ" and "n" are different letters, so a search with `ILIKE` finds "PEÑA" typing "peña", and not "Peña" typing "pena".
- No test searched for an accented name typed without its accent, so the change passed every test. The search still worked for every name without an accent, which is most of the names a developer tries.
- An accent can be on either side: in the name, as with Añejo, or in the word typed, as with José. A fix has to fold both.

## Why the reference fix is right

- `unaccent(lower(…))` on the columns and on the word, so both sides are compared in the same form.
- The three columns joined in one string keep the rule of the search: each word may be in the company, the contact or the city, and every word must be somewhere.
- `likePattern` and `escape '\\'` keep `%`, `_` and `\` as text, so a word with them cannot widen the search.

## Compare with your fix

- Did you strip the accents of the word in TypeScript (`normalize('NFD')` and a regex)? "José" typed now finds "Jose", and "anejo" still misses "Añejo": the columns keep their accents.
- Did you add `unaccent` to the columns only? "anejo" works; "José" typed still misses every Jose.
- Did you drop the `escape` clause or build the pattern by concatenating the word into the SQL? Then `%` finds every customer, and the word is no longer a parameter.
- For a large table, an index on the expression (or a trigram index with `unaccent`) keeps this search fast; for 2,000 customers the plain scan is fine.
