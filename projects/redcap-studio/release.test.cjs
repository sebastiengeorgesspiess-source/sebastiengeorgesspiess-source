const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('browser release and mixed-question import', async () => {
  const files = fs.readFileSync(path.join(__dirname, 'SHA256SUMS'), 'utf8').trim().split(/\r?\n/);
  const sandbox = vm.createContext({ fwEnglish: () => true, fwText: value => value });
  const modules = {};
  for (const line of files) {
    const [expected, name] = line.split('  ');
    assert.match(name, /^[a-z-]+032-[a-f0-9]{10}\.(js|css)$/);
    let bytes;
    if (process.env.STUDIO_DIR) {
      bytes = fs.readFileSync(path.join(process.env.STUDIO_DIR, name));
    } else {
      const r = await fetch('https://sebastienspiess.ch/redcap-studio/bausteine/' + name, {redirect:'error'});
      assert.equal(r.status, 200);
      bytes = Buffer.from(await r.arrayBuffer());
    }
    assert.equal(createHash('sha256').update(bytes).digest('hex'), expected, name);
    modules[name.split('-032-')[0]] = bytes.toString('utf8');
  }
  for (const name of ['model', 'study']) vm.runInContext(modules[name], sandbox, {timeout:1000});
  const parse = text => sandbox.StudyTools.mixedBatch({text,form:'baseline'});
  const example = 'date_1\tVisit date\tdate\nreached\tContact made?\tyesno\nminutes\tDuration\tinteger\t0\t180';
  const rows = parse(example).map(item => item.row);
  assert.equal(rows.length,4);
  assert.equal(rows[0][0],'record_id');
  assert.equal(rows[2][3],'yesno');
  assert.equal(rows[3][8],'0');
  assert.equal(rows[3][9],'180');
  assert.throws(() => parse(example+'\nreached\tRepeated field\tyesno'));
  assert.throws(() => parse('q1\tQuestion\tunknown'));
});
