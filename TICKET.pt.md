# PB-104: Toda página baixa a biblioteca de gráficos, Settings incluída

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | Melhoria |
| Status | To Do |
| Prioridade | Média |
| Relator | Elena Sokolova (Líder de TI) |
| Trilha | Front-end |
| Versão afetada | 1.0 |
| Componente | Web (layout, gráficos) |
| Rótulos | `performance`, `bundle` |
| Sprint | PB Sprint 21 |
| Criado em | 14 dez. 2026 11:20 |

## Descrição

Os vendedores abrem o PulseBoard no celular, na estrada, muitas vezes com sinal fraco, então a gente fica de olho em quanto cada página baixa. Abri **Settings** com o painel de rede gravando: **258 kB de script**, comprimidos. Settings tem um formulário e quatro números. Não tem gráfico.

A diferença é a biblioteca de gráficos. Só o overview desenha um gráfico, e ele carregava a biblioteca sozinho, depois do resto da página. Agora toda página baixa a biblioteca, Customers e Reports também (cerca de 260 kB cada).

O nosso orçamento para uma página sem gráfico é de **170 kB de script**. Settings ficava em cerca de 144 kB.

## Como medir

1. No terminal do workspace, rode `npm run preview` e abra **Settings** no Chrome.
2. DevTools → **Network**: marque **Disable cache**, filtre por **JS** e recarregue. A barra de baixo diz quanto foi transferido.
3. Para ver o que tem nesses arquivos, DevTools → **Coverage** (no menu ⋮, More tools) mostra quanto de cada script a página nunca rodou; o Lighthouse lista o mesmo em **Reduce unused JavaScript**.

## Resultado esperado

- Settings, Customers, Sales e Reports não baixam código de gráfico.
- Settings fica dentro de 170 kB de script.
- O overview continua desenhando o gráfico dos dias.

## Resultado obtido

- Settings baixa 258 kB de script; Customers e o overview, cerca de 260 kB.

## Critérios de aceite

- [ ] Os scripts que Settings pede, comprimidos, somam no máximo 170 kB. A QA abre Settings num navegador novo e soma todo script que ela baixa.
- [ ] O overview continua desenhando o gráfico dos dias, com a descrição para leitores de tela.
- [ ] Toda página continua funcionando como antes.

## Ambiente

- PulseBoard 1.0, `npm run preview`
- `PULSEBOARD_TODAY=2026-12-15`
- Chrome, cache desligado

## Atividade

**Dana Castillo** · 14 dez. 2026 11:45
> Eu não sei o que é um kilobyte, mas sei que os vendedores de Montana reclamam que o app come o plano de dados deles.
