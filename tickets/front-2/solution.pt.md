# Solução: Mandar o aviso junto com a página

**Causa.** O `NoticeBar` busca `/api/overview` no navegador para pegar o aviso e não desenha nada até a resposta chegar. A página pinta sem ele; quando o aviso chega no topo do overview, todos os painéis abaixo descem na altura dele. Essa descida é o deslocamento de layout. O overview que o servidor lê para a página já traz o aviso, então a busca é uma segunda requisição por algo que a página tinha.

## Passo a passo

1. **Veja se mexer.** `npm run preview`, DevTools → Rendering → **Layout Shift Regions**, rede em Slow 4G, recarregue: os painéis piscam de azul quando o aviso aparece. O Lighthouse no modo celular diz CLS de cerca de 0,07.
2. **Ache o que chega tarde.** No painel de rede, uma requisição a `/api/overview` começa depois dos scripts. O `NoticeBar.tsx` a manda num `useEffect` e devolve `null` até ela responder.
3. **Use o que a página tem.** O `OverviewView` recebe o overview lido no servidor, e `overview.notice` é o mesmo aviso. Desenhe a barra só quando houver um, com o texto dele:

   ```tsx
   {overview.notice && <NoticeBar title={overview.notice.title} text={overview.notice.text} />}
   ```

4. **Faça o `NoticeBar` desenhar o que recebe.** De volta a `({ title, text }: { title: string; text: string })`, sem busca e sem estado para o aviso. O estado `dismissed` fica: esconder com `visibility: hidden` guarda o lugar, então dispensar também não mexe nada.
5. **Meça de novo.** O aviso está no primeiro HTML (`curl -s localhost:5173/ | grep -o 'Quarter close'`), o Layout Shift Regions não mostra nada, e o CLS do Lighthouse cai para cerca de 0,005, a fonte.

A referência também acrescenta um teste de regressão, `web/components/overview/noticeRoom.test.tsx`: o aviso está lá na primeira renderização, sem nenhuma requisição a `/api/overview`, e dispensá-lo guarda o lugar dele.

Depois rode `npm test`, meça mais uma vez no `npm run preview` e mova o cartão para **In QA**.
