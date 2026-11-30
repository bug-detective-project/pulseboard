# Solução: Filtrar o mês como um intervalo que o índice atende

**Causa.** O `ReportsService` em `api/src/reports/reports.service.ts` filtra um mês com `date_trunc('month', s.sold_at at time zone 'America/Los_Angeles') = $1`. O índice em `sales (sold_at)` é ordenado por `sold_at`; uma condição numa expressão calculada a partir dela não pode usar essa ordem, então cada consulta do relatório lê todas as páginas da tabela e calcula a expressão linha a linha. Três consultas do relatório fazem isso (as linhas, as devoluções e a receita do mês anterior): cerca de 500 blocos cada, 1.502 ao todo.

## Passo a passo

1. **Meça.** Zere o `pg_stat_statements`, peça o relatório de novembro e liste as consultas por blocos: três delas leem cerca de 500 blocos cada.
2. **Leia o plano.** `EXPLAIN (ANALYZE, BUFFERS)` da consulta das linhas: `Seq Scan on sales`, `Filter: (date_trunc('month', timezone('America/Los_Angeles', sold_at)) = …)`, `Rows Removed by Filter` na casa das dezenas de milhares.
3. **Filtre por um intervalo.** Um mês em Portland é um intervalo de instantes: da primeira meia-noite dele à do mês seguinte. `instants(monthPeriod(month))` de `api/src/periods.ts` dá os dois, e os períodos do ano e de tudo já os usam:

   ```ts
   const { start, end } = instants(range);
   // … where s.status = 'paid' and s.sold_at >= $1 and s.sold_at < $2 and ${IN_REGION}
   ```

   com `[start, end, region]` como parâmetros, na consulta das linhas, na das devoluções e na receita do mês anterior. O auxiliar `inPeriod` e o ramo do mês podem sair.
4. **Corrija o comentário** em cima da consulta das linhas: ele dizia que um filtro de mês não pode usar o índice. O intervalo usa; a referência diz isso.
5. **Meça de novo.** Cerca de 100 blocos para o relatório inteiro, e os mesmos números de antes.

A referência também acrescenta um teste de regressão, `api/src/reports/reportBlocks.test.ts`: com 5.000 vendas em dois anos, todas as consultas do relatório de novembro que leem as vendas, juntas, leem menos páginas do que uma leitura da tabela inteira.

Depois rode `npm test`, meça mais uma vez e mova o cartão para **In QA**.
