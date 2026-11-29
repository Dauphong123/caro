const test = require('node:test');
const assert = require('node:assert');
const pkg = require('../package.json');

test('smoke: npm test runs node --test', () => {
  assert.match(pkg.scripts.test, /node --test/);
});
