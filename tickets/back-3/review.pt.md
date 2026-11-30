# Revisão de código: PB-203, um laço dentro de um laço

Um agrupamento que procurava em todas as linhas para cada linha levava segundos em dois anos de vendas. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que aconteceu

- `rows.filter(…)` dentro de `for (const row of rows)` é uma passada pela lista para cada elemento da lista: trabalho quadrático. Com as 30 linhas de um teste é instantâneo; com 59.000 são 3,5 bilhões de passos.
- O comentário dizia que uma linha fica "completa assim que existe". Fica, e é refeita do zero para cada venda do vendedor, cerca de 1.500 vezes cada uma.
- O banco não era o problema, e as consultas pareciam as mesmas de antes. Medir os passos da requisição é que apontou o código.

## Por que o conserto de referência está certo

- Uma passada com totais correntes num `Map`: cada linha é tocada uma vez, então o tempo cresce no mesmo passo das vendas.
- A saída não muda: as mesmas linhas por vendedor, médias, participações e ordem, o que os testes de unidade e a comparação com o banco confirmam.
- Foi medido dos dois lados: cerca de 7,2 s antes, cerca de 40 ms depois.

## Compare com o seu conserto

- Você levou o agrupamento para o SQL (`group by seller_id` com `count` e `sum`)? É um conserto válido e o banco é bom nisso; mantenha as médias e as participações iguais, e lembre do filtro de região.
- Você ordenou as linhas por vendedor e depois agrupou as sequências? Funciona, em n log n; o `Map` faz numa passada sem a ordenação.
- Você pôs o relatório em cache? O primeiro leitor continua esperando sete segundos, e o cache precisa esquecê-lo sempre que uma venda muda.
- Você paralelizou o laço? O trabalho são os mesmos 3,5 bilhões de passos, espalhados.
