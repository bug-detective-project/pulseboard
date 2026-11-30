# Revisão de código: PB-204, duas respostas para a mesma pergunta

O relatório pedia o total ao banco num segundo lugar, e o segundo lugar esqueceu uma condição. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que aconteceu

- As linhas e o total respondiam a mesma pergunta, "o que a gente vendeu", em duas consultas. Duas consultas são duas cláusulas `where` que precisam continuar iguais, e nada as mantém assim.
- A consulta nova foi escrita para poupar uma soma no código. A soma de 40 linhas não custa nada; a segunda consulta custa uma leitura do mês e uma chance de discordar.
- As devoluções já estavam no relatório, à parte, o que deixou o erro fácil de ver quando alguém somou as linhas na mão, e fácil de passar para todo o resto.

## Por que o conserto de referência está certo

- O total é calculado das linhas que o relatório mostra, então por construção ele é a soma delas, filtros e situação incluídos.
- Uma consulta a menos em todo relatório.
- A linha de total do CSV vem dos mesmos números, então a exportação fica certa sem mudar o controlador.
- O teste de regressão põe uma devolução no mês, que é exatamente o caso que os testes antigos não tinham.

## Compare com o seu conserto

- Você acrescentou `s.status = 'paid'` à consulta dos totais? Os números ficam certos hoje, e o relatório continua com duas consultas que precisam manter as mesmas condições para sempre.
- Você subtraiu as devoluções dos totais? A receita fica certa e a contagem não, e a próxima situação (um pedido cancelado, por exemplo) quebra de novo.
- Você consertou o CSV só no controlador? A página continua com o total errado.
