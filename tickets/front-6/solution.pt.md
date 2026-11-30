# Solução: Dar ao gráfico todos os dias do período

**Causa.** A API manda o `byDay` só com os dias que tiveram vendas, então o Dia de Ação de Graças não está nele. O `OverviewView` já monta o `filled` com `fillDays(overview.byDay, overview.from, overview.to)`: todo dia do período, com zero nos dias sem venda. Os indicadores e a tabela dos dias recebem o `filled`, mas o gráfico recebe o `overview.byDay`, a lista com o buraco. O gráfico desenha os dias que recebe, então o 25 e o 27 ficam lado a lado, e a descrição dele não tem nenhum dia sem venda para citar.

## Passo a passo

1. **Reproduza.** No overview com 30 dias, passe o mouse pelas barras do fim de novembro: dia 25, depois dia 27.
2. **Confira os dados.** `curl -s 'localhost:3001/api/overview?days=30'`: o `byDay` tem 29 linhas, nenhuma para 2026-11-26.
3. **Siga os dias.** Em `web/components/overview/OverviewView.tsx`, o `filled` vai para o `IndicatorBand` e para o `DayTable`, e o `overview.byDay` vai para o `SalesChartFrame`.
4. **Entregue ao gráfico a lista inteira:**

   ```tsx
   <SalesChartFrame days={filled} />
   ```

   O `SalesChart` marca um dia com `sales` 0 como dia zero, com a marca tracejada, e o `describeDays` o cita: "No sale on Thursday, Nov 26."
5. **Confira de novo.** 30 barras, o Dia de Ação de Graças desenhado como zero.

A referência também acrescenta um teste de regressão, `web/components/overview/chartEveryDay.test.tsx`: o overview entrega ao gráfico os 30 dias de 16 de novembro a 15 de dezembro, quinta, 26 de novembro, entre eles.

Depois rode `npm test` e mova o cartão para **In QA**.
