# Revisão de código: PB-201, quatro consultas por linha

Uma página de vendas era montada uma linha de cada vez, quatro consultas para cada uma. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que aconteceu

- Ler as linhas relacionadas uma a uma é o formato natural de um laço, e com poucas linhas é invisível. O custo é por linha: 50 linhas, 200 consultas; 200 linhas, 800.
- Toda consulta paga uma ida e volta, um plano e a conexão ocupada, por menor que seja. Centenas delas a cada página aberta se somam, para o leitor e para o banco que os relatórios dividem.
- "Uma consulta por venda economiza memória" soa cuidadoso, mas uma página tem no máximo 200 linhas: as linhas juntadas de uma página cabem na memória muitas vezes.

## Por que o conserto de referência está certo

- Uma consulta com as junções traz a página com tudo o que ela mostra; a contagem é a segunda. O custo deixa de depender do tamanho da página.
- Ele reaproveita a lista de colunas e as junções que o serviço já tinha, então a lista e o detalhe de uma venda leem as mesmas colunas.
- Foi medido dos dois lados: 202 e 802 consultas antes, 2 e 2 depois; de cerca de 300 ms para menos de 10 com 200 linhas.

## Compare com o seu conserto

- Você rodou as quatro consultas por linha em paralelo com `Promise.all`? O tempo cai, e o banco continua recebendo 800 consultas por página.
- Você leu os clientes, vendedores, regiões e itens da página em quatro consultas em lote (`where id = any($1)`) e juntou no código? É um conserto válido: seis consultas para qualquer tamanho de página. É mais código do que uma consulta com junções.
- Você pôs um cache na frente das buscas? O primeiro leitor de cada página continua pagando, e o cache agora precisa ser mantido em dia.
