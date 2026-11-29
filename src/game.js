// Game: strict Turns, Take-back, win detection, Restart and the Session tally.
(function (root) {
  const deps = typeof require === 'function' ? { ...require('./board.js'), ...require('./rules.js') } : root.Caro;

  const other = (side) => (side === 'cross' ? 'circle' : 'cross');

  function createGame(opts = {}) {
    const onWin = opts.onWin || function () {};
    const board = deps.createBoard();
    const g = {
      board,
      turn: 'cross',
      firstMover: 'cross',
      winner: null,
      winCells: null,
      lastMove: null,
      score: { cross: 0, circle: 0 },

      place(side, x, y) {
        if (g.winner || side !== g.turn) return false;
        if (!board.place(x, y, side)) return false;
        g.lastMove = { x, y, side };
        const five = deps.findFive(board, x, y);
        if (five) {
          g.winner = side;
          g.winCells = five;
          g.score[side]++;
          onWin(side);
        } else {
          g.turn = other(side);
        }
        return true;
      },

      canTakeBack(side) {
        return !g.winner && !!g.lastMove && g.lastMove.side === side && g.turn !== side;
      },

      takeBack(side) {
        if (!g.canTakeBack(side)) return false;
        board.remove(g.lastMove.x, g.lastMove.y);
        g.lastMove = null;
        g.turn = side;
        return true;
      },

      restart() {
        board.clear();
        g.turn = g.firstMover;
        g.winner = null;
        g.winCells = null;
        g.lastMove = null;
      },

      nextGame() {
        if (g.winner) g.firstMover = other(g.winner);
        g.restart();
      },

      resetScore() {
        g.score = { cross: 0, circle: 0 };
      },
    };
    return g;
  }

  const api = { createGame, other };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Caro = Object.assign(root.Caro || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
