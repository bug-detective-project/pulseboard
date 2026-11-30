# Revisão de código: PB-109, uma funcionalidade com orçamento

Um cartão novo numa página que tinha acabado de ficar rápida, e um orçamento escrito em números antes da primeira linha de código. Aqui está a abordagem de referência, para você comparar com a sua.

## O que o orçamento pedia

- Um orçamento de desempenho transforma "não deixe mais lento" em números que alguém pode conferir: aqui, o script que a página baixa e as requisições que ela manda enquanto carrega.
- Escrever isso antes do trabalho muda o desenho. A pergunta deixa de ser "como desenho um cartão" e passa a ser "de onde vêm os números, e quanto isso custa ao leitor".
- O overview já lia a API no servidor. O que é lido ali chega no HTML de graça.

## Por que a referência está certa

- A meta é lida no `loadOverview`, em paralelo com o overview, então a página espera as duas de uma vez, não uma depois da outra.
- O `GoalCard` é um componente de servidor feito sobre o próprio `Indicator` da faixa: o mesmo rótulo, valor e nota dos vizinhos, então ele parece parte da faixa, e não acrescenta script.
- A conta mora no `goalProgress`, uma função simples com testes próprios (0% sem meta, nunca uma divisão por zero).
- Foi medido: 259,7 kB e nenhuma requisição, o mesmo de antes do cartão.

## Compare com a sua solução

- Você buscou a meta no navegador, num componente de cliente? Cabe no orçamento (uma requisição), e o cartão aparece um instante depois do resto da faixa, o que também pode mexer o layout.
- Você acrescentou uma biblioteca de gráficos ou um componente de medidor? Confira os bytes: umas linhas de CSS fazem o mesmo.
- Você calculou a porcentagem com `Math.floor`, ou deixou uma meta zero dividir por zero? As regras do cartão dizem `round`, e um mês sem meta diz Not set.
- Você esqueceu a região? Os indicadores seguem a região e a meta não; o rótulo precisa dizer isso.
