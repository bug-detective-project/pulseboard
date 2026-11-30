# Revisão de código: PB-105, o horário que mudava no caminho

Um formatador sem fuso escrevia um horário no servidor e outro no navegador. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que aconteceu

- `Intl.DateTimeFormat` sem `timeZone` lê o fuso da máquina. Numa página desenhada no servidor e hidratada no navegador, são duas máquinas.
- "O fuso do próprio leitor" soa simpático, mas esta empresa trabalha no relógio de Portland: o dia, os relatórios e a meta estão todos nele. Uma venda com um horário diferente para cada vendedor faz os números discordarem.
- Num computador em Portland os dois lados concordam, então o bug se esconde de quem escreve o código ao lado do servidor.

## Por que o conserto de referência está certo

- Ele usa o `formatWhen`, o único formatador de instantes do app, com a língua e o fuso escritos nele. O servidor e todo navegador escrevem o mesmo texto.
- O componente volta a ser de servidor: sem hidratação para ele, e sem formatador nos scripts do navegador.
- O teste de regressão põe um processo em Tóquio, onde o código antigo falha.

## Compare com o seu conserto

- Você pôs `suppressHydrationWarning`? O aviso some e o leitor continua vendo o horário errado.
- Você formatou o horário num `useEffect` depois de montar? O piscar continua (primeiro o texto do servidor, depois o do navegador), e o horário continua sendo o do leitor.
- Você escreveu `timeZone: 'America/Los_Angeles'` no formatador do próprio componente? O horário fica certo; o app passa a ter dois formatadores de instantes que podem se afastar, um deles sem o espaço comum antes de AM e PM.
