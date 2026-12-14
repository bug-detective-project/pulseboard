# PB-106: O Dia de Ação de Graças sumiu do gráfico dos dias

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Média |
| Relator | Ruth Adeyemi (Controladora financeira) |
| Trilha | Front-end |
| Versão afetada | 1.0 |
| Componente | Web (overview, gráfico) |
| Rótulos | `overview`, `chart` |
| Sprint | PB Sprint 21 |
| Criado em | 15 dez. 2026 08:15 |

## Descrição

Eu estava preparando a nota do mês para os donos com o gráfico dos últimos 30 dias. A gente fechou no Dia de Ação de Graças, quinta-feira, 26 de novembro, e não vendeu nada. O gráfico não mostra esse dia: a barra de quarta, 25, fica colada na barra de sexta, 27, e o gráfico parece dizer que a gente vendeu todo santo dia.

O texto em cima do gráfico até diz "Every day of the period has a bar, also a day with no sale". Um dia sem venda deveria estar lá, como zero, com a marca tracejada que a legenda mostra para ele.

Quem lê o gráfico com um leitor de tela recebe a mesma história: a descrição dele não fala de nenhum dia sem venda.

## Passos para reproduzir

1. Abra o overview com **30 days** escolhido.
2. Conte as barras de **Sales by day**, ou passe o mouse por elas de 24 a 28 de novembro.
3. Leia a descrição do gráfico: DevTools → **Elements**, selecione o gráfico, e o painel **Accessibility** mostra o nome dele.

A API manda só os dias com vendas:

```sh
curl -s 'localhost:3001/api/overview?days=30' | grep -o '"day":"2026-11-2[5-7]"'
```

## Resultado esperado

- 30 barras, uma para cada dia de 16 de novembro a 15 de dezembro; quinta, 26 de novembro, é um zero, desenhado com a marca tracejada.
- A descrição do gráfico diz "No sale on Thursday, Nov 26".

## Resultado obtido

- 29 barras; o dia 25 é seguido pelo dia 27.
- A descrição não fala de nenhum dia sem venda.

## Critérios de aceite

- [ ] O gráfico dos dias tem uma barra para cada dia do período, e um dia sem venda é um zero com a sua marca.
- [ ] A descrição do gráfico, que os leitores de tela leem, cita Thursday, Nov 26 como um dia sem venda.
- [ ] A tabela dos dias para leitores de tela continua com uma linha por dia.

## Ambiente

- PulseBoard 1.0
- `PULSEBOARD_TODAY=2026-12-15`
- Qualquer navegador

## Atividade

**Dana Castillo** · 15 dez. 2026 08:40
> Engraçado, eu olhava esse gráfico toda manhã e nunca reparei no buraco. Esse é exatamente o problema.
