# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two adults sharing one laptop, side by side: the owner and a friend. Sittings are casual and run several games in a row, with a running tally of who is ahead.

## Product Purpose
A two-player game of caro (Vietnamese five-in-a-row) on an unlimited board. Success is a sitting where both players forget the interface: whose turn it is, where the last move landed and who is winning are always obvious at a glance.

## Positioning
One computer, no passing it: by default Cross plays with the keyboard and Circle with the mouse. In the Keys panel each side can choose its device (Keyboard + Mouse, Mouse + Keyboard or Keyboard + Keyboard, never both on the one mouse) and rebind every key and mouse button. The board has no edges, and only the side whose Turn it is may move the View.

## Operating Context
- A laptop screen at normal desk distance; both players look at the same screen at the same time.
- Each player keeps their hands on their own device or their own keys; neither should need the other's. With two Keyboard Players they share one keyboard or plug in a second, which the browser cannot tell apart.
- Sessions, the Style and the Controls are kept in this browser's localStorage.

## Capabilities and Constraints
- Rules, default controls and terms are fixed by README.md and GLOSSARY.md (Cross, Circle, Five, Blocked, Take-back, Restart, Session, Scoreboard, View, Controls).
- Runs from a small Node Server (`npm install`, then `npm start`) that keeps the Current game and its moves; the page draws what the Server sends. No web fonts or CDN assets, so it still needs no internet on one machine.
- Plain scripts, no build step; game logic in `src/*.js` is shared with Node tests.

## Brand Commitments
- Cross is red, Circle is blue. This pairing stays.

## Evidence on Hand
No logo, imagery, testimonials or external assets exist. Do not invent any.

## Product Principles
1. Whose turn it is must be unmistakable from across the shared screen.
2. Each side's input stays its own: its own device, or its own keys when both play on the keyboard.
3. Works offline on one machine, and is ready to go online: the Server, not the page, decides every move.
