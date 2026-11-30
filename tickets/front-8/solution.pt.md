# Solução: Larguras que seguem a tela, cores dos tokens

**Causa.** Três mudanças feitas para o desktop quebraram o celular. O `IndicatorBand` dispõe os indicadores em quatro colunas de 280px em qualquer largura, 1.120px ao todo, então no celular três deles são cortados pelo `overflow-hidden` da faixa. O `DataTable` ganhou `min-w-[880px]`, que vale também quando a tabela vira blocos nas telas estreitas, então toda página com tabela passa a ter 895px de largura. E o `Indicator` e o `Pager` escrevem o texto secundário com cores escolhidas na mão, `#5b6b7d` e `#56677a`, que só chegam a 3,27:1 e 3,07:1 sobre os painéis.

## Passo a passo

1. **Reproduza.** Barra de dispositivos em 375 px: as páginas escorregam para o lado e a faixa mostra um indicador e meio. A Accessibility do Lighthouse lista os dois textos apagados.
2. **Ache os elementos largos.** No Console, os elementos cuja borda direita passa de `innerWidth`: as tabelas e a faixa de indicadores.
3. **Deixe a faixa seguir a tela** em `web/components/overview/IndicatorBand.tsx`:

   ```tsx
   <div className="grid grid-cols-4 gap-px overflow-hidden rounded-panel border border-border bg-border max-lg:grid-cols-2 max-xxs:grid-cols-1">
   ```

4. **Tire a largura mínima** da tabela em `web/components/ui/DataTable.tsx`: `w-full border-collapse max-lg:block`. Abaixo de `lg` a tabela já transforma cada linha num bloco com os rótulos dela.
5. **Use o token de texto secundário.** No `Indicator.tsx` e no `Pager.tsx`, `text-muted` no lugar de `text-[#5b6b7d]` e `text-[#56677a]`. A cor do token é definida uma vez no `globals.css` e foi escolhida para passar em todo painel do tema.
6. **Confira de novo** em 375 px: nada escorrega, os indicadores se empilham e a auditoria fica limpa.

A referência também acrescenta um teste de regressão, `web/components/ui/tokensOnly.test.ts`: nenhum componente ou página do site escreve uma cor na mão (`#…` ou `rgb(…)`) no código, fora os comentários; as cores moram nos tokens.

Depois rode `npm test`, confira a largura de celular mais uma vez e mova o cartão para **In QA**.
