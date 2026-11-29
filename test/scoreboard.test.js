const test = require('node:test');
const assert = require('node:assert');
const { createScoreboard } = require('../src/scoreboard.js');

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = String(v);
    },
    removeItem: (k) => {
      delete data[k];
    },
    data,
  };
}
const fixedNow = () => new Date('2026-11-29T10:00:00Z');

test('scoreboard: starting a session adds an entry', () => {
  const sb = createScoreboard(fakeStorage(), fixedNow);
  sb.startSession();
  assert.strictEqual(sb.sessions.length, 1);
  assert.deepStrictEqual(sb.current, { started: '2026-11-29T10:00:00.000Z', cross: 0, circle: 0 });
});

test('scoreboard: a win updates the current session', () => {
  const sb = createScoreboard(fakeStorage(), fixedNow);
  sb.startSession();
  sb.recordWin('circle');
  sb.recordWin('circle');
  sb.recordWin('cross');
  assert.strictEqual(sb.current.circle, 2);
  assert.strictEqual(sb.current.cross, 1);
});

test('scoreboard: sessions are newest first', () => {
  const sb = createScoreboard(fakeStorage(), fixedNow);
  sb.startSession();
  sb.recordWin('cross');
  sb.startSession();
  assert.strictEqual(sb.sessions.length, 2);
  assert.strictEqual(sb.sessions[0].cross, 0);
  assert.strictEqual(sb.sessions[1].cross, 1);
});

test('scoreboard: all-time totals add up all sessions', () => {
  const sb = createScoreboard(fakeStorage(), fixedNow);
  sb.startSession();
  sb.recordWin('cross');
  sb.startSession();
  sb.recordWin('cross');
  sb.recordWin('circle');
  assert.deepStrictEqual(sb.totals(), { cross: 2, circle: 1, sessions: 2 });
});

test('scoreboard: persists between visits', () => {
  const storage = fakeStorage();
  const a = createScoreboard(storage, fixedNow);
  a.startSession();
  a.recordWin('circle');
  const b = createScoreboard(storage, fixedNow);
  assert.strictEqual(b.sessions.length, 1);
  assert.strictEqual(b.sessions[0].circle, 1);
});

test('scoreboard: clear empties the list', () => {
  const storage = fakeStorage();
  const sb = createScoreboard(storage, fixedNow);
  sb.startSession();
  sb.recordWin('cross');
  sb.clear();
  assert.strictEqual(sb.sessions.length, 0);
  assert.strictEqual(createScoreboard(storage, fixedNow).sessions.length, 0);
});

test('scoreboard: recording a win with no session starts one', () => {
  const sb = createScoreboard(fakeStorage(), fixedNow);
  sb.recordWin('cross');
  assert.strictEqual(sb.sessions.length, 1);
  assert.strictEqual(sb.current.cross, 1);
});

test('scoreboard: corrupted storage falls back to an empty list', () => {
  const sb = createScoreboard(fakeStorage({ 'caro.scoreboard': '{not json' }), fixedNow);
  assert.deepStrictEqual(sb.sessions, []);
});

test('scoreboard: works without storage', () => {
  const sb = createScoreboard(null, fixedNow);
  sb.startSession();
  sb.recordWin('cross');
  assert.strictEqual(sb.current.cross, 1);
});

test('scoreboard: ending a session leaves no empty entry; next win starts a new one', () => {
  const sb = createScoreboard(fakeStorage(), fixedNow);
  sb.recordWin('cross');
  sb.endSession();
  assert.strictEqual(sb.current, null);
  assert.strictEqual(sb.sessions.length, 1);
  sb.recordWin('circle');
  assert.strictEqual(sb.sessions.length, 2);
  assert.deepStrictEqual([sb.sessions[0].circle, sb.sessions[1].cross], [1, 1]);
});
