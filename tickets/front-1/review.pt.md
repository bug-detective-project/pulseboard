# Revisão de código: PB-101, o overview que esperava o navegador

O overview foi levado para o navegador para parecer mais rápido, e ficou mais lento. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que aconteceu

- Um componente de cliente que busca no `useEffect` pinta o esqueleto cedo. A primeira pintura fica mais rápida; o conteúdo fica mais tarde. O LCP mede o maior conteúdo que o leitor veio buscar, não o esqueleto.
- Toda espera no navegador fica numa fila: o HTML, os scripts, a hidratação, depois as requisições. Rede lenta e CPU lenta esticam cada elo dessa fila.
- Um componente de servidor pergunta à API enquanto desenha, pelo caminho curto entre o servidor e a API, e manda um HTML que já tem os números.

## Por que o conserto de referência está certo

- A página aguarda o `loadOverview` no servidor e entrega o resultado ao `OverviewView`, então o primeiro HTML leva o aviso, os indicadores e as últimas vendas.
- Nada mais muda: o gráfico continua carregando no navegador atrás de uma moldura que guarda o lugar dele, e os erros da API continuam chegando à tela como a mensagem da API.
- Foi medido dos dois lados: LCP de cerca de 3,8 s para cerca de 1,5 s, com a mesma limitação.

## Compare com o seu conserto

- Você manteve o carregador de cliente e só começou as requisições mais cedo, ou guardou em cache? Os números continuam esperando os scripts e a hidratação.
- Você leu os dados no servidor e passou como estado inicial do carregador de cliente, que busca de novo no efeito? A página desenha duas vezes e ainda manda as duas requisições.
- Você pôs `export const dynamic = 'force-static'` ou um cache no fetch do servidor? O overview depende do dia e da meta salva em Settings: uma página em cache mostra números velhos.
- Você mediu no `npm run dev`? Os números dele não dizem nada sobre o site gerado.
