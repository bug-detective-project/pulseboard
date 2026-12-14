---
version: 1.0.0
name: PulseBoard
description: 'The design system of PulseBoard, the sales dashboard of Harbor & Pine Supply: a near-black console with charcoal panels on a ladder of surfaces, hairline borders, grey ink, Inter with tight tracking for figures, and one lavender accent kept for the brand mark, the primary action and focus.'

colors:
  surface: '#010102'
  raised: '#0f1011'
  lifted: '#141516'
  sunken: '#18191a'
  ink: '#f7f8f8'
  soft: '#d0d6e0'
  muted: '#8a8f98'
  border: '#23252a'
  border-strong: '#34343a'
  brand: '#5e6ad2'
  brand-hover: '#4f5ac0'
  brand-text: '#828fff'
  pop-ink: '#ffffff'
  chart: '#3e63a5'
  chart-2: '#f7f8f8'
  ok: '#27a644'
  warn: '#f2c94c'
  warn-soft: '#241f0e'
  danger: '#eb5757'

typography:
  title:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: 600
    letterSpacing: -0.6px
  figure:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: 600
    letterSpacing: -1px
  panel-title:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: 500
    letterSpacing: -0.4px
  body:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    letterSpacing: -0.05px
  label:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 500
    letterSpacing: 0.4px
  mono:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 400

rounded:
  control: 8px
  panel: 12px
  full: 9999px

spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
---

# PulseBoard design system

## Overview

PulseBoard is the screen Dana Castillo, the sales manager, reads every morning. It is an internal
console, not a website: no hero, no footer, no call to action. The page is near-black (`surface`)
and every block sits on a charcoal panel (`raised`) drawn with a 1px hairline (`border`) and a
faint white top edge. Depth comes from the ladder of surfaces (`surface` → `raised` → `lifted` →
`sunken`), never from drop shadows.

Colour is rare. The ink is grey in three steps (`ink`, `soft`, `muted`). One lavender (`brand`)
marks the brand, the one primary action of a screen (Export), focus rings and links inside text.
Data is never lavender.

## Colors

- **Surfaces:** `surface` for the page and the top bar; `raised` for panels; `lifted` for a chosen
  option, a row under the pointer and badges; `sunken` for tracks, icon tiles and the active tab.
- **Ink:** `ink` for titles, figures and table values; `soft` for secondary figures and the gauge;
  `muted` for labels, notes and axis text. Every text colour reaches 4.5:1 on every surface.
- **Accent:** `brand` fills the primary button and the brand mark, with `pop-ink` text;
  `brand-text` is the lavender for links and focus. On hover the button darkens to `brand-hover`, never lighter: white on a lighter lavender drops under 4.5:1.
- **Charts:** bars in `chart`, a deep blue (3:1 on `raised`, the floor for marks); today's bar in `chart-2`; days without a sale as dashed outlines.
- **States:** `ok` for a rise; `danger` for a fall and for errors; `warn` on `warn-soft` for
  warnings. They are used for states only, never for decoration.

## Typography

Inter for everything, with tabular numerals; JetBrains Mono for machine values (times, dates in
tables, ranks). Size and weight carry the hierarchy, not capitals: labels are sentence case at
13px/500 with a little positive tracking, figures are 40px/600 with negative tracking, panel
titles are 22px/500, the page title is 28px/600.

## Layout

The page is a column of panels, 24px apart, inside a 1400px container. The top bar is 56px: the
mark on the left, the sections as centred tabs, the day, the region and the person on the right.
The page head has the title, the period line under it, and the period toggle and Export on the
right.

## Elevation & Depth

Flat. Panels: `raised`, 1px `border`, an inset white top edge at 4%. Nothing casts a shadow.

## Shapes

Buttons and inputs have 8px corners and are never pills. Panels have 12px. Pills are kept for the
period toggle and the small status badges.

## Components

- **Button:** 14px/500, 8px × 14px, 8px corners. Default: `raised` with a `border`. Primary:
  `brand` with `pop-ink`, one per screen.
- **Panel:** a 22px title on a row with a hairline under it; the content below.
- **Indicator:** a sentence-case label, a 40px figure, the change as a badge (`ok`, `danger` or
  `muted` text on `lifted`), and a sparkline in `soft`.
- **Period toggle:** a rounded track with a hairline; the chosen period is `lifted` with a
  `border-strong` ring.
- **Table:** label-style headers, 14px rows with hairlines between them, the row under the pointer
  in `lifted`.
- **Notice:** a panel with a 32px icon tile, a 16px title and the text in `muted`.

## Do's and Don'ts

- Do keep colours in the theme's tokens; a component never writes a colour by hand.
- Do keep lavender for the brand mark, the primary action, focus and links.
- Don't use capitals for labels, or pills for buttons.
- Don't add shadows, gradients or decoration.
- Don't use a grey for text below 4.5:1.

## Responsive Behavior

Supported from 375px. Below 1200px the side panels go under the main one; below 1024px the
indicators take two rows and the tables become blocks in which every value names its column;
below 900px the tabs take a row of their own; below 420px the indicators stack one per row.
