// View: the visible window onto the Board (pan, zoom, follow), in screen pixels.
(function (root) {
  const MIN_CELL = 12;
  const MAX_CELL = 96;

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // Which input device steers the View on a given Turn.
  function controllerFor(turn) {
    return turn === 'cross' ? 'keyboard' : 'mouse';
  }

  function createView({ width, height, cell = 40 }) {
    const v = {
      width,
      height,
      cell,
      // screen position of cell (0, 0)'s top-left corner
      ox: width / 2 - cell / 2,
      oy: height / 2 - cell / 2,

      screenToCell(sx, sy) {
        return { x: Math.floor((sx - v.ox) / v.cell), y: Math.floor((sy - v.oy) / v.cell) };
      },
      cellToScreen(x, y) {
        return { x: v.ox + x * v.cell, y: v.oy + y * v.cell };
      },
      panBy(dx, dy) {
        v.ox += dx;
        v.oy += dy;
      },
      // Move the window (dx, dy) whole squares across the Board.
      slide(dx, dy) {
        v.ox -= dx * v.cell;
        v.oy -= dy * v.cell;
      },
      zoomAt(factor, sx, sy) {
        const next = clamp(v.cell * factor, MIN_CELL, MAX_CELL);
        const wx = (sx - v.ox) / v.cell;
        const wy = (sy - v.oy) / v.cell;
        v.cell = next;
        v.ox = sx - wx * next;
        v.oy = sy - wy * next;
      },
      centreOn(x, y) {
        v.ox = v.width / 2 - v.cell / 2 - x * v.cell;
        v.oy = v.height / 2 - v.cell / 2 - y * v.cell;
      },
      // Shift just enough that cell (x, y) is at least `margin` px from every edge.
      follow(x, y, margin) {
        const mx = Math.min(margin, (v.width - v.cell) / 2);
        const my = Math.min(margin, (v.height - v.cell) / 2);
        const p = v.cellToScreen(x, y);
        if (p.x < mx) v.ox += mx - p.x;
        else if (p.x + v.cell > v.width - mx) v.ox -= p.x + v.cell - (v.width - mx);
        if (p.y < my) v.oy += my - p.y;
        else if (p.y + v.cell > v.height - my) v.oy -= p.y + v.cell - (v.height - my);
      },
      resize(w, h) {
        v.ox += (w - v.width) / 2;
        v.oy += (h - v.height) / 2;
        v.width = w;
        v.height = h;
      },
      visibleCells() {
        return {
          x0: Math.floor(-v.ox / v.cell),
          y0: Math.floor(-v.oy / v.cell),
          x1: Math.floor((v.width - v.ox) / v.cell),
          y1: Math.floor((v.height - v.oy) / v.cell),
        };
      },
    };
    return v;
  }

  const api = { createView, controllerFor, MIN_CELL, MAX_CELL };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Caro = Object.assign(root.Caro || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
