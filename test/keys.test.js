// Cross's keyboard map: every action sits in the cluster around WASD, matched by physical key (e.code).
const test = require('node:test');
const assert = require('node:assert');
const { crossAction, LOOK_STEP } = require('../src/keys.js');

test('keys: WASD move the aiming square one square', () => {
  assert.deepStrictEqual(crossAction('KeyW', false), { act: 'move', dx: 0, dy: -1 });
  assert.deepStrictEqual(crossAction('KeyA', false), { act: 'move', dx: -1, dy: 0 });
  assert.deepStrictEqual(crossAction('KeyS', false), { act: 'move', dx: 0, dy: 1 });
  assert.deepStrictEqual(crossAction('KeyD', false), { act: 'move', dx: 1, dy: 0 });
});

test('keys: Shift + WASD slide the View three squares', () => {
  assert.strictEqual(LOOK_STEP, 3);
  assert.deepStrictEqual(crossAction('KeyW', true), { act: 'look', dx: 0, dy: -3 });
  assert.deepStrictEqual(crossAction('KeyA', true), { act: 'look', dx: -3, dy: 0 });
  assert.deepStrictEqual(crossAction('KeyS', true), { act: 'look', dx: 0, dy: 3 });
  assert.deepStrictEqual(crossAction('KeyD', true), { act: 'look', dx: 3, dy: 0 });
});

test('keys: Space places, Z takes back, E/Q zoom, C centres', () => {
  assert.deepStrictEqual(crossAction('Space', false), { act: 'place' });
  assert.deepStrictEqual(crossAction('KeyZ', false), { act: 'takeBack' });
  assert.deepStrictEqual(crossAction('KeyE', false), { act: 'zoomIn' });
  assert.deepStrictEqual(crossAction('KeyQ', false), { act: 'zoomOut' });
  assert.deepStrictEqual(crossAction('KeyC', false), { act: 'centre' });
});

test('keys: arrows, Backspace, Enter and +/- do nothing for Cross', () => {
  for (const code of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace', 'Enter', 'NumpadEnter',
    'Equal', 'Minus', 'NumpadAdd', 'NumpadSubtract']) {
    assert.strictEqual(crossAction(code, false), null, code);
    assert.strictEqual(crossAction(code, true), null, `Shift+${code}`);
  }
});

test('keys: keys outside the map, and shared keys M/H/T, are not Cross actions', () => {
  for (const code of ['KeyM', 'KeyH', 'KeyT', 'KeyX', 'Digit1', 'Tab']) assert.strictEqual(crossAction(code, false), null, code);
});
