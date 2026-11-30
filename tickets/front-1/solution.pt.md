# Solução: Desenhar o overview no servidor

**Causa.** `web/app/page.tsx` desenha o `OverviewLoader`, um componente de cliente. No servidor ele ainda não tem dados, então o HTML leva só o esqueleto do `app/loading.tsx`. No navegador os números esperam uma corrente: o HTML, depois os scripts, depois a hidratação, depois as duas requisições que o `useEffect` manda (`/api/overview` e `/api/goals/current`). Num celular com rede lenta e CPU lenta, essa corrente são os 3,8 segundos.

## Passo a passo

1. **Meça.** `npm run preview` e o Lighthouse no modo celular: LCP de cerca de 3,8 s. O elemento do LCP é um texto do overview, e quase todo o tempo dele está na última fase, o atraso de renderização: o elemento só existe depois que os dados chegam.
2. **Leia o HTML.** `curl -s localhost:5173/ | grep -o 'Quarter close on Friday'` não imprime nada. O servidor não mandou nenhum número.
3. **Siga a página.** `page.tsx` desenha o `OverviewLoader` (`'use client'`), que busca num `useEffect` com o `apiGet` do navegador e mostra `<Loading />` até lá.
4. **Ache quem lê no servidor.** `web/lib/overview/load.ts` tem o `loadOverview`: as mesmas duas respostas, lidas pelo `lib/api/server.ts` (a própria API, ao lado do servidor), com um erro da API transformado na mensagem que a tela mostra. Ninguém o chama.
5. **Deixe a página ler e desenhar:**

   ```tsx
   import { OverviewView } from '../components/overview/OverviewView';
   import { loadOverview } from '../lib/overview/load';
   import { readParams } from '../lib/search-params';

   // read and drawn on the server: the first HTML already has the overview in it
   export default async function OverviewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
     return <OverviewView data={await loadOverview(readParams(await searchParams))} />;
   }
   ```

   O comentário em cima da página dizia o contrário; a referência o reescreve também.
6. **Apague o `OverviewLoader.tsx`.** O esqueleto do `app/loading.tsx` continua aparecendo enquanto o servidor lê, quando você troca de aba.
7. **Meça de novo.** O `curl` acha o aviso, e o LCP cai para cerca de 1,5 s.

A referência também acrescenta um teste de regressão, `web/app/overviewServerRender.test.tsx`: a página, aguardada, lê pelo `loadOverview` e desenha os indicadores e as últimas vendas de uma vez, sem esqueleto, enquanto nada que o navegador pudesse buscar responde.

Depois rode `npm test`, meça mais uma vez no `npm run preview` e mova o cartão para **In QA**.
