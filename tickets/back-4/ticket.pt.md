# PB-204: O total do relatório de vendas não é a soma das linhas

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Mais alta |
| Relator | Ruth Adeyemi (Controladora financeira) |
| Trilha | Back-end |
| Versão afetada | 1.0 |
| Componente | API (relatórios) |
| Rótulos | `reports`, `totals`, `csv` |
| Sprint | PB Sprint 21 |
| Criado em | 15 dez. 2026 08:00 |

## Descrição

Fechei novembro na planilha do jeito que faço todo mês: exporto o relatório de **Reports** e somo a coluna de cada vendedor. As linhas dão **$402,635.94** de **2.485** vendas. O total no topo do relatório, e a linha **All sellers** no fim do CSV, dizem **$410,179.45** de **2.531** vendas. São **$7,543.51** e 46 vendas a mais do que as linhas.

O relatório também mostra as devoluções à parte: 46 devoluções, $7,543.51. Os mesmos números. Devolução não é receita: os donos leem o total, e ele está errado exatamente no dinheiro que a gente devolveu.

## Passos para reproduzir

1. Abra **Reports** e escolha **November 2026**.
2. Compare o **Revenue** do topo com a soma da coluna **Revenue** dos vendedores, ou exporte o CSV e some.

Ou pela API:

```sh
curl -s 'localhost:3001/api/reports/sales?period=2026-11'
curl -s 'localhost:3001/api/reports/sales.csv?period=2026-11' | tail -2
```

E no banco:

```sh
psql "$DATABASE_URL" -c "select status, count(*), sum(total_cents) from sales where sold_at >= '2026-11-01 00:00 America/Los_Angeles' and sold_at < '2026-12-01 00:00 America/Los_Angeles' group by status"
```

## Resultado esperado

- Receita de **$402,635.94** em **2.485** vendas: as vendas pagas de novembro, a soma das linhas dos vendedores.
- A linha **All sellers** do CSV diz o mesmo.
- As devoluções só no número delas: 46, $7,543.51.

## Resultado obtido

- Receita de $410,179.45 em 2.531 vendas, na página e no CSV: as vendas pagas mais as devoluções.

## Critérios de aceite

- [ ] A receita e o número de vendas do relatório são a soma das linhas por vendedor, e iguais às vendas pagas do período no banco. A QA compara para novembro.
- [ ] A linha **All sellers** do CSV tem os mesmos números.
- [ ] As devoluções continuam à parte, só no número das devoluções.

## Ambiente

- PulseBoard 1.0, dados de exemplo completos (`npm run db:reset`)
- `PULSEBOARD_TODAY=2026-12-15`

## Atividade

**Elena Sokolova** · 15 dez. 2026 08:30
> O total era somado a partir das linhas. Alguém o fez virar "uma consulta em vez de somar as linhas de novo".
