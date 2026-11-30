# PB-109: Pôr a meta do mês no overview, dentro do orçamento de desempenho

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | História |
| Status | To Do |
| Prioridade | Média |
| Relator | Dana Castillo (Gerente de vendas) |
| Trilha | Front-end |
| Versão afetada | 1.0 |
| Componente | Web (overview) |
| Rótulos | `overview`, `goal`, `performance-budget` |
| Sprint | PB Sprint 21 |
| Criado em | 15 dez. 2026 10:00 |

## Descrição

A Ruth define a meta de vendas de cada mês em **Settings**, e a API já a responde com a receita até agora: `GET /api/goals/current`. Mas o overview, a página que todos nós lemos toda manhã, não a mostra. Eu quero ver de relance quanto o mês já andou contra a meta, e se a gente está acompanhando o calendário.

A condição da Elena: deu trabalho deixar o overview rápido, e o cartão não pode desfazer isso. Ela escreveu o orçamento abaixo em números.

## O que o cartão mostra

Um quarto indicador na faixa do overview, depois de **Average sale**:

```
◎ DECEMBER GOAL
50%
$211,578.65 of $420,000.00
[■■■■■■■■■■□□□□□□□□□□]
On pace: 48% of the month is gone
```

- O rótulo é o nome do mês e "goal": **December goal**.
- O valor é a receita do mês até agora contra a meta, em porcentagem inteira: `round(revenueCents / goalCents × 100)`.
- A linha embaixo: **$211,578.65 of $420,000.00**.
- Um medidor preenchido até essa porcentagem (no máximo 100%), descrito para leitores de tela como **"50% of the goal, with 48% of the month gone"**.
- O ritmo: **On pace** quando a porcentagem da meta é pelo menos a porcentagem do mês que já passou (`round(dayOfMonth / daysInMonth × 100)`), **Behind** no caso contrário, seguido de **": 48% of the month is gone"**.
- Com uma região escolhida, os indicadores mostram essa região, mas a meta continua sendo a da empresa: o rótulo diz **December company goal**, e a linha termina com **" · all regions"**.
- Um mês sem meta mostra **Not set**, com um link **Set the goal in Settings** para `/settings`.

## O orçamento

Medido hoje no overview, sem o cartão:

| Medida | Hoje | Com o cartão, no máximo |
| --- | --- | --- |
| Script que o overview baixa (comprimido) | 259,7 kB | **275 kB** |
| Requisições do navegador a `/api` enquanto carrega | 0 | **1** |

Como medir: `npm run preview`, abra o overview com o DevTools → **Network** gravando e **Disable cache** marcado. Filtre por **JS** e leia o tamanho transferido embaixo (espere o gráfico aparecer), depois filtre por **Fetch/XHR** e conte as requisições a `/api`.

## Critérios de aceite

- [ ] O overview mostra o cartão da meta como descrito acima, com os números de `GET /api/goals/current`.
- [ ] Com uma região escolhida, o cartão diz **December company goal** e **· all regions**.
- [ ] Um mês sem meta mostra **Not set** e o link para Settings.
- [ ] O overview baixa no máximo 275 kB de script e manda no máximo 1 requisição à API enquanto carrega. A QA mede as duas coisas.
- [ ] O cartão cabe na faixa em toda largura que o overview aceita, até 375 px.

## Ambiente

- PulseBoard 1.0, `npm run preview`
- `PULSEBOARD_TODAY=2026-12-15` (a meta de dezembro dos dados de exemplo é de $420,000.00)

## Atividade

**Elena Sokolova** · 15 dez. 2026 10:20
> Os números já estão no servidor quando o overview é desenhado. Como usar isso é com você, desde que o orçamento se mantenha.
