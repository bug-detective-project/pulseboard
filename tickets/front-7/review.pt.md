# Revisão de código: PB-107, as palavras escritas na mão

Uma tela escrevia o plural, a contagem e as datas por conta própria, e as três deram errado. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que aconteceu

- Um plural escrito como texto funciona para toda contagem menos uma, e essa uma é o resultado mais comum de uma busca por nome.
- `` `${count}` `` escreve um número do jeito do JavaScript, sem separador. `Intl.NumberFormat('en-US')` escreve do jeito americano.
- `navigator.language` é a língua do navegador, não a do app. O PulseBoard é escrito em inglês americano, então os formatos dele também: uma data alemã numa frase em inglês não é nem uma coisa nem outra.
- A tabela guardava uma cópia própria de um formatador de datas, então uma mudança feita na cópia não chegava a nenhuma outra tela, e nenhum teste do formatador compartilhado a pegou.

## Por que o conserto de referência está certo

- O `plural` escreve a contagem com a vírgula e o substantivo certo, e o verbo segue a contagem.
- O `formatDay` compartilhado escreve todo dia do app, com a língua e o fuso fixos nele; a cópia da tabela sumiu, então a próxima mudança chega a toda tela de uma vez.
- O teste de regressão roda num navegador que fala alemão, onde o código antigo falha.

## Compare com o seu conserto

- Você escreveu `total === 1 ? 'customer matches' : 'customers match'` com o número como chega? O plural fica certo; "1955" continua sem vírgula.
- Você só trocou `navigator.language` por `'en-US'` na cópia da tabela? A data fica certa, e o app continua com dois formatadores de datas que podem se afastar.
- Você usou `Intl.PluralRules`? Funciona, e diz o mesmo que o `plural` com mais código; o app já tinha o auxiliar.
