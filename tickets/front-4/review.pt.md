# Revisão de código: PB-104, o provedor que carregava uma biblioteca

Um provedor "registrado uma vez para o app inteiro" pôs a biblioteca de gráficos em toda página. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que aconteceu

- O empacotador divide o código pelos imports. O que o layout raiz importa, direto ou pelos arquivos que ele importa, faz parte dos scripts de toda página.
- Um provedor de contexto no topo da árvore é um padrão comum para o que toda página precisa (um tema, o usuário logado). As peças do gráfico são necessárias para um componente de uma página.
- O `next/dynamic` só mantém uma biblioteca num arquivo separado quando nada mais a importa de forma estática. Um import estático no layout bastou para desfazer isso.

## Por que o conserto de referência está certo

- O gráfico importa as próprias peças. Ele é carregado pelo `next/dynamic` com `ssr: false`, então a biblioteca só é baixada no overview, depois de a página pintar, enquanto a moldura guarda o lugar do gráfico.
- O layout não importa nada que ele não desenhe, e o teste de regressão segue os imports dele para continuar assim.
- Foi medido dos dois lados: Settings de 258 kB para cerca de 144 kB de script.

## Compare com o seu conserto

- Você carregou o provedor no layout com `next/dynamic`? Toda página continua baixando a biblioteca, só que mais tarde.
- Você importou peças soltas de caminhos internos da biblioteca para diminuí-la? Toda página continua levando código de gráfico que nunca desenha.
- Você levou o provedor para a página do overview? Funciona também; o provedor já não acrescenta nada que os imports do próprio gráfico não façam.
- Você conferiu só o overview? O orçamento é das páginas que não desenham gráfico: meça Settings.
