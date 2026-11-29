const test = require('node:test');
const assert = require('node:assert');
const { createGame } = require('../src/game.js');

// Plays alternating moves; each entry is [x, y]. Asserts every move is accepted.
function play(g, moves) {
  for (const [x, y] of moves) assert.ok(g.place(g.turn, x, y), `move ${x},${y} by ${g.turn}`);
}
// Cross makes five on row 0 while circle plays row 1.
const CROSS_WINS = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0]];

test('game: cross moves first in the first game', () => {
  assert.strictEqual(createGame().turn, 'cross');
});

test("game: the wrong side's move is refused", () => {
  const g = createGame();
  assert.strictEqual(g.place('circle', 0, 0), false);
  assert.strictEqual(g.board.get(0, 0), null);
});

test('game: the turn passes after a move', () => {
  const g = createGame();
  g.place('cross', 0, 0);
  assert.strictEqual(g.turn, 'circle');
});

test('game: placing on an occupied cell is refused and keeps the turn', () => {
  const g = createGame();
  g.place('cross', 0, 0);
  assert.strictEqual(g.place('circle', 0, 0), false);
  assert.strictEqual(g.turn, 'circle');
});

test('game: take-back by the side that just moved', () => {
  const g = createGame();
  g.place('cross', 0, 0);
  assert.strictEqual(g.canTakeBack('cross'), true);
  assert.strictEqual(g.takeBack('cross'), true);
  assert.strictEqual(g.board.get(0, 0), null);
  assert.strictEqual(g.turn, 'cross');
});

test('game: take-back refused for the side on turn', () => {
  const g = createGame();
  g.place('cross', 0, 0);
  assert.strictEqual(g.takeBack('circle'), false);
  assert.strictEqual(g.board.get(0, 0), 'cross');
});

test('game: take-back chains back through the moves, alternating sides', () => {
  const g = createGame();
  play(g, [[0, 0], [1, 1], [2, 2]]);
  assert.strictEqual(g.takeBack('circle'), false); // cross moved last
  assert.strictEqual(g.takeBack('cross'), true);
  assert.strictEqual(g.board.get(2, 2), null);
  assert.strictEqual(g.turn, 'cross');
  assert.strictEqual(g.takeBack('cross'), false); // circle's move is the last one now
  assert.strictEqual(g.takeBack('circle'), true);
  assert.strictEqual(g.board.get(1, 1), null);
  assert.strictEqual(g.turn, 'circle');
  assert.strictEqual(g.takeBack('cross'), true);
  assert.strictEqual(g.board.size, 0);
  assert.strictEqual(g.turn, 'cross');
  assert.strictEqual(g.lastMove, null);
  assert.strictEqual(g.takeBack('circle'), false);
  assert.strictEqual(g.takeBack('cross'), false);
});

test('game: after a take-back the previous move is the last move', () => {
  const g = createGame();
  play(g, [[0, 0], [1, 1], [2, 2]]);
  g.takeBack('cross');
  assert.deepStrictEqual(g.lastMove, { x: 1, y: 1, side: 'circle' });
});

test('game: restart forgets the move history', () => {
  const g = createGame();
  play(g, [[0, 0], [1, 1]]);
  g.restart();
  play(g, [[5, 5]]);
  assert.strictEqual(g.takeBack('cross'), true);
  assert.strictEqual(g.takeBack('circle'), false);
  assert.strictEqual(g.board.get(1, 1), null);
});

test('game: take-back on an empty board is refused', () => {
  assert.strictEqual(createGame().takeBack('circle'), false);
});

test('game: making a five ends the game with a winner', () => {
  const g = createGame();
  play(g, CROSS_WINS);
  assert.strictEqual(g.winner, 'cross');
  assert.strictEqual(g.winCells.length, 5);
  assert.strictEqual(g.place('circle', 9, 9), false);
});

test('game: take-back is refused after a win', () => {
  const g = createGame();
  play(g, CROSS_WINS);
  assert.strictEqual(g.takeBack('cross'), false);
  assert.strictEqual(g.board.get(4, 0), 'cross');
});

test('game: the session tally goes up on a win', () => {
  const g = createGame();
  play(g, CROSS_WINS);
  assert.deepStrictEqual(g.score, { cross: 1, circle: 0 });
});

