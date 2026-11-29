# Caro

Local two-player caro (five-in-a-row) on an unlimited board. Double-click `index.html` to play; no install, no internet needed.

The game opens on a short opening page: who plays with what, the rule, and a Style picker. Press Enter or **Start playing** to begin.

## Rules

- **Cross (red)** plays with the keyboard, **Circle (blue)** with the mouse. Cross moves first in the first game; after that the loser of each game moves first.
- Five or more in a row (across, down or diagonal) wins, unless the opponent has capped **both** ends.
- No move timer. The board has no edges.
- **Take-back:** right after your move, until the opponent places, you may take it back once. Not after a win.
- Only the player whose turn it is moves the view.

## Controls

| | Cross (keyboard) | Circle (mouse) |
|---|---|---|
| Aim / place | WASD, then Space | Click a square |
| Take back | Z | Right-click |
| View | Hold Shift + WASD to look around (3 squares a press, the aim rides along), `Q` / `E` zoom out/in, `C` centre on last move (the view also follows the cursor) | Drag to move, wheel to zoom |

All of Cross's keys sit around WASD and are matched by the letter on the key (Z is Z on QWERTZ too); the arrow keys are not used. Each side also has a **Take back button** under its score: it lights up only while that side may take back, and either player can click it.

Either player: `M` sound on/off, `H` show/hide controls, `T` next style, Enter or "Play next game" after a win.

## Styles

Four looks, switched with the **Style** button or `T` and remembered in this browser: **Enamel** (default: the score as red and cobalt enamel house plates), **Notebook** (pencil on graph paper), **Clean** (plain white board, status pill) and **Tea stools** (red and blue plastic stool tops on an aluminium table). Add `?style=clean` (or another id: `enamel`, `notebook`, `clean`, `stools`) to the address to open in a given style.

**Restart** clears the board without a result. **New session** starts a fresh tally. **Scoreboard** lists every session (saved in this browser) with all-time totals.

Terms: see [GLOSSARY.md](GLOSSARY.md).

## Code

Plain scripts, no build: `src/board.js` (sparse grid), `src/rules.js` (Five rule), `src/game.js` (turns, take-back, tally), `src/scoreboard.js` (sessions in localStorage), `src/view.js` (pan/zoom/slide), `src/controls.js` (devices, key and mouse bindings, saved), `src/sound.js` (Web Audio tones), `src/theme.js` (Styles, saved choice), `src/ui.js` (canvas + input). The logic files load in both the browser and Node.

## Tests

```
npm test                       # full suite (node:test, no dependencies)
node --test test/board.test.js # one file
```
