# Revisão de código: PB-108, um layout ajustado para uma tela só

Larguras fixas e cores escolhidas na mão deixaram o desktop alinhado e o celular quebrado. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que aconteceu

- "Quatro colunas da mesma largura, para os números se alinharem" é verdade numa tela larga. Uma largura em pixels não encolhe, então no celular as colunas passam da borda, e o `overflow-hidden` da faixa as esconde em vez de deixá-las quebrar.
- Uma largura mínima num componente usado em todo lugar chega a toda página, inclusive no layout de celular dele, em que a tabela nem é mais uma tabela.
- Um cinza que parece bom num monitor pode ficar apagado demais em outro e na rua. Os tokens do tema existem para o contraste ser conferido uma vez, onde a cor é definida.

## Por que o conserto de referência está certo

- A faixa volta a colunas que seguem os pontos de quebra: quatro no desktop, duas no tablet, uma no celular mais estreito.
- A tabela perde a largura mínima; o layout em blocos abaixo de `lg` é o que a deixa legível no celular.
- O texto secundário usa `text-muted`, e o teste de regressão mantém as cores fora dos componentes, então a próxima também vai para o `globals.css`.

## Compare com o seu conserto

- Você pôs `overflow-x: auto` em volta das tabelas e da faixa? A página para de escorregar, e o leitor precisa rolar cada tabela e os indicadores para o lado para ler.
- Você trocou as cores em hexadecimal por outras mais claras em hexadecimal? O contraste passa hoje, e a próxima mudança de tema não as alcança.
- Você testou só em 375 px? Os pontos de quebra entre 375 e 1024 contam também: confira uma largura de tablet antes de dar por feito.
