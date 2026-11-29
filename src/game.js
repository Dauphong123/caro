// Game: strict Turns, Take-back, win detection, Restart and the Session tally.
(function (root) {
  const deps = typeof require === 'function' ? { ...require('./board.js'), ...require('./rules.js') } : root.Caro;

  const other = (side) => (side === 'cross' ? 'circle' : 'cross');

  const SIDES = ['cross', 'circle'];
  const isCount = (n) => Number.isInteger(n) && n >= 0;

  // Rebuilds a saved game by replaying its moves through the normal rules; throws on anything illegal.
  function restore(g, snap) {
    const bad = () => new Error('invalid saved game');
    if (!snap || !SIDES.includes(snap.firstMover) || !Array.isArray(snap.moves)) throw bad();
    const score = snap.score || {};
    if (!isCount(score.cross) || !isCount(score.circle)) throw bad();
    g.firstMover = snap.firstMover;
    g.turn = snap.firstMover;
    for (const m of snap.moves) {
      if (!m || g.winner || !Number.isInteger(m.x) || !Number.isInteger(m.y)) throw bad();
      if (!g.place(m.side, m.x, m.y, true)) throw bad();
    }
    g.score = { cross: score.cross, circle: score.circle };
  }

  function createGame(opts = {}) {
    const onWin = opts.onWin || function () {};
    const board = deps.createBoard();
    const moves = []; // every piece still on the board, oldest first
    const g = {
      board,
      turn: 'cross',
      firstMover: 'cross',
      winner: null,
      winCells: null,
      lastMove: null,
      score: { cross: 0, circle: 0 },

      place(side, x, y, replaying) {
        if (g.winner || side !== g.turn) return false;
        if (!board.place(x, y, side)) return false;
        g.lastMove = { x, y, side };
        moves.push(g.lastMove);
        const five = deps.findFive(board, x, y);
        if (five) {
          g.winner = side;
          g.winCells = five;
          if (!replaying) {
            g.score[side]++;
            onWin(side);
          }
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
        // Chains: the move before becomes the last one, so the other side may take it back in turn.
        const m = moves.pop();
        board.remove(m.x, m.y);
        g.lastMove = moves[moves.length - 1] || null;
        g.turn = side;
        return true;
      },

      restart() {
        board.clear();
        g.turn = g.firstMover;
        g.winner = null;
        g.winCells = null;
        g.lastMove = null;
        moves.length = 0;
      },

      nextGame() {
        if (g.winner) g.firstMover = other(g.winner);
        g.restart();
      },

      resetScore() {
        g.score = { cross: 0, circle: 0 };
      },

      // What the Server saves: enough to rebuild this game by replaying the moves.
      toJSON() {
        return {
          firstMover: g.firstMover,
          score: { ...g.score },
          moves: moves.map((m) => ({ ...m })),
        };
      },
    };
    if (opts.from) restore(g, opts.from);
    return g;
  }

  const api = { createGame, other };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Caro = Object.assign(root.Caro || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
