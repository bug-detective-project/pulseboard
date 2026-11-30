# PB-102: O overview pula para baixo quando o aviso aparece

| Campo | Valor |
| --- | --- |
| Projeto | PulseBoard (PB) |
| Tipo | Melhoria |
| Status | To Do |
| Prioridade | Média |
| Relator | Dana Castillo (Gerente de vendas) |
| Trilha | Front-end |
| Versão afetada | 1.0 |
| Componente | Web (overview) |
| Rótulos | `performance`, `overview`, `notice` |
| Sprint | PB Sprint 21 |
| Criado em | 14 dez. 2026 09:10 |

## Descrição

Hoje de manhã abri o overview no celular e fui tocar em **7 days**. Bem nessa hora o aviso amarelo do fechamento do trimestre apareceu no topo, tudo escorregou para baixo, e o meu dedo acertou o **Export**. Baixei um CSV que eu não queria. Acontece com os vendedores também: a página assenta e depois pula.

A Elena rodou o Lighthouse no modo celular: o **Cumulative Layout Shift** do overview é **0,07**, e quase tudo é o aviso empurrando os painéis para baixo. O Google diz que abaixo de 0,1 é bom, mas a gente quer mais do que "bom": **nada pode se mexer quando o aviso aparece**, então o alvo é **abaixo de 0,01**.

## Como medir

1. No terminal do workspace, rode `npm run preview`.
2. Abra o overview no Chrome. No DevTools, ponha a rede em **Slow 4G** e recarregue: observe os painéis.
3. DevTools → **Rendering** → **Layout Shift Regions** pinta de azul o que se mexe.
4. DevTools → **Lighthouse**: modo **Navigation**, dispositivo **Mobile**, categoria **Performance**. Leia o **Cumulative Layout Shift**, e o **Avoid large layout shifts**, mais abaixo, lista os elementos que se mexeram.

## Resultado esperado

- O aviso está no lugar dele desde a primeira pintura, e os painéis abaixo nunca se mexem.
- CLS abaixo de 0,01 no modo celular do Lighthouse.

## Resultado obtido

- A página pinta sem o aviso; um instante depois o aviso aparece no topo e empurra tudo para baixo na altura dele.
- CLS de cerca de 0,07 com a limitação de celular do Lighthouse (um pouquinho, cerca de 0,005, é a fonte chegando; o resto é o aviso).

## Critérios de aceite

- [ ] Carregar o overview numa janela de celular (412 × 823) desloca o layout em menos de 0,01, também numa rede lenta. A QA carrega a página três vezes, com toda requisição do navegador à API respondendo um segundo atrasada, e confere cada carga.
- [ ] O aviso continua aparecendo no topo do overview com título e texto, e dispensá-lo continua guardando o lugar dele.
- [ ] O conserto não troca este problema por outro: o overview não demora mais para aparecer, e a página não faz mais requisições.

## Ambiente

- PulseBoard 1.0, `npm run preview`
- `PULSEBOARD_TODAY=2026-12-15` (o aviso dos dados de exemplo é o do fechamento do trimestre)
- Chrome, Lighthouse no modo celular (Slow 4G, CPU 4 vezes mais lenta)

## Atividade

**Elena Sokolova** · 14 dez. 2026 09:40
> O aviso é a única coisa que se mexe. Numa conexão rápida quase não se vê, por isso ninguém pegou no escritório.
