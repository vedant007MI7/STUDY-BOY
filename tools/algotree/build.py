import json,re,collections,sys
import os
HERE=os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
LC=os.path.join(HERE,'..','..','apps','localcode.html')
src=open(LC,encoding='utf8').read()
def grab(start):
    i=src.index('{',start); d=0; ins=False; esc=False
    for j in range(i,len(src)):
        c=src[j]
        if ins:
            if esc: esc=False
            elif c=='\\': esc=True
            elif c=='"': ins=False
        else:
            if c=='"': ins=True
            elif c=='{': d+=1
            elif c=='}':
                d-=1
                if d==0: return src[i:j+1]
bank=json.loads(grab(src.index('const BANK')))['items']
# leaves
leaves={};order=[]
for f in ['leaves1.txt','leaves2.txt','leaves3.txt','leaves4.txt']:
    for l in open(f,encoding='utf8'):
        if l.startswith('#') or not l.strip(): continue
        p=l.rstrip('\n').split('|')
        assert len(p)>=6,(f,l[:60])
        i,n,subs,use,idea,time=p[:6]; pit=p[6] if len(p)>6 else ''
        assert i not in leaves,i
        leaves[i]=dict(n=n,subs=subs.split(','),use=use,idea=idea,time=time,pit=pit.strip())
        order.append(i)
# code
code={};cur=None
for l in open('code.txt',encoding='utf8'):
    if l.startswith('@@'): cur=l[2:].strip(); code[cur]=[]
    elif cur: code[cur].append(l.rstrip('\n'))
for k,v in code.items():
    assert k in leaves,k
    leaves[k]['code']='\n'.join(v).strip('\n')
# tree
roots=[];stack=[]
for ln,l in enumerate(open('tree.txt',encoding='utf8'),1):
    if not l.strip(): continue
    ind=(len(l)-len(l.lstrip(' ')))//2
    body=l.strip()
    a=[]
    if '=>' in body:
        body,ls=body.split('=>',1); a=[x.strip() for x in ls.split(',') if x.strip()]
        for x in a: assert x in leaves,(ln,x)
    hint=''
    if '|' in body: body,hint=body.split('|',1)
    node=dict(l=body.strip(),h=hint.strip(),k=[],a=a)
    while len(stack)>ind: stack.pop()
    if ind==0:
        roots.append(node)
    else:
        assert stack and len(stack)==ind,(ln,ind,len(stack))
        stack[-1]['k'].append(node)
    stack.append(node)
def ids(lst,pre):
    for i,n in enumerate(lst,1):
        n['id']=(pre+'.' if pre else '')+str(i); ids(n['k'],n['id'])
ids(roots,'')
# subs
secs={}
subs={}
DM={'Easy':1,'Medium':2,'Hard':3}
for idx,x in enumerate(bank):
    s=x['sec']
    nm=re.sub(r'^#\s*\*\*DSA Section \d+:\s*','',x['sn']); nm=nm.replace('**','').strip()
    secs[s]=nm
    e=subs.setdefault(x['sub'],dict(n=x['sbn'],p=[]))
    e['p'].append([idx,x['t'],x.get('lc') or '',DM.get(x['d'],0)])
# sanity: all subs covered
used=set(s for l in leaves.values() for s in l['subs'])
assert set(subs)<=used, set(subs)-used
for l in leaves.values():
    for s in l['subs']: assert s in subs,s
LAB=json.load(open('labels.json',encoding='utf8'))
lp={}
seen=set()
for idx,x in enumerate(bank):
    k=re.sub(r'\s+',' ',x['t'].strip().lower())
    if k in seen: continue
    seen.add(k)
    ins=LAB['ins'].get(k,'')[:140]
    if len(ins)==140: ins=ins.rsplit(' ',1)[0]+'…'
    for lf in LAB['labels'].get(k,[]):
        assert lf in leaves,lf
        lp.setdefault(lf,[]).append([idx,x['t'],x.get('lc') or '',DM.get(x['d'],0),ins,LAB['src'][k][0]])
for lf in leaves: lp.setdefault(lf,[])
TECH=re.compile(r'\b(heap|stack|dp|dynamic|binary search|bfs|dfs|breadth|depth|window|pointer|hash|map|prefix|suffix|greedy|trie|union|queue|sort|memo|recurs|backtrack|dijkstra|kadane|xor|bitmask|segment|fenwick|tree of|monoton|topolog|sweep|kmp|manacher|z-array|rolling|quickselect|deque|bucket|tabulat|state|template|technique|trick|idea|algorithm|pass|iterate|scan|loop|O\()',re.I)
pool=[];seen2=set()
for idx,x in enumerate(bank):
    k=re.sub(r'\s+',' ',x['t'].strip().lower())
    if k in seen2: continue
    seen2.add(k)
    src=LAB['src'].get(k,'s')
    if src in('sub',): continue
    labs=LAB['labels'].get(k,[])
    if not labs: continue
    stmt='';cons=[]
    pool.append([idx,x['t'],x.get('lc') or '',DM.get(x['d'],0),labs,stmt,cons])
ST=json.load(open('statements.json',encoding='utf8'))
byk={re.sub(r'\s+',' ',p[1].strip().lower()):p for p in pool}
nm=0
for s_ in ST:
    k=re.sub(r'\s+',' ',s_['title'].strip().lower())
    p=byk.get(k) or next((v for kk,v in byk.items() if kk.startswith(k+' (') or (kk.startswith(k+' ') and len(kk)<len(k)+14)),None)
    if p:
        p[5]=s_['desc'].replace('`','')[:700]; p[6]=[c.replace('`','') for c in s_['cons']][:4]; nm+=1
print('real statements attached',nm)
MY={}
for ln in open('mystmts.txt',encoding='utf8'):
    q=ln.rstrip('\n').split('|')
    if len(q)>=3: MY[int(q[0])]=(q[1],[q[2]])
def pnums(p):
    s=set()
    for m in re.finditer(r'(?:LC|LeetCode)\s*:?\s*(\d{1,4})',p[1]+' '+p[2]): s.add(int(m.group(1)))
    for m in re.finditer(r'(?:^|,\s*|and\s+)(\d{1,4})\\?\.?\s+(?=[A-Z])',p[1]): s.add(int(m.group(1)))
    for m in re.finditer(r'\b(\d{1,4})\b',p[2]): s.add(int(m.group(1)))
    return s
nm2=0
for p in pool:
    if p[5]: continue
    if len(pnums(p))>1 or re.search(r',\s*\d',p[1]) or re.search(r'\band\b.*\b(design|LC|LeetCode|\d{2,4})',p[1],re.I): continue
    for n in sorted(pnums(p)):
        if n in MY: p[5],p[6]=MY[n][0],MY[n][1]; nm2+=1; break
print('my statements attached',nm2)
print('practice pool',len(pool),'with statement',sum(1 for p in pool if p[5]))
data=dict(leaves=leaves,order=order,tree=roots,subs=subs,secs=secs,lp=lp,pool=pool)
js=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
tpl=open('template.html',encoding='utf8').read()
out=tpl.replace('/*DATA*/',js)
open(os.path.join(HERE,'..','..','apps','algotree.html'),'w',encoding='utf8').write(out)
def count(n): return 1+sum(count(c) for c in n['k'])
print('leaves',len(leaves),'with code',len(code),'nodes',sum(count(r) for r in roots),'roots',len(roots),'html KB',len(out)//1024)
