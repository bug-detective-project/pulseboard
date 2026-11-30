# Solution: Document only what the endpoint returns

**Root cause.** The documentation at `/api/docs` is generated from the code: NestJS reads the classes of the answers and their `@ApiProperty` decorators. `CustomerRow` in `api/src/customers/customers.dto.ts` still declares `email?: string` with `@ApiProperty`, from the time the contacts had an email. The service no longer selects it, so the answer never has it, while the documentation, and every client generated from it, says it does. The `?` only tells TypeScript that the field may be missing; `@ApiProperty` documents it anyway.

## Step by step

1. **Reproduce it.** `curl -s 'localhost:3001/api/docs-json' | grep -o '"email":{[^}]*}'` shows the documented field; `curl -s 'localhost:3001/api/customers'` has no `email` in any customer.
2. **Find the class.** The controller of `GET /api/customers` answers a `CustomerPage`, whose `customers` are `CustomerRow` items.
3. **Remove the field** and its decorator from `CustomerRow`:

   ```ts
   @ApiProperty({ example: 'jose.alvarez@cafeanejo.com', description: 'The email of the contact' })
   email?: string;
   ```

   Nothing reads it, and TypeScript confirms it once the field is gone.
4. **Compare everything once.** For each `GET` route of `/api/docs-json`, the keys of the documented schema against the keys of the real answer: they match everywhere now.

The reference also adds a regression test, `api/src/docsMatch.test.ts`: for every route that reads, the documented fields and the fields of the answer are the same, in both directions and in nested objects.

Then run `npm test` and move the card to **In QA**.
