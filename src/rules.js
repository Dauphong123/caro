// Five rule: 5+ in a row wins unless Blocked (opponent pieces capping both ends).
(function (root) {
  const DIRECTIONS = [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, -1],
  ];

  // Returns the cells of a winning Five through (x, y), or null.
  function findFive(board, x, y) {
    const side = board.get(x, y);
    if (!side) return null;
    for (const [dx, dy] of DIRECTIONS) {
      let back = 0;
      while (board.get(x - (back + 1) * dx, y - (back + 1) * dy) === side) back++;
      let fwd = 0;
      while (board.get(x + (fwd + 1) * dx, y + (fwd + 1) * dy) === side) fwd++;
      if (back + fwd + 1 < 5) continue;

      const startX = x - back * dx;
      const startY = y - back * dy;
      const before = board.get(startX - dx, startY - dy);
      const after = board.get(x + (fwd + 1) * dx, y + (fwd + 1) * dy);
      const blocked = before && before !== side && after && after !== side;
      if (blocked) continue;

      const cells = [];
      for (let i = 0; i < back + fwd + 1; i++) cells.push({ x: startX + i * dx, y: startY + i * dy });
      return cells;
    }
    return null;
  }

  const api = { findFive };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Caro = Object.assign(root.Caro || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
