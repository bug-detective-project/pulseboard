# Revisão de código: PB-102, o aviso que chegava tarde

Um aviso buscado no navegador empurrava o overview inteiro para baixo. Aqui está a abordagem de referência, para você comparar com a sua.

## Por que aconteceu

- Conteúdo inserido acima de conteúdo já pintado o empurra. O navegador conta esse movimento como deslocamento de layout, pesado por quanto da tela se mexeu e por quanto.
- O aviso era buscado no navegador para que "um aviso publicado hoje apareça sem um build novo". O overview é desenhado a cada requisição, então o aviso que ele lê no servidor já é o de hoje.
- Numa rede rápida o aviso chega poucos milissegundos depois da primeira pintura e o pulo passa despercebido. No celular ele chega segundos depois, debaixo do dedo do leitor.

## Por que o conserto de referência está certo

- O aviso vem do overview que o servidor já leu, então está no primeiro HTML e tem o seu lugar desde a primeira pintura.
- Uma requisição a menos: o navegador não pede mais à API um overview que a página já tem.
- Dispensar continua escondendo o texto com `visibility: hidden`, que guarda o lugar, então o conserto vale também depois da primeira pintura.

## Compare com o seu conserto

- Você reservou uma altura fixa para o aviso enquanto ele carrega? No celular o texto quebra em duas linhas e a barra cresce, então algo ainda se mexe; e um dia sem aviso deixa uma faixa vazia.
- Você deixou o aviso `position: fixed` ou por cima da página? Nada se mexe, mas agora ele cobre o topo do overview, as abas do período junto.
- Você escondeu a página inteira até o aviso chegar? O deslocamento some e o overview demora segundos a mais para aparecer: um problema trocado por outro.
- Você animou a entrada do aviso? Uma altura animada continua sendo um movimento de tudo o que está abaixo.
