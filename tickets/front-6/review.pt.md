# Revisão de código: PB-106, o dia que não estava lá

Um gráfico desenhado com as linhas da API deixava de fora o dia em que ninguém vendeu. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que aconteceu

- Um `GROUP BY day` não tem linha para um dia sem linhas. A API responde o que foi vendido, e um dia sem nada vendido simplesmente não está na resposta.
- Um gráfico de barras com eixo de categorias desenha as categorias que recebe, igualmente espaçadas. Um dia que falta não deixa buraco: os vizinhos se aproximam, e o gráfico parece completo.
- O overview já tinha a lista inteira, e duas das suas três partes a usavam. A terceira recebia as linhas cruas.

## Por que o conserto de referência está certo

- Uma lista de dias para o overview inteiro: as minilinhas dos indicadores, o gráfico e a tabela dos dias leem o `filled`, então não podem discordar.
- O gráfico já sabia desenhar um dia zero e descrevê-lo; só faltava o dia nos dados dele.
- O teste de regressão confere o que o gráfico recebe do overview, então uma parte nova da página não volta para as linhas cruas sem ninguém perceber.

## Compare com o seu conserto

- Você preencheu os dias dentro do gráfico? Funciona, e o overview passa a preencher os mesmos dias duas vezes em dois lugares.
- Você fez a API devolver os dias sem venda? Todo leitor do `byDay` muda, e o overview continua com duas listas de dias.
- Você trocou o eixo por uma escala de tempo para o buraco aparecer como espaço? O dia continua faltando: sem barra, sem marca, nada na descrição.
