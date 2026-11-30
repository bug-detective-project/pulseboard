# PB-206: A documentação da API mostra um email que o endpoint de clientes não devolve

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | Bug |
| Status | To Do |
| Prioridade | Média |
| Relator | Elena Sokolova (Líder de TI) |
| Trilha | Back-end |
| Versão afetada | 1.0 |
| Componente | API (documentação, clientes) |
| Rótulos | `openapi`, `docs`, `customers` |
| Sprint | PB Sprint 21 |
| Criado em | 15 dez. 2026 11:30 |

## Descrição

O parceiro que manda as malas diretas do catálogo lê os nossos clientes pela API, com um cliente gerado da nossa documentação em `/api/docs`. O desenvolvedor deles me escreveu: a documentação de `GET /api/customers` diz que cada cliente tem um **email** (`jose.alvarez@cafeanejo.com` no exemplo), e o código deles o lê, mas o campo nunca vem. A mala direta deles saiu com endereços vazios.

A gente parou de devolver o email dos contatos há meses, quando os contatos passaram a ter só o nome. A documentação é gerada do nosso código, então o código ainda diz que o campo existe.

## Passos para reproduzir

1. Abra `localhost:3001/api/docs` e olhe o schema **CustomerRow**: ele tem `email`.
2. Peça os clientes:

```sh
curl -s 'localhost:3001/api/customers' | head -c 400
curl -s 'localhost:3001/api/docs-json' | grep -o '"email":{[^}]*}'
```

A primeira resposta não tem `email` em nenhum cliente; a segunda o mostra documentado.

## Resultado esperado

- A documentação descreve exatamente os campos que cada endpoint devolve: nenhum campo documentado que nunca vem, e nenhum campo devolvido que não esteja documentado.

## Resultado obtido

- `CustomerRow` documenta `email`; `GET /api/customers` nunca o devolve.

## Critérios de aceite

- [ ] Para todo endpoint de leitura (`GET` com resposta JSON), os campos documentados em `/api/docs-json` são os campos da resposta de verdade, nos dois sentidos, objetos internos incluídos. A QA compara com os dados de exemplo completos.
- [ ] A interface em `/api/docs` continua funcionando.
- [ ] As respostas dos endpoints não mudam.

## Ambiente

- PulseBoard 1.0, `npm run preview` ou `npm run dev`
- `PULSEBOARD_TODAY=2026-12-15`

## Atividade

**Dana Castillo** · 15 dez. 2026 11:50
> A gente não tem mais o email deles. Por favor, não façam a API inventar.
