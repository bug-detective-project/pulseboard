# Solução: Um fuso só para o servidor e o navegador

**Causa.** `web/components/overview/LatestSales.tsx` é um componente de cliente que formata o horário com um `Intl.DateTimeFormat` próprio, criado sem `timeZone`. Um formatador sem ele usa o fuso da máquina que o roda. O servidor escreve o HTML com o fuso do servidor; o navegador desenha o mesmo componente de novo com o fuso do leitor. Os textos diferem, o React acusa um erro de hidratação e fica com o texto do navegador, então o horário pisca e termina no fuso do leitor em vez do de Portland.

## Passo a passo

1. **Reproduza.** `npm run preview`, DevTools → Sensors → Location **Tokyo**, recarregue: a Cedar Ridge Clinic aparece em Dec 16, 2:57 AM, e o console tem um erro de hidratação.
2. **Compare os dois lados.** `curl -s localhost:5173/ | grep -o 'Dec 1[56], 2026, [0-9:]* [AP]M'` imprime a versão do servidor: outro horário.
3. **Ache o formatador.** `LatestSales.tsx` escreve a coluna When com `WHEN.format(new Date(sale.soldAt))`, e o `WHEN` não tem `timeZone`.
4. **Use o formatador do app.** O `formatWhen` em `web/lib/format/dates.ts` escreve um instante em `America/Los_Angeles`, com o espaço comum antes de AM e PM em que toda versão do ICU concorda:

   ```tsx
   import { formatWhen } from '../../lib/format/dates';

   { key: 'when', header: 'When', cell: (sale) => formatWhen(sale.soldAt) },
   ```

5. **Tire o `'use client'` e o `WHEN` local.** As últimas vendas não têm estado nem evento: como componente de servidor, elas nem são desenhadas de novo no navegador.
6. **Confira de novo em Tóquio.** 9:57 AM, igual ao HTML do servidor, e o console limpo.

A referência também acrescenta um teste de regressão, `web/components/overview/latestTimeZone.test.tsx`: num processo em Tóquio, as últimas vendas mostram Dec 15, 2026, 9:57 AM.

Depois rode `npm test` e mova o cartão para **In QA**.
