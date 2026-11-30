# Solução: Comparar sem os acentos, dos dois lados

**Causa.** O `CustomersService.page` em `api/src/customers/customers.service.ts` monta uma condição por palavra: `c.company ilike $n or c.contact ilike $n or c.city ilike $n`. O `ILIKE` iguala maiúsculas mas mantém os acentos, então `%anejo%` não bate com "Añejo", e `%josé%` não bate com "Jose". A palavra é comparada como foi digitada com as colunas como estão escritas.

## Passo a passo

1. **Reproduza.** `curl -s 'localhost:3001/api/customers?q=anejo'`: `"total":0`. Com `q=Jos%C3%A9` e `q=jose`, dois totais diferentes.
2. **Teste a comparação na mão.** No `psql`: `select 'Añejo' ilike '%anejo%';` é falso; `select unaccent(lower('Añejo')) like unaccent(lower('%anejo%'));` é verdadeiro.
3. **Ache a condição.** O laço sobre `words` no `page` acrescenta a condição com `ilike` para cada palavra.
4. **Iguale os dois lados do mesmo jeito:**

   ```ts
   conditions.push(`unaccent(lower(c.company || ' ' || c.contact || ' ' || c.city)) like unaccent(lower($${parameters.length})) escape '\\'`);
   ```

   O `lower` iguala as maiúsculas e o `unaccent` os acentos, nas colunas e na palavra. Juntar as três colunas mantém "uma palavra pode estar em qualquer uma delas"; toda palavra continua acrescentando a sua condição, então todas precisam bater. A extensão `unaccent` vem com as migrações do projeto.
5. **Mantenha o escape.** O `likePattern` já transforma a palavra em `%palavra%` com `%`, `_` e `\` escapados, e o `escape '\\'` avisa o `like`: buscar `%` continua achando só um sinal de porcentagem de verdade.
6. **Confira de novo.** `anejo` acha a Café Añejo Roasters, `pena sons` acha a Peña & Sons Dental, e `José` e `jose` acham os mesmos 203 clientes.

A referência também acrescenta um teste de regressão, `api/src/customers/accentSearch.test.ts`: jose acha José Álvarez, anejo acha a Café Añejo, José acha Jose e José, e pena acha a Peña & Sons entre espaços a mais.

Depois rode `npm test` e mova o cartão para **In QA**.
