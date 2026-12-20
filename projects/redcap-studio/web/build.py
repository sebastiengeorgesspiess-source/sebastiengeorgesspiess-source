from pathlib import Path as P
import json,hashlib,base64,zipfile,io,re
import tarfile, sys, shutil, os
os.chdir(P(__file__).resolve().parent)
root = P('dist')
root.mkdir(exist_ok=True)
app = P('../source/app')
assets = json.loads(P('assets.json').read_text('utf8'))
wheels = []
for name, info in assets.items():
 path = P('.cache') / name
 if hashlib.sha256(path.read_bytes()).hexdigest() != info['sha256']:
  raise ValueError('Unexpected dependency: ' + name)
 if name.endswith('.whl'):
  wheels.append(path)
 elif name.endswith('.tgz'):
  archive = path
 else:
  shutil.copyfile(path, root / name)
# Use only the pinned pure Python wheels and the supplied fictional inputs.
sys.path[:0] = [str(p.resolve()) for p in wheels] + ['../source']
import prepare_examples as samples
samples.EXAMPLES = P('.cache')
for name in ('fragebogen.txt', 'template.json'):
 shutil.copyfile(app/'examples'/name, samples.EXAMPLES/name)
lines = (samples.EXAMPLES/'fragebogen.txt').read_text('utf8').splitlines()
samples.word(lines)
samples.pdf(lines)
samples.spreadsheet()
pub=app/'public'
read=lambda p:p.read_text(encoding='utf8')
names=[]
def put(name,data):
 if isinstance(data,str): data=data.encode()
 (root/name).write_bytes(data)
 names.append(name)
 return name
def asset(label,data,ext='js'):
 if isinstance(data,str): data=data.encode()
 return put('full-'+label+'-'+hashlib.sha256(data).hexdigest()[:12]+'.'+ext,data)
def b64(data):return base64.b64encode(data).decode()
def var(name,data):return 'self.'+name+'='+json.dumps(data)+';\n'
pkg=P('.cache/package')
pkg.mkdir(exist_ok=True)
with tarfile.open(archive) as bundle:
 for file in ('pyodide.asm.wasm','pyodide.asm.js','pyodide.js','pyodide-lock.json','python_stdlib.zip'):
  (pkg/file).write_bytes(bundle.extractfile('package/'+file).read())
wasm=(pkg/'pyodide.asm.wasm').read_bytes()
chunks=[asset('engine1',var('chunkA',b64(wasm[:5100000]))),asset('engine2',var('chunkB',b64(wasm[5100000:])))]
buf=io.BytesIO()
with zipfile.ZipFile(buf,'w',zipfile.ZIP_DEFLATED) as z:
 for name in ['pilot.py','ocr.py','quality.py','blocks.py','batch.py','profile_rules.py','grid.py','schedule.py','protocol.py','headers.json','library.json']:
  s=read(app/name)
  if name=='ocr.py':s=s.split('def read_scan')[0].replace('import subprocess,shutil,re','import re')
  z.writestr(name,s)
 for wh in wheels:
  with zipfile.ZipFile(wh) as src:
   for n in src.namelist():
    if not n.endswith('/'):z.writestr(n,src.read(n))
