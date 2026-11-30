# Solução: Um cartão de meta desenhado no servidor

**A abordagem.** O overview é desenhado no servidor, com o que o `loadOverview` lê da API. Ler a meta ali também faz o cartão chegar dentro do primeiro HTML, como os outros indicadores: nenhuma requisição do navegador e, como componente de servidor, nenhum script também. O orçamento se mantém com folga.

## Passo a passo

1. **Meça antes.** `npm run preview`, Network com o cache desligado: 259,7 kB de script, nenhuma requisição a `/api` pelo navegador.
2. **Leia a meta junto com o overview.** Em `web/lib/overview/load.ts`:

   ```ts
   const [overview, goal] = await Promise.all([apiGet<Overview>('/overview', { days, regionId }), apiGet<CurrentGoal>('/goals/current')]);
   return { overview, goal, days, regionId };
   ```

   com `goal: CurrentGoal` no `OverviewData`. Um erro de qualquer das duas requisições continua virando a mensagem da tela.
3. **Os números do cartão,** em `web/lib/overview/goal.ts`, ao lado do `change`:

   ```ts
   export function goalProgress({ goalCents, revenueCents, dayOfMonth, daysInMonth }: Omit<CurrentGoal, 'month'>) {
     const percent = goalCents > 0 ? Math.round((revenueCents / goalCents) * 100) : 0;
     const pacePercent = Math.round((dayOfMonth / daysInMonth) * 100);
     return { percent, pacePercent, onPace: percent >= pacePercent };
   }
   ```

4. **O cartão,** `web/components/overview/GoalCard.tsx`, um componente de servidor feito sobre o `Indicator`: o rótulo `${formatMonthName(goal.month)} goal` (ou `company goal` com uma região), a porcentagem como valor, `$X of $Y` (mais ` · all regions`) como nota, depois o medidor (`role="img"` com a descrição dele e um preenchimento de `min(percent, 100)%`) e a linha do ritmo. Com `goalCents === 0` ele mostra `Not set` e o link para Settings.
5. **Na faixa.** O `OverviewView` entrega `goal` e `regionChosen={regionId !== undefined}` ao `IndicatorBand`, que desenha o `<GoalCard>` depois de Average sale e passa a ter quatro colunas: `grid-cols-4 max-lg:grid-cols-2 max-xxs:grid-cols-1`.
6. **Meça de novo.** Continua em 259,7 kB e nenhuma requisição: o cartão é HTML.

A referência também acrescenta um teste de regressão, `web/components/overview/goalCard.test.tsx`: 50% no ritmo com 48% do mês passado, 40% atrás, 0% sem vendas ou sem meta, os textos e o medidor do cartão, o rótulo da empresa com uma região, e Not set.

Depois rode `npm test`, meça mais uma vez no `npm run preview` e mova o cartão para **In QA**.
