# Caro

A local two-player game of caro (Vietnamese five-in-a-row) on an unlimited board, played on one computer: each side plays with the keyboard or the mouse, and at most one side has the mouse.

## Players and pieces

**Cross**:
The red X piece, and the side that plays it. Moves first in a new Session. Plays with the keyboard unless the Controls say otherwise.
_Avoid_: X player, red

**Circle**:
The blue O piece, and the side that plays it. Plays with the mouse unless the Controls say otherwise.
_Avoid_: O player, blue, nought

**Keyboard Player**:
Whoever plays a side with the keyboard. Both sides can be Keyboard Players at once, each with its own keys.

**Mouse Player**:
Whoever plays a side with the mouse. At most one side at a time.

**Controls**:
Which device each side plays with, and the keys and mouse buttons bound to every action, kept between visits. Changed in the Keys panel; a key or button belongs to one action only.
_Avoid_: keybinds, settings, key map

**Look key**:
The key a Keyboard Player holds, with their move keys, to Look around. Each keyboard side has its own; never shared.

## Board and play

**Board**:
An unbounded square grid of cells; it has no edges.
_Avoid_: grid, field, map

**Turn**:
The period in which exactly one side may act: place a piece, take back, and steer the View.

**View**:
The visible window onto the Board. Only the side whose Turn it is may move it.
_Avoid_: camera, viewport

**Look around**:
Moving the View without changing where a Keyboard Player aims on screen, to see another part of the Board: hold your Look key and press your move keys. Like any move of the View, only on your own Turn.
_Avoid_: scroll, pan (for the keyboard)

**Five**:
Five or more of one side's pieces unbroken in a row, column or diagonal that is not Blocked. Making a Five wins the Game.
_Avoid_: line, win line

**Take-back**:
Removing your own last piece during the opponent's Turn, before they place; the Turn returns to you. It chains: the piece before yours (the opponent's) is then the last piece, so they may take it back in turn, and so on back to an empty Board. Not allowed once a Five is made.
_Avoid_: undo, veto

**Blocked**:
A Five whose both ends are capped by the opponent's pieces. It does not win.

## Games and scoring

**Game**:
One play from an empty Board until a Five is made or the Game is Restarted. The loser of a Game moves first in the next one.

**Restart**:
Abandoning the current Game without a result and starting an empty Board.
_Avoid_: reset, new game

**Current game**:
The one Game the Server is keeping right now. Every page that connects joins it; Restart, Play next game and New session act on it.

**Server**:
The program that keeps the Current game, decides whether each move is allowed, saves the moves, and tells every connected page what changed. The page only draws what the Server says.
_Avoid_: backend, host

**Session**:
A sitting of consecutive Games between the two players, with its own tally of wins.

**Style**:
One of the page's switchable looks (Enamel, Notebook, Clean, Tea stools). Changes only appearance, never play; the choice is kept between visits.
_Avoid_: theme, skin

**Scoreboard**:
The record of Sessions and their tallies, kept between visits.
_Avoid_: leaderboard, history
