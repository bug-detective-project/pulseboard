# Solução: A biblioteca de gráficos fica junto do gráfico

**Causa.** `web/app/layout.tsx` envolve toda página no `ChartsProvider`, um componente de cliente em `web/app/charts-provider.tsx` que importa as peças do gráfico de `recharts` para passá-las adiante por um contexto. O que o layout raiz importa entra nos scripts de toda página, então Settings, Customers e Reports baixam a biblioteca de gráficos inteira e nunca a usam. O `SalesChartFrame` continua carregando o `SalesChart` com `next/dynamic`, mas a biblioteca já não está nesse arquivo separado: ela veio com o layout.

## Passo a passo

1. **Meça.** `npm run preview`, abra Settings com o Network em JS e o cache desligado: 258 kB transferidos. O Coverage mostra um script grande que Settings quase não roda.
2. **Ache quem importa.** Procure `recharts` no projeto: `web/app/charts-provider.tsx` e nada mais. O layout desenha `<ChartsProvider>` em volta do `<main>`.
3. **Importe as peças onde elas são desenhadas.** Em `web/components/overview/SalesChart.tsx`:

   ```tsx
   import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
   ```

   e desenhe `<BarChart>`, `<CartesianGrid>`, `<XAxis>`, `<YAxis>`, `<Tooltip>`, `<Bar>` e `<ResponsiveContainer>` no lugar de `kit.…`, sem o `useChartKit()`.
4. **Tire o provedor.** Remova o `<ChartsProvider>` e o import dele do `layout.tsx` e apague o `charts-provider.tsx`. O `SalesChart` só é carregado pelo `next/dynamic` no `SalesChartFrame`, então a biblioteca agora viaja nesse arquivo, que só o overview pede, depois da primeira pintura.
5. **Meça de novo.** Settings transfere cerca de 144 kB de script; o overview continua desenhando o gráfico.

A referência também acrescenta um teste de regressão, `web/app/layoutWithoutCharts.test.ts`: ele segue os imports estáticos do layout raiz, arquivo por arquivo, e confere que nenhum deles importa `recharts`.

Depois rode `npm test`, meça mais uma vez no `npm run preview` e mova o cartão para **In QA**.
