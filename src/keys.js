// Cross's keyboard map. Every action sits in the cluster around WASD. Keys are matched by the
// letter printed on them (KeyboardEvent.key), so Z is the key labelled Z on QWERTY and QWERTZ alike.
(function (root) {
  const LOOK_STEP = 3; // squares the View slides per Shift+WASD press

  const DIRS = { w: [0, -1], a: [-1, 0], s: [0, 1], d: [1, 0] };
  const SINGLE = { ' ': 'place', z: 'takeBack', e: 'zoomIn', q: 'zoomOut', c: 'centre' };

  // The Cross action for a key (e.key), or null when the key is not one of Cross's.
  // Letters match in either case, so Shift and Caps Lock do not change them.
  function crossAction(key, shift) {
    const k = key.length === 1 ? key.toLowerCase() : key;
    const d = Object.hasOwn(DIRS, k) && DIRS[k];
    if (d) {
      const n = shift ? LOOK_STEP : 1;
      return { act: shift ? 'look' : 'move', dx: d[0] * n, dy: d[1] * n };
    }
    return Object.hasOwn(SINGLE, k) ? { act: SINGLE[k] } : null;
  }

  const api = { crossAction, LOOK_STEP };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Caro = Object.assign(root.Caro || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
