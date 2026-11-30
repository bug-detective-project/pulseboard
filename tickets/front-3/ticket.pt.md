# PB-103: A tela Sales leva meio minuto e depois engasga na rolagem

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | Melhoria |
| Status | To Do |
| Prioridade | Alta |
| Relator | Ruth Adeyemi (Controladora financeira) |
| Trilha | Front-end |
| Versão afetada | 1.0 |
| Componente | Web (lista de vendas) |
| Rótulos | `performance`, `sales` |
| Sprint | PB Sprint 21 |
| Criado em | 14 dez. 2026 10:05 |

## Descrição

Eu confiro as vendas do trimestre na tela **Sales** no fim de toda semana. Desde a última versão, a lista demora uma eternidade para mostrar alguma coisa, e quando finalmente mostra, a rolagem engasga tanto que a ventoinha do notebook dispara. No tablet do depósito ela nunca termina.

A Elena olhou com a limitação de celular do Lighthouse: a primeira linha dos últimos 90 dias aparece depois de **34 segundos** (antes eram uns 4 segundos), e a página termina com **7.861 linhas e cerca de 79.000 elementos** no documento. O Lighthouse aponta uma página como grande demais a partir de 1.400 elementos.

Ninguém lê 7.861 vendas de uma vez. A gente quer que a lista mostre uma página delas rápido e deixe chegar a qualquer outra.

## Como medir

1. No terminal do workspace, rode `npm run preview` e abra **Sales** no Chrome.
2. DevTools → **Network**: recarregue e conte as requisições a `/api/sales` antes de a primeira linha aparecer. Ponha a rede em **Slow 4G** para sentir o que o tablet sente.
3. No **Console**: `document.querySelectorAll('*').length` dá os elementos do documento, e `document.querySelectorAll('tbody tr').length` as linhas.
4. DevTools → **Performance**: grave enquanto rola a lista e procure tarefas longas (os cantos vermelhos). O Lighthouse no modo celular informa o tamanho do documento em **Avoid an excessive DOM size**.

## Resultado esperado

- As primeiras linhas aparecem mais ou menos tão rápido quanto as do overview.
- O documento guarda uma página de linhas, não o período inteiro.
- Toda venda do período continua alcançável, página a página ou rolando.

## Resultado obtido

- Uma requisição atrás da outra a `/api/sales`, cerca de 40 para os últimos 90 dias, antes de qualquer coisa aparecer: 34 s com a limitação de celular do Lighthouse.
- 7.861 linhas e cerca de 79.000 elementos no documento; a rolagem perde quadros.

## Critérios de aceite

- [ ] Abrir a lista pede à API no máximo 3 páginas de vendas até ela assentar, não o período inteiro. A QA conta as requisições a `/api/sales`.
- [ ] A tabela de vendas nunca guarda mais de 200 linhas no documento, em qualquer período, também depois de percorrer a lista.
- [ ] A venda mais antiga do período pode ser alcançada, avançando as páginas ou rolando a lista. A QA confere nos últimos 7 dias.
- [ ] Os filtros, a ordenação e a exportação continuam funcionando, e uma região nova continua começando a lista do início.

## Ambiente

- PulseBoard 1.0, `npm run preview`
- `PULSEBOARD_TODAY=2026-12-15` (7.861 vendas nos últimos 90 dias, 605 nos últimos 7)
- Chrome; Lighthouse no modo celular (Slow 4G, CPU 4 vezes mais lenta)

## Atividade

**Dana Castillo** · 14 dez. 2026 10:40
> Eu gostava mais da lista antiga. Ela tinha páginas, e estava lá quando eu abria.
