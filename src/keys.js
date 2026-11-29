// Cross's keyboard map. Every action sits in the cluster around WASD; keys are matched by
// physical position (KeyboardEvent.code) so the cluster stays put on any keyboard layout.
(function (root) {
  const LOOK_STEP = 3; // squares the View slides per Shift+WASD press

  const DIRS = { KeyW: [0, -1], KeyA: [-1, 0], KeyS: [0, 1], KeyD: [1, 0] };
  const SINGLE = { Space: 'place', KeyZ: 'takeBack', KeyE: 'zoomIn', KeyQ: 'zoomOut', KeyC: 'centre' };

  // The Cross action for a physical key, or null when the key is not one of Cross's.
  function crossAction(code, shift) {
    const d = DIRS[code];
    if (d) {
      const n = shift ? LOOK_STEP : 1;
      return { act: shift ? 'look' : 'move', dx: d[0] * n, dy: d[1] * n };
    }
    return SINGLE[code] ? { act: SINGLE[code] } : null;
  }

  const api = { crossAction, LOOK_STEP };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Caro = Object.assign(root.Caro || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
