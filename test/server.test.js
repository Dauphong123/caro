const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { startServer } = require('../server/server.js');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'caro-server-'));

// A WebSocket client (Node's built-in) that queues every message it receives.
async function connect(port) {
  const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
  const inbox = [];
  const waiters = [];
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    const w = waiters.shift();
    if (w) w(msg);
    else inbox.push(msg);
  };
  await new Promise((ok, fail) => {
    ws.onopen = ok;
    ws.onerror = fail;
  });
  return {
    send: (m) => ws.send(JSON.stringify(m)),
    sendRaw: (text) => ws.send(text),
    next: () => (inbox.length ? Promise.resolve(inbox.shift()) : new Promise((ok) => waiters.push(ok))),
    pending: () => inbox.length,
    close: () => ws.close(),
  };
}

async function withServer(fn, dataDir = tmp()) {
  const srv = await startServer({ port: 0, dataDir });
  try {
    await fn(srv, dataDir);
  } finally {
    await srv.close();
  }
}

const settle = () => new Promise((r) => setTimeout(r, 50));

test('server: serves the page and files under src/', () =>
  withServer(async ({ port }) => {
    const page = await fetch(`http://127.0.0.1:${port}/`);
    assert.strictEqual(page.status, 200);
    assert.match(page.headers.get('content-type'), /text\/html/);
    assert.match(await page.text(), /src\/ui\.js/);
    const js = await fetch(`http://127.0.0.1:${port}/src/game.js`);
    assert.strictEqual(js.status, 200);
    assert.match(js.headers.get('content-type'), /javascript/);
  }));

test('server: refuses files outside the page and src/', () =>
  withServer(async ({ port }) => {
    for (const p of ['/package.json', '/server/store.js', '/src/../package.json', '/src/%2e%2e/package.json', '/src/..%5cpackage.json', '/data/current.json', '/src/nope.js']) {
      const r = await fetch(`http://127.0.0.1:${port}${p}`);
      assert.strictEqual(r.status, 404, p);
    }
  }));

test('server: a new connection gets the current state', () =>
  withServer(async ({ port }) => {
    const c = await connect(port);
    const m = await c.next();
    assert.strictEqual(m.type, 'state');
    assert.match(m.id, /^[a-f0-9]{12}$/);
    assert.strictEqual(m.game.turn, 'cross');
    assert.deepStrictEqual(m.game.moves, []);
    assert.strictEqual(m.event, null);
    c.close();
  }));

test('server: a legal place goes to every connected page', () =>
  withServer(async ({ port }) => {
    const a = await connect(port);
    const b = await connect(port);
    await a.next();
    await b.next();
    a.send({ type: 'place', side: 'cross', x: 2, y: -1 });
    for (const c of [a, b]) {
      const m = await c.next();
      assert.strictEqual(m.type, 'state');
      assert.deepStrictEqual(m.game.moves, [{ x: 2, y: -1, side: 'cross' }]);
      assert.strictEqual(m.game.turn, 'circle');
      assert.deepStrictEqual(m.game.lastMove, { x: 2, y: -1, side: 'cross' });
      assert.deepStrictEqual(m.event, { type: 'place', side: 'cross', x: 2, y: -1 });
    }
    a.close();
    b.close();
  }));

test('server: a refused move gets an error sent only to the sender', () =>
  withServer(async ({ port }) => {
    const a = await connect(port);
    const b = await connect(port);
    await a.next();
    await b.next();
    a.send({ type: 'place', side: 'circle', x: 0, y: 0 });
    assert.deepStrictEqual(await a.next(), { type: 'error', reason: 'not-your-turn' });
    a.send({ type: 'place', side: 'cross', x: 0, y: 0 });
    await a.next();
    await b.next();
    a.send({ type: 'place', side: 'circle', x: 0, y: 0 });
    assert.deepStrictEqual(await a.next(), { type: 'error', reason: 'occupied' });
    a.send({ type: 'takeBack', side: 'circle' });
    assert.deepStrictEqual(await a.next(), { type: 'error', reason: 'cannot-take-back' });
    await settle();
    assert.strictEqual(b.pending(), 0);
    a.close();
    b.close();
  }));

