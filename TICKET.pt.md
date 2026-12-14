# PB-201: Uma página de vendas custa 202 consultas

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | Melhoria |
| Status | To Do |
| Prioridade | Alta |
| Relator | Elena Sokolova (Líder de TI) |
| Trilha | Back-end |
| Versão afetada | 1.0 |
| Componente | API (vendas) |
| Rótulos | `performance`, `database`, `sales` |
| Sprint | PB Sprint 21 |
| Criado em | 14 dez. 2026 13:30 |

## Descrição

O nosso banco tem o `pg_stat_statements` ligado, e eu olho para ele toda segunda-feira. Semana passada um endpoint se destacou: `GET /api/sales`, a lista da tela **Sales**. Uma página de 50 vendas custa **202 consultas**. Uma página de 200, a maior que a tela oferece, custa **802**.

O banco fica ao lado da API, então cada consulta é rápida, mas elas se somam: a página de 200 leva cerca de **300 ms** onde levava menos de 10, e toda pessoa que abre Sales manda centenas de consultas pequenas a um banco que os relatórios dividem.

O custo de uma página não deveria depender de quantas linhas ela tem. A lista fazia isso em **2 consultas**.

## Como medir

No terminal do workspace, com `npm run dev` ou `npm run preview` rodando:

```sh
psql "$DATABASE_URL" -c "select pg_stat_statements_reset()"
curl -s 'localhost:3001/api/sales?pageSize=50' > /dev/null
psql "$DATABASE_URL" -c "select calls, left(query, 80) from pg_stat_statements where query ilike 'select%' order by calls desc"
```

A coluna `calls` diz quantas vezes cada consulta rodou durante aquela requisição. Faça o mesmo com `pageSize=200`, e meça o tempo de uma requisição com `curl -s -o /dev/null -w '%{time_total}\n' 'localhost:3001/api/sales?pageSize=200'`.

## Resultado esperado

- Uma página de vendas custa o mesmo número pequeno de consultas para 50, 100 ou 200 linhas.
- A resposta não muda: toda linha continua com o cliente, o vendedor e a região, os itens e o total.

## Resultado obtido

- 202 consultas para 50 linhas, 802 para 200: duas para a página, depois quatro para cada venda.

## Critérios de aceite

- [ ] `GET /api/sales` custa o mesmo número de consultas para `pageSize=50` e `pageSize=200`, e no máximo 6. A QA conta no `pg_stat_statements` com os dados de exemplo completos.
- [ ] Toda linha continua com o cliente, o vendedor com a região, o número de itens e o total.
- [ ] Os filtros, a ordenação e a paginação da lista continuam funcionando.

## Ambiente

- PulseBoard 1.0, dados de exemplo completos (`npm run db:reset`)
- `PULSEBOARD_TODAY=2026-12-15`
- PostgreSQL 17 com `pg_stat_statements`

## Atividade

**Dana Castillo** · 14 dez. 2026 14:00
> Eu não sei o que é uma consulta, mas a tela Sales parecia mais esperta mês passado.
