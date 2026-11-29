---
name: Caro
description: Local two-player five-in-a-row on an edgeless board, scored on vitreous-enamel house-number plates.
colors:
  enamel-ground: "#EDF1EF"
  steel-grid: "#C3CCCB"
  fired-red: "#D1262B"
  cobalt: "#1D47B8"
  iron: "#1E2B2E"
  iron-soft: "#56656A"
  plate-white: "#FFFFFF"
  enamel-wash: "#E2E8E6"
  rim-hairline: "#D5DCDB"
  sign-soft: "#C3CDCE"
  sign-red: "#FF9295"
  sign-cobalt: "#AFC2FF"
typography:
  display:
    fontFamily: "Bahnschrift Condensed, Bahnschrift, DIN Condensed, Arial Narrow, sans-serif"
    fontSize: "120px"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "-0.01em"
    fontVariation: "font-stretch: 75%"
  headline:
    fontFamily: "Bahnschrift Condensed, Bahnschrift, DIN Condensed, Arial Narrow, sans-serif"
    fontSize: "52px"
    fontWeight: 700
    lineHeight: 1.1
    fontVariation: "font-stretch: 75%"
  numeral:
    fontFamily: "Bahnschrift Condensed, Bahnschrift, DIN Condensed, Arial Narrow, sans-serif"
    fontSize: "68px"
    fontWeight: 700
    lineHeight: 0.9
    fontFeature: "tnum"
    fontVariation: "font-stretch: 75%"
  title:
    fontFamily: "Bahnschrift, Segoe UI, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 700
    lineHeight: 1.45
  body:
    fontFamily: "Bahnschrift, Segoe UI, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Bahnschrift, Segoe UI, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.45
  keycap:
    fontFamily: "Bahnschrift, Segoe UI, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
rounded:
  keycap: "4px"
  control: "6px"
  sign: "10px"
  plate: "12px"
  opening: "14px"
spacing:
  rim-gap: "6px"
  tool-gap: "6px"
  plate-gap: "10px"
  gutter: "14px"
components:
  button:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.iron}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "6px 13px"
  button-hover:
    backgroundColor: "{colors.enamel-wash}"
  button-pressed:
    backgroundColor: "{colors.iron}"
    textColor: "{colors.plate-white}"
  plate-cross:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.fired-red}"
    rounded: "{rounded.plate}"
    padding: "14px 18px 10px"
    width: "168px"
    height: "108px"
  plate-cross-on:
    backgroundColor: "{colors.fired-red}"
    textColor: "{colors.plate-white}"
  plate-circle:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.cobalt}"
    rounded: "{rounded.plate}"
    padding: "14px 18px 10px"
    width: "168px"
    height: "108px"
  plate-circle-on:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.plate-white}"
  turn-tag:
    backgroundColor: "{colors.iron}"
    textColor: "{colors.plate-white}"
    typography: "{typography.label}"
    rounded: "{rounded.keycap}"
    padding: "4px 11px"
  controls-sign:
    backgroundColor: "{colors.iron}"
    textColor: "{colors.plate-white}"
    rounded: "{rounded.sign}"
    padding: "20px 24px"
    width: "620px"
  opening-sign:
    backgroundColor: "{colors.iron}"
    textColor: "{colors.plate-white}"
    rounded: "{rounded.opening}"
    padding: "40px 46px 38px"
    width: "660px"
  win-plate-cross:
    backgroundColor: "{colors.fired-red}"
    textColor: "{colors.plate-white}"
    typography: "{typography.headline}"
    rounded: "{rounded.plate}"
    padding: "18px 32px 20px"
  win-plate-circle:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.plate-white}"
    typography: "{typography.headline}"
    rounded: "{rounded.plate}"
    padding: "18px 32px 20px"
  scoreboard-panel:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.iron}"
    rounded: "{rounded.sign}"
    padding: "16px 18px"
    width: "320px"
  keys-panel:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.iron}"
    rounded: "{rounded.sign}"
    padding: "16px 18px"
    width: "420px"
  hint:
    backgroundColor: "{colors.iron}"
    textColor: "{colors.plate-white}"
    rounded: "{rounded.control}"
    padding: "7px 14px"
---

# Design System: Caro

## Overview

**Creative North Star: "The House-Number Plate"**

