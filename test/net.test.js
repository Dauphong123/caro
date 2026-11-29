const test = require('node:test');
const assert = require('node:assert');
const { createConnection, socketUrl } = require('../src/net.js');

// A stand-in for the browser WebSocket: records what is sent, lets the test open, close and message it.
function fakeSockets() {
  const made = [];
  class FakeSocket {
    constructor(url) {
      this.url = url;
      this.sent = [];
      this.readyState = 0;
      made.push(this);
    }
    send(text) {
      this.sent.push(JSON.parse(text));
    }
    close() {
      this.serverClose();
    }
    // test helpers
    serverOpen() {
      this.readyState = 1;
      this.onopen && this.onopen();
    }
    serverSend(msg) {
      this.onmessage && this.onmessage({ data: JSON.stringify(msg) });
    }
    serverClose() {
      this.readyState = 3;
      this.onclose && this.onclose();
    }
  }
  FakeSocket.OPEN = 1;
  return { FakeSocket, made };
}

// A fake clock: timers run only when the test calls tick().
function fakeClock() {
  let timers = [];
  return {
    setTimeout(fn, ms) {
      timers.push({ fn, ms });
      return timers.length;
    },
    tick() {
      const due = timers;
      timers = [];
      due.forEach((t) => t.fn());
      return due.map((t) => t.ms);
    },
  };
}

function setup() {
  const { FakeSocket, made } = fakeSockets();
  const clock = fakeClock();
  const got = { states: [], errors: [], status: [] };
  const conn = createConnection({
    url: 'ws://h/ws',
    WebSocket: FakeSocket,
    setTimeout: clock.setTimeout,
    onState: (s) => got.states.push(s),
    onError: (r) => got.errors.push(r),
    onStatus: (up) => got.status.push(up),
  });
  return { conn, made, clock, got };
}

test('net: ws:// on http pages and wss:// on https pages', () => {
  assert.strictEqual(socketUrl({ protocol: 'http:', host: 'localhost:3000' }), 'ws://localhost:3000/ws');
  assert.strictEqual(socketUrl({ protocol: 'https:', host: 'caro.example' }), 'wss://caro.example/ws');
});

test('net: requests go out as JSON with the right shape', () => {
  const { conn, made } = setup();
  made[0].serverOpen();
  assert.strictEqual(conn.place('cross', 3, -4), true);
  conn.takeBack('circle');
  conn.restart();
  conn.nextGame();
  conn.resetScore();
  assert.deepStrictEqual(made[0].sent, [
    { type: 'place', side: 'cross', x: 3, y: -4 },
    { type: 'takeBack', side: 'circle' },
    { type: 'restart' },
    { type: 'nextGame' },
    { type: 'resetScore' },
  ]);
});

test('net: state and errors from the server reach the page', () => {
  const { made, got } = setup();
  made[0].serverOpen();
  made[0].serverSend({ type: 'state', id: 'abc', game: { turn: 'cross' }, event: null });
  made[0].serverSend({ type: 'error', reason: 'occupied' });
  assert.deepStrictEqual(got.states, [{ type: 'state', id: 'abc', game: { turn: 'cross' }, event: null }]);
  assert.deepStrictEqual(got.errors, ['occupied']);
});

test('net: reports up and down, and reconnects 2 seconds after a drop', () => {
  const { conn, made, clock, got } = setup();
  assert.strictEqual(conn.connected, false);
  made[0].serverOpen();
  assert.strictEqual(conn.connected, true);
  made[0].serverClose();
  assert.strictEqual(conn.connected, false);
  assert.deepStrictEqual(got.status, [true, false]);
  assert.strictEqual(made.length, 1);
  assert.deepStrictEqual(clock.tick(), [2000]);
  assert.strictEqual(made.length, 2);
  made[1].serverOpen();
  assert.deepStrictEqual(got.status, [true, false, true]);
});

test('net: a failed reconnect keeps trying', () => {
  const { made, clock } = setup();
  made[0].serverClose(); // never opened
  clock.tick();
  made[1].serverClose();
  clock.tick();
  assert.strictEqual(made.length, 3);
});

test('net: requests are dropped while disconnected', () => {
  const { conn, made } = setup();
  assert.strictEqual(conn.place('cross', 0, 0), false);
  made[0].serverOpen();
  made[0].serverClose();
  assert.strictEqual(conn.restart(), false);
  assert.deepStrictEqual(made[0].sent, []);
});

test('net: a garbled message from the server is ignored', () => {
  const { made, got } = setup();
  made[0].serverOpen();
  made[0].onmessage({ data: '{oops' });
  made[0].serverSend({ type: 'mystery' });
  assert.deepStrictEqual(got.states, []);
  assert.deepStrictEqual(got.errors, []);
});
