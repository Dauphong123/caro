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

test('ui switches Style with the Style button and the bound Style key (T by default)', () => {
  const ui = fs.readFileSync(path.join(__dirname, '..', 'src', 'ui.js'), 'utf8');
  assert.match(ui, /createTheme\(/);
  assert.match(ui, /a\.global === 'style'/);
  assert.doesNotMatch(ui, /k === 't'/, 'no hard-coded T: the key comes from the Controls');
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

test('page has a Take back button for each side that shows its key', () => {
  const cross = html.match(/<button[^>]*id="crossTakeBack"[^>]*>([\s\S]*?)<\/button>/);
  const circle = html.match(/<button[^>]*id="circleTakeBack"[^>]*>([\s\S]*?)<\/button>/);
  assert.ok(cross, 'missing #crossTakeBack button');
  assert.ok(circle, 'missing #circleTakeBack button');
  assert.match(cross[1], /Take back/);
  assert.match(cross[1], /<kbd>Z<\/kbd>/);
  assert.match(circle[1], /Take back/);
  assert.match(circle[1], /right-click/i);
});

test('Take back buttons start disabled (nothing to take back on an empty board)', () => {
  assert.match(html, /<button[^>]*id="crossTakeBack"[^>]*\bdisabled\b/);
  assert.match(html, /<button[^>]*id="circleTakeBack"[^>]*\bdisabled\b/);
});

test('Take back buttons sit with their side, under the score', () => {
  const score = html.match(/<div class="score"[\s\S]*?<div class="turn/)[0];
  assert.match(score, /id="crossSide"[\s\S]*id="crossTakeBack"[\s\S]*id="circleSide"[\s\S]*id="circleTakeBack"/);
});

test('ui lights each Take back button only when that side may take back, and wires the clicks', () => {
  const ui = fs.readFileSync(path.join(__dirname, '..', 'src', 'ui.js'), 'utf8');
  assert.match(ui, /\$\('crossTakeBack'\)\.disabled = !game\.canTakeBack\('cross'\)/);
  assert.match(ui, /\$\('circleTakeBack'\)\.disabled = !game\.canTakeBack\('circle'\)/);
  assert.match(ui, /onClick\('crossTakeBack', \(\) => takeBack\('cross'\)\)/);
  assert.match(ui, /onClick\('circleTakeBack', \(\) => takeBack\('circle'\)\)/);
});

test('Controls panel lists the WASD-cluster keys for Cross and no arrows, Backspace or Enter', () => {
  const help = html.match(/<section class="help" id="help">([\s\S]*?)<\/section>/)[1];
  const cross = help.match(/<h2 class="cross">[\s\S]*?<\/ul>/)[0];
  for (const k of ['W', 'A', 'S', 'D', 'Space', 'Z', 'Q', 'E', 'C', 'Left Shift']) assert.match(cross, new RegExp(`<kbd>${k}</kbd>`), `Controls miss ${k}`);
  assert.match(cross, /look around/i);
  assert.doesNotMatch(cross, /[←↑↓→]|Arrow|Backspace|Enter|<kbd>\+<\/kbd>|<kbd>−<\/kbd>/);
});

test('opening page tells Cross the new keys and how to look around', () => {
  const who = html.match(/<div class="who-side cross">([\s\S]*?)<\/div>/)[1];
  assert.doesNotMatch(who, /Arrows/);
  assert.match(who, /WASD/);
  assert.match(who, /Hold Left Shift to look around/);
});

test('README controls table documents the new Cross keys', () => {
  const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
  const table = readme.match(/## Controls([\s\S]*?)##/)[1];
  assert.doesNotMatch(table, /Arrows|Backspace|`\+`/);
  assert.match(table, /\| Take back \| Z /);
  assert.match(table, /Shift/);
  assert.match(table, /`Q` \/ `E`/);
  assert.match(table, /Take back button/);
});

test('GLOSSARY defines Look around', () => {
  const g = fs.readFileSync(path.join(__dirname, '..', 'GLOSSARY.md'), 'utf8');
  assert.match(g, /\*\*Look around\*\*:/);
});

// ---------- F004: Keys panel ----------

const panel = () => {
  const m = html.match(/<aside class="board-panel keys-panel" id="keysPanel"[^>]*>([\s\S]*?)<\/aside>/);
  assert.ok(m, 'missing #keysPanel aside');
  return m;
};

test('toolbar has a Keys button that opens the Keys panel', () => {
  const tools = html.match(/<div class="tools">([\s\S]*?)<\/div>/)[1];
  assert.match(tools, /<button id="keysBtn" aria-pressed="false"[^>]*>Keys<\/button>/);
  assert.match(panel()[0], /\bhidden\b/, 'panel starts hidden');
});

test('Keys panel has a device choice, a key list per side, shared keys, a note and Reset', () => {
  const body = panel()[1];
  for (const side of ['cross', 'circle']) {
    const sec = body.match(new RegExp(`<section class="keys-side ${side}" data-side="${side}">([\\s\\S]*?)</section>`));
    assert.ok(sec, `missing ${side} section`);
    assert.match(sec[1], /role="radiogroup"/);
    assert.match(sec[1], /data-device="keyboard"[^>]*>Keyboard</);
    assert.match(sec[1], /data-device="mouse"[^>]*>Mouse</);
    assert.match(sec[1], new RegExp(`<ul class="bindings" id="${side}Keys"></ul>`));
    assert.match(sec[1], new RegExp(`<ul class="bindings" id="${side}Mouse"></ul>`));
  }
  assert.match(body, /<ul class="bindings" id="globalKeys"><\/ul>/);
  assert.match(body, /id="keysNote" role="status"/);
  assert.match(body, /<button id="keysReset"[^>]*>Reset to defaults<\/button>/);
});

test('page keeps the Keys panel ids the scripts use', () => {
  for (const id of ['keysBtn', 'keysPanel', 'crossKeys', 'circleKeys', 'crossMouse', 'circleMouse', 'globalKeys', 'keysNote', 'keysReset'])
    assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
});

test('ui builds the Keys panel from the Controls and rebinds with the next key, Esc cancels', () => {
  const ui = fs.readFileSync(path.join(__dirname, '..', 'src', 'ui.js'), 'utf8');
  assert.match(ui, /function renderKeys/);
  assert.match(ui, /controls\.bind\(/);
  assert.match(ui, /controls\.bindMouse\(/);
  assert.match(ui, /controls\.setDevice\(/);
  assert.match(ui, /controls\.reset\(\)/);
  assert.match(ui, /k === 'Escape'/);
  assert.match(ui, /onClick\('keysBtn'/);
});

// ---------- F004: every key label comes from the Controls ----------

test('ui draws every key label from the Controls and redraws them on each change', () => {
  const ui = fs.readFileSync(path.join(__dirname, '..', 'src', 'ui.js'), 'utf8');
  assert.match(ui, /function renderLabels/);
  assert.match(ui, /controls\.onChange\(\(\) => \{[\s\S]*?renderLabels\(\)/);
  for (const spot of ['crossTakeBack', 'circleTakeBack', 'muteBtn', 'helpBtn', 'styleBtn', 'who-side', 'data-help'])
    assert.ok(ui.includes(spot), `renderLabels misses ${spot}`);
  assert.doesNotMatch(ui, /plays with the mouse\.|plays with the keyboard\./, 'no fixed device in hints');
});

test('Controls panel has a column per side that the ui can fill', () => {
  assert.match(html, /<section class="help" id="help">\s*<div data-help="cross">/);
  assert.match(html, /<div data-help="circle">/);
});

test('GLOSSARY: Cross and Circle are pieces; Keyboard/Mouse Player are roles by device; Controls defined', () => {
  const g = fs.readFileSync(path.join(__dirname, '..', 'GLOSSARY.md'), 'utf8');
  assert.doesNotMatch(g, /Always belongs to the (Keyboard|Mouse) Player/);
  assert.match(g, /\*\*Controls\*\*:/);
  assert.match(g, /\*\*Look key\*\*:/);
});

test('PRODUCT and README describe choosing devices and the Keys panel', () => {
  const p = fs.readFileSync(path.join(__dirname, '..', 'PRODUCT.md'), 'utf8');
  assert.doesNotMatch(p, /Cross plays only with the keyboard/);
  assert.match(p, /Keys panel/);
  const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
  assert.match(readme, /## Changing keys and devices/);
  assert.match(readme, /Keyboard \+ Keyboard/);
});

// --- F005: the page talks to the Server ---

test('page loads net.js before ui.js', () => {
  const net = html.indexOf('<script src="src/net.js">');
  assert.ok(net > 0, 'net.js not loaded');
  assert.ok(net < html.indexOf('<script src="src/ui.js">'), 'net.js must load before ui.js');
});

test('ui sends moves to the Server instead of changing the game itself', () => {
  const ui = fs.readFileSync(path.join(__dirname, '..', 'src', 'ui.js'), 'utf8');
  assert.match(ui, /createConnection\(/);
  assert.match(ui, /createGame\(\{ from: /, 'the page rebuilds its game from the state the Server sends');
  for (const call of ['game.place(', 'game.takeBack(', 'game.restart(', 'game.nextGame(', 'game.resetScore(']) {
    assert.ok(!ui.includes(call), `ui still calls ${call}`);
  }
  assert.match(ui, /Disconnected, reconnecting/);
});

test('README says how to start the Server and play', () => {
  const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
  assert.match(readme, /npm install/);
  assert.match(readme, /npm start/);
  assert.match(readme, /localhost:3000/);
  assert.doesNotMatch(readme, /Double-click `index\.html`/);
  assert.match(readme, /server\/server\.js/);
  assert.match(readme, /src\/net\.js/);
});

test('GLOSSARY defines Server and Current game', () => {
  const g = fs.readFileSync(path.join(__dirname, '..', 'GLOSSARY.md'), 'utf8');
  assert.match(g, /\*\*Server\*\*:/);
  assert.match(g, /\*\*Current game\*\*:/);
});

test('PRODUCT no longer promises a double-click single file', () => {
  const p = fs.readFileSync(path.join(__dirname, '..', 'PRODUCT.md'), 'utf8');
  assert.doesNotMatch(p, /double-clicking `index\.html`/);
  assert.match(p, /npm start/);
});
