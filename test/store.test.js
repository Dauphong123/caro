const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { openStore } = require('../server/store.js');
const { createGame } = require('../src/game.js');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'caro-store-'));

test('store: with nothing saved, a new empty current game is made and remembered', () => {
  const dir = tmp();
  const { id, game } = openStore(dir).loadCurrent();
  assert.match(id, /^[a-f0-9]{12}$/);
  assert.strictEqual(game.board.size, 0);
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(dir, 'current.json'), 'utf8')), { id });
  assert.ok(fs.existsSync(path.join(dir, 'games', id + '.json')));
  assert.strictEqual(openStore(dir).loadCurrent().id, id);
});

test('store: save then load gives back the same game', () => {
  const dir = tmp();
  const store = openStore(dir);
  const { id, game } = store.loadCurrent();
  game.place('cross', 0, 0);
  game.place('circle', 3, -2);
  store.save(id, game);
  const again = openStore(dir).loadCurrent();
  assert.strictEqual(again.id, id);
  assert.deepStrictEqual(again.game.toJSON(), game.toJSON());
  assert.strictEqual(again.game.turn, 'cross');
});

test('store: a saved file holds the moves, first mover, score and winner', () => {
  const dir = tmp();
  const store = openStore(dir);
  const { id, game } = store.loadCurrent();
  game.place('cross', 0, 0);
  store.save(id, game);
  const file = JSON.parse(fs.readFileSync(path.join(dir, 'games', id + '.json'), 'utf8'));
  assert.deepStrictEqual(file.moves, [{ x: 0, y: 0, side: 'cross' }]);
  assert.strictEqual(file.firstMover, 'cross');
  assert.deepStrictEqual(file.score, { cross: 0, circle: 0 });
  assert.strictEqual(file.winner, null);
});

test('store: a corrupt game file gives a fresh game instead of a crash', () => {
  const dir = tmp();
  const { id } = openStore(dir).loadCurrent();
  fs.writeFileSync(path.join(dir, 'games', id + '.json'), '{not json');
  const r = openStore(dir).loadCurrent();
  assert.notStrictEqual(r.id, id);
  assert.strictEqual(r.game.board.size, 0);
});

test('store: an illegal saved game gives a fresh game', () => {
  const dir = tmp();
  const { id } = openStore(dir).loadCurrent();
  fs.writeFileSync(path.join(dir, 'games', id + '.json'), JSON.stringify({ firstMover: 'cross', score: { cross: 0, circle: 0 }, moves: [{ x: 0, y: 0, side: 'circle' }] }));
  assert.notStrictEqual(openStore(dir).loadCurrent().id, id);
});

test('store: a missing or bad current.json gives a fresh game', () => {
  const dir = tmp();
  openStore(dir).loadCurrent();
  fs.writeFileSync(path.join(dir, 'current.json'), JSON.stringify({ id: '../../etc/passwd' }));
  const r = openStore(dir).loadCurrent();
  assert.match(r.id, /^[a-f0-9]{12}$/);
  fs.unlinkSync(path.join(dir, 'current.json'));
  assert.match(openStore(dir).loadCurrent().id, /^[a-f0-9]{12}$/);
});

test('store: save refuses an id that is not a game id', () => {
  const store = openStore(tmp());
  assert.throws(() => store.save('../x', createGame()), /bad game id/);
});
