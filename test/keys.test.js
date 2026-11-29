// Cross's keyboard map: every action sits in the cluster around WASD, matched by the letter on the key (e.key),
// so Z is the key labelled Z on any layout (QWERTZ too).
const test = require('node:test');
const assert = require('node:assert');
const { crossAction, LOOK_STEP } = require('../src/keys.js');

test('keys: WASD move the aiming square one square', () => {
  assert.deepStrictEqual(crossAction('w', false), { act: 'move', dx: 0, dy: -1 });
  assert.deepStrictEqual(crossAction('a', false), { act: 'move', dx: -1, dy: 0 });
  assert.deepStrictEqual(crossAction('s', false), { act: 'move', dx: 0, dy: 1 });
  assert.deepStrictEqual(crossAction('d', false), { act: 'move', dx: 1, dy: 0 });
});

test('keys: Shift + WASD slide the View three squares', () => {
  assert.strictEqual(LOOK_STEP, 3);
  assert.deepStrictEqual(crossAction('w', true), { act: 'look', dx: 0, dy: -3 });
  assert.deepStrictEqual(crossAction('a', true), { act: 'look', dx: -3, dy: 0 });
  assert.deepStrictEqual(crossAction('s', true), { act: 'look', dx: 0, dy: 3 });
  assert.deepStrictEqual(crossAction('d', true), { act: 'look', dx: 3, dy: 0 });
});

test('keys: Space places, Z takes back, E/Q zoom, C centres', () => {
  assert.deepStrictEqual(crossAction(' ', false), { act: 'place' });
  assert.deepStrictEqual(crossAction('z', false), { act: 'takeBack' });
  assert.deepStrictEqual(crossAction('e', false), { act: 'zoomIn' });
  assert.deepStrictEqual(crossAction('q', false), { act: 'zoomOut' });
  assert.deepStrictEqual(crossAction('c', false), { act: 'centre' });
});

test('keys: arrows, Backspace, Enter and +/- do nothing for Cross', () => {
  for (const code of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace', 'Enter', '+', '=', '-', '_']) {
    assert.strictEqual(crossAction(code, false), null, code);
    assert.strictEqual(crossAction(code, true), null, `Shift+${code}`);
  }
});

test('keys: keys outside the map, and shared keys M/H/T, are not Cross actions', () => {
  for (const code of ['m', 'h', 't', 'x', 'y', '1', 'Tab']) assert.strictEqual(crossAction(code, false), null, code);
});

test('keys: letters match whatever their case (Shift held, Caps Lock on)', () => {
  assert.deepStrictEqual(crossAction('W', true), { act: 'look', dx: 0, dy: -3 });
  assert.deepStrictEqual(crossAction('W', false), { act: 'move', dx: 0, dy: -1 });
  assert.deepStrictEqual(crossAction('Z', false), { act: 'takeBack' });
});

test('keys: Y is not take back (the QWERTZ bug)', () => {
  assert.strictEqual(crossAction('y', false), null);
  assert.strictEqual(crossAction('Y', true), null);
});
