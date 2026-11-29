# Caro

Two-player caro (five-in-a-row) on an unlimited board. A small Node server keeps the game and its moves; the page in the browser draws it. This split prepares the game for online play.

```
npm install   # once: fetches the one dependency, ws
npm start     # then open http://localhost:3000
```

`PORT=8080 npm start` picks another port. Every page that opens the address joins the same **Current game** and sees each move as it happens, so a second tab or a second computer on your network can watch or play. Moves are saved in `data/` (not committed); stopping and restarting the server picks the game up where it was. If the server goes away the page says *Disconnected, reconnecting…* and comes back by itself.

The game opens on a short opening page: who plays with what, the rule, and a Style picker. Press Enter (or a keyboard side's Place key) or **Start playing** to begin.

## Rules

- **Cross (red)** plays with the keyboard and **Circle (blue)** with the mouse, unless you change it in the **Keys** panel. Cross moves first in the first game; after that the loser of each game moves first.
- Five or more in a row (across, down or diagonal) wins, unless the opponent has capped **both** ends.
- No move timer. The board has no edges.
- **Take-back:** right after your move, until the opponent places, you may take it back once. Not after a win.
- Only the player whose turn it is places or moves the view. A keyboard side can still move its aiming square while waiting.

## Controls

The defaults (every key and button can be changed, see below):

| | Cross (keyboard) | Circle (mouse) |
|---|---|---|
| Aim / place | WASD, then Space | Click a square |
| Take back | Z | Right-click |
| View | Hold Left Shift + WASD to look around (3 squares a press, the aim rides along), `Q` / `E` zoom out/in, `C` centre on last move (the view also follows the cursor) | Drag to move, wheel to zoom |

All of Cross's keys sit around WASD. Letters are matched by the letter printed on the key (Z is Z on QWERTZ too); other keys by their place on the keyboard, so Shift cannot change them. Each side also has a **Take back button** under its score: it lights up only while that side may take back, and either player can click it.

Either player: `M` sound on/off, `H` show/hide controls, `T` next style, Enter or "Play next game" after a win.

## Changing keys and devices

Open **Keys** in the toolbar (Esc closes it). Everything there is saved in this browser; **Reset to defaults** puts it all back.

- **Who plays with what.** Each side chooses Keyboard or Mouse. Only one side can have the mouse, so the setups are Keyboard + Mouse, Mouse + Keyboard and Keyboard + Keyboard. The pieces and colours never change: Cross is always red X and moves first in a new Session.
- **Keyboard + Keyboard.** Each side has its own set of keys. Circle's keyboard defaults are the arrows to move, Enter to place, Backspace to take back, `]` / `[` to zoom in/out, `\` to centre, and Right Shift to look around. A browser cannot tell two keyboards apart, so one shared keyboard or two plugged in both work.
- **Rebinding a key.** Click an action, then press its new key; Esc cancels. A key belongs to one action only: picking a key that is already in use swaps the two. Tab, Esc, Ctrl, Alt and Win cannot be bound. `M`, `H` and `T` can be changed too; Enter always also starts and plays the next game.
- **Look key.** Each keyboard side holds its own Look key (Cross: Left Shift, Circle: Right Shift) with its move keys to look around. It can be Left/Right Shift or any ordinary key, never one the other side uses.
- **Mouse buttons.** The mouse side chooses left, middle or right click for Place and for Take back (choosing one in use swaps them). Drag to move the board and wheel to zoom stay as they are. Keyboard sides have no mouse buttons, and clicks on the board do nothing while both sides are on the keyboard.

## Styles

Four looks, switched with the **Style** button or `T` and remembered in this browser: **Enamel** (default: the score as red and cobalt enamel house plates), **Notebook** (pencil on graph paper), **Clean** (plain white board, status pill) and **Tea stools** (red and blue plastic stool tops on an aluminium table). Add `?style=clean` (or another id: `enamel`, `notebook`, `clean`, `stools`) to the address to open in a given style.

**Restart** clears the board without a result. **New session** starts a fresh tally. **Scoreboard** lists every session (saved in this browser) with all-time totals. Changing devices does not reset the tally, which is always kept by side.

Terms: see [GLOSSARY.md](GLOSSARY.md).

## Code

Two parts:

- **Server** (`server/`, Node): `server/server.js` serves `index.html` and `src/*.js`, and runs a WebSocket at `/ws`. It owns the Current game and applies every request with the same rules code the page uses; a refusal goes back only to the page that asked, every change goes to every page. `server/store.js` saves each game as `data/games/<id>.json` (its moves, first mover, score and winner) and the Current game's id in `data/current.json`; a game is rebuilt by replaying its moves.
- **Page** (`index.html`, `src/`): `src/net.js` is the WebSocket link (sends `place`, `takeBack`, `restart`, `nextGame`, `resetScore`; reconnects every 2 s; `wss://` when the page is on `https://`). `src/ui.js` never changes the game itself: it sends a request and redraws from the state the Server sends back.

The link is plain `ws://` on your own machine. To put the game online, run it behind a host or proxy that serves HTTPS; the page then uses encrypted `wss://` by itself. The Server only accepts WebSocket connections from pages it served itself.

Page scripts, no build: `src/board.js` (sparse grid), `src/rules.js` (Five rule), `src/game.js` (turns, take-back, tally), `src/scoreboard.js` (sessions in localStorage), `src/view.js` (pan/zoom/slide), `src/controls.js` (devices, key and mouse bindings, saved), `src/sound.js` (Web Audio tones), `src/theme.js` (Styles, saved choice), `src/net.js` (link to the Server), `src/ui.js` (canvas + input). The logic files load in both the browser and Node; the Server uses `board.js`, `rules.js` and `game.js` as they are.

## Tests

```
npm test                       # full suite (node:test; the server tests start a real server on a free port)
node --test test/board.test.js # one file
```
