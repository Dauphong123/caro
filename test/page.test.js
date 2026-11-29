// Page checks: index.html carries a token set for every Style and the controls the scripts need.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { THEMES } = require('../src/theme.js');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

// tokens the canvas reads for every Style
const BOARD_TOKENS = ['--board', '--grid', '--cross', '--circle', '--mark', '--piece'];

function block(id) {
  const m = html.match(new RegExp(`\\[data-theme="${id}"\\]\\s*\\{([^}]*)\\}`));
  return m ? m[1] : null;
}

for (const t of THEMES) {
  test(`Style "${t.id}" defines every board token`, () => {
    const body = block(t.id);
    assert.ok(body, `no [data-theme="${t.id}"] block`);
    for (const tok of BOARD_TOKENS) assert.match(body, new RegExp(`${tok}\\s*:`), `${t.id} misses ${tok}`);
  });
}

test('page opens in the default Style', () => {
  assert.match(html, new RegExp(`<html[^>]*data-theme="${THEMES[0].id}"`));
});

test('page loads no remote assets (works offline)', () => {
  assert.doesNotMatch(html, /(src|href)="https?:/);
  assert.doesNotMatch(html, /@import|url\(\s*['"]?https?:/);
});

test('page keeps the ids the scripts use', () => {
  const ids = ['board', 'crossSide', 'circleSide', 'crossScore', 'circleScore', 'restartBtn', 'sessionBtn',
    'scoreboardBtn', 'muteBtn', 'helpBtn', 'help', 'scoreboard', 'banner', 'bannerTitle', 'bannerNote',
    'nextBtn', 'hint', 'sessionList', 'emptyNote', 'clearBtn', 'totCross', 'totCircle', 'totSessions'];
  for (const id of ids) assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
});

test('page has a Style button that names the current Style', () => {
  assert.match(html, /<button id="styleBtn"[^>]*>Style: Enamel<\/button>/);
});

test('ui switches Style with the Style button and the T key', () => {
  const ui = fs.readFileSync(path.join(__dirname, '..', 'src', 'ui.js'), 'utf8');
  assert.match(ui, /createTheme\(/);
  assert.match(ui, /k === 't' \|\| k === 'T'/);
  assert.match(ui, /onClick\('styleBtn'/);
  assert.match(ui, /dataset\.theme/);
});

test('README documents the Style switch', () => {
  const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
  assert.match(readme, /`T`/);
  for (const t of THEMES) assert.ok(readme.includes(t.label), `README misses ${t.label}`);
});

test('page opens on the opening page with a Start button and a Style picker', () => {
  assert.match(html, /<section class="opening" id="opening"/);
  assert.match(html, /<button id="startBtn"[^>]*>Start playing<\/button>/);
  assert.match(html, /id="styleChoices"/);
  assert.match(html, /Cross plays with the keyboard/);
  assert.match(html, /Circle plays with the mouse/);
});

test('ui closes the opening page with Start or Enter and lists every Style on it', () => {
  const ui = fs.readFileSync(path.join(__dirname, '..', 'src', 'ui.js'), 'utf8');
  assert.match(ui, /onClick\('startBtn'/);
  assert.match(ui, /C\.THEMES/);
  assert.match(ui, /function closeOpening/);
});

test('page loads theme.js before ui.js', () => {
  const a = html.indexOf('src/theme.js');
  const b = html.indexOf('src/ui.js');
  assert.ok(a > 0 && a < b);
});
