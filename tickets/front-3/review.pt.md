# Revisão de código: PB-103, a lista que carregava tudo

A lista de vendas buscava e desenhava o período inteiro para rolar "sem esperar". Aqui está a abordagem de referência, para você comparar com a sua.

## Por que aconteceu

- Carregar tudo de antemão leva toda a espera para o começo: cerca de 40 requisições em fila, cada uma esperando a anterior, e nada na tela até a última.
- Cada linha é trabalho de verdade para o navegador. Setenta e nove mil elementos precisam de estilo, posição e pintura, e deixam toda mudança seguinte na página mais lenta, a rolagem junto.
- Os dados nunca eram necessários de uma vez: uma pessoa lê uma página, filtra ou pula para o fim com uma ordenação.

## Por que o conserto de referência está certo

- Uma requisição para a página em que o leitor está, com o tamanho que a API já oferece (50, 100 ou 200).
- O paginador diz onde as linhas estão na lista inteira e chega a qualquer outra parte dela. O store já guardava a página e a zerava quando um filtro ou a região mudava.
- Foi medido dos dois lados: a primeira linha de 34 s para cerca de 4 s com a limitação de celular, e de cerca de 79.000 elementos para cerca de 700.

## Compare com o seu conserto

- Você continuou buscando tudo e só desenhou as primeiras 200? As 40 requisições ficam, e o resto do período não pode mais ser alcançado.
- Você pôs `content-visibility: auto` nas linhas? A pintura fica mais barata, mas as 40 requisições e os 79.000 elementos continuam lá.
- Você fez uma rolagem infinita que vai acrescentando linhas? Ela começa pequena e volta a milhares de linhas conforme o leitor rola: o limite vale para a visita inteira, não só para a primeira tela.
- Você virtualizou a lista? Funciona quando só as linhas à vista estão no documento; pese uma dependência nova contra um paginador que o projeto já tinha.
