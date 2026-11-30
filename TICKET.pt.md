# PB-101: O overview leva quase 4 segundos para mostrar os números no celular

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | Melhoria |
| Status | To Do |
| Prioridade | Alta |
| Relator | Dana Castillo (Gerente de vendas) |
| Trilha | Front-end |
| Versão afetada | 1.0 |
| Componente | Web (overview) |
| Rótulos | `performance`, `overview` |
| Sprint | PB Sprint 21 |
| Criado em | 14 dez. 2026 07:50 |

## Descrição

Eu abro o overview no celular toda manhã antes da reunião em pé. Por alguns segundos ele mostra caixas cinza, e só depois vêm os números. Os vendedores na rua dizem o mesmo, e alguns fecham a aba antes de terminar.

A Elena mediu com o Lighthouse no modo celular: o **Largest Contentful Paint** do overview é de **3,8 segundos**. O Google chama tudo acima de 2,5 segundos de "precisa melhorar", e esse é o nosso alvo também: **abaixo de 2,5 segundos**.

## Como medir

1. No terminal do workspace, rode `npm run preview`. Não meça no `npm run dev`: o servidor de desenvolvimento é lento por natureza, e um número lido nele não diz nada.
2. Abra o overview no Chrome e vá em DevTools → **Lighthouse**: modo **Navigation**, dispositivo **Mobile**, categoria **Performance**, **Analyze page load**.
3. Leia o **Largest Contentful Paint**. Mais abaixo, o relatório diz qual é o elemento do LCP e divide o tempo dele em fases.

Você também pode olhar o que o servidor manda antes de qualquer script rodar:

```sh
curl -s localhost:5173/ | grep -o 'Quarter close on Friday'
```

## Resultado esperado

- Os números do overview estão no primeiro HTML que o servidor manda: o aviso, os indicadores do período e as últimas vendas.
- LCP abaixo de 2,5 s no modo celular do Lighthouse.

## Resultado obtido

- O primeiro HTML tem só as caixas cinza, e o `curl` acima não imprime nada.
- LCP de cerca de 3,8 s com a limitação de celular do Lighthouse. O seu computador pode dar outro número; a causa é a mesma.

## Critérios de aceite

- [ ] O HTML que o servidor manda para o overview já traz o aviso, os indicadores do período e as últimas vendas, para qualquer período e região escolhidos no endereço (`/?days=7`, `/?region=2`). A QA lê o HTML que o servidor manda, como o `curl` acima.
- [ ] LCP abaixo de 2,5 s no modo celular do Lighthouse, no `npm run preview`.
- [ ] Quando a API não consegue responder, o overview continua mostrando a mensagem da API.

## Ambiente

- PulseBoard 1.0, `npm run preview`
- `PULSEBOARD_TODAY=2026-12-15`
- Chrome, Lighthouse no modo celular (Slow 4G, CPU 4 vezes mais lenta)

## Atividade

**Elena Sokolova** · 14 dez. 2026 08:30
> Cronometrei a API com `curl`: ela responde o overview em cerca de 10 ms. O resto dos quase quatro segundos vai para outro lugar.
