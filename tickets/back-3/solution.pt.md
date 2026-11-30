# Solução: Agrupar numa passada só

**Causa.** O `groupBySeller` em `api/src/reports/group-by-seller.ts` percorre as linhas e, para cada uma, filtra a lista inteira de novo para achar as vendas do mesmo vendedor, e depois as soma. Com n linhas, são n × n passos: para o relatório de todo o período, cerca de 59.000 × 59.000, uns 3,5 bilhões de comparações. O banco responde em milissegundos; a API depois gasta segundos nesse laço. O dobro de vendas levaria quatro vezes mais.

## Passo a passo

1. **Meça.** `curl -w '%{time_total}'` em `period=all`: cerca de 7 s. O `pg_stat_statements` da mesma requisição: poucos milissegundos. O tempo está no código da API.
2. **Ache o passo.** Um `console.time` em volta de `groupBySeller(rows, sellers)` no `ReportsService.salesReport` mostra quase todos os segundos ali.
3. **Leia o laço.** `for (const row of rows) { const sameSeller = rows.filter((other) => other.sellerId === row.sellerId); … }`: uma passada por todas as linhas, dentro de uma passada por todas as linhas.
4. **Guarde totais correntes.** Uma passada, uma busca num `Map` por linha:

   ```ts
   const totals = new Map<number, { sales: number; revenueCents: number }>();
   let revenue = 0;
   for (const row of rows) {
     const seller = totals.get(row.sellerId) ?? { sales: 0, revenueCents: 0 };
     seller.sales += 1;
     seller.revenueCents += row.totalCents;
     totals.set(row.sellerId, seller);
     revenue += row.totalCents;
   }
   ```

   O resto da função (as linhas por vendedor, as médias, as participações, a ordem) fica.
5. **Meça de novo.** Cerca de 40 ms para o relatório de todo o período, com os mesmos números por vendedor.

A referência também acrescenta um teste de regressão, `api/src/reports/groupFast.test.ts`: 60.000 linhas de 40 vendedores são agrupadas em menos de 100 ms, com toda venda e todo centavo contados.

Depois rode `npm test`, meça mais uma vez e mova o cartão para **In QA**.
