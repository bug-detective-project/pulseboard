# Solução: Uma página de cada vez

**Causa.** O `SalesTable` busca todas as páginas de 200 do período, uma depois da outra, e guarda todas numa lista só. Para os últimos 90 dias são cerca de 40 requisições em fila antes de qualquer coisa aparecer, e depois 7.861 linhas desenhadas de uma vez: cerca de 79.000 elementos que o navegador precisa posicionar, pintar e manter enquanto você rola. O paginador que ficava embaixo da tabela foi tirado, então o `page` e o `pageSize` do store deixaram de ser usados.

## Passo a passo

1. **Meça.** `npm run preview`, abra Sales com o painel Network gravando: uma fila longa de requisições `/api/sales?page=…&pageSize=200`. No Console, `document.querySelectorAll('tbody tr').length` diz 7.861.
2. **Ache de onde vêm as requisições.** O `useEffect` do `SalesTable.tsx` roda um laço: a primeira página, depois `page = 2, 3, …` enquanto `(page - 1) * ALL_AT_ONCE < first.total`.
3. **Peça uma página.** A consulta do efeito já leva o `page` e o `pageSize` do store; mande como está:

   ```tsx
   apiGet<SalePage>('/sales', JSON.parse(queryKey)).then(
   ```

   e tire o laço e o `ALL_AT_ONCE`.
4. **Traga de volta o jeito de andar pela lista.** Embaixo da tabela, desenhe o paginador com as ações do store:

   ```tsx
   <Pager
     page={filters.page}
     pageSize={filters.pageSize}
     total={shown.total}
     note={ORDER[`${filters.sort}-${filters.dir}`]}
     onPage={setPage}
     onPageSize={(size) => setPageSize(size as SalesFilters['pageSize'])}
   />
   ```

   com o `ORDER` dizendo a ordem das linhas ("newest first", "oldest first", "highest first", "lowest first") e o `setPage` e o `setPageSize` pegos do store de novo.
5. **Meça de novo.** Uma requisição ao abrir a lista, 50 linhas, cerca de 700 elementos; a primeira linha aparece em cerca de 4 s com a limitação de celular do Lighthouse, e o **Next** chega à venda mais antiga.

A referência também acrescenta um teste de regressão, `web/components/sales/salesPaged.test.tsx`: a lista pede só as primeiras 50, diz "Showing 1 to 50 of 10,412", vai para a página seguinte e para 100 linhas por página, e uma região nova recomeça da primeira página.

Depois rode `npm test`, meça mais uma vez no `npm run preview` e mova o cartão para **In QA**.
