# PB-108: PulseBoard is unreadable on a phone

| Field | Value |
| --- | --- |
| Project | PulseBoard (PB) |
| Issue type | Bug |
| Status | To Do |
| Priority | High |
| Reporter | Dana Castillo (Sales manager) |
| Track | Front-end |
| Affects version | 1.0 |
| Component | Web (layout, tables, indicators) |
| Labels | `mobile`, `layout`, `accessibility` |
| Sprint | PB Sprint 21 |
| Created | Dec 15, 2026 09:30 |

## Description

Half of the team reads PulseBoard on a phone. Since the last version it does not fit: on the overview I see **Revenue** and half of **Sales**, and the other indicators are cut off at the right edge. Every page with a table slides sideways under my thumb. On Sales and Customers the line under the table, the one that says where I am in the list, is so faint that I cannot read it outdoors.

Elena ran Lighthouse's accessibility audit: the grey text under the numbers of the indicators has a contrast of **3.27:1**, and the line under the tables **3.07:1**. WCAG AA asks for 4.5:1.

## Steps to reproduce

1. Open PulseBoard in Chrome with the device toolbar (Ctrl+Shift+M) at **375 px** wide (an iPhone SE).
2. Overview, Sales, Customers and Reports: try to scroll sideways, and look at the band of indicators on the overview.
3. Run Lighthouse's **Accessibility** category, or pick the faint texts with the element inspector: its tooltip shows the contrast ratio.

## Expected result

- At 375 px nothing scrolls sideways; the indicators stack and each one fits the screen; the tables turn into their phone layout.
- Every text reaches the contrast WCAG AA asks for.

## Actual result

- The pages are 895 px wide; three of the four indicators are beyond the right edge.
- The note under the indicators (3.27:1) and the line under the tables (3.07:1) are too faint.

## Acceptance criteria

- [ ] At 375 px wide, Overview, Sales, Customers and Reports do not scroll sideways.
- [ ] Each indicator of the overview fits the screen.
- [ ] Axe finds no text with too little contrast on those four pages.
- [ ] The desktop layout does not change.

## Environment

- PulseBoard 1.0
- `PULSEBOARD_TODAY=2026-12-15`
- Chrome's device toolbar at 375 × 812

## Activity

**Elena Sokolova** · Dec 15, 2026 09:50
> We have colour tokens for exactly this reason. Somebody picked a grey by eye.
