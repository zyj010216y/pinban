# 自动拆词：先给每个词列出所有拆法，按代价排序。只当底稿，最后由人（子代理）定
import json,re,sys,os
H=os.environ.get('HUOZI') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../huozi')); R=os.path.dirname(os.path.abspath(__file__)); V=set('aeiouy')
ec=json.load(open(R+'/../raw/ec.json')); ix=json.load(open(H+'/content/data/index.json'))
LIB={}
for w in ix['w']:
    if re.fullmatch(r'[a-z]+',w[0]): LIB[w[0]]=w
def rank(w):
    e=ec.get(w); a=[x for x in (e[0],e[1]) if x] if e else []; b=LIB.get(w); 
    if b and b[4]: a.append(b[4])
    return min(a) if a else 60000
def infl(w):
    e=ec.get(w); 
    if not e or w in LIB: return False
    return bool(re.search(r'(?:^|/)0:',e[6] or ''))
def name(w):
    e=ec.get(w); return bool(e) and w not in LIB and not e[7] and bool(re.match(r'^(\[|abbr|n\. (?:[^,，]*(?:人名|地名|姓氏|男子名|女子名)))',e[5] or ''))
TAG={w for w,e in ec.items() if e[7] and re.fullmatch('[a-z]+',w)}
P={};S={};RT={}
for l in open(R+'/affix.txt',encoding='utf-8'):
    if l[0]=='#' or not l.strip(): continue
    k,f,z=l.split(None,2); (P if k=='p' else S)[f]=z.strip()
for l in open(R+'/roots.txt',encoding='utf-8'):
    if l[0]=='#' or not l.strip(): continue
    a=l.split(); fam,zh,src=a[0],a[1],a[2]
    for f in a[3:]: RT.setdefault(f,[]).append((fam,zh))
FREE={w for w in LIB if len(w)>2}|{w for w in TAG if len(w)>3 and rank(w)<16000 and not infl(w)}
def after(f,kind):  # 后面还有东西时，这一块可能的写法 → (写法, 后面必须满足的条件)
    o=[(f,None)]
    if kind=='p': return o
    if f.endswith('e') and len(f)>2: o.append((f[:-1],'v')); 
    if f.endswith('e') and len(f)>3: o.append((f[:-1],'m'))
    if re.search('[^aeiou]y$',f): o.append((f[:-1]+'i',None)); o.append((f[:-1],'v'))
    if re.search('[^aeiou][aeiou][bdgklmnprtvz]$',f) and kind in('f','r'): o.append((f+f[-1],'v'))
    if f.endswith('le') and len(f)>3: o.append((f[:-2],'l'))
    if f.endswith('able') or f.endswith('ible'): o.append((f[:-2]+'il','ity'))
    if f.endswith('er') and len(f)>4: o.append((f[:-2]+'r','v'))
    if f.endswith('ous') and len(f)>2: o.append((f[:-2]+'s','ity'))
    if f.endswith('ate') and len(f)>4 and kind=='f': pass
    if f in('ic',): o.append(('ical','ly'))
    return o
def fits(s,cond,rest,f):
    if cond is None:
        return not(f.endswith('e') and s==f and rest and rest[0] in V and f not in('ee','free') and not (re.search('[cg]e$',f) and rest[0] in 'ao')) and not (re.search('[^aeiou]y$',f) and s==f and rest and not rest.startswith('i') and not rest[0] in 'lmnswhfbcdgpt')
    if cond=='v': return bool(rest) and rest[0] in V
    if cond=='m': return rest.startswith('ment') or rest.startswith('th') or rest.startswith('dom') or rest.startswith('ly')
    if cond=='l': return rest=='ly' or rest.startswith('y')
    return rest.startswith(cond)
SX={}
for f in S:
    for s,c in after(f,'s'): SX.setdefault(s[0],[]).append((s,f,c))
PX={}
for f in P: PX.setdefault(f[0],[]).append(f)
def splits(w,maxn=5):
    out=[]
    def tail(i,acc):
        if i==len(w): out.append(tuple(acc)); return
        if len(acc)>=maxn: return
        for s,f,c in SX.get(w[i],()):
            if w.startswith(s,i):
                r=w[i+len(s):]
                if r=='' and s!=f: continue
                if r and not fits(s,c,r,f): continue
                tail(i+len(s),acc+[('s',f,s)])
        if w[i:]=='ally' and acc and acc[-1][1] in('ic',): out.append(tuple(acc+[('s','ly','ally')]))
    def core(i,acc):
        for j in range(i+2,len(w)+1):
            s=w[i:j]; r=w[j:]
            for f,k in cands(s,r):
                if f==w: continue
                if k=='f' and len(f)<3: continue
                tail(j,acc+[(k,f,s)])
                if k=='f' and len(r)>2:
                    # 复合词
                    if r in FREE and r!=w and i==0: out.append(tuple(acc+[(k,f,s),('f',r,r)]))
    def head(i,acc):
        core(i,acc)
        if len(acc)>=3: return
        for f in PX.get(w[i],()):
            if w.startswith(f,i) and len(w)-i-len(f)>=2: head(i+len(f),acc+[('p',f,f)])
    head(0,[]); return out
BY={}
for f in RT:
    for s,c in after(f,'r'): BY.setdefault(s,[]).append((f,'r',c))
for f in FREE:
    for s,c in after(f,'f'): BY.setdefault(s,[]).append((f,'f',c))
def cands(s,r):
    seen=set()
    for f,k,c in BY.get(s,()):
        if r=='' and s!=f: continue
        if r and not fits(s,c,r,f): continue
        if (f,k) in seen: continue
        seen.add((f,k)); yield f,k
def cost(seq):
    t=0
    for k,f,s in seq:
        n=len(f)
        if k=='p': t+=1.0+(1.2 if n==1 else .35 if n==2 else 0)
        elif k=='s': t+=.8+(.8 if n==1 else .1 if n==2 else 0)
        elif k=='r': t+=1.3+(2.2 if n<=2 else 1.0 if n==3 else 0)
        else: t+=1.5+(1.3 if n==3 else .3 if n==4 else 0)+(rank(f)/40000)
        if s!=f: t+=.15
    return t
if __name__=='__main__':
    for w in sys.argv[1:]:
        L=sorted(set(splits(w)),key=cost)[:6]; print(w,rank(w),' ; '.join('%s(%.1f)'%('|'.join(k+':'+f+('='+s if s!=f else '') for k,f,s in x),cost(x)) for x in L))
