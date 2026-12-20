const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
test('Zurich month boundary and canonical organisation names', () => {
  const js = read('assets/swiss-orbit-5.js');
  const month = vm.runInNewContext(js.match(/function month26.*$/m)[0]+';month26');
  assert.equal(month(Date.parse('2026-03-31T22:30:00Z')/1000),'2026-04');
  const key = vm.runInNewContext(js.match(/const orgKey=.*$/m)[0]+';orgKey');
  assert.equal(key(' Zürich '),key('ZÜRICH'.normalize('NFD')));
});
