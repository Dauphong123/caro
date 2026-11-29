// Styles: the page's switchable looks, and the choice kept between visits in a Storage-like object.
(function (root) {
  const KEY = 'caro.theme';
  const THEMES = [
    { id: 'enamel', label: 'Enamel' },
    { id: 'notebook', label: 'Notebook' },
    { id: 'clean', label: 'Clean' },
    { id: 'stools', label: 'Tea stools' },
  ];

  const byId = (id) => THEMES.find((t) => t.id === id) || null;

  function createTheme(storage) {
    let saved = null;
    try {
      saved = storage ? storage.getItem(KEY) : null;
    } catch (e) {
      saved = null;
    }
    let current = byId(saved) || THEMES[0];

    function save() {
      try {
        if (storage) storage.setItem(KEY, current.id);
      } catch (e) {
        /* storage blocked: the Style still changes for this visit */
      }
    }

    return {
      get current() {
        return current;
      },
      set(id) {
        const t = byId(id);
        if (!t) return null;
        current = t;
        save();
        return current;
      },
      next() {
        current = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
        save();
        return current;
      },
    };
  }

  const api = { createTheme, THEMES };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Caro = Object.assign(root.Caro || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
