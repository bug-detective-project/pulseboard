# PB-105: Os horários das últimas vendas piscam e mudam depois que a página carrega

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Média |
| Relator | Dana Castillo (Gerente de vendas) |
| Trilha | Front-end |
| Versão afetada | 1.0 |
| Componente | Web (overview, últimas vendas) |
| Rótulos | `overview`, `dates`, `time-zone` |
| Sprint | PB Sprint 21 |
| Criado em | 15 dez. 2026 07:05 |

## Descrição

Estou no nosso escritório de Boston esta semana, com a equipe do Northeast. Quando abro o overview, a coluna **When** das **Latest sales** mostra um horário e, um piscar depois, outro. E o horário em que ela para não é o nosso: o pedido que a Cedar Ridge Clinic fez às 9h57 da manhã em Portland aparece como **12:57 PM**.

Todo horário do PulseBoard é o de Portland: o dia, os relatórios, a meta. Os vendedores em quatro fusos comparam os mesmos números, então uma venda tem um horário só para todos nós.

A Elena viu um erro no console do navegador dizendo que a página não bate com o que o servidor mandou.

## Passos para reproduzir

1. Rode `npm run preview` e abra o overview no Chrome.
2. Finja estar em outro lugar: DevTools → ⋮ → **More tools** → **Sensors** → **Location**, escolha **Tokyo** (ou digite `Asia/Tokyo` em **Timezone ID**). Deixe o DevTools aberto e recarregue.
3. Olhe a coluna **When** das **Latest sales** e o **Console**.

Compare com o que o servidor manda:

```sh
curl -s localhost:5173/ | grep -o 'Dec 1[56], 2026, [0-9:]* [AP]M' | head -3
```

## Resultado esperado

- As últimas vendas mostram o horário de Portland para todo leitor: Cedar Ridge Clinic, **Dec 15, 2026, 9:57 AM**.
- O servidor e o navegador escrevem o mesmo texto, então nada muda depois que a página carrega, e o console não tem erro de hidratação.

## Resultado obtido

- Em Tóquio, a Cedar Ridge Clinic aparece como **Dec 16, 2026, 2:57 AM**; em Boston, 12:57 PM.
- O console diz que o texto da página não bateu com o do servidor.

## Critérios de aceite

- [ ] A coluna **When** das **Latest sales** mostra o horário de Portland em qualquer fuso do navegador (a QA abre a página em Tóquio).
- [ ] A página hidrata sem erro de hidratação no console.
- [ ] Os outros horários do app continuam no horário de Portland também.

## Ambiente

- PulseBoard 1.0, `npm run preview`
- `PULSEBOARD_TODAY=2026-12-15`
- Chrome com o fuso trocado em DevTools → Sensors

## Atividade

**Elena Sokolova** · 15 dez. 2026 07:30
> No meu computador em Portland parece certo, por isso foi preciso uma viagem a Boston para alguém perceber.
