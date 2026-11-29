const test = require('node:test');
const assert = require('node:assert');
const { createView, controllerFor, MIN_CELL, MAX_CELL } = require('../src/view.js');

function view() {
  return createView({ width: 800, height: 600, cell: 40 });
}

test('view: the centre cell sits in the middle of the screen', () => {
  const v = view();
  assert.deepStrictEqual(v.screenToCell(400, 300), { x: 0, y: 0 });
});

test('view: screen -> cell -> screen round-trips', () => {
  const v = view();
  v.panBy(-1234, 567);
  for (const [sx, sy] of [[10, 10], [400, 300], [799, 599]]) {
    const c = v.screenToCell(sx, sy);
    const p = v.cellToScreen(c.x, c.y);
    assert.ok(sx >= p.x && sx < p.x + v.cell, `x ${sx} in [${p.x}, ${p.x + v.cell})`);
    assert.ok(sy >= p.y && sy < p.y + v.cell, `y ${sy} in [${p.y}, ${p.y + v.cell})`);
  }
});

test('view: panning moves the board with the drag', () => {
  const v = view();
  const before = v.cellToScreen(0, 0);
  v.panBy(80, -40);
  const after = v.cellToScreen(0, 0);
  assert.deepStrictEqual({ x: after.x - before.x, y: after.y - before.y }, { x: 80, y: -40 });
});

test('view: zooming keeps the point under the cursor fixed', () => {
  const v = view();
  const under = v.screenToCell(600, 150);
  v.zoomAt(1.5, 600, 150);
  assert.strictEqual(v.cell, 60);
  assert.deepStrictEqual(v.screenToCell(600, 150), under);
});

test('view: zoom stays within limits', () => {
  const v = view();
  v.zoomAt(100, 400, 300);
  assert.strictEqual(v.cell, MAX_CELL);
  v.zoomAt(0.0001, 400, 300);
  assert.strictEqual(v.cell, MIN_CELL);
});

test('view: follow keeps a far cell inside the edge margin', () => {
  const v = view();
  v.follow(50, -30, 80);
  const p = v.cellToScreen(50, -30);
  assert.ok(p.x >= 80 && p.x + v.cell <= 800 - 80, `x ${p.x}`);
  assert.ok(p.y >= 80 && p.y + v.cell <= 600 - 80, `y ${p.y}`);
});

test('view: follow does not move when the cell is already well inside', () => {
  const v = view();
  const before = v.cellToScreen(0, 0);
  v.follow(1, 1, 80);
  assert.deepStrictEqual(v.cellToScreen(0, 0), before);
});

test('view: centreOn puts a cell in the middle', () => {
  const v = view();
  v.centreOn(-7, 12);
  assert.deepStrictEqual(v.screenToCell(400, 300), { x: -7, y: 12 });
});

test("view: only the side on turn controls it", () => {
  assert.strictEqual(controllerFor('cross'), 'keyboard');
  assert.strictEqual(controllerFor('circle'), 'mouse');
});

test('view: visible range covers the whole screen', () => {
  const v = view();
  const r = v.visibleCells();
  assert.ok(r.x0 <= v.screenToCell(0, 0).x && r.x1 >= v.screenToCell(799, 0).x);
  assert.ok(r.y0 <= v.screenToCell(0, 0).y && r.y1 >= v.screenToCell(0, 599).y);
});

test('view: sliding moves the window by whole squares, keeping a riding cell on the same screen spot', () => {
  const v = view();
  const before = v.cellToScreen(2, -1);
  v.slide(3, 0);
  assert.deepStrictEqual(v.cellToScreen(5, -1), before);
  v.slide(0, -3);
  assert.deepStrictEqual(v.cellToScreen(5, -4), before);
});

test('view: sliding scales with zoom', () => {
  const v = view();
  v.zoomAt(2, 400, 300);
  const before = v.cellToScreen(0, 0);
  v.slide(-3, 3);
  assert.deepStrictEqual(v.cellToScreen(-3, 3), before);
});
