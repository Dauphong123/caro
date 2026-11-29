// Controls: which device each side plays with (at most one side on the mouse), the keys bound to every
// keyboard action, the shared keys, and the mouse buttons; kept between visits in a Storage-like object.
// Keys are stored as tokens: a letter by the letter printed on it (e.key, lower case), so Z is Z on
// QWERTY and QWERTZ alike; Left/Right Shift and every other key by position (e.code), so holding Shift
// cannot turn ] into } and break a binding.
(function (root) {
  const KEY = 'caro.controls';
  const LOOK_STEP = 3; // squares the View slides per look-around press
  const SIDES = ['cross', 'circle'];
  const SIDE_ACTIONS = ['up', 'left', 'down', 'right', 'place', 'takeBack', 'zoomIn', 'zoomOut', 'centre', 'look'];
  const GLOBAL_ACTIONS = ['mute', 'help', 'style'];
  const MOUSE_ACTIONS = ['place', 'takeBack'];
  const DIRS = { up: [0, -1], left: [-1, 0], down: [0, 1], right: [1, 0] };
  const SLOTS = [
    ...SIDES.flatMap((s) => SIDE_ACTIONS.map((a) => s + '.' + a)),
    ...GLOBAL_ACTIONS.map((a) => 'global.' + a),
  ];

  const DEFAULT_KEYS = {
    'cross.up': 'w', 'cross.left': 'a', 'cross.down': 's', 'cross.right': 'd',
    'cross.place': 'Space', 'cross.takeBack': 'z', 'cross.zoomIn': 'e', 'cross.zoomOut': 'q',
    'cross.centre': 'c', 'cross.look': 'ShiftLeft',
    'circle.up': 'ArrowUp', 'circle.left': 'ArrowLeft', 'circle.down': 'ArrowDown', 'circle.right': 'ArrowRight',
    'circle.place': 'Enter', 'circle.takeBack': 'Backspace', 'circle.zoomIn': 'BracketRight',
    'circle.zoomOut': 'BracketLeft', 'circle.centre': 'Backslash', 'circle.look': 'ShiftRight',
    'global.mute': 'm', 'global.help': 'h', 'global.style': 't',
  };
  const DEFAULT_DEVICES = { cross: 'keyboard', circle: 'mouse' };
  const DEFAULT_MOUSE = { place: 0, takeBack: 2 }; // MouseEvent.button: 0 left, 1 middle, 2 right
  const MOUSE_LABELS = ['click', 'middle-click', 'right-click'];

  const LABELS = {
    Space: 'Space', ArrowUp: '↑', ArrowLeft: '←', ArrowDown: '↓', ArrowRight: '→',
    ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift',
    BracketLeft: '[', BracketRight: ']', Backslash: '\\', Slash: '/', Equal: '=', Minus: '-',
    Comma: ',', Period: '.', Semicolon: ';', Quote: "'", Backquote: '`',
    NumpadAdd: 'Num +', NumpadSubtract: 'Num -', NumpadMultiply: 'Num *', NumpadDivide: 'Num /',
    NumpadDecimal: 'Num .', NumpadEnter: 'Num Enter',
  };

  // Keys that may never be bound, and why.
  function refusal(e) {
    const k = e.key || '';
    const code = e.code || '';
    if (k === 'Tab') return 'Tab moves between buttons, so it cannot be bound.';
    if (k === 'Escape') return 'Esc cancels, so it cannot be bound.';
    if (/^(Control|Alt|AltGraph|Meta|OS|Super|Hyper)$/.test(k) || /^(Control|Alt|Meta|OS)/.test(code))
      return 'Ctrl, Alt and Win belong to the browser and Windows, so they cannot be bound.';
    if (/^(CapsLock|NumLock|ScrollLock|Fn|FnLock|Dead|Unidentified|Process|ContextMenu)$/.test(k))
      return 'That key cannot be bound.';
    if (k === 'Shift' && !/^Shift(Left|Right)$/.test(code)) return 'That key cannot be bound.';
    return null;
  }

  // The token for a key event, or null for a key that cannot be bound.
  function token(e) {
    if (!e || refusal(e)) return null;
    const k = e.key || '';
    if (/^Shift(Left|Right)$/.test(e.code || '')) return e.code;
    if (k.length === 1 && k.toLowerCase() !== k.toUpperCase()) return k.toLowerCase();
    return e.code || k || null;
  }

  function validSaved(o) {
    if (!o || o.v !== 1 || typeof o !== 'object') return false;
    const d = o.devices;
    if (!d || !SIDES.every((s) => d[s] === 'keyboard' || d[s] === 'mouse')) return false;
    if (d.cross === 'mouse' && d.circle === 'mouse') return false;
    const keys = o.keys;
    if (!keys || !SLOTS.every((s) => typeof keys[s] === 'string' && keys[s])) return false;
    if (new Set(SLOTS.map((s) => keys[s])).size !== SLOTS.length) return false;
    const m = o.mouse;
    if (!m || !MOUSE_ACTIONS.every((a) => [0, 1, 2].includes(m[a])) || m.place === m.takeBack) return false;
    return true;
  }

  function createControls(storage) {
    let devices, keys, mouse, labels;
    const listeners = [];

    function defaults() {
      devices = { ...DEFAULT_DEVICES };
      keys = { ...DEFAULT_KEYS };
      mouse = { ...DEFAULT_MOUSE };
      labels = {};
    }
    defaults();
    try {
      const o = JSON.parse(storage ? storage.getItem(KEY) : 'null');
      if (validSaved(o)) {
        devices = { cross: o.devices.cross, circle: o.devices.circle };
        keys = Object.fromEntries(SLOTS.map((s) => [s, o.keys[s]]));
        mouse = { place: o.mouse.place, takeBack: o.mouse.takeBack };
        labels = o.labels && typeof o.labels === 'object' ? { ...o.labels } : {};
      }
    } catch (e) {
      defaults();
    }

    function changed() {
      try {
        if (storage) storage.setItem(KEY, JSON.stringify({ v: 1, devices, keys, mouse, labels }));
      } catch (e) {
        /* storage blocked: the change still holds for this visit */
      }
      for (const fn of listeners) fn();
    }

    const slotOf = (t) => SLOTS.find((s) => keys[s] === t) || null;

    function lookup(e, held) {
      const t = token(e);
      if (!t) return null;
      const slot = slotOf(t);
      if (!slot) return null;
      const [owner, act] = slot.split('.');
      if (owner === 'global') return { global: act };
      if (devices[owner] !== 'keyboard' || act === 'look') return null;
      const d = DIRS[act];
      if (!d) return { side: owner, act };
      const looking = !!held && held.has(keys[owner + '.look']);
      const n = looking ? LOOK_STEP : 1;
      return { side: owner, act: looking ? 'look' : 'move', dx: d[0] * n, dy: d[1] * n };
    }

    function bind(slot, e) {
      if (!SLOTS.includes(slot)) return { ok: false, reason: 'No such action.' };
      const why = refusal(e || {});
      const t = token(e);
      if (why || !t) return { ok: false, reason: why || 'That key cannot be bound.' };
      if (e.key && e.key.length === 1 && !LABELS[t]) labels[t] = e.key.toUpperCase();
      const other = slotOf(t);
      if (other === slot) return { ok: true, swapped: null };
      if (other) keys[other] = keys[slot];
      keys[slot] = t;
      changed();
      return { ok: true, swapped: other };
    }

    function bindMouse(act, button) {
      if (!MOUSE_ACTIONS.includes(act) || ![0, 1, 2].includes(button)) return { ok: false, reason: 'Use left, middle or right click.' };
      const other = MOUSE_ACTIONS.find((a) => a !== act && mouse[a] === button) || null;
      if (other) mouse[other] = mouse[act];
      mouse[act] = button;
      changed();
      return { ok: true, swapped: other };
    }

    function setDevice(side, dev) {
      if (!SIDES.includes(side) || (dev !== 'keyboard' && dev !== 'mouse')) throw new Error('bad device ' + side + '/' + dev);
      devices[side] = dev;
      if (dev === 'mouse') devices[side === 'cross' ? 'circle' : 'cross'] = 'keyboard';
      changed();
    }

    function label(slot) {
      const t = keys[slot];
      if (!t) return '';
      if (LABELS[t]) return LABELS[t];
      if (t.length === 1) return t.toUpperCase();
      let m = /^Digit(\d)$/.exec(t);
      if (m) return m[1];
      m = /^Numpad(\d)$/.exec(t);
      if (m) return 'Num ' + m[1];
      if (labels[t]) return labels[t];
      return t.replace(/^Key/, '');
    }

    const mouseSide = () => SIDES.find((s) => devices[s] === 'mouse') || null;

    return {
      token,
      lookup,
      bind,
      bindMouse,
      setDevice,
      label,
      device: (side) => devices[side],
      mouseSide,
      binding: (slot) => keys[slot] || null,
      mouseButton: (act) => mouse[act],
      mouseLabel: (act) => MOUSE_LABELS[mouse[act]],
      mouseAction(button) {
        const side = mouseSide();
        const act = MOUSE_ACTIONS.find((a) => mouse[a] === button);
        return side && act ? { side, act } : null;
      },
      reset() {
        defaults();
        changed();
      },
      onChange(fn) {
        listeners.push(fn);
      },
    };
  }

  const api = { createControls, LOOK_STEP, SIDE_ACTIONS, GLOBAL_ACTIONS, MOUSE_ACTIONS };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Caro = Object.assign(root.Caro || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
