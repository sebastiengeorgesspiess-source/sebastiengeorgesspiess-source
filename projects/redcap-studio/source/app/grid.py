"""Detect numbered, horizontal PDF scales. Never infer a numerical score."""
import re

def split_columns(page):
    # Track explicit wide gaps within a text operator. Keep other text intact.
    gaps=[]
    def visit(op,args,cm,tm):
        if op!=b"TJ" or not args:return
        parts=[b""]
        for a in args[0]:
            if isinstance(a,bytes):parts[-1]+=a
            elif isinstance(a,(int,float)) and a<-900:parts.append(b"")
        if len(parts)>1:
            for p in parts[1:]:
                w=p.decode("cp1252","replace").strip()
                if w:gaps.append((round(tm[5]),w))
    runs=[]
    def text(t,cm,tm,font,size):
        if t.strip():runs.append((tm[4],round(tm[5]),t.strip()))
    plain=page.extract_text(visitor_operand_before=visit,visitor_text=text) or ""
    return plain,runs,gaps

def identify(lines,runs,gaps):
    blocks=[]
    for i,s in enumerate(lines):
        if not re.match(r"^\d+[.)]\s+",s):continue
        end=next((j for j in range(i,min(i+6,len(lines))) if lines[j].endswith("?")),None)
        if end is None:continue
        for j in range(end+2,min(end+20,len(lines)-1)):
            if not re.fullmatch(r"[\ue000-\uf8ff\s▼□☐]+",lines[j]):continue
            codes=lines[j+1].split()
            if not (2<=len(codes)<=10 and all(c.isdecimal() for c in codes) and len(set(codes))==len(codes)):break
            if any(re.match(r"^\d+[.)]\s+",t) for t in lines[end+1:j]):break
            blocks.append((i,end,j,codes))
            break
    # Match each text band to its own code row. Reject uncertain matches.
    def clean(t):return re.sub(r"\s","",t)
    result=[]
    for start,end,j,codes in blocks:
        candidates=[]
        for k,(x,y,t) in enumerate(runs):
            if t!=codes[0]:continue
            pts=runs[k:k+len(codes)]
            if [r[2] for r in pts]!=codes or any(r[1]!=y for r in pts):continue
            top=k
            while top and not runs[top-1][2].endswith("?"):top-=1
            band=[r for r in runs[top:k] if not re.fullmatch(r"[\ue000-\uf8ff\s▼□☐]+",r[2])]
            if clean("".join(r[2] for r in band))!=clean("".join(lines[end+1:j])):continue
            candidates.append((pts,band))
        if len(candidates)!=1:continue
        pts,band=candidates[0]
        step=(pts[-1][0]-pts[0][0])/(len(pts)-1)
        if step<=0:continue
        cols=[[] for c in codes]
        if len(band)==1 and len(band[0][2].split())==len(codes):
            cols=[[w] for w in band[0][2].split()]
        else:
            for x,y,t in band:
                idx=round((x-pts[0][0]+step*.45)/step)
                for gy,w in gaps:
                    if abs(gy-y)<=4 and t.rfind(w)>0:
                        at=t.rfind(w);t=t[:at]+"\t"+t[at:]
                for n,part in enumerate(t.split("\t")):
                    if not 0<=idx+n<len(cols):break
                    cols[idx+n].append(part.strip())
        labels=[" ".join(c).strip() for c in cols]
        if not all(labels) or sorted(clean("".join(labels)))!=sorted(clean("".join(lines[end+1:j]))):continue
        result.append((start,end,j,codes,labels))
    return result
