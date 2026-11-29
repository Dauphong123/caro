const test = require('node:test');
const assert = require('node:assert');
const { createBoard } = require('../src/board.js');

test('board: placing on an empty cell works', () => {
  const b = createBoard();
  assert.strictEqual(b.place(0, 0, 'cross'), true);
  assert.strictEqual(b.get(0, 0), 'cross');
  assert.strictEqual(b.size, 1);
});

test('board: placing on an occupied cell is refused', () => {
  const b = createBoard();
  b.place(1, 2, 'cross');
  assert.strictEqual(b.place(1, 2, 'circle'), false);
  assert.strictEqual(b.get(1, 2), 'cross');
});

test('board: has no edges (far coordinates work)', () => {
  const b = createBoard();
  assert.strictEqual(b.place(-10000, 99999, 'circle'), true);
  assert.strictEqual(b.get(-10000, 99999), 'circle');
  assert.strictEqual(b.get(-10000, 99998), null);
});

test('board: removing a piece empties the cell', () => {
  const b = createBoard();
  b.place(3, 3, 'cross');
  b.remove(3, 3);
  assert.strictEqual(b.get(3, 3), null);
  assert.strictEqual(b.size, 0);
});

test('board: lists its pieces', () => {
  const b = createBoard();
  b.place(0, 0, 'cross');
  b.place(-1, 5, 'circle');
  const pieces = b.pieces().sort((a, c) => a.x - c.x);
  assert.deepStrictEqual(pieces, [{ x: -1, y: 5, side: 'circle' }, { x: 0, y: 0, side: 'cross' }]);
});
