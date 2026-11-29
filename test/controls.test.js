// Controls: which device each side plays with, and the keys and mouse buttons bound to every action.
// Letters match the letter printed on the key (e.key), so Z is Z on QWERTY and QWERTZ alike;
// Shift is told apart left/right, and other keys match by position (e.code) so Shift cannot change them.
const test = require('node:test');
const assert = require('node:assert');
const { createControls, LOOK_STEP, SIDE_ACTIONS, GLOBAL_ACTIONS } = require('../src/controls.js');

// a fake KeyboardEvent
const ev = (key, code) => ({ key, code: code || (key.length === 1 && /[a-z]/i.test(key) ? 'Key' + key.toUpperCase() : key) });
const SPACE = ev(' ', 'Space');
const LSHIFT = ev('Shift', 'ShiftLeft');
const RSHIFT = ev('Shift', 'ShiftRight');

function memStorage(init) {
  const m = new Map(Object.entries(init || {}));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
}

test('controls: defaults are Cross on keyboard, Circle on mouse', () => {
  const c = createControls(null);
  assert.strictEqual(c.device('cross'), 'keyboard');
  assert.strictEqual(c.device('circle'), 'mouse');
  assert.strictEqual(c.mouseSide(), 'circle');
  assert.strictEqual(LOOK_STEP, 3);
  assert.deepStrictEqual(SIDE_ACTIONS, ['up', 'left', 'down', 'right', 'place', 'takeBack', 'zoomIn', 'zoomOut', 'centre', 'look']);
  assert.deepStrictEqual(GLOBAL_ACTIONS, ['mute', 'help', 'style']);
});

test('controls: Cross default keys - WASD move, Space place, Z take back, E/Q zoom, C centre', () => {
  const c = createControls(null);
  assert.deepStrictEqual(c.lookup(ev('w')), { side: 'cross', act: 'move', dx: 0, dy: -1 });
  assert.deepStrictEqual(c.lookup(ev('a')), { side: 'cross', act: 'move', dx: -1, dy: 0 });
  assert.deepStrictEqual(c.lookup(ev('s')), { side: 'cross', act: 'move', dx: 0, dy: 1 });
  assert.deepStrictEqual(c.lookup(ev('d')), { side: 'cross', act: 'move', dx: 1, dy: 0 });
  assert.deepStrictEqual(c.lookup(SPACE), { side: 'cross', act: 'place' });
  assert.deepStrictEqual(c.lookup(ev('z')), { side: 'cross', act: 'takeBack' });
  assert.deepStrictEqual(c.lookup(ev('e')), { side: 'cross', act: 'zoomIn' });
  assert.deepStrictEqual(c.lookup(ev('q')), { side: 'cross', act: 'zoomOut' });
  assert.deepStrictEqual(c.lookup(ev('c')), { side: 'cross', act: 'centre' });
});

test('controls: global keys M, H, T', () => {
  const c = createControls(null);
  assert.deepStrictEqual(c.lookup(ev('m')), { global: 'mute' });
  assert.deepStrictEqual(c.lookup(ev('h')), { global: 'help' });
  assert.deepStrictEqual(c.lookup(ev('T')), { global: 'style' });
});

test('controls: letters match whatever their case, by printed letter (Y is not Z on QWERTZ)', () => {
  const c = createControls(null);
  assert.deepStrictEqual(c.lookup(ev('W')), { side: 'cross', act: 'move', dx: 0, dy: -1 });
  assert.deepStrictEqual(c.lookup({ key: 'z', code: 'KeyY' }), { side: 'cross', act: 'takeBack' });
  assert.strictEqual(c.lookup({ key: 'y', code: 'KeyZ' }), null);
});

test('controls: holding your Look key turns your move keys into a three-square look around', () => {
  const c = createControls(null);
  const held = new Set([c.token(LSHIFT)]);
  assert.deepStrictEqual(c.lookup(ev('W'), held), { side: 'cross', act: 'look', dx: 0, dy: -3 });
  assert.deepStrictEqual(c.lookup(ev('d'), held), { side: 'cross', act: 'look', dx: 3, dy: 0 });
  // Right Shift is not Cross's Look key
  assert.deepStrictEqual(c.lookup(ev('W'), new Set([c.token(RSHIFT)])), { side: 'cross', act: 'move', dx: 0, dy: -1 });
  // pressing the Look key itself does nothing on its own
  assert.strictEqual(c.lookup(LSHIFT, held), null);
});

