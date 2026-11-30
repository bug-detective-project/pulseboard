# Code review: PB-206, a contract that outlived its field

The documentation was generated from the code, and the code kept a field the endpoint had stopped returning. Here is the reference approach, so you can compare it with yours.

## Why it happened

- "Generated from the code" makes the documentation exactly as true as the classes it is generated from. A class that describes an answer has to change when the answer changes.
- `email?: string` with `@ApiProperty` compiles and documents a field every customer has. The question mark hid the gap from TypeScript, which is what let it ship.
- A client generated from the documentation trusts it completely: a field documented and never sent becomes an empty value in someone else's system.

## Why the reference fix is right

- It removes the field from the class, so the documentation and TypeScript both say what the endpoint returns.
- The regression test compares the documentation with the real answers of every route that reads, in both directions, so the next field added to the query but not to the class, or left in the class after leaving the query, fails a test.

## Compare with your fix

- Did you mark `email` as not required (`@ApiPropertyOptional` or `required: false`)? The documentation still offers a field that never comes, and clients still try to read it.
- Did you add the email back to the query? The contacts no longer have one: you would have to invent it.
- Did you hide the property from the documentation and keep it in the class? The class still claims a field the service never fills.
