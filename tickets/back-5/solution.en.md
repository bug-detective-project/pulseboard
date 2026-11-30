# Solution: Compare without the accents, on both sides

**Root cause.** `CustomersService.page` in `api/src/customers/customers.service.ts` builds one condition per word: `c.company ilike $n or c.contact ilike $n or c.city ilike $n`. `ILIKE` folds capitals but keeps accents, so `%anejo%` does not match "Añejo", and `%josé%` does not match "Jose". The word is compared as typed against the columns as written.

## Step by step

1. **Reproduce it.** `curl -s 'localhost:3001/api/customers?q=anejo'`: `"total":0`. With `q=Jos%C3%A9` and `q=jose`, two different totals.
2. **Try the comparison by hand.** In `psql`: `select 'Añejo' ilike '%anejo%';` is false; `select unaccent(lower('Añejo')) like unaccent(lower('%anejo%'));` is true.
3. **Find the condition.** The loop over `words` in `page` pushes the `ilike` condition for each word.
4. **Fold both sides the same way:**

   ```ts
   conditions.push(`unaccent(lower(c.company || ' ' || c.contact || ' ' || c.city)) like unaccent(lower($${parameters.length})) escape '\\'`);
   ```

   `lower` folds the capitals and `unaccent` the accents, on the columns and on the word alike. Joining the three columns keeps "a word may be in any of them"; every word still adds its own condition, so all of them must match. The `unaccent` extension comes with the project's migrations.
5. **Keep the escaping.** `likePattern` already turns the word into `%word%` with `%`, `_` and `\` escaped, and `escape '\\'` tells `like` so: searching `%` still finds only a literal percent sign.
6. **Check again.** `anejo` finds Café Añejo Roasters, `pena sons` finds Peña & Sons Dental, and `José` and `jose` find the same 203 customers.

The reference also adds a regression test, `api/src/customers/accentSearch.test.ts`: jose finds José Álvarez, anejo finds Café Añejo, José finds Jose and José, and pena finds Peña & Sons among extra spaces.

Then run `npm test` and move the card to **In QA**.