process=read(app/'server.py').split("    state = json.loads(raw.decode('utf-8'))")[1].split('class Application')[0]
boot=read(P('bridge.py')).replace('    #PROCESS',"    state = json.loads(raw.decode('utf-8'))"+process)
compile(boot,'bridge','exec')
chunks.append(asset('modules',var('stdlib',b64((pkg/'python_stdlib.zip').read_bytes()))+var('lock',read(pkg/'pyodide-lock.json'))+var('sources',b64(buf.getvalue()))+var('bootstrap',boot)))
for name in ['pyodide.js','pyodide.asm.js']:chunks.append(asset(name.split('.')[0]+('asm' if 'asm' in name else ''),(pkg/name).read_bytes()))
worker=asset('worker',read(P('worker.js')).replace('ASSETS',','.join(map(json.dumps,chunks))))
ocr=asset('ocr',read(P('ocr-worker.js')).replace('const text=api.GetUTF8Text().trim();','const tsv=api.GetTSVText(0);').replace('ok:true,text','ok:true,tsv'))
examples={k:b64((samples.EXAMPLES/k).read_bytes()) for k in ['fragebogen.pdf','vorlage.xlsx','fragebogen.docx','fragebogen.txt']}
bridge=asset('bridge',var('studioSamples',examples)+read(P('bridge.js')).replace("href='./?lang='", "href='https://sebastienspiess.ch/redcap-studio/bausteine/?lang='").replace('WORKER',worker).replace('OCRFILE',ocr))
html=read(pub/'index.html')
html=re.sub(r'<meta name="pilot-token"[^>]*>',"""<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'">""",html)
html=html.replace('__MODE__','local').replace('__BADGE__','Web 0.3.2').replace('href="/"','href="https://sebastienspiess.ch/redcap-studio/bausteine/"').replace('<script src="/language.js"',f'<script defer src="{bridge}"></script><script src="/language.js"')
html=html.replace('href="/examples/','data-example="').replace('>Excel-Vorlage</a>','>Excel-Vorlage</a><a data-example="fragebogen.docx">Word</a>')
html=html.replace('</header>','''</header><aside class="web-notice"><a href="https://sebastienspiess.ch/redcap-studio/bausteine/" id="quick-link">← <span lang="de">Schnellversion</span><span lang="en">Quick editor</span></a><strong role="status" id="engine-state"></strong><span lang="de">Nur leere Vorlagen verwenden. Keine Patientendaten.</span><span lang="en">Use blank forms only. No patient data.</span><a href="studio-credits.html" target="_blank" rel="noopener">© Software</a></aside>''')

html=html.replace('PDF-Scans werden auf dem internen Server gelesen.', 'Scans werden in diesem Browser gelesen. Die Sprache der Oberfläche bestimmt die OCR-Sprache.').replace('Vorlage hochladen,','Vorlage lokal öffnen,').replace('Uploadfeld','Ablagefeld')
import html as htm
translations={}
for line in read(P('translation')).splitlines():
 key,value=line.split('|')
 key=key.replace('PDF-Scans werden','Scans werden')
 for t in re.findall(r'>([^<>]+)<',html):
  t=htm.unescape(t.strip())
  if t.startswith(key):translations[t]=value

for name in re.findall(r'src="/([a-z-]+).js"',html):
 s=read(pub/(name+'.js'))
 if name=='language':s=s.replace(" let lang='de';"," Object.assign(words,"+json.dumps(translations)+");\n let lang='de';")
 if name=='app':
  s=re.sub('^const sessionToken=.*$','',s,flags=re.M)
  s=re.sub('^async function request.*$','const request=studioWeb.call;',s,flags=re.M)
  s=s.replace("fetch('/examples/fragebogen.txt')","Promise.resolve(new Response(Uint8Array.from(atob(studioSamples['fragebogen.txt']),c=>c.charCodeAt(0))))")
 if name=='builder':s=s.replace("fetch('/api/library')","studioWeb.call('/api/library')")
 if name=='guide':s=s.replace("sessionToken==='browser-only'","false")
 html=html.replace('src="/'+name+'.js"','src="'+asset(name,s)+'"')
css=read(pub/'style.css')+read(P('full.css'))
html=html.replace('href="/style.css"','href="'+asset('style',css,'css')+'"')
put('studio-credits.html',read(P('credits.html')).replace('../LICENSE.txt','https://sebastienspiess.ch/redcap-studio/LICENSE.txt'))
html=re.sub(r'<section id="document-tip".*?</section>', '<section id="document-tip" hidden></section>',html)
if '__SESSION_TOKEN__' in html or "connect-src 'none'" not in html:
 raise RuntimeError('Unexpected HTML template')
put('studio.html',html.replace('</head>', '<link rel="icon" href="data:,"></head>'))
print('Built dist/studio.html')
