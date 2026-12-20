const fs = require('node:fs');
const {createHash} = require('node:crypto');
const assets = require('./assets.json');

async function get(name, {url, sha256}) {
  const file = '.cache/' + name;
  const digest = data => createHash('sha256').update(data).digest('hex');
  if (fs.existsSync(file) && digest(fs.readFileSync(file)) === sha256) return;
  const res = await fetch(url, {redirect:'error', signal:AbortSignal.timeout(90000)});
  if (!res.ok) throw Error(name + ' HTTP ' + res.status);
  const data = Buffer.from(await res.arrayBuffer());
  if (digest(data) !== sha256) throw Error(name + ' checksum mismatch');
  fs.writeFileSync(file, data);
}
fs.mkdirSync('.cache', {recursive:true});
Promise.all(Object.entries(assets).map(([k,v]) => get(k,v)))
  .then(() => console.log('Dependencies verified'))
  .catch(e => { console.error(e.message); process.exitCode = 1; });
