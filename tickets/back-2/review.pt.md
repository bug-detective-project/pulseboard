# Revisão de código: PB-202, o mês que se escondia do índice

Um filtro escrito numa expressão da coluna lia a tabela inteira por um mês. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que aconteceu

- Um índice B-tree em `sold_at` guarda as linhas na ordem de `sold_at`. Uma condição como `sold_at >= a and sold_at < b` é uma fatia dessa ordem. `date_trunc('month', …) = x` não é: o índice não sabe nada do resultado da função.
- Sem índice que sirva, o plano lê todas as páginas e calcula a expressão para cada linha. Com dois anos de vendas, são cerca de 500 páginas por consulta, e cresce todo mês.
- Os números estavam certos, então nada falhou. Só o plano e os blocos lidos mostravam o custo.

## Por que o conserto de referência está certo

- Um mês em Portland vira um intervalo de instantes, o mesmo formato que os outros períodos do serviço já usam, então um filtro serve para todo período.
- Nenhum índice novo, nenhuma migração: o índice que já existia atende o intervalo.
- Foi medido dos dois lados: 1.502 blocos antes, cerca de 100 depois, os mesmos números na resposta.

## Compare com o seu conserto

- Você criou um índice na expressão (`date_trunc('month', sold_at at time zone 'America/Los_Angeles')`)? É um conserto válido: o PostgreSQL consegue indexá-la, porque o fuso é fixo. É um segundo índice na mesma coluna, escrito a cada venda, para uma pergunta que o primeiro já responde.
- Você consertou só a consulta das linhas? As devoluções e o mês anterior continuam lendo a tabela inteira: conte os blocos de toda consulta da requisição.
- Você comparou `sold_at::date` com os dias do mês? A conversão usa o fuso do servidor, não o de Portland, e é uma expressão de novo.