test('controls: a side on the mouse has no key actions; its keys come back on the keyboard', () => {
  const c = createControls(null);
  assert.strictEqual(c.lookup(ev('ArrowUp')), null);
  assert.strictEqual(c.lookup(ev('Enter')), null);
  c.setDevice('circle', 'keyboard');
  assert.strictEqual(c.mouseSide(), null);
  assert.deepStrictEqual(c.lookup(ev('ArrowUp')), { side: 'circle', act: 'move', dx: 0, dy: -1 });
  assert.deepStrictEqual(c.lookup(ev('ArrowLeft')), { side: 'circle', act: 'move', dx: -1, dy: 0 });
  assert.deepStrictEqual(c.lookup(ev('Enter')), { side: 'circle', act: 'place' });
  assert.deepStrictEqual(c.lookup(ev('Backspace')), { side: 'circle', act: 'takeBack' });
  assert.deepStrictEqual(c.lookup(ev(']', 'BracketRight')), { side: 'circle', act: 'zoomIn' });
  assert.deepStrictEqual(c.lookup(ev('[', 'BracketLeft')), { side: 'circle', act: 'zoomOut' });
  assert.deepStrictEqual(c.lookup(ev('\\', 'Backslash')), { side: 'circle', act: 'centre' });
  // both keyboard sides at once, each with its own Look key
  const held = new Set([c.token(RSHIFT)]);
  assert.deepStrictEqual(c.lookup(ev('ArrowDown'), held), { side: 'circle', act: 'look', dx: 0, dy: 3 });
  assert.deepStrictEqual(c.lookup(ev('s'), held), { side: 'cross', act: 'move', dx: 0, dy: 1 });
});

test('controls: Shift cannot change a non-letter key (] stays ] when Shift turns it into })', () => {
  const c = createControls(null);
  c.setDevice('circle', 'keyboard');
  assert.deepStrictEqual(c.lookup({ key: '}', code: 'BracketRight' }), { side: 'circle', act: 'zoomIn' });
});

test('controls: only one side can have the mouse; choosing it flips the other to keyboard', () => {
  const c = createControls(null);
  c.setDevice('cross', 'mouse');
  assert.strictEqual(c.device('cross'), 'mouse');
  assert.strictEqual(c.device('circle'), 'keyboard');
  assert.strictEqual(c.mouseSide(), 'cross');
  // Cross's keys are kept but inactive; Circle plays with its own set
  assert.strictEqual(c.lookup(ev('w')), null);
  assert.deepStrictEqual(c.lookup(ev('Enter')), { side: 'circle', act: 'place' });
  assert.throws(() => c.setDevice('cross', 'gamepad'));
});

test('controls: mouse buttons - left places, right takes back, for whichever side has the mouse', () => {
  const c = createControls(null);
  assert.deepStrictEqual(c.mouseAction(0), { side: 'circle', act: 'place' });
  assert.deepStrictEqual(c.mouseAction(2), { side: 'circle', act: 'takeBack' });
  assert.strictEqual(c.mouseAction(1), null);
  c.setDevice('cross', 'mouse');
  assert.deepStrictEqual(c.mouseAction(0), { side: 'cross', act: 'place' });
  c.setDevice('cross', 'keyboard');
  assert.strictEqual(c.mouseAction(0), null, 'two keyboard sides: clicks on the board do nothing');
});

test('controls: rebinding a mouse button swaps on conflict; only left/middle/right allowed', () => {
  const c = createControls(null);
  assert.deepStrictEqual(c.bindMouse('takeBack', 1), { ok: true, swapped: null });
  assert.deepStrictEqual(c.mouseAction(1), { side: 'circle', act: 'takeBack' });
  assert.strictEqual(c.mouseAction(2), null);
  assert.deepStrictEqual(c.bindMouse('takeBack', 0), { ok: true, swapped: 'place' });
  assert.deepStrictEqual(c.mouseAction(0), { side: 'circle', act: 'takeBack' });
  assert.deepStrictEqual(c.mouseAction(1), { side: 'circle', act: 'place' });
  assert.strictEqual(c.bindMouse('place', 3).ok, false);
  assert.strictEqual(c.bindMouse('zoomIn', 0).ok, false);
});