Caro is scored the way a street numbers its houses: two vitreous-enamel plates, fired red for Cross and cobalt for Circle, screwed to a cool white enamel ground ruled with a steel hairline grid. The plate whose side is to move hangs solid; the waiting one is reversed to a white field with a coloured rim. That reversal is the whole turn indicator and has to read from across a shared laptop. Every larger surface (the controls, the opening page) is an iron street sign with the same inset white rim.

The board is the page. It runs edge to edge under everything, and the chrome sits only at its corners: plates top-left, a single button row top-right, the controls sign bottom-left. Nothing floats over the middle of the board except the win plate, which hangs near the top. Density is low and the chrome uses one text size; rank comes from weight, condensed numerals and colour reversal, not from a type scale.

The page ships four user-switchable Styles (Style button or `T`, saved in localStorage key `caro.theme`). Enamel is the default and the primary system recorded here. Notebook, Clean and Tea stools are alternate token sets that keep the same component anatomy and the same canvas token contract; they are recorded under Colors and in the sidecar.

**Key Characteristics:**
- Flat fired colour, no gradients; depth comes from inset white rims and one soft drop shadow per plate.
- Solid-versus-reversed plates carry the turn; the flip takes 180ms.
- Bahnschrift Condensed numerals at 75% stretch for every number and display word; Bahnschrift for chrome.
- Chrome pinned to the four corners; the board stays full-bleed and uncovered.
- Offline from `file://`: system fonts only, no web fonts, no images.

## Colors

A cool enamel-and-iron neutral field that lets two fully saturated fired colours, and only those two, carry meaning.

### Primary
- **Fired Red** (`fired-red`): Cross. Its plate, its pieces, its keyboard cursor, its win plate and its struck-through Five. Never used for anything that is not Cross.
- **Cobalt** (`cobalt`): Circle. Its plate, pieces, win plate and Five. Also the focus ring and text-selection colour, since focus is a mouse-and-keyboard affordance shared by both players.

### Neutral
- **Iron** (`iron`): body text, button borders, the pressed-button fill, the turn tag, the hint, the last-move ring on the canvas, and the street-sign surfaces (controls sign, opening sign).
- **Weathered Iron** (`iron-soft`): secondary text on white (scoreboard times, banner notes, empty states).
- **Cool Enamel Ground** (`enamel-ground`): the board and page background.
- **Steel Hairline** (`steel-grid`): the board grid, drawn exactly one device pixel wide.
- **Plate White** (`plate-white`): waiting plates, button faces, the scoreboard panel, and every inset rim.
- **Enamel Wash** (`enamel-wash`): button hover.
- **Rim Hairline** (`rim-hairline`): row dividers inside the scoreboard.
- **Sign Grey** (`sign-soft`): secondary text and keycap outlines on the iron signs.
- **Sign Red / Sign Cobalt** (`sign-red`, `sign-cobalt`): the Cross and Circle headings on the iron controls sign, lifted so they hold contrast against iron. They appear only on iron.

### Alternate Styles
Each alternate redefines the same custom properties on `[data-theme]` and keeps the anatomy. Values here are the alternates' own; Enamel's are in the frontmatter.

- **Notebook** (the former look): board `#FBFCFE`, grid `#CFDBEC`, Cross `#D2232A`, Circle `#1F4FBF`, mark `#7A8496`, ink `#3A4250`, ink-soft `#6A7385`, line `#CFDBEC`. Pieces drawn by hand (`--piece: hand`), headings in the `--hand` stack (Segoe Print, Bradley Hand, Chalkboard SE, Comic Sans MS). Score written along the top as a ruled header; the inactive side dims to 45% opacity.
- **Clean** (category standard): board `#FFFFFF`, grid `#E5E7EB`, Cross `#DC2626`, Circle `#2563EB`, mark and ink `#111827`, ink-soft `#5B6472`, pressed button `#EEF2FF` on `#1E3A8A`. Score as a centred grey pill (`#F3F4F6`); 1px borders, 8px control radius, 12px panels.
- **Tea stools**: brushed-aluminium board `#CBD1D4` (`--texture: brushed`), grid `#A3ABB0`, Cross `#E3242B`, Circle `#1F5FD0`, ink `#2A2F33`, surface `#F4F5F2`. Each score is a 124px round stool top with ridged rings; the waiting stool shrinks to 82% and desaturates. Fully round controls (`--radius: 999px`), borderless soft-shadowed panels.

### Named Rules
**The Two Inks Rule.** Red belongs to Cross and blue to Circle in every Style. No other hue carries meaning, and neither colour is borrowed for decoration or status that is not that side's. The one shared use is cobalt as the focus ring and selection colour.

