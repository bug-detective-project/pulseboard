# Solução: Uma consulta para a página inteira

**Causa.** O `SalesService.page` em `api/src/sales/sales.service.ts` lê a página em dois passos: uma consulta para os ids e as colunas simples das vendas, depois um laço que pede, para cada venda, o cliente, o vendedor, a região do vendedor e a soma dos itens. Quatro consultas por linha: 2 + 4 × 50 = 202 para uma página de 50, 802 para 200. É o problema das N + 1 consultas: o custo cresce com o tamanho da página.

## Passo a passo

1. **Meça.** Zere o `pg_stat_statements`, peça `/api/sales?pageSize=50` e liste as consultas por `calls`: quatro consultas curtas com 50 chamadas cada (`customers where id = $1`, `sellers where id = $1`, `regions where id = $1`, `sale_items where sale_id = $1`), mais a contagem e a lista com 1 cada.
2. **Ache o laço.** Depois da lista, `for (const sale of list)` roda as quatro consultas para cada linha.
3. **Junte em vez de repetir.** O arquivo já tem as peças: `SALE_COLUMNS` (a venda com a empresa do cliente, o nome do vendedor e o nome da região), `SALE_TABLES` (as junções) e `ITEMS_COLUMN` (a soma dos itens como subconsulta). Uma consulta traz a página:

   ```ts
   const rows: FlatSale[] = await this.db.query(
     `select ${SALE_COLUMNS}, ${ITEMS_COLUMN}
      ${SALE_TABLES}
      ${where}
      ${orderSql(filters)}
      limit $${parameters.length + 1} offset $${parameters.length + 2}`,
     [...parameters, pageSize, (page - 1) * pageSize],
   );
   ```

   e o `rows.map(nested)` transforma cada linha plana no formato da resposta. Tire a primeira lista e o laço.
4. **Corrija o comentário** em cima da consulta: ele dizia que uma consulta por venda economizava memória. Uma página tem no máximo 200 linhas de qualquer jeito; a referência diz o que a consulta faz.
5. **Meça de novo.** 2 consultas para 50 linhas e 2 para 200; a página de 200 responde em menos de 10 ms.

A referência também acrescenta um teste de regressão, `api/src/sales/salesQueries.test.ts`: com 210 vendas, uma página de 50 e uma de 200 custam o mesmo número de consultas, no máximo 3.

Depois rode `npm test`, meça mais uma vez e mova o cartão para **In QA**.