test('server: malformed and unknown messages are refused', () =>
  withServer(async ({ port }) => {
    const a = await connect(port);
    await a.next();
    const bads = [
      { type: 'explode' },
      { type: 'place', side: 'cross', x: 'a', y: 0 },
      { type: 'place', side: 'cross', x: 1.5, y: 0 },
      { type: 'place', side: 'nobody', x: 0, y: 0 },
      { type: 'takeBack' },
    ];
    for (const bad of bads) {
      a.send(bad);
      assert.deepStrictEqual(await a.next(), { type: 'error', reason: 'bad-message' }, JSON.stringify(bad));
    }
    a.sendRaw('{not json');
    assert.deepStrictEqual(await a.next(), { type: 'error', reason: 'bad-message' });
    a.close();
  }));

test('server: take back, restart, next game and reset score', () =>
  withServer(async ({ port }) => {
    const a = await connect(port);
    await a.next();
    a.send({ type: 'place', side: 'cross', x: 0, y: 0 });
    await a.next();
    a.send({ type: 'takeBack', side: 'cross' });
    let m = await a.next();
    assert.deepStrictEqual(m.game.moves, []);
    assert.strictEqual(m.game.turn, 'cross');
    assert.deepStrictEqual(m.event, { type: 'takeBack', side: 'cross' });

    // cross wins on row 0
    const win = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0]];
    win.forEach(([x, y], i) => a.send({ type: 'place', side: i % 2 ? 'circle' : 'cross', x, y }));
    for (let i = 0; i < win.length; i++) m = await a.next();
    assert.strictEqual(m.game.winner, 'cross');
    assert.strictEqual(m.game.winCells.length, 5);
    assert.deepStrictEqual(m.game.score, { cross: 1, circle: 0 });

    a.send({ type: 'place', side: 'circle', x: 9, y: 9 });
    assert.deepStrictEqual(await a.next(), { type: 'error', reason: 'game-over' });

    a.send({ type: 'nextGame' });
    m = await a.next();
    assert.strictEqual(m.game.winner, null);
    assert.strictEqual(m.game.turn, 'circle');
    assert.deepStrictEqual(m.game.moves, []);
    assert.deepStrictEqual(m.game.score, { cross: 1, circle: 0 });
    assert.deepStrictEqual(m.event, { type: 'nextGame' });

    a.send({ type: 'place', side: 'circle', x: 5, y: 5 });
    await a.next();
    a.send({ type: 'restart' });
    m = await a.next();
    assert.deepStrictEqual(m.game.moves, []);
    assert.strictEqual(m.game.turn, 'circle');
    assert.deepStrictEqual(m.event, { type: 'restart' });

    a.send({ type: 'resetScore' });
    m = await a.next();
    assert.deepStrictEqual(m.game.score, { cross: 0, circle: 0 });
    assert.strictEqual(m.game.firstMover, 'cross');
    assert.strictEqual(m.game.turn, 'cross');
    assert.deepStrictEqual(m.event, { type: 'resetScore' });
    a.close();
  }));

test('server: the current game survives a server restart', async () => {
  const dir = tmp();
  let id;
  await withServer(async ({ port }) => {
    const a = await connect(port);
    id = (await a.next()).id;
    a.send({ type: 'place', side: 'cross', x: 7, y: 7 });
    await a.next();
    a.close();
  }, dir);
  await withServer(async ({ port }) => {
    const a = await connect(port);
    const m = await a.next();
    assert.strictEqual(m.id, id);
    assert.deepStrictEqual(m.game.moves, [{ x: 7, y: 7, side: 'cross' }]);
    assert.strictEqual(m.game.turn, 'circle');
    a.close();
  }, dir);
});

test('server: WebSocket upgrades on other paths are refused', () =>
  withServer(async ({ port }) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/elsewhere`);
    await new Promise((ok) => {
      ws.onerror = ok;
      ws.onopen = () => assert.fail('should not open');
    });
  }));

test('server: WebSocket from another site, or a garbage Origin, is refused', () =>
  withServer(async ({ port }) => {
    const WS = require('ws');
    for (const origin of ['http://evil.example', 'null']) {
      const ws = new WS(`ws://127.0.0.1:${port}/ws`, { origin });
      await new Promise((ok) => {
        ws.on('error', ok);
        ws.on('open', () => assert.fail('should not open for ' + origin));
      });
    }
    // and the server is still up
    assert.strictEqual((await fetch(`http://127.0.0.1:${port}/`)).status, 200);
  }));
