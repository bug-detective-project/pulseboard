# PB-108: O PulseBoard fica ilegível no celular

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Alta |
| Relator | Dana Castillo (Gerente de vendas) |
| Trilha | Front-end |
| Versão afetada | 1.0 |
| Componente | Web (layout, tabelas, indicadores) |
| Rótulos | `mobile`, `layout`, `accessibility` |
| Sprint | PB Sprint 21 |
| Criado em | 15 dez. 2026 09:30 |

## Descrição

Metade da equipe lê o PulseBoard no celular. Desde a última versão ele não cabe: no overview eu vejo **Revenue** e metade de **Sales**, e os outros indicadores são cortados na borda direita. Toda página com tabela escorrega para o lado debaixo do meu dedo. Em Sales e Customers a linha embaixo da tabela, a que diz onde estou na lista, é tão apagada que não consigo ler na rua.

A Elena rodou a auditoria de acessibilidade do Lighthouse: o texto cinza embaixo dos números dos indicadores tem contraste de **3,27:1**, e a linha embaixo das tabelas **3,07:1**. O WCAG AA pede 4,5:1.

## Passos para reproduzir

1. Abra o PulseBoard no Chrome com a barra de dispositivos (Ctrl+Shift+M) em **375 px** de largura (um iPhone SE).
2. Overview, Sales, Customers e Reports: tente rolar para o lado, e olhe a faixa de indicadores do overview.
3. Rode a categoria **Accessibility** do Lighthouse, ou escolha os textos apagados com o inspetor de elementos: a dica dele mostra a razão de contraste.

## Resultado esperado

- Em 375 px nada rola para o lado; os indicadores se empilham e cada um cabe na tela; as tabelas viram o layout de celular delas.
- Todo texto atinge o contraste que o WCAG AA pede.

## Resultado obtido

- As páginas têm 895 px de largura; três dos quatro indicadores ficam além da borda direita.
- A nota embaixo dos indicadores (3,27:1) e a linha embaixo das tabelas (3,07:1) são apagadas demais.

## Critérios de aceite

- [ ] Com 375 px de largura, Overview, Sales, Customers e Reports não rolam para o lado.
- [ ] Cada indicador do overview cabe na tela.
- [ ] O axe não acha nenhum texto com contraste de menos nessas quatro páginas.
- [ ] O layout de desktop não muda.

## Ambiente

- PulseBoard 1.0
- `PULSEBOARD_TODAY=2026-12-15`
- Barra de dispositivos do Chrome em 375 × 812

## Atividade

**Elena Sokolova** · 15 dez. 2026 09:50
> A gente tem tokens de cor exatamente por isso. Alguém escolheu um cinza no olho.
