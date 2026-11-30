# Solução: Documentar só o que o endpoint devolve

**Causa.** A documentação em `/api/docs` é gerada do código: o NestJS lê as classes das respostas e os decoradores `@ApiProperty` delas. O `CustomerRow` em `api/src/customers/customers.dto.ts` ainda declara `email?: string` com `@ApiProperty`, do tempo em que os contatos tinham email. O serviço não o seleciona mais, então a resposta nunca o tem, enquanto a documentação, e todo cliente gerado dela, diz que tem. O `?` só diz ao TypeScript que o campo pode faltar; o `@ApiProperty` o documenta mesmo assim.

## Passo a passo

1. **Reproduza.** `curl -s 'localhost:3001/api/docs-json' | grep -o '"email":{[^}]*}'` mostra o campo documentado; `curl -s 'localhost:3001/api/customers'` não tem `email` em nenhum cliente.
2. **Ache a classe.** O controlador de `GET /api/customers` responde um `CustomerPage`, cujos `customers` são itens `CustomerRow`.
3. **Tire o campo** e o decorador dele do `CustomerRow`:

   ```ts
   @ApiProperty({ example: 'jose.alvarez@cafeanejo.com', description: 'The email of the contact' })
   email?: string;
   ```

   Ninguém o lê, e o TypeScript confirma isso quando o campo some.
4. **Compare tudo uma vez.** Para cada rota `GET` do `/api/docs-json`, as chaves do schema documentado contra as chaves da resposta de verdade: agora batem em todo lugar.

A referência também acrescenta um teste de regressão, `api/src/docsMatch.test.ts`: para toda rota de leitura, os campos documentados e os campos da resposta são os mesmos, nos dois sentidos e nos objetos internos.

Depois rode `npm test` e mova o cartão para **In QA**.
