# PB-202: O relatório mensal lê a tabela de vendas inteira

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | Melhoria |
| Status | To Do |
| Prioridade | Média |
| Relator | Elena Sokolova (Líder de TI) |
| Trilha | Back-end |
| Versão afetada | 1.0 |
| Componente | API (relatórios) |
| Rótulos | `performance`, `database`, `reports` |
| Sprint | PB Sprint 21 |
| Criado em | 14 dez. 2026 15:10 |

## Descrição

O relatório de um mês (**Reports**, ou `GET /api/reports/sales?period=2026-11`) ficou mais lento desde a última versão, e fica mais lento a cada mês, porque a tabela de vendas só cresce. Rodei as consultas dele com `EXPLAIN (ANALYZE, BUFFERS)`: cada uma lê a **tabela de vendas inteira**, dois anos dela, para ficar com um mês. Existe um índice em `sold_at`; o plano não o usa.

O `pg_stat_statements` concorda: o relatório de novembro lê **1.502 blocos** de 8 kB somando todas as consultas. Ler só a parte de novembro da tabela leva cerca de **100**. O nosso alvo é **abaixo de 300**.

## Como medir

No terminal do workspace, com a API rodando:

```sh
psql "$DATABASE_URL" -c "select pg_stat_statements_reset()"
curl -s 'localhost:3001/api/reports/sales?period=2026-11' > /dev/null
psql "$DATABASE_URL" -c "select calls, shared_blks_hit + shared_blks_read as blocks, left(query, 100) from pg_stat_statements where query ilike 'select%' order by blocks desc"
```

Depois pegue a consulta mais pesada, ponha `EXPLAIN (ANALYZE, BUFFERS)` na frente dela (com o mês no lugar dos parâmetros) e leia o plano: um `Seq Scan on sales` lê todas as páginas da tabela; um `Index Scan` ou um `Bitmap Heap Scan` lê só as páginas de que precisa. `Buffers: shared hit=…` é o número de blocos.

## Resultado esperado

- O relatório de um mês lê só a parte daquele mês na tabela: algumas centenas de blocos no máximo, qualquer que seja o tamanho da tabela.
- Os números do relatório não mudam.

## Resultado obtido

- Toda consulta do relatório lê a tabela inteira: 1.502 blocos para novembro.

## Critérios de aceite

- [ ] Todas as consultas de `GET /api/reports/sales?period=2026-11` juntas leem menos de 300 blocos. A QA conta no `pg_stat_statements` com os dados de exemplo completos.
- [ ] O relatório continua com as vendas pagas e as devoluções do mês no horário de Portland, como antes: a QA compara com o banco.
- [ ] Os outros períodos (o ano até agora, tudo) continuam funcionando.

## Ambiente

- PulseBoard 1.0, dados de exemplo completos (`npm run db:reset`)
- `PULSEBOARD_TODAY=2026-12-15`
- PostgreSQL 17 com `pg_stat_statements`

## Atividade

**Ruth Adeyemi** · 14 dez. 2026 15:40
> Pelo menos os números estão certos. Conferi novembro contra o banco na mão.
