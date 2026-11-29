const test = require('node:test');
const assert = require('node:assert');
const { createBoard } = require('../src/board.js');
const { findFive } = require('../src/rules.js');

// Place `side` at each [x, y]; returns the board.
function board(pieces) {
  const b = createBoard();
  for (const [x, y, side] of pieces) b.place(x, y, side);
  return b;
}
function line(side, x0, y0, dx, dy, n) {
  return Array.from({ length: n }, (_, i) => [x0 + i * dx, y0 + i * dy, side]);
}

test('rules: 5 in a row wins horizontally', () => {
  const b = board(line('cross', 0, 0, 1, 0, 5));
  assert.ok(findFive(b, 2, 0));
});

test('rules: 5 in a row wins vertically', () => {
  const b = board(line('circle', 4, -2, 0, 1, 5));
  assert.ok(findFive(b, 4, 2));
});

test('rules: 5 in a row wins on the down-right diagonal', () => {
  const b = board(line('cross', 0, 0, 1, 1, 5));
  assert.ok(findFive(b, 0, 0));
});

test('rules: 5 in a row wins on the up-right diagonal', () => {
  const b = board(line('cross', 0, 0, 1, -1, 5));
  assert.ok(findFive(b, 4, -4));
});

test('rules: 6 or more in a row wins', () => {
  const b = board(line('cross', 0, 0, 1, 0, 6));
  assert.ok(findFive(b, 5, 0));
});

test('rules: 4 in a row does not win', () => {
  const b = board(line('cross', 0, 0, 1, 0, 4));
  assert.strictEqual(findFive(b, 3, 0), null);
});

test('rules: a five blocked at both ends does not win', () => {
  const b = board([...line('cross', 0, 0, 1, 0, 5), [-1, 0, 'circle'], [5, 0, 'circle']]);
  assert.strictEqual(findFive(b, 2, 0), null);
});

test('rules: a five blocked at one end still wins', () => {
  const b = board([...line('cross', 0, 0, 1, 0, 5), [-1, 0, 'circle']]);
  assert.ok(findFive(b, 2, 0));
});

test('rules: a gap breaks the line', () => {
  const b = board([...line('cross', 0, 0, 1, 0, 2), ...line('cross', 3, 0, 1, 0, 3)]);
  assert.strictEqual(findFive(b, 3, 0), null);
});

test('rules: returns the cells of the five', () => {
  const b = board(line('circle', 0, 0, 1, 0, 5));
  const cells = findFive(b, 0, 0);
  assert.strictEqual(cells.length, 5);
  assert.deepStrictEqual(cells[0], { x: 0, y: 0 });
});
