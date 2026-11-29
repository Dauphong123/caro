// Server: serves the page and owns the Current game. Pages send requests over a WebSocket at /ws;
// after every change the full state goes to every connected page, refusals only to the sender.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { WebSocketServer } = require('ws');
const { openStore } = require('./store.js');

const ROOT = path.join(__dirname, '..');
const SIDES = ['cross', 'circle'];
const SCRIPT = /^\/src\/[A-Za-z0-9_-]+\.js$/; // only plain file names: no dots, slashes or escapes

function serveStatic(req, res) {
  const url = new URL(req.url, 'http://x');
  let file = null;
  if (url.pathname === '/' || url.pathname === '/index.html') file = 'index.html';
  else if (SCRIPT.test(url.pathname)) file = url.pathname.slice(1);
  const type = file && file.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8';
  if (!file || (req.method !== 'GET' && req.method !== 'HEAD')) return notFound(res);
  fs.readFile(path.join(ROOT, file), (err, body) => {
    if (err) return notFound(res);
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : body);
  });
}

function notFound(res) {
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
}

// The state every page draws from: the saved game plus what follows from replaying it.
function stateOf(id, game, event) {
  return {
    type: 'state',
    id,
    game: { ...game.toJSON(), turn: game.turn, winner: game.winner, winCells: game.winCells, lastMove: game.lastMove },
    event,
  };
}

const isInt = (n) => Number.isInteger(n) && Math.abs(n) <= 1e6;

// Applies one request to the game. Returns the event to broadcast, or { error } to send back.
function apply(game, msg) {
  if (!msg || typeof msg !== 'object') return { error: 'bad-message' };
  switch (msg.type) {
    case 'place': {
      const { side, x, y } = msg;
      if (!SIDES.includes(side) || !isInt(x) || !isInt(y)) return { error: 'bad-message' };
      if (game.winner) return { error: 'game-over' };
      if (game.turn !== side) return { error: 'not-your-turn' };
      if (!game.place(side, x, y)) return { error: 'occupied' };
      return { event: { type: 'place', side, x, y } };
    }
    case 'takeBack': {
      if (!SIDES.includes(msg.side)) return { error: 'bad-message' };
      if (!game.takeBack(msg.side)) return { error: 'cannot-take-back' };
      return { event: { type: 'takeBack', side: msg.side } };
    }
    case 'restart':
      game.restart();
      return { event: { type: 'restart' } };
    case 'nextGame':
      game.nextGame();
      return { event: { type: 'nextGame' } };
    case 'resetScore':
      game.resetScore();
      game.firstMover = 'cross';
      game.restart();
      return { event: { type: 'resetScore' } };
    default:
      return { error: 'bad-message' };
  }
}

function startServer({ port = 3000, host, dataDir = path.join(ROOT, 'data') } = {}) {
  const store = openStore(dataDir);
  const { id, game } = store.loadCurrent();

  const server = http.createServer(serveStatic);
  const wss = new WebSocketServer({ noServer: true, maxPayload: 4096 });

  server.on('upgrade', (req, socket, head) => {
    const url = new URL(req.url, 'http://x');
    // Only /ws, and only from a page served by this host (stops other sites driving the game).
    const origin = req.headers.origin;
    let sameOrigin = !origin;
    try {
      sameOrigin = sameOrigin || new URL(origin).host === req.headers.host;
    } catch {
      // a garbage Origin (e.g. "null" from a file:// page) is refused
    }
    if (url.pathname !== '/ws' || !sameOrigin) {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
      return socket.destroy();
    }
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws));
  });

  wss.on('connection', (ws) => {
    ws.send(JSON.stringify(stateOf(id, game, null)));
    ws.on('message', (data) => {
      let msg = null;
      try {
        msg = JSON.parse(String(data));
      } catch {
        // falls through to bad-message
      }
      const r = apply(game, msg);
      if (r.error) return ws.send(JSON.stringify({ type: 'error', reason: r.error }));
      store.save(id, game);
      const out = JSON.stringify(stateOf(id, game, r.event));
      for (const client of wss.clients) if (client.readyState === client.OPEN) client.send(out);
    });
  });

  return new Promise((resolve) => {
    server.listen(port, host, () => {
      resolve({
        port: server.address().port,
        close: () =>
          new Promise((done) => {
            for (const c of wss.clients) c.terminate();
            wss.close();
            server.close(() => done());
          }),
      });
    });
  });
}

module.exports = { startServer, apply };

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  startServer({ port }).then((s) => console.log(`Caro is running at http://localhost:${s.port}`));
}