**The Canvas Contract Rule.** Every Style must define `--board`, `--grid`, `--cross`, `--circle`, `--mark`, `--piece` (`clean` or `hand`) and `--texture` (`none` or `brushed`). The canvas reads only these; a Style that omits one breaks the board.

## Typography

**Display Font:** Bahnschrift Condensed (with Bahnschrift, DIN Condensed, Arial Narrow, sans-serif)
**Body Font:** Bahnschrift (with Segoe UI, system-ui, sans-serif)

**Character:** A road-sign DIN in two widths: condensed and heavy for numbers and the few display words, regular width for everything else. It reads like stamped enamel lettering and is installed on every Windows machine, so it needs no web font.

### Hierarchy
- **Display** (700, 120px, 0.9, 75% stretch; 72px under 700px): the word "Caro" on the opening sign only.
- **Headline** (700, 52px, 1.1, 75% stretch): the win plate title ("Cross wins").
- **Numeral** (700, 68px, 0.9, tabular, 75% stretch; 50px under 700px): the tally on each plate.
- **Title** (700, 15px): plate names, sign headings, panel heading.
- **Body** (400, 15px, 1.45): lede, rules text, scoreboard rows.
- **Label** (600, 15px): buttons and the turn tag.
- **Keycap** (600, 13px): `kbd` labels, outlined at 1px with a 4px radius.

### Named Rules
**The One Chrome Size Rule.** All chrome text is 15px; rank comes from weight (400/600/700) and from reversal onto iron or a fired colour. Keycaps at 13px are the single exception. Only numerals and the two display words get bigger.

**The Condensed Numbers Rule.** Every number a player reads at a glance (tallies, the title, the win line) is set in the condensed face at 75% stretch with tabular figures.

## Layout

The canvas is fixed full-viewport; the board has no edges and every piece of chrome is `position: fixed` against a 14px gutter. Top-left: the two plates side by side with a 10px gap, and the turn tag beneath them. Top-right: one wrapping row of seven buttons with 6px gaps, right-aligned. Bottom-left: the controls sign, 620px wide in a two-column grid. The scoreboard panel opens under the button row, top-right, 320px wide and scrolling within the viewport; the Keys panel takes the same spot at 420px (full width less the gutters on a phone), placed just under however many rows the buttons wrap into. Only one of the two is open at a time. The win plate is centred horizontally near the top (160px down), never over the board's middle. The opening page is a centred 660px sign over a board washed to 80%.

Under 700px: the button row wraps to two lines, so the plates drop to 96px from the top and shrink to 136x88 with 50px numerals; the device labels on the plates hide; the controls sign spans the width in one column; the win plate moves to the bottom; the opening sign stacks the two side plates.

## Elevation & Depth

Depth is enamel, not glass. Every plate and sign is flat colour with an inset white rim (a 6px band of the surface colour, then a 3px ring of white or of the side colour) and one soft iron-tinted drop shadow under it, as if screwed a few millimetres off the wall. There are no gradients, blurs or layered translucent surfaces in Enamel.

### Shadow Vocabulary
- **Plate, waiting** (`box-shadow: inset 0 0 0 6px #fff, inset 0 0 0 9px var(--fill), 0 2px 5px rgba(30,43,46,.22)`): reversed plate, coloured rim on white.
- **Plate, on** (`box-shadow: inset 0 0 0 6px var(--fill), inset 0 0 0 9px #fff, 0 3px 8px rgba(30,43,46,.28)`): solid plate, white rim; also the win plate with a `0 10px 30px rgba(30,43,46,.25)` drop.
- **Controls sign** (`box-shadow: inset 0 0 0 6px var(--sign), inset 0 0 0 8px #fff, 0 2px 6px rgba(30,43,46,.25)`): 2px rim, lighter than a plate.
- **Opening sign** (`box-shadow: inset 0 0 0 8px var(--sign), inset 0 0 0 11px #fff, 0 18px 48px rgba(30,43,46,.3)`): the one deep shadow, for the one modal surface.
- **Panel** (`box-shadow: 0 8px 24px rgba(30,43,46,.12)`): the scoreboard, with a 2px iron border instead of a rim.

### Named Rules
**The Rim Rule.** A surface that represents a side or a sign gets an inset white rim; a utility surface (scoreboard, buttons) gets a 2px iron border instead. Never both.

## Shapes

