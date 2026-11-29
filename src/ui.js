// Page wiring: drawing, keyboard and mouse input (whichever side plays with each), banner, Scoreboard panel.
(function () {
  const C = window.Caro;
  const $ = (id) => document.getElementById(id);

  const storage = (() => {
    try {
      localStorage.setItem('caro.probe', '1');
      localStorage.removeItem('caro.probe');
      return localStorage;
    } catch (e) {
      return null;
    }
  })();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Board colours and piece style come from the active Style's CSS tokens.
  const INK = { cross: '', circle: '' };
  let RULE = '';
  let PAPER = '';
  let MARK = '';
  let HAND = false;
  let TEXTURE = null;
  function readTokens() {
    const css = getComputedStyle(document.documentElement);
    const v = (name) => css.getPropertyValue(name).trim();
    INK.cross = v('--cross');
    INK.circle = v('--circle');
    RULE = v('--grid');
    PAPER = v('--board');
    MARK = v('--mark');
    HAND = v('--piece') === 'hand';
    TEXTURE = v('--texture') === 'brushed' ? brushed(PAPER) : null;
  }
  // Fine vertical streaks of brushed aluminium, as a repeating fill.
  function brushed(base) {
    const c = document.createElement('canvas');
    c.width = 7;
    c.height = 1;
    const g = c.getContext('2d');
    g.fillStyle = base;
    g.fillRect(0, 0, 7, 1);
    g.fillStyle = 'rgba(255,255,255,.14)';
    g.fillRect(1, 0, 1, 1);
    g.fillStyle = 'rgba(0,0,0,.05)';
    g.fillRect(4, 0, 2, 1);
    return c;
  }
  const theme = C.createTheme(storage);
  const asked = new URLSearchParams(location.search).get('style');
  if (asked) theme.set(asked);
  document.documentElement.dataset.theme = theme.current.id;
  readTokens();
  const FOLLOW_MARGIN = 120;
  const DRAW_MS = 180;

  const controls = C.createControls(storage);
  const SIDES = ['cross', 'circle'];
  const NAME = { cross: 'Cross', circle: 'Circle' };
  const sound = C.createSound(storage);
  const scoreboard = C.createScoreboard(storage);
  // The Server owns the game; this is a read-only copy rebuilt from each state it sends.
  let game = C.createGame();
  const DOWN = 'Disconnected, reconnecting…';
  const net = C.createConnection({
    url: C.socketUrl(location),
    onState: receive,
    onError: refused,
    onStatus: (up) => (up ? hideHint() : hint(DOWN, true)),
  });

  function receive(s) {
    const before = game;
    game = C.createGame({ from: s.game });
    const ev = s.event;
    if (!ev) {
      // first state after (re)connecting: show it as it is, no sounds
      $('banner').hidden = !game.winner;
      if (game.winner) showBanner();
      afterTurnChange();
    } else if (ev.type === 'place') placed(ev.side, ev.x, ev.y);
    else if (ev.type === 'takeBack') {
      sound.takeBack();
      afterTurnChange();
    } else {
      // restart, nextGame, resetScore
      $('banner').hidden = true;
      afterTurnChange();
    }
    if (ev && game.winner && !before.winner) won(game.winner);
  }

  function won(side) {
    scoreboard.recordWin(side);
    sound.win();
    setTimeout(showBanner, reduceMotion ? 0 : DRAW_MS + 150);
    renderScoreboard();
    renderStatus();
  }

  function refused(reason) {
    if (reason === 'occupied') return hint('That square is taken.');
    if (reason === 'not-your-turn') return wrongTurn();
    if (reason === 'cannot-take-back') return hint('That move cannot be taken back now.');
    if (reason === 'game-over') return hint('The game is over. Start the next one.');
    hint('The server refused that.');
  }

  // Sends a request; says so if the link to the Server is down.
  function ask(sent) {
    if (!sent) hint(DOWN);
  }
  const placeAt = (side, x, y) => (game.board.get(x, y) ? hint('That square is taken.') : ask(net.place(side, x, y)));

  const canvas = $('board');
  const ctx = canvas.getContext('2d');
  const view = C.createView({ width: innerWidth, height: innerHeight, cell: 40 });
  // each keyboard side's aiming square
  const cursors = { cross: { x: 0, y: 0 }, circle: { x: 0, y: 0 } };
  let ink = null; // the piece currently being drawn: {x, y, start}

  // ---------- drawing ----------

  // Deterministic wobble per cell so each piece looks hand-drawn but never jitters.
  function rand(x, y, i) {
    let h = (x * 374761393 + y * 668265263 + i * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295 - 0.5;
  }

  function stroke(ax, ay, bx, by, cx, cy, t) {
    if (t <= 0) return;
    // partial quadratic curve up to t
    const qx = (u) => (1 - u) * (1 - u) * ax + 2 * (1 - u) * u * cx + u * u * bx;
    const qy = (u) => (1 - u) * (1 - u) * ay + 2 * (1 - u) * u * cy + u * u * by;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    const steps = 14;
    for (let i = 1; i <= steps; i++) ctx.lineTo(qx((i / steps) * t), qy((i / steps) * t));
    ctx.stroke();
  }

  function drawPiece(x, y, side, t) {
    const s = view.cell;
    const p = view.cellToScreen(x, y);
    const mx = p.x + s / 2;
    const my = p.y + s / 2;
    const r = s * 0.32;
    const j = (i) => (HAND ? rand(x, y, i) * s * 0.07 : 0);
    ctx.strokeStyle = INK[side];
    ctx.lineWidth = Math.max(2, s * (HAND ? 0.085 : 0.1));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (!HAND) {
      // clean strokes: two straight bars, or one even ring drawn as a sweep
      const k = r * 0.86;
      if (side === 'cross') {
        stroke(mx - k, my - k, mx + k, my + k, mx, my, Math.min(1, t * 2));
        stroke(mx + k, my - k, mx - k, my + k, mx, my, Math.max(0, t * 2 - 1));
      } else {
        ctx.beginPath();
        ctx.arc(mx, my, r * 0.92, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * t);
        ctx.stroke();
      }
      return;
    }
    if (side === 'cross') {
      stroke(mx - r + j(1), my - r + j(2), mx + r + j(3), my + r + j(4), mx + j(5), my + j(6), Math.min(1, t * 2));
      stroke(mx + r + j(7), my - r + j(8), mx - r + j(9), my + r + j(10), mx + j(11), my + j(12), Math.max(0, t * 2 - 1));
    } else {
      const start = rand(x, y, 13) * Math.PI * 2;
      const span = (Math.PI * 2 + 0.35) * t;
      const steps = 48;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = start + (span * i) / steps;
        const rr = r * (1 + 0.06 * Math.sin(a * 2 + rand(x, y, 14) * 6) + (0.04 * i) / steps);
        const px = mx + Math.cos(a) * rr * 1.04;
        const py = my + Math.sin(a) * rr * 0.96;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }

  function draw(now) {
    const w = view.width;
    const h = view.height;
    ctx.fillStyle = TEXTURE ? ctx.createPattern(TEXTURE, 'repeat') : PAPER;
    ctx.fillRect(0, 0, w, h);

    // grid
    const r = view.visibleCells();
    ctx.strokeStyle = RULE;
    // exactly one device pixel wide, snapped to the device grid at any zoom or display scale
    const dpr = window.devicePixelRatio || 1;
    const snap = (v) => (Math.round(v * dpr) + 0.5) / dpr;
    ctx.lineWidth = 1 / dpr;
    ctx.beginPath();
    for (let x = r.x0; x <= r.x1 + 1; x++) {
      const sx = snap(view.cellToScreen(x, 0).x);
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, h);
    }
    for (let y = r.y0; y <= r.y1 + 1; y++) {
      const sy = snap(view.cellToScreen(0, y).y);
      ctx.moveTo(0, sy);
      ctx.lineTo(w, sy);
    }
    ctx.stroke();

    // the winning Five, struck through in the winner's colour
    if (game.winCells && game.winCells.length) {
      const a = view.cellToScreen(game.winCells[0].x, game.winCells[0].y);
      const last = game.winCells[game.winCells.length - 1];
      const b = view.cellToScreen(last.x, last.y);
      const s = view.cell;
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = INK[game.winner];
      ctx.lineWidth = s * 0.62;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x + s / 2, a.y + s / 2);
      ctx.lineTo(b.x + s / 2, b.y + s / 2);
      ctx.stroke();
      ctx.restore();
    }

    // pieces
    let animating = false;
    for (const pc of game.board.pieces()) {
      if (pc.x < r.x0 - 1 || pc.x > r.x1 + 1 || pc.y < r.y0 - 1 || pc.y > r.y1 + 1) continue;
      let t = 1;
      if (ink && ink.x === pc.x && ink.y === pc.y) {
        t = Math.min(1, (now - ink.start) / DRAW_MS);
        if (t < 1) animating = true;
        else ink = null;
      }
      drawPiece(pc.x, pc.y, pc.side, t);
    }

    // last move ringed, so both players can find it at a glance
    if (game.lastMove && !game.winner) {
      const lp = view.cellToScreen(game.lastMove.x, game.lastMove.y);
      ctx.save();
      ctx.strokeStyle = MARK;
      ctx.lineWidth = 1.5;
      roundRect(lp.x + 2.5, lp.y + 2.5, view.cell - 4, view.cell - 4, Math.min(6, view.cell * 0.15));
      ctx.stroke();
      ctx.restore();
    }

    // each keyboard side's aiming square, in its colour (always shown so it can aim; faint off its Turn)
    for (const side of SIDES) {
      if (controls.device(side) !== 'keyboard') continue;
      const cp = view.cellToScreen(cursors[side].x, cursors[side].y);
      const active = game.turn === side && !game.winner;
      ctx.save();
      ctx.globalAlpha = active ? 1 : 0.35;
      ctx.strokeStyle = INK[side];
      ctx.lineWidth = 2;
      ctx.setLineDash(active ? [] : [5, 4]);
      roundRect(cp.x + 3, cp.y + 3, view.cell - 5, view.cell - 5, Math.min(6, view.cell * 0.15));
      ctx.stroke();
      ctx.restore();
    }

    if (animating) requestAnimationFrame(draw);
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  let queued = false;
  function redraw() {
    if (queued) return;
    queued = true;
    requestAnimationFrame((t) => {
      queued = false;
      draw(t);
    });
  }

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    view.resize(innerWidth, innerHeight);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }

  // ---------- status, hint, banner, scoreboard ----------

  function renderStatus() {
    $('crossScore').textContent = game.score.cross;
    $('circleScore').textContent = game.score.circle;
    $('crossSide').classList.toggle('on', !game.winner && game.turn === 'cross');
    $('circleSide').classList.toggle('on', !game.winner && game.turn === 'circle');
    $('crossTakeBack').disabled = !game.canTakeBack('cross');
    $('circleTakeBack').disabled = !game.canTakeBack('circle');
    const side = game.winner || game.turn;
    const note = $('turnNote');
    note.textContent = (side === 'cross' ? 'Cross' : 'Circle') + (game.winner ? ' wins' : ' to move');
    note.className = 'turn ' + side;
  }

  let hintTimer = 0;
  // `stay` keeps it up (until hideHint), for the lost link to the Server.
  function hint(text, stay) {
    const el = $('hint');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(hintTimer);
    if (!stay) hintTimer = setTimeout(() => el.classList.remove('show'), 1600);
    sound.nope();
  }
  function hideHint() {
    clearTimeout(hintTimer);
    $('hint').classList.remove('show');
  }
  const wrongTurn = () => hint("It's " + NAME[game.turn] + "'s turn. " + NAME[game.turn] + ' plays with the ' + controls.device(game.turn) + '.');

  function showBanner() {
    if (!game.winner) return;
    const name = game.winner === 'cross' ? 'Cross' : 'Circle';
    const loser = game.winner === 'cross' ? 'Circle' : 'Cross';
    const title = $('bannerTitle');
    title.textContent = name + ' wins';
    title.className = game.winner;
    $('bannerNote').textContent = loser + ' moves first next game.';
    $('banner').hidden = false;
  }

  function nextGame() {
    ask(net.nextGame());
  }

  function renderScoreboard() {
    const t = scoreboard.totals();
    $('totCross').textContent = 'Cross ' + t.cross;
    $('totCircle').textContent = t.circle + ' Circle';
    $('totSessions').textContent = t.sessions === 1 ? '1 session' : t.sessions + ' sessions';
    const list = $('sessionList');
    list.textContent = '';
    for (const s of scoreboard.sessions) {
      const li = document.createElement('li');
      if (s === scoreboard.current) li.className = 'now';
      const time = document.createElement('time');
      const d = new Date(s.started);
      time.dateTime = s.started;
      time.textContent = isNaN(d) ? 'Unknown date' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
      const score = document.createElement('span');
      score.innerHTML = '<span class="cross"></span> – <span class="circle"></span>';
      score.children[0].textContent = s.cross || 0;
      score.children[1].textContent = s.circle || 0;
      li.append(time, score);
      list.append(li);
    }
    $('emptyNote').hidden = scoreboard.sessions.length > 0;
    $('clearBtn').hidden = scoreboard.sessions.length === 0;
  }

  function afterTurnChange() {
    const c = cursors[game.turn];
    if (controls.device(game.turn) === 'keyboard') view.follow(c.x, c.y, FOLLOW_MARGIN);
    renderStatus();
    redraw();
  }

  function placed(side, x, y) {
    ink = reduceMotion ? null : { x, y, start: performance.now() };
    sound.place(side);
    afterTurnChange();
    if (ink) requestAnimationFrame(draw);
  }

  // ---------- keyboard: every side that plays with it ----------

  const held = new Set(); // tokens of the keys held down, for each side's Look key
  window.addEventListener('keyup', (e) => held.delete(controls.token(e)));
  window.addEventListener('blur', () => held.clear());
  const isLookKey = (t) => SIDES.some((s) => controls.device(s) === 'keyboard' && controls.binding(s + '.look') === t);

  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (waiting) return takeKey(e);
    // Enter/Space on a focused Keys panel button press that button, not the game
    if ((k === 'Enter' || k === ' ') && document.activeElement && $('keysPanel').contains(document.activeElement)) return;
    if (k === 'Escape' && !$('keysPanel').hidden) return showKeys(false);
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = controls.token(e);
    if (t) held.add(t);
    if (t && isLookKey(t)) e.preventDefault();
    const a = controls.lookup(e, held);

    // the opening page takes only Enter or a Place key (start) and the Style key; Tab still moves between its buttons
    if (!$('opening').hidden) {
      if (a && a.global === 'style') applyTheme(theme.next());
      else if ((k === 'Enter' || (a && a.act === 'place')) && !(document.activeElement instanceof HTMLButtonElement)) {
        e.preventDefault();
        closeOpening();
      }
      return;
    }

    if (game.winner && k === 'Enter') {
      e.preventDefault();
      return nextGame();
    }
    // shared keys work whatever the Turn
    if (a && a.global) {
      e.preventDefault();
      if (a.global === 'mute') return toggleMute();
      if (a.global === 'help') return toggleHelp();
      return applyTheme(theme.next());
    }

    if (game.winner) {
      if (a && a.act === 'place') {
        e.preventDefault();
        nextGame();
      }
      return;
    }

    if (!a) return;
    e.preventDefault();
    const side = a.side;
    if (a.act === 'takeBack') return takeBack(side);
    const cursor = cursors[side];
    if (game.turn !== side) {
      // off its Turn a side may still aim, but only the side to move places or moves the View
      if (a.act !== 'move') return wrongTurn();
      cursor.x += a.dx;
      cursor.y += a.dy;
      return redraw();
    }

    if (a.act === 'move') {
      cursor.x += a.dx;
      cursor.y += a.dy;
      view.follow(cursor.x, cursor.y, FOLLOW_MARGIN);
    } else if (a.act === 'look') {
      // the aiming square rides along, keeping its spot on the screen
      view.slide(a.dx, a.dy);
      cursor.x += a.dx;
      cursor.y += a.dy;
    } else if (a.act === 'place') {
      return placeAt(side, cursor.x, cursor.y);
    } else if (a.act === 'zoomIn') {
      view.zoomAt(1.2, view.width / 2, view.height / 2);
      view.follow(cursor.x, cursor.y, FOLLOW_MARGIN);
    } else if (a.act === 'zoomOut') {
      view.zoomAt(1 / 1.2, view.width / 2, view.height / 2);
    } else {
      const target = game.lastMove || cursor;
      view.centreOn(target.x, target.y);
      view.follow(cursor.x, cursor.y, FOLLOW_MARGIN);
    }
    redraw();
  });

  // Take back `side`'s last move, or explain why it cannot be taken back.
  function takeBack(side) {
    if (game.winner) return;
    const rival = side === 'cross' ? 'Circle' : 'Cross';
    if (game.canTakeBack(side)) ask(net.takeBack(side));
    else if (game.turn === side) hint('You can take back only your own last move, before ' + rival + ' replies.');
    else hint(rival + ' has already replied, so that move stays.');
  }

  // ---------- mouse: the side that plays with it ----------

  let press = null; // {x, y, button, dragging}
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button > 2) return;
    if (e.button === 1) e.preventDefault(); // no autoscroll on middle-click
    press = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, button: e.button, dragging: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('mousedown', (e) => {
    if (e.button === 1) e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!press) return;
    if (!press.dragging && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 5) press.dragging = true;
    const side = controls.mouseSide();
    if (press.dragging && side && game.turn === side && !game.winner) {
      view.panBy(e.clientX - press.lastX, e.clientY - press.lastY);
      canvas.classList.add('grabbing');
      redraw();
    }
    press.lastX = e.clientX;
    press.lastY = e.clientY;
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!press) return;
    const { dragging: wasDrag, button } = press;
    press = null;
    canvas.classList.remove('grabbing');
    const side = controls.mouseSide();
    if (!side || game.winner) return;
    const a = controls.mouseAction(button);
    if (a && a.act === 'takeBack' && !wasDrag) return takeBack(side);
    if (!a && !wasDrag) return;
    if (game.turn !== side) return wrongTurn();
    if (wasDrag) return;
    const c = view.screenToCell(e.clientX, e.clientY);
    placeAt(side, c.x, c.y);
  });
  canvas.addEventListener('pointercancel', () => {
    press = null;
    canvas.classList.remove('grabbing');
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  let wheelHinted = 0;
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const side = controls.mouseSide();
      if (!side) return;
      if (game.turn !== side || game.winner) {
        if (!game.winner && performance.now() - wheelHinted > 2000) {
          wheelHinted = performance.now();
          wrongTurn();
        }
        return;
      }
      view.zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
      redraw();
    },
    { passive: false }
  );

  // ---------- buttons ----------

  function toggleMute() {
    const muted = sound.toggleMute();
    $('muteBtn').textContent = muted ? 'Sound off' : 'Sound on';
    $('muteBtn').setAttribute('aria-pressed', String(muted));
  }
  function toggleHelp() {
    const help = $('help');
    help.hidden = !help.hidden;
    $('helpBtn').setAttribute('aria-pressed', String(!help.hidden));
  }

  function applyTheme(t) {
    document.documentElement.dataset.theme = t.id;
    $('styleBtn').textContent = 'Style: ' + t.label;
    for (const b of $('styleChoices').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.style === t.id));
    readTokens();
    redraw();
  }

  // ---------- opening page ----------
  for (const t of C.THEMES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t.label;
    b.dataset.style = t.id;
    b.setAttribute('aria-pressed', String(t.id === theme.current.id));
    b.addEventListener('click', () => applyTheme(theme.set(t.id)));
    $('styleChoices').append(b);
  }
  function closeOpening() {
    $('opening').hidden = true;
    redraw();
  }

  function onClick(id, fn) {
    $(id).addEventListener('click', (e) => {
      fn();
      // drop focus so Space/Enter go to the game, not back into the button
      e.currentTarget.blur();
    });
  }

  onClick('restartBtn', () => {
    if (game.winner) return nextGame();
    ask(net.restart());
  });
  onClick('sessionBtn', () => {
    if (!net.connected) return hint(DOWN);
    scoreboard.endSession();
    net.resetScore();
    renderScoreboard();
  });
  onClick('scoreboardBtn', () => {
    const panel = $('scoreboard');
    panel.hidden = !panel.hidden;
    if (!panel.hidden) showKeys(false);
    $('scoreboardBtn').setAttribute('aria-pressed', String(!panel.hidden));
    renderScoreboard();
  });
  onClick('clearBtn', () => {
    if (!confirm('Clear every saved session from the scoreboard? This cannot be undone.')) return;
    scoreboard.clear();
    renderScoreboard();
  });
  onClick('crossTakeBack', () => takeBack('cross'));
  onClick('circleTakeBack', () => takeBack('circle'));
  onClick('muteBtn', toggleMute);
  onClick('helpBtn', toggleHelp);
  onClick('styleBtn', () => applyTheme(theme.next()));
  onClick('startBtn', closeOpening);
  onClick('nextBtn', nextGame);

  // ---------- Keys panel ----------

  const ACTION_NAMES = {
    up: 'Move up', left: 'Move left', down: 'Move down', right: 'Move right', place: 'Place', takeBack: 'Take back',
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', centre: 'Centre', look: 'Look around (hold)',
    mute: 'Sound on/off', help: 'Show controls', style: 'Next style',
  };
  const BUTTON_NAMES = ['Left', 'Middle', 'Right'];
  const KEYS_NOTE = 'Click an action, then press its new key. Esc cancels.';
  const slotName = (slot) => {
    const [owner, act] = slot.split('.');
    return (owner === 'global' ? '' : NAME[owner] + ' ') + ACTION_NAMES[act];
  };
  let waiting = null; // the slot waiting for its new key
  const keysNote = (text) => ($('keysNote').textContent = text);

  function bindRow(slot) {
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = ACTION_NAMES[slot.split('.')[1]];
    const b = document.createElement('button');
    const on = waiting === slot;
    b.type = 'button';
    b.className = 'bind';
    b.dataset.slot = slot;
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? 'Press a key…' : controls.label(slot);
    b.setAttribute('aria-label', slotName(slot) + ': ' + (on ? 'press a key' : controls.label(slot)));
    li.append(name, b);
    return li;
  }
  function mouseRow(act) {
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = ACTION_NAMES[act];
    const pick = document.createElement('div');
    pick.className = 'pick';
    pick.setAttribute('role', 'radiogroup');
    pick.setAttribute('aria-label', ACTION_NAMES[act] + ' with');
    BUTTON_NAMES.forEach((label, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.dataset.mouse = act;
      b.dataset.button = String(i);
      b.textContent = label;
      b.setAttribute('aria-checked', String(controls.mouseButton(act) === i));
      pick.append(b);
    });
    li.append(name, pick);
    return li;
  }
  // Rebuild the panel from the Controls, keeping focus on the same control.
  function renderKeys() {
    const f = document.activeElement;
    const focusSel = f && $('keysPanel').contains(f) && f.dataset
      ? f.dataset.slot ? `[data-slot="${f.dataset.slot}"]`
        : f.dataset.mouse ? `[data-mouse="${f.dataset.mouse}"][data-button="${f.dataset.button}"]`
        : null
      : null;
    for (const side of SIDES) {
      const kb = controls.device(side) === 'keyboard';
      for (const b of document.querySelectorAll(`[data-side="${side}"] [data-device]`))
        b.setAttribute('aria-checked', String(b.dataset.device === controls.device(side)));
      const keys = $(side + 'Keys');
      const mouse = $(side + 'Mouse');
      keys.hidden = !kb;
      mouse.hidden = kb;
      mouse.classList.add('mouse');
      keys.replaceChildren(...C.SIDE_ACTIONS.map((a) => bindRow(side + '.' + a)));
      const fixed = document.createElement('li');
      fixed.className = 'fixed';
      fixed.textContent = 'Drag to look around, wheel to zoom.';
      mouse.replaceChildren(...C.MOUSE_ACTIONS.map(mouseRow), fixed);
    }
    $('globalKeys').replaceChildren(...C.GLOBAL_ACTIONS.map((a) => bindRow('global.' + a)));
    if (focusSel) {
      const el = document.querySelector(focusSel);
      if (el) el.focus();
    }
  }

  // The key pressed while an action waits for its new key goes only to that action.
  function takeKey(e) {
    e.preventDefault();
    if (e.key === 'Escape') {
      waiting = null;
      keysNote(KEYS_NOTE);
      return renderKeys();
    }
    const slot = waiting;
    const r = controls.bind(slot, e);
    if (!r.ok) return keysNote(r.reason + ' Press another key, or Esc to cancel.');
    waiting = null;
    keysNote(slotName(slot) + ' now uses ' + controls.label(slot) + '.' + (r.swapped ? ' ' + slotName(r.swapped) + ' moved to ' + controls.label(r.swapped) + '.' : ''));
    renderKeys();
  }

  function showKeys(open) {
    $('keysPanel').hidden = !open;
    // sit just under the toolbar, however many rows it wraps into
    const top = document.querySelector('.tools').getBoundingClientRect().bottom + 10;
    $('keysPanel').style.top = top + 'px';
    $('keysPanel').style.maxHeight = 'calc(100vh - ' + (top + 14) + 'px)';
    $('keysBtn').setAttribute('aria-pressed', String(open));
    waiting = null;
    if (open) {
      $('scoreboard').hidden = true;
      $('scoreboardBtn').setAttribute('aria-pressed', 'false');
      keysNote(KEYS_NOTE);
    }
    renderKeys();
  }
  onClick('keysBtn', () => showKeys($('keysPanel').hidden));

  $('keysPanel').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.slot) {
      waiting = waiting === b.dataset.slot ? null : b.dataset.slot;
      keysNote(waiting ? 'Press the new key for ' + slotName(waiting) + '. Esc cancels.' : KEYS_NOTE);
      renderKeys();
    } else if (b.dataset.device) {
      const side = b.closest('[data-side]').dataset.side;
      waiting = null;
      controls.setDevice(side, b.dataset.device);
      const other = side === 'cross' ? 'circle' : 'cross';
      keysNote(NAME[side] + ' plays with the ' + controls.device(side) + ', ' + NAME[other] + ' with the ' + controls.device(other) + '.');
    } else if (b.dataset.mouse) {
      const r = controls.bindMouse(b.dataset.mouse, Number(b.dataset.button));
      keysNote(ACTION_NAMES[b.dataset.mouse] + ' is now ' + controls.mouseLabel(b.dataset.mouse) + '.' + (r.swapped ? ' ' + ACTION_NAMES[r.swapped] + ' moved to ' + controls.mouseLabel(r.swapped) + '.' : ''));
    } else if (b.id === 'keysReset') {
      waiting = null;
      controls.reset();
      keysNote('Every key, button and device is back to its default.');
    }
    // a mouse click leaves the button, so the next key goes to the game (or to the waiting action)
    if (e.detail > 0) b.blur();
  });

  // ---------- key labels: plates, Take back buttons, Controls panel, opening page, tooltips ----------

  const MOVES = ['up', 'left', 'down', 'right'];
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  function kbd(label) {
    const k = document.createElement('kbd');
    k.textContent = label;
    return k;
  }
  function li(...parts) {
    const el = document.createElement('li');
    el.append(...parts);
    return el;
  }
  function renderLabels() {
    for (const side of SIDES) {
      const device = controls.device(side);
      const kb = device === 'keyboard';
      const L = (a) => controls.label(side + '.' + a);
      const moves = () => MOVES.map((a) => kbd(L(a)));
      $(side + 'Side').querySelector('small').textContent = device;
      $(side + 'TakeBack').querySelector('kbd').textContent = kb ? L('takeBack') : controls.mouseLabel('takeBack');

      const col = document.querySelector('[data-help="' + side + '"]');
      col.querySelector('h2').textContent = NAME[side] + ', ' + device;
      col.querySelector('ul').replaceChildren(
        ...(kb
          ? [
              li(...moves(), ' move, ', kbd(L('place')), ' place'),
              li(kbd(L('takeBack')), ' take back your move'),
              li('Hold ', kbd(L('look')), ' + ', ...moves(), ' look around'),
              li(kbd(L('zoomIn')), ' ', kbd(L('zoomOut')), ' zoom in/out, ', kbd(L('centre')), ' centre'),
            ]
          : [
              li(cap(controls.mouseLabel('place')) + ' to place'),
              li(cap(controls.mouseLabel('takeBack')) + ' to take back your move'),
              li('Or click your Take back button'),
              li('Drag to move the board, wheel to zoom'),
            ])
      );

      const who = document.querySelector('.who-side.' + side);
      who.querySelector('h2').textContent = NAME[side] + ' plays with the ' + device;
      const aim = MOVES.map(L);
      const aimText = aim.every((l) => /^\p{L}$/u.test(l)) ? aim.join('') : aim.join(' ');
      who.querySelector('p').textContent = kb
        ? aimText + ' to aim, ' + L('place') + ' to place, ' + L('takeBack') + ' to take back. Hold ' + L('look') + ' to look around.'
        : cap(controls.mouseLabel('place')) + ' a square to place, drag to look around.';
    }
    $('muteBtn').title = controls.label('global.mute');
    $('helpBtn').title = controls.label('global.help');
    $('styleBtn').title = controls.label('global.style') + ': switch to the next style';
  }

  // ---------- start ----------
  if (sound.muted) {
    $('muteBtn').textContent = 'Sound off';
    $('muteBtn').setAttribute('aria-pressed', 'true');
  }
  $('styleBtn').textContent = 'Style: ' + theme.current.label;
  // on a phone the controls card would cover the board: start it closed there, H or Controls opens it
  if (window.matchMedia('(max-width: 700px)').matches) toggleHelp();
  window.addEventListener('resize', resize);
  resize();
  renderStatus();
  renderScoreboard();

  // exposed for debugging in the console
  controls.onChange(() => {
    renderKeys();
    renderLabels();
    afterTurnChange();
  });
  renderKeys();
  renderLabels();
  window.caro = { get game() { return game; }, net, view, scoreboard, cursors, controls };
})();