test('controls: rebinding a key moves the action to it', () => {
  const c = createControls(null);
  assert.deepStrictEqual(c.bind('cross.takeBack', ev('x')), { ok: true, swapped: null });
  assert.deepStrictEqual(c.lookup(ev('x')), { side: 'cross', act: 'takeBack' });
  assert.strictEqual(c.lookup(ev('z')), null);
  assert.deepStrictEqual(c.bind('global.style', ev('9', 'Digit9')), { ok: true, swapped: null });
  assert.deepStrictEqual(c.lookup(ev('9', 'Digit9')), { global: 'style' });
});

test('controls: a key already in use swaps, across sides and global keys', () => {
  const c = createControls(null);
  // Cross take back onto W: up moves to Z
  assert.deepStrictEqual(c.bind('cross.takeBack', ev('w')), { ok: true, swapped: 'cross.up' });
  assert.deepStrictEqual(c.lookup(ev('w')), { side: 'cross', act: 'takeBack' });
  assert.deepStrictEqual(c.lookup(ev('z')), { side: 'cross', act: 'move', dx: 0, dy: -1 });
  // a global key onto a Circle key, even while Circle is on the mouse
  assert.deepStrictEqual(c.bind('global.mute', ev('ArrowUp')), { ok: true, swapped: 'circle.up' });
  c.setDevice('circle', 'keyboard');
  assert.deepStrictEqual(c.lookup(ev('m')), { side: 'circle', act: 'move', dx: 0, dy: -1 });
  assert.deepStrictEqual(c.lookup(ev('ArrowUp')), { global: 'mute' });
  // binding a slot to its own key changes nothing
  assert.deepStrictEqual(c.bind('cross.place', SPACE), { ok: true, swapped: null });
});

test('controls: Look keys are per side and never shared', () => {
  const c = createControls(null);
  assert.deepStrictEqual(c.bind('circle.look', LSHIFT), { ok: true, swapped: 'cross.look' });
  assert.strictEqual(c.token(LSHIFT), c.binding('circle.look'));
  assert.strictEqual(c.binding('cross.look'), c.token(RSHIFT));
  // any ordinary key can be a Look key
  assert.strictEqual(c.bind('cross.look', ev('/', 'Slash')).ok, true);
  assert.deepStrictEqual(c.lookup(ev('w'), new Set([c.token(ev('/', 'Slash'))])), { side: 'cross', act: 'look', dx: 0, dy: -3 });
});

test('controls: Tab, Esc, Ctrl, Alt, Win and Caps Lock are refused with a reason', () => {
  const c = createControls(null);
  for (const e of [ev('Tab'), ev('Escape'), ev('Control', 'ControlLeft'), ev('Alt', 'AltRight'), ev('Meta', 'MetaLeft'), ev('CapsLock'), ev('Dead', 'Quote')]) {
    const r = c.bind('cross.place', e);
    assert.strictEqual(r.ok, false, e.code);
    assert.ok(r.reason, 'refusal explains why');
  }
  assert.deepStrictEqual(c.lookup(SPACE), { side: 'cross', act: 'place' }, 'refusal leaves the binding');
  assert.strictEqual(c.bind('nobody.place', ev('x')).ok, false);
});

test('controls: Enter may be bound (it also stays Start / Play next game outside play)', () => {
  const c = createControls(null);
  assert.strictEqual(c.bind('cross.place', ev('Enter')).ok, true);
  assert.deepStrictEqual(c.lookup(ev('Enter')), { side: 'cross', act: 'place' });
});

