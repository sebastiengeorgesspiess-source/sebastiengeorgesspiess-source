const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
test('orthographic projection distinguishes front and back', () => {
  const js = read('assets/zeitglobus-v3.js');
  const source = js.slice(js.indexOf('function proj('),js.indexOf('function line('));
  const project = vm.runInNewContext(source + ';proj', {ca:1,sa:0,cb:1,sb:0,X:0,Y:0,R:1});
  assert.equal(project([1,0,0])[2],1);
  assert.equal(project([-1,0,0])[2],-1);
  assert.equal(project([0,1,0])[0],1);
});
