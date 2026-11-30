# Revisão de código: PB-205, maiúscula não é acento

Uma busca que ignorava maiúsculas foi tomada por uma que ignorava acentos também. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que aconteceu

- O `ILIKE` é "o `LIKE` sem maiúsculas". Para o PostgreSQL, "ñ" e "n" são letras diferentes, então uma busca com `ILIKE` acha "PEÑA" digitando "peña", e não acha "Peña" digitando "pena".
- Nenhum teste buscava um nome com acento digitado sem ele, então a mudança passou em todo teste. A busca continuava funcionando para todo nome sem acento, que é a maioria dos nomes que um desenvolvedor testa.
- Um acento pode estar em qualquer lado: no nome, como em Añejo, ou na palavra digitada, como em José. Um conserto precisa igualar os dois.

## Por que o conserto de referência está certo

- `unaccent(lower(…))` nas colunas e na palavra, então os dois lados são comparados na mesma forma.
- As três colunas juntas numa string mantêm a regra da busca: cada palavra pode estar na empresa, no contato ou na cidade, e toda palavra precisa estar em algum lugar.
- O `likePattern` e o `escape '\\'` mantêm `%`, `_` e `\` como texto, então uma palavra com eles não pode alargar a busca.

## Compare com o seu conserto

- Você tirou os acentos da palavra no TypeScript (`normalize('NFD')` e uma regex)? "José" digitado agora acha "Jose", e "anejo" continua sem achar "Añejo": as colunas mantêm os acentos.
- Você pôs `unaccent` só nas colunas? "anejo" funciona; "José" digitado continua sem achar nenhum Jose.
- Você tirou a cláusula `escape` ou montou o padrão concatenando a palavra no SQL? Aí `%` acha todo cliente, e a palavra deixa de ser um parâmetro.
- Numa tabela grande, um índice na expressão (ou um índice de trigramas com `unaccent`) mantém essa busca rápida; para 2.000 clientes a leitura simples serve.
