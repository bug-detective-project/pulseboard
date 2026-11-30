# Revisão de código: PB-206, um contrato que sobreviveu ao campo

A documentação era gerada do código, e o código guardou um campo que o endpoint tinha deixado de devolver. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que aconteceu

- "Gerada do código" faz a documentação exatamente tão verdadeira quanto as classes de que ela é gerada. Uma classe que descreve uma resposta precisa mudar quando a resposta muda.
- `email?: string` com `@ApiProperty` compila e documenta um campo que todo cliente tem. O ponto de interrogação escondeu o buraco do TypeScript, e foi isso que deixou o erro sair.
- Um cliente gerado da documentação confia nela por completo: um campo documentado e nunca mandado vira um valor vazio no sistema de outra pessoa.

## Por que o conserto de referência está certo

- Ele tira o campo da classe, então a documentação e o TypeScript dizem o que o endpoint devolve.
- O teste de regressão compara a documentação com as respostas de verdade de toda rota de leitura, nos dois sentidos, então o próximo campo acrescentado à consulta mas não à classe, ou deixado na classe depois de sair da consulta, faz um teste falhar.

## Compare com o seu conserto

- Você marcou o `email` como não obrigatório (`@ApiPropertyOptional` ou `required: false`)? A documentação continua oferecendo um campo que nunca vem, e os clientes continuam tentando lê-lo.
- Você pôs o email de volta na consulta? Os contatos não têm mais email: você teria de inventá-lo.
- Você escondeu a propriedade da documentação e a manteve na classe? A classe continua dizendo que existe um campo que o serviço nunca preenche.
