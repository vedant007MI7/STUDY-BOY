import json,os,re,sys, hashlib
HERE=os.path.dirname(os.path.abspath(__file__))
secs=[];T={}
cur=None;t=None;mode=None;buf=None
def flush():
    global buf,mode
    if mode and buf is not None and t is not None:
        txt='\n'.join(buf).strip('\n')
        if mode=='body': t['body']=txt
        elif mode=='code': t['codes'][t['lang']]=txt
        elif mode=='trap': t['trap']=txt
        elif mode=='iq': t['iq'][-1][1]=txt
        elif mode=='mcq': pass
    buf=None;mode=None
for f in sorted(x for x in os.listdir(HERE) if re.match(r'g\d+\.txt$',x)):
    for ln in open(os.path.join(HERE,f),encoding='utf8').read().split('\n'):
        if mode=='code' and ln!=':end': buf.append(ln); continue
        if ln.startswith('=S '):
            flush(); nm=ln[3:].strip(); ex=[s for s in secs if s['n']==nm]
            if ex: cur=ex[0]
            else: cur=dict(n=nm,t=[]); secs.append(cur)
            t=None; continue
        if ln.startswith('=A '):
            flush(); aid=ln[3:].strip(); assert aid in T,aid; t=T[aid]; mode='after'; buf=None; continue
        if ln.startswith('=T '):
            flush(); p=[x.strip() for x in ln[3:].split('|')]
            assert len(p)>=3,ln
            t=dict(id=p[0],n=p[1],s=p[2],kw=p[3] if len(p)>3 else '',body='',codes={},lang='js',trap='',iq=[],mcq=[],sec=secs.index(cur))
            assert p[0] not in T,p[0]
            T[p[0]]=t; cur['t'].append(p[0]); mode='body'; buf=[]; continue
        if t is None: continue
        if ln.startswith(':code'):
            flush(); t['lang']=(ln[5:].strip() or 'js'); mode='code'; buf=[]; continue
        if ln==':end': flush(); mode='after'; buf=None; continue
        if ln.startswith(':iq '): flush(); t['iq'].append([ln[4:].strip(),'']); mode='iq'; buf=[]; continue
        if ln.startswith(':mcq '): flush(); t['mcq'].append(dict(q=ln[5:].strip(),o=[],a=0)); mode='mcq'; buf=None; continue
        if ln.startswith(':trap'): flush(); mode='trap'; buf=[]; continue
        if mode=='mcq':
            if ln[:2] in('- ','+ '):
                m=t['mcq'][-1]
                if ln[0]=='+': m['a']=len(m['o'])
                m['o'].append(ln[2:].strip())
            continue
        if buf is not None: buf.append(ln)
flush()
for tt in T.values():
    for m in tt['mcq']: assert len(m['o'])>=3 and m['a']<len(m['o']),(tt['id'],m)
# mix the option order so the right answer is not always in the same place ("Both", "Neither"... stay last)
META=re.compile(r'^(both|neither|all of|none of|either)\b',re.I)
for tt in T.values():
    for m in tt['mcq']:
        right=m['o'][m['a']]; assert len(set(m['o']))==len(m['o']),(tt['id'],m)
        m['o']=sorted((o for o in m['o'] if not META.match(o)),key=lambda o:hashlib.md5((m['q']+'|'+o).encode()).hexdigest())+[o for o in m['o'] if META.match(o)]
        m['a']=m['o'].index(right)
gl=[]
for ln in (open(os.path.join(HERE,'glossary.txt'),encoding='utf8') if os.path.exists(os.path.join(HERE,'glossary.txt')) else []):
    if '|' in ln: a,b=ln.rstrip('\n').split('|',1); gl.append([a.strip(),b.strip()])
gl.sort(key=lambda x:x[0].lower())
data=dict(secs=secs,T=T,gl=gl)
js=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
tpl=open(os.path.join(HERE,'template.html'),encoding='utf8').read()
open(os.path.join(HERE,'..','..','apps','cscore.html'),'w',encoding='utf8').write(tpl.replace('/*DATA*/',js))
print('sections',len(secs),'topics',len(T),'code',sum(1 for x in T.values() if x['codes']),'cpp',sum(1 for x in T.values() if 'cpp' in x['codes']),'cs',sum(1 for x in T.values() if 'cs' in x['codes']),'iq',sum(len(x['iq']) for x in T.values()),'mcq',sum(len(x['mcq']) for x in T.values()),'glossary',len(gl),'KB',len(js)//1024)