test('game: the loser moves first in the next game', () => {
  const g = createGame();
  play(g, CROSS_WINS);
  g.nextGame();
  assert.strictEqual(g.board.size, 0);
  assert.strictEqual(g.winner, null);
  assert.strictEqual(g.turn, 'circle');
});

test('game: restart keeps the score and the same first mover', () => {
  const g = createGame();
  play(g, CROSS_WINS);
  g.nextGame(); // circle first now
  play(g, [[0, 0], [5, 5]]);
  g.restart();
  assert.strictEqual(g.board.size, 0);
  assert.strictEqual(g.turn, 'circle');
  assert.deepStrictEqual(g.score, { cross: 1, circle: 0 });
});

test('game: onWin callback fires with the winner', () => {
  const wins = [];
  const g = createGame({ onWin: (side) => wins.push(side) });
  play(g, CROSS_WINS);
  assert.deepStrictEqual(wins, ['cross']);
});

test('game: resetScore zeroes the tally', () => {
  const g = createGame();
  play(g, CROSS_WINS);
  g.resetScore();
  assert.deepStrictEqual(g.score, { cross: 0, circle: 0 });
});

// --- F005: saving and rebuilding a game ---

test('game: toJSON gives the moves, first mover and score', () => {
  const g = createGame();
  play(g, [[0, 0], [1, 1]]);
  assert.deepStrictEqual(g.toJSON(), {
    firstMover: 'cross',
    score: { cross: 0, circle: 0 },
    moves: [{ x: 0, y: 0, side: 'cross' }, { x: 1, y: 1, side: 'circle' }],
  });
});

test('game: toJSON is a copy, not live state', () => {
  const g = createGame();
  const snap = g.toJSON();
  play(g, [[0, 0]]);
  assert.strictEqual(snap.moves.length, 0);
});

test('game: createGame({ from }) rebuilds board, turn and last move', () => {
  const g = createGame();
  play(g, [[0, 0], [1, 1], [2, 2]]);
  const r = createGame({ from: JSON.parse(JSON.stringify(g.toJSON())) });
  assert.strictEqual(r.board.size, 3);
  assert.strictEqual(r.board.get(1, 1), 'circle');
  assert.strictEqual(r.turn, 'circle');
  assert.deepStrictEqual(r.lastMove, { x: 2, y: 2, side: 'cross' });
  assert.deepStrictEqual(r.toJSON(), g.toJSON());
});

test('game: a rebuilt won game keeps winner, win line and score without counting twice', () => {
  let wins = 0;
  const g = createGame();
  play(g, CROSS_WINS);
  const r = createGame({ from: g.toJSON(), onWin: () => wins++ });
  assert.strictEqual(r.winner, 'cross');
  assert.strictEqual(r.winCells.length, 5);
  assert.deepStrictEqual(r.score, { cross: 1, circle: 0 });
  assert.strictEqual(wins, 0);
});

test('game: a rebuilt game keeps the first mover', () => {
  const g = createGame();
  play(g, CROSS_WINS);
  g.nextGame();
  play(g, [[9, 9]]);
  const r = createGame({ from: g.toJSON() });
  assert.strictEqual(r.firstMover, 'circle');
  assert.strictEqual(r.turn, 'cross');
  assert.strictEqual(r.board.get(9, 9), 'circle');
});

test('game: take-back still chains after a rebuild', () => {
  const g = createGame();
  play(g, [[0, 0], [1, 1]]);
  const r = createGame({ from: g.toJSON() });
  assert.strictEqual(r.takeBack('circle'), true);
  assert.strictEqual(r.takeBack('cross'), true);
  assert.strictEqual(r.board.size, 0);
});

test('game: a saved game with an illegal move is rejected', () => {
  const bad = { firstMover: 'cross', score: { cross: 0, circle: 0 }, moves: [{ x: 0, y: 0, side: 'circle' }] };
  assert.throws(() => createGame({ from: bad }), /invalid saved game/);
  const twice = { firstMover: 'cross', score: { cross: 0, circle: 0 }, moves: [{ x: 0, y: 0, side: 'cross' }, { x: 0, y: 0, side: 'circle' }] };
  assert.throws(() => createGame({ from: twice }), /invalid saved game/);
  assert.throws(() => createGame({ from: { firstMover: 'bogus', score: {}, moves: [] } }), /invalid saved game/);
});