test('controls: labels name keys the way they are printed', () => {
  const c = createControls(null);
  assert.strictEqual(c.label('cross.up'), 'W');
  assert.strictEqual(c.label('cross.place'), 'Space');
  assert.strictEqual(c.label('cross.look'), 'Left Shift');
  assert.strictEqual(c.label('circle.look'), 'Right Shift');
  assert.strictEqual(c.label('circle.up'), '↑');
  assert.strictEqual(c.label('circle.left'), '←');
  assert.strictEqual(c.label('circle.down'), '↓');
  assert.strictEqual(c.label('circle.right'), '→');
  assert.strictEqual(c.label('circle.zoomIn'), ']');
  assert.strictEqual(c.label('circle.centre'), '\\');
  assert.strictEqual(c.label('circle.takeBack'), 'Backspace');
  assert.strictEqual(c.label('global.mute'), 'M');
  assert.strictEqual(c.mouseLabel('place'), 'click');
  assert.strictEqual(c.mouseLabel('takeBack'), 'right-click');
  c.bindMouse('takeBack', 1);
  assert.strictEqual(c.mouseLabel('takeBack'), 'middle-click');
  c.bind('cross.zoomIn', ev('=', 'Equal'));
  assert.strictEqual(c.label('cross.zoomIn'), '=');
  c.bind('cross.zoomOut', ev('1', 'Numpad1'));
  assert.strictEqual(c.label('cross.zoomOut'), 'Num 1');
});

test('controls: changes are kept between visits', () => {
  const s = memStorage();
  const a = createControls(s);
  a.setDevice('cross', 'mouse');
  a.bind('circle.place', ev('p'));
  a.bind('global.help', ev('=', 'Equal'));
  a.bindMouse('place', 1);
  const b = createControls(s);
  assert.strictEqual(b.device('cross'), 'mouse');
  assert.deepStrictEqual(b.lookup(ev('p')), { side: 'circle', act: 'place' });
  assert.deepStrictEqual(b.lookup(ev('+', 'Equal')), { global: 'help' });
  assert.strictEqual(b.label('global.help'), '=');
  assert.deepStrictEqual(b.mouseAction(1), { side: 'cross', act: 'place' });
});

test('controls: corrupt or invalid saved controls fall back to the defaults', () => {
  const bad = [
    'not json',
    JSON.stringify({ v: 1 }),
    JSON.stringify({ v: 1, devices: { cross: 'mouse', circle: 'mouse' } }),
    // two actions on one key
    (() => {
      const s = memStorage();
      createControls(s).bind('cross.place', ev('x'));
      const o = JSON.parse(s.getItem('caro.controls'));
      o.keys['cross.takeBack'] = o.keys['cross.place'];
      return JSON.stringify(o);
    })(),
  ];
  for (const raw of bad) {
    const c = createControls(memStorage({ 'caro.controls': raw }));
    assert.strictEqual(c.device('cross'), 'keyboard', raw);
    assert.deepStrictEqual(c.lookup(SPACE), { side: 'cross', act: 'place' }, raw);
    assert.deepStrictEqual(c.lookup(ev('z')), { side: 'cross', act: 'takeBack' }, raw);
  }
});

test('controls: blocked storage still lets controls change for this visit', () => {
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  const c = createControls(broken);
  assert.strictEqual(c.bind('cross.place', ev('p')).ok, true);
  assert.deepStrictEqual(c.lookup(ev('p')), { side: 'cross', act: 'place' });
});

test('controls: reset brings back every default and saves it', () => {
  const s = memStorage();
  const c = createControls(s);
  c.setDevice('circle', 'keyboard');
  c.bind('cross.place', ev('p'));
  c.bindMouse('place', 2);
  c.reset();
  assert.strictEqual(c.device('circle'), 'mouse');
  assert.deepStrictEqual(c.lookup(SPACE), { side: 'cross', act: 'place' });
  assert.deepStrictEqual(c.mouseAction(0), { side: 'circle', act: 'place' });
  assert.deepStrictEqual(createControls(s).lookup(SPACE), { side: 'cross', act: 'place' });
});

test('controls: listeners hear every change', () => {
  const c = createControls(null);
  let n = 0;
  c.onChange(() => n++);
  c.bind('cross.place', ev('p'));
  c.setDevice('circle', 'keyboard');
  c.bindMouse('place', 1);
  c.reset();
  assert.strictEqual(n, 4);
});