Gently rounded rectangles throughout, sized by role: keycaps and the turn tag at 4px, controls and the hint at 6px, signs and the panel at 10px, plates and the win plate at 12px, the opening sign at 14px. Borders are 2px iron on controls and the panel. On the canvas, pieces are round-capped strokes (Cross two straight bars, Circle one even ring at 10% of the cell), the last move is a 1.5px iron rounded square, and each keyboard side's cursor is a 2px rounded square in its colour that turns dashed and 35% opaque when it is not that side's turn. The winning Five is struck through with a round-capped band of the winner's colour at 22% opacity.

## Components

### Buttons
- **Shape:** gently rounded (6px), 2px iron border.
- **Default:** white face, iron label, 600 15px, padding 6px 13px.
- **Hover / Focus:** hover washes to enamel (120ms background transition); focus shows a 2px cobalt outline offset 2px.
- **Pressed (toggle):** `aria-pressed="true"` fills iron with a white label (Scoreboard, Sound, Controls).
- **On a sign:** on the iron opening sign buttons go transparent with sign-grey borders; the selected Style and Start invert to white faces with iron labels. The win plate's button keeps its white face with a white border.

### Side Plates (signature)
Two 168x108 house-number plates, Cross then Circle. Name at top-left (700), device at bottom-left (400), numeral bottom-right in the condensed face. Waiting: white field, side-colour text, side-colour rim. On turn: side-colour field, white text, white rim. The swap animates background, colour and rim over 180ms and is the system's signature move. Reduced motion removes the transition.

### Take Back Buttons
One under each side's plate (beside it in the one-line Notebook header and Clean pill, on the outer edge). Lit in that side's colour with white text and a white-rimmed keycap (`Z`, `right-click`) only while that side may take back; otherwise a pale disabled chip in the button background. The lit state is the rule made visible. On phones the keycap is dropped to save width.

### Turn Tag
A small iron tag under the plates ("Cross to move", "Cross wins"), 600 15px white, 4px radius.

### Controls Sign
An iron street-name sign, bottom-left: two columns headed in sign red and sign cobalt, lines in sign grey, keycaps outlined in sign grey with white labels. Toggled by Controls / `H`.

### Win Plate
A plate in the winner's colour, white headline in the condensed face, a white rim, a note in 86% white, and the Play next game button. Hangs near the top of the board; at the bottom on narrow screens.

### Scoreboard Panel
White panel with a 2px iron border, 10px radius. Totals row in bold tabular figures over a 2px iron rule; session rows split by rim-hairline dividers, times in weathered iron.

### Keys Panel
Same white panel as the scoreboard. Two columns, one per side, each headed "Cross plays with" / "Circle plays with" in the side's colour over a Keyboard / Mouse segmented choice (the chosen one reversed, as a pressed button). A keyboard side lists its ten actions as rows of name and keycap button; the waiting button reverses and reads "Press a key…". A mouse side shows Left / Middle / Right choices for Place and Take back and a weathered-iron note about drag and wheel. Shared keys sit below in two columns, then a status line in weathered iron and Reset to defaults. Row names stay iron; only the headings carry red or blue.

### Opening Sign
The opening page is a large iron sign with an 8px iron band and 3px white rim; "Caro" in display, then the two side plates mounted on it as solid rimmed tiles, the rules line, the Style choices and Start.

### Hint
An iron toast centred at the bottom, white text, 6px radius; fades and rises 8px over 150ms.

## Do's and Don'ts

### Do:
- **Do** give every Style a full set of the seven canvas tokens and keep Cross red and Circle blue in it.
- **Do** let the plate reversal (solid on turn, rimmed white waiting) carry whose turn it is; the iron turn tag only names it in words and stays neutral.
- **Do** set every glance-read number in Bahnschrift Condensed at 75% stretch with tabular figures.
- **Do** keep chrome at 15px and rank it by weight and reversal; keycaps alone go to 13px.
- **Do** keep chrome pinned to the corners with a 14px gutter and leave the board's middle clear.
- **Do** draw the grid at exactly one device pixel.

### Don't:
- **Don't** use gradients, glass or blur in Enamel; colour is flat fired enamel (the ridged stool tops belong to Tea stools only).
- **Don't** use red or blue for anything that is not Cross or Circle, apart from the cobalt focus ring and selection.
- **Don't** load web fonts, icon fonts or remote assets; the page must open offline from a double-click.
- **Don't** put both a rim and a border on one surface.
- **Don't** reintroduce the centred status pill over a grey grid in Enamel; that is Clean's anatomy, not this world's.
