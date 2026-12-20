"""Offline OCR fallback. No temporary documents and no remote API."""
import subprocess,shutil,re

class Scan(str):
    """Keep word geometry only until draft creation."""
    def __new__(cls, tsv):
        lines={}
        for record in tsv.splitlines():
            cells=record.split('\t',11)
            if len(cells)!=12 or cells[0]!='5' or not cells[11].strip():continue
            x,_,width,height=map(int,cells[6:10])
            lines.setdefault(tuple(cells[1:5]),[]).append((cells[11].strip(),x+width/2,height))
        result=super().__new__(cls,'\n'.join(' '.join(w[0] for w in line) for line in lines.values()))
        result.lines=list(lines.values())
        return result

def scale(lines):
    """Use the positions of a regularly spaced marker row, never its glyph order as a score."""
    for i in range(1,min(5,len(lines))):
        markers=lines[i]
        if not 3<=len(markers)<=10:continue
        digits=all(re.fullmatch(r'[0-9]{1,3}',w[0]) for w in markers)
        if not digits and (not any(re.search(r'[\[\]|{}□☐]|^[LlU]',w[0]) for w in markers)
                           or any(len(w[0])>3 for w in markers)):continue
        xs=[w[1] for w in markers]
        step=(xs[-1]-xs[0])/(len(xs)-1)
        if step<60 or any(abs(x-xs[0]-n*step)>.18*step for n,x in enumerate(xs)):continue
        cols=[[] for x in xs]
        for line in lines[:i]:
            for text,x,h in line:
                if text=='.' and h<6:continue
                n=min(range(len(xs)),key=lambda k:abs(xs[k]-x))
                if abs(xs[n]-x)>.49*step or '|' in text:return
                cols[n].append(text)
        labels=[re.sub(r'\b([Uu])berhaupt\b',lambda m: 'Überhaupt' if m[1]=='U' else 'überhaupt',' '.join(c)) for c in cols]
        if not all(any(ch.isalpha() for ch in label) for label in labels):return
        codes=[w[0] for w in markers] if digits else ['']*len(xs)
        return i+1,codes,labels

def read_scan(raw,page):
    if not all(shutil.which(k) for k in ("pdftoppm","tesseract")):return ""
    def run(cmd,data):
        return subprocess.run(cmd,input=data,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,
                              timeout=5,check=True).stdout
    try:
        pixels=run(["pdftoppm","-f",str(page),"-l",str(page),"-singlefile","-scale-to","2400","-gray","-"],raw)
        def parse(mode):
            return Scan(run(["tesseract","stdin","stdout","-l","deu+eng","--psm",mode,"tsv"],pixels).decode("utf8"))
        text=parse("6")
        return text if len(text)>=12 else max((text,parse("11")),key=len)
    except (OSError,subprocess.SubprocessError,UnicodeError):
        return ""
