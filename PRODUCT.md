# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two adults sharing one laptop, side by side: the owner and a friend. Sittings are casual and run several games in a row, with a running tally of who is ahead.

## Product Purpose
A local two-player game of caro (Vietnamese five-in-a-row) on an unlimited board. Success is a sitting where both players forget the interface: whose turn it is, where the last move landed and who is winning are always obvious at a glance.

## Positioning
One computer, two inputs: Cross plays only with the keyboard, Circle only with the mouse, so both players can sit at the same laptop without passing it. The board has no edges, and only the side whose Turn it is may move the View.

## Operating Context
- A laptop screen at normal desk distance; both players look at the same screen at the same time.
- The Keyboard Player's hands are on the keys, the Mouse Player's on the mouse; neither should need the other's device.
- Sessions are kept in this browser's localStorage and listed on the Scoreboard.

## Capabilities and Constraints
- Rules, controls and terms are fixed by README.md and GLOSSARY.md (Cross, Circle, Five, Blocked, Take-back, Restart, Session, Scoreboard, View).
- Must open by double-clicking `index.html`: no install, no internet, no web fonts or CDN assets.
- Plain scripts, no build step; game logic in `src/*.js` is shared with Node tests.

## Brand Commitments
- Cross is red, Circle is blue. This pairing stays.

## Evidence on Hand
No logo, imagery, testimonials or external assets exist. Do not invent any.

## Product Principles
1. Whose turn it is must be unmistakable from across the shared screen.
2. Each side's input stays on its own device: keyboard for Cross, mouse for Circle.
3. Works anywhere offline, from a single file open.
