# PB-205: A busca de clientes não acha "José" quando você digita "jose"

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Alta |
| Relator | Dana Castillo (Gerente de vendas) |
| Trilha | Back-end |
| Versão afetada | 1.0 |
| Componente | API (clientes) |
| Rótulos | `customers`, `search` |
| Sprint | PB Sprint 21 |
| Criado em | 15 dez. 2026 10:40 |

## Descrição

Metade dos nossos clientes tem um nome com acento: José, Peña, Añejo, Zoë. Ninguém digita os acentos no celular. Desde a última versão, a busca de **Customers** só acha um nome quando você digita do jeito exato em que ele está escrito: `anejo` não acha nada, e a Café Añejo Roasters é uma das nossas clientes mais antigas. `jose alvarez` também não acha nada, e digitar `José` com acento perde todo Jose escrito sem.

A caixa de busca diz que procura na empresa, no contato e na cidade "whatever the accents and the capitals". Procurava.

## Passos para reproduzir

1. Abra **Customers** e digite `anejo`: nada.
2. Digite `pena sons`: nada, mas a Peña & Sons Dental é cliente.
3. Digite `José`, depois `jose`: duas contagens diferentes.

Pela API:

```sh
curl -s 'localhost:3001/api/customers?q=anejo' | grep -o '"total":[0-9]*'
curl -s 'localhost:3001/api/customers?q=Jos%C3%A9' | grep -o '"total":[0-9]*'
curl -s 'localhost:3001/api/customers?q=jose' | grep -o '"total":[0-9]*'
```

## Resultado esperado

- `anejo` acha a **Café Añejo Roasters**; `jose alvarez` também (o contato dela é José Álvarez); `pena sons` acha a **Peña & Sons Dental**; `bronte` acha a **Brontë Bookkeeping**.
- `José` e `jose` acham os mesmos clientes.
- Maiúsculas não importam, toda palavra precisa bater, e `%`, `_` e `'` continuam sendo buscados como texto.

## Resultado obtido

- `anejo` não acha nada; `José` acha só os nomes escritos com acento.

## Critérios de aceite

- [ ] Uma palavra digitada sem acento acha os nomes escritos com acento, na empresa, no contato e na cidade.
- [ ] Uma palavra digitada com acento acha os nomes escritos com e sem ele.
- [ ] `%`, `_` e `'` continuam sendo buscados como texto, e toda palavra continua precisando bater.

## Ambiente

- PulseBoard 1.0, dados de exemplo completos (`npm run db:reset`)
- `PULSEBOARD_TODAY=2026-12-15`

## Atividade

**Elena Sokolova** · 15 dez. 2026 11:00
> O banco tem o `unaccent` instalado desde a primeira versão, exatamente para isso.
