# Solução: Os formatos do próprio app na tela Customers

**Causa.** `web/components/customers/CustomerTable.tsx` escreve as palavras na mão. O resumo de uma busca é `` `${shown.total} customers match "${filters.q}"` ``: um plural fixo e um número sem separador de milhar. A tabela também guarda um `formatDay` próprio, que monta um `Intl.DateTimeFormat` com `navigator.language`, então um navegador em alemão escreve "10. Dez. 2026". O resto do app usa os auxiliares compartilhados, escritos em inglês americano.

## Passo a passo

1. **Reproduza.** Em Customers, busque `Saguaro Distillery`: "1 customers match". Busque `a`: "1955 customers match". Com DevTools → Sensors → Locale `de-DE`, a última compra fica "10. Dez. 2026".
2. **Ache o resumo.** O `Pager` da tabela recebe `summary={filters.q ? \`${shown.total} customers match …\` : undefined}`.
3. **Conte com o auxiliar do app.** O `plural` de `web/lib/format/plural.ts` escreve a contagem com `en-US` e escolhe o substantivo:

   ```tsx
   summary={filters.q ? `${plural(shown.total, 'customer', 'customers')} ${shown.total === 1 ? 'matches' : 'match'} "${filters.q}"` : undefined}
   ```

4. **Escreva a data com o formatador do app.** Tire o `formatDay` próprio da tabela e importe o compartilhado, que escreve um dia em inglês americano ao meio-dia UTC, então nenhuma língua e nenhum fuso o mudam:

   ```tsx
   import { formatDay } from '../../lib/format/dates';
   ```

5. **Confira de novo**, no navegador em alemão também: "1 customer matches", "1,955 customers match", "Dec 10, 2026".

A referência também acrescenta um teste de regressão, `web/components/customers/customerWords.test.tsx`: "1 customer matches" para um, "1,204 customers match" com a vírgula, e "Dec 10, 2026" quando o navegador fala alemão.

Depois rode `npm test` e mova o cartão para **In QA**.
