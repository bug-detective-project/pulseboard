# Solução: O total é a soma das linhas

**Causa.** O `ReportsService.salesReport` em `api/src/reports/reports.service.ts` lê as linhas por vendedor só das vendas pagas (`s.status = 'paid'`) e as devoluções à parte (`s.status = 'refunded'`). Mas os totais vêm de uma terceira consulta, acrescentada "em vez de somar as linhas de novo", cujo `where` não tem condição na situação: ela soma as vendas devolvidas à receita e à contagem. O controlador do relatório escreve a linha **All sellers** do CSV com esses mesmos totais, então o erro chega à exportação também.

## Passo a passo

1. **Reproduza.** `curl -s 'localhost:3001/api/reports/sales?period=2026-11'`: `revenueCents` 41.017.945 e `sales` 2.531, enquanto as linhas de `bySeller` somam 40.263.594 e 2.485.
2. **Confira o banco.** O `group by status` do cartão: 2.485 pagas em 40.263.594 centavos, 46 devolvidas em 754.351. O total é pagas mais devolvidas.
3. **Ache os totais.** No `salesReport`, `const [totals] = await this.db.query(…)` lê `sum(s.total_cents)` e `count(*)` com `where s.sold_at >= $1 and s.sold_at < $2 and …`, sem situação.
4. **Some as linhas em vez disso:**

   ```ts
   const bySeller = groupBySeller(rows, sellers);
   const revenueCents = bySeller.reduce((sum, row) => sum + row.revenueCents, 0);
   const sales = bySeller.reduce((sum, row) => sum + row.sales, 0);
   ```

   e tire a consulta dos totais. O total não pode mais discordar das linhas, qualquer que seja a próxima mudança nos filtros.
5. **Confira de novo.** $402,635.94 em 2.485 vendas na página e no CSV; as devoluções continuam no número delas.

A referência também acrescenta um teste de regressão, `api/src/reports/reportTotals.test.ts`: com uma devolução no mês, os totais contam só as vendas pagas e são iguais à soma das linhas, também filtrados por região, e a última linha do CSV diz o mesmo.

Depois rode `npm test` e mova o cartão para **In QA**.
