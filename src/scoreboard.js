// Scoreboard: Sessions and their tallies, kept between visits in a Storage-like object.
(function (root) {
  const KEY = 'caro.scoreboard';

  function load(storage) {
    if (!storage) return [];
    try {
      const parsed = JSON.parse(storage.getItem(KEY) || '[]');
      return Array.isArray(parsed) ? parsed.filter((s) => s && typeof s === 'object') : [];
    } catch (e) {
      return [];
    }
  }

  function createScoreboard(storage, now = () => new Date()) {
    let sessions = load(storage);
    let current = null; // a Session belongs to this visit only once started

    function save() {
      if (storage) {
        try {
          storage.setItem(KEY, JSON.stringify(sessions));
        } catch (e) {
          /* storage full or blocked: keep playing */
        }
      }
    }

    const sb = {
      get sessions() {
        return sessions;
      },
      get current() {
        return current;
      },
      startSession() {
        current = { started: now().toISOString(), cross: 0, circle: 0 };
        sessions.unshift(current);
        save();
        return current;
      },
      // Close this visit's Session; the next win opens a fresh one.
      endSession() {
        current = null;
      },
      recordWin(side) {
        if (!current) sb.startSession();
        current[side] = (current[side] || 0) + 1;
        save();
      },
      totals() {
        return sessions.reduce(
          (t, s) => ({ cross: t.cross + (s.cross || 0), circle: t.circle + (s.circle || 0), sessions: t.sessions + 1 }),
          { cross: 0, circle: 0, sessions: 0 }
        );
      },
      clear() {
        sessions = [];
        current = null;
        if (storage) storage.removeItem(KEY);
      },
    };
    return sb;
  }

  const api = { createScoreboard };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Caro = Object.assign(root.Caro || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
