# PB-107: "1 customers match" e datas em alemão na tela Customers

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Baixa |
| Relator | Elena Sokolova (Líder de TI) |
| Trilha | Front-end |
| Versão afetada | 1.0 |
| Componente | Web (clientes) |
| Rótulos | `customers`, `i18n` |
| Sprint | PB Sprint 21 |
| Criado em | 15 dez. 2026 09:00 |

## Descrição

O Jonas, nosso analista novo, deixa o navegador em alemão. Em **Customers**, a coluna **Last purchase** mostra datas como **10. Dez. 2026**, enquanto o resto do PulseBoard escreve **Dec 10, 2026**. O PulseBoard é em inglês americano para todo mundo; ele não deveria mudar com o navegador.

Olhando isso, achei mais duas coisas no mesmo lugar. Uma busca que acha um cliente diz **1 customers match**, e uma busca que acha muitos escreve o número sem a vírgula: **1955 customers match**. O resto do app escreve 1,955.

## Passos para reproduzir

1. Abra **Customers** e busque `Saguaro Distillery`: a linha embaixo da tabela diz "1 customers match".
2. Busque `a`: "1955 customers match".
3. Troque a língua do navegador: DevTools → ⋮ → **More tools** → **Sensors** → **Locale**, digite `de-DE` e recarregue. A **Last purchase** da Saguaro Distillery vira "10. Dez. 2026".

## Resultado esperado

- "1 customer matches "Saguaro Distillery"" e "1,955 customers match "a"".
- **Dec 10, 2026** na coluna **Last purchase**, qualquer que seja a língua do navegador.

## Resultado obtido

- "1 customers match", "1955 customers match".
- "10. Dez. 2026" num navegador em alemão.

## Critérios de aceite

- [ ] Um resultado diz "1 customer matches", muitos dizem "N customers match", com o N com vírgula nos milhares.
- [ ] A última compra é escrita do jeito americano ("Dec 10, 2026") em qualquer língua do navegador (a QA usa um navegador em alemão).
- [ ] O resto da tela Customers não muda.

## Ambiente

- PulseBoard 1.0
- `PULSEBOARD_TODAY=2026-12-15`
- Chrome com o locale trocado em DevTools → Sensors

## Atividade

**Ruth Adeyemi** · 15 dez. 2026 09:20
> O overview acerta o "1 item". É só esta tela.
