const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const data = JSON.parse(read('regions/mauritius/data/outlook.json'));
test('import totals reconcile in all periods', () => {
  const a = data.latest.trade_deficit;
  assert.equal(a.imports - a.exports, a.value);
  const c = data.comparison;
  assert.deepEqual(c.imports_mur_mn.map((v,i) => v - c.exports_mur_mn[i]), c.deficit_mur_mn);
  assert.equal(Math.round(1000 * (c.arrivals[1] / c.arrivals[0] - 1)), 34);
});
test('pathways share a baseline', () => {
  const source = read('regions/mauritius/island-v4.js').match(/function v4Index.*$/m)[0];
  const calc = vm.runInNewContext(source + ';v4Index', {V4:data});
  for (const p of data.pathways) {
    assert.equal(calc(p,data.scenario_method.base_year),100);
    assert.ok(Number.isFinite(calc(p,2050)));
  }
});
