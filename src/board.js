// Board: an unbounded grid of cells, stored sparsely by "x,y" key.
(function (root) {
  function key(x, y) {
    return x + ',' + y;
  }

  function createBoard() {
    const cells = new Map();
    return {
      get(x, y) {
        return cells.get(key(x, y)) || null;
      },
      place(x, y, side) {
        const k = key(x, y);
        if (cells.has(k)) return false;
        cells.set(k, side);
        return true;
      },
      remove(x, y) {
        cells.delete(key(x, y));
      },
      clear() {
        cells.clear();
      },
      get size() {
        return cells.size;
      },
      pieces() {
        const out = [];
        for (const [k, side] of cells) {
          const [x, y] = k.split(',').map(Number);
          out.push({ x, y, side });
        }
        return out;
      },
    };
  }

  const api = { createBoard };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Caro = Object.assign(root.Caro || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
