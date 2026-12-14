# PB-203: O relatório de todo o período leva 7 segundos para agrupar por vendedor

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | Melhoria |
| Status | To Do |
| Prioridade | Alta |
| Relator | Ruth Adeyemi (Controladora financeira) |
| Trilha | Back-end |
| Versão afetada | 1.0 |
| Componente | API (relatórios) |
| Rótulos | `performance`, `reports` |
| Sprint | PB Sprint 21 |
| Criado em | 14 dez. 2026 16:20 |

## Descrição

Quando escolho **All time** em **Reports**, para ver quanto cada vendedor vendeu nos dois anos, a página leva cerca de **7 segundos**. **Year to date** leva quase 2. Um mês só é rápido. **Settings** também é lenta: os números do banco dela vêm do mesmo relatório.

A Elena conferiu o banco primeiro: as consultas do relatório de todo o período levam poucos milissegundos e leem cerca de mil blocos, o mesmo de antes. O tempo vai para outro lugar, depois que o banco responde.

O relatório de todo o período tem cerca de 59.000 vendas pagas de 40 vendedores. Ele respondia em cerca de 40 ms na versão anterior. O nosso limite: **abaixo de 1 segundo**.

## Como medir

No terminal do workspace, com a API rodando:

```sh
curl -s -o /dev/null -w '%{time_total}\n' 'localhost:3001/api/reports/sales?period=all'
curl -s -o /dev/null -w '%{time_total}\n' 'localhost:3001/api/reports/sales?period=2026-11'
```

Compare com o tempo que o banco gasta na mesma requisição:

```sh
psql "$DATABASE_URL" -c "select pg_stat_statements_reset()"
curl -s -o /dev/null 'localhost:3001/api/reports/sales?period=all'
psql "$DATABASE_URL" -c "select calls, round(total_exec_time) as ms, left(query, 80) from pg_stat_statements where query ilike 'select%' order by ms desc"
```

Se o banco leva milissegundos e a requisição leva segundos, o tempo está no código da própria API: um `console.time` em volta de cada passo do relatório, ou o profiler do Node (`node --cpu-prof`), mostra qual.

## Resultado esperado

- O relatório de todo o período responde bem abaixo de um segundo, e o tempo cresce no mesmo passo do número de vendas, não mais rápido.
- Os números por vendedor não mudam.

## Resultado obtido

- Cerca de 7,2 s para todo o período, 1,7 s para o ano até agora, com só milissegundos disso no banco.

## Critérios de aceite

- [ ] `GET /api/reports/sales?period=all` responde em menos de 1 segundo com os dados de exemplo completos. A QA cronometra a requisição inteira, a melhor de três depois de uma de aquecimento.
- [ ] Todo vendedor continua com o mesmo número de vendas e a mesma receita, como o banco os tem, e os totais são a soma dos vendedores.
- [ ] Os outros períodos e Settings continuam funcionando.

## Ambiente

- PulseBoard 1.0, dados de exemplo completos (`npm run db:reset`)
- `PULSEBOARD_TODAY=2026-12-15`

## Atividade

**Elena Sokolova** · 14 dez. 2026 16:45
> O dobro de vendas não vai levar o dobro do tempo. Vai levar quatro vezes. É isso que me preocupa.
