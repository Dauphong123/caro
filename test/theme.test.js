const test = require('node:test');
const assert = require('node:assert');
const { createTheme, THEMES } = require('../src/theme.js');

function memStorage(init = {}) {
  const m = new Map(Object.entries(init));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    dump: () => Object.fromEntries(m),
  };
}

test('ships four Styles, Enamel first', () => {
  assert.deepStrictEqual(
    THEMES.map((t) => t.id),
    ['enamel', 'notebook', 'clean', 'stools']
  );
  for (const t of THEMES) assert.ok(t.label && typeof t.label === 'string');
});

test('defaults to Enamel with no saved choice', () => {
  assert.strictEqual(createTheme(memStorage()).current.id, 'enamel');
  assert.strictEqual(createTheme(null).current.id, 'enamel');
});

test('restores a saved Style', () => {
  assert.strictEqual(createTheme(memStorage({ 'caro.theme': 'clean' })).current.id, 'clean');
});

test('ignores an unknown saved Style', () => {
  assert.strictEqual(createTheme(memStorage({ 'caro.theme': 'neon' })).current.id, 'enamel');
});

test('next() cycles in order, wraps, and saves', () => {
  const s = memStorage();
  const theme = createTheme(s);
  assert.strictEqual(theme.next().id, 'notebook');
  assert.strictEqual(theme.next().id, 'clean');
  assert.strictEqual(theme.next().id, 'stools');
  assert.strictEqual(theme.next().id, 'enamel');
  assert.strictEqual(s.dump()['caro.theme'], 'enamel');
});

test('set() picks a Style by id and refuses unknown ids', () => {
  const s = memStorage();
  const theme = createTheme(s);
  assert.strictEqual(theme.set('stools').id, 'stools');
  assert.strictEqual(s.dump()['caro.theme'], 'stools');
  assert.strictEqual(theme.set('nope'), null);
  assert.strictEqual(theme.current.id, 'stools');
});

test('keeps working when storage throws', () => {
  const broken = {
    getItem() { throw new Error('blocked'); },
    setItem() { throw new Error('blocked'); },
    removeItem() {},
  };
  const theme = createTheme(broken);
  assert.strictEqual(theme.current.id, 'enamel');
  assert.strictEqual(theme.next().id, 'notebook');
});
