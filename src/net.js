// Net: the page's WebSocket link to the Server. Sends requests, hands back state and refusals, reconnects on a drop.
(function (root) {
  const RETRY_MS = 2000;

  // wss:// when the page came over https://, so the link is encrypted whenever the page is.
  function socketUrl(loc) {
    return (loc.protocol === 'https:' ? 'wss:' : 'ws:') + '//' + loc.host + '/ws';
  }

  function createConnection(opts) {
    const WS = opts.WebSocket || root.WebSocket;
    const later = opts.setTimeout || root.setTimeout.bind(root);
    const onState = opts.onState || function () {};
    const onError = opts.onError || function () {};
    const onStatus = opts.onStatus || function () {};
    let ws = null;

    const conn = {
      connected: false,
      place: (side, x, y) => send({ type: 'place', side, x, y }),
      takeBack: (side) => send({ type: 'takeBack', side }),
      restart: () => send({ type: 'restart' }),
      nextGame: () => send({ type: 'nextGame' }),
      resetScore: () => send({ type: 'resetScore' }),
    };

    // Returns false (and sends nothing) while disconnected.
    function send(msg) {
      if (!conn.connected) return false;
      ws.send(JSON.stringify(msg));
      return true;
    }

    function open() {
      ws = new WS(opts.url);
      ws.onopen = () => {
        conn.connected = true;
        onStatus(true);
      };
      ws.onmessage = (e) => {
        let msg;
        try {
          msg = JSON.parse(e.data);
        } catch {
          return;
        }
        if (msg && msg.type === 'state') onState(msg);
        else if (msg && msg.type === 'error') onError(msg.reason);
      };
      ws.onclose = () => {
        if (conn.connected) {
          conn.connected = false;
          onStatus(false);
        }
        later(open, RETRY_MS);
      };
    }
    open();
    return conn;
  }

  const api = { createConnection, socketUrl };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Caro = Object.assign(root.Caro || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
