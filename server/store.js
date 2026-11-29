// Store: saves each game's moves as data/games/<id>.json and remembers the Current game in data/current.json.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createGame } = require('../src/game.js');

const ID = /^[a-f0-9]{12}$/;

function readJSON(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

// Write to a temp file, then rename, so a crash mid-write never leaves half a file.
function writeJSON(file, value) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2) + '\n');
  fs.renameSync(tmp, file);
}

function openStore(dir) {
  const games = path.join(dir, 'games');
  fs.mkdirSync(games, { recursive: true });
  const gameFile = (id) => {
    if (!ID.test(id)) throw new Error('bad game id');
    return path.join(games, id + '.json');
  };

  const store = {
    save(id, game) {
      writeJSON(gameFile(id), { ...game.toJSON(), winner: game.winner });
    },

    // The Current game, rebuilt from disk; a missing or broken one is replaced by a fresh game.
    loadCurrent() {
      const cur = readJSON(path.join(dir, 'current.json'));
      if (cur && typeof cur.id === 'string' && ID.test(cur.id)) {
        const snap = readJSON(gameFile(cur.id));
        if (snap) {
          try {
            return { id: cur.id, game: createGame({ from: snap }) };
          } catch {
            // illegal saved game: fall through to a fresh one
          }
        }
      }
      const id = crypto.randomBytes(6).toString('hex');
      const game = createGame();
      store.save(id, game);
      writeJSON(path.join(dir, 'current.json'), { id });
      return { id, game };
    },
  };
  return store;
}

module.exports = { openStore };
