# 把二十份词表合成网页要用的数据。python3 build.py [--draft]   --draft：还没写完的份用程序猜的拆法顶上，只供开发时看
import json,sys,re,os,glob,collections,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); os.chdir(os.path.dirname(os.path.abspath(__file__)))
from split import *; from check import parse,align
DRAFT='--draft' in sys.argv; OUT='../site/d'; os.makedirs(OUT+'/e',exist_ok=True)
LVN=['中考高考','四级','六级考研','托福雅思','GRE','大纲以外']
# ── 读词表 ──
FAMOF={}; MARK={}; NOS=set()
for p in sorted(glob.glob('in/[0-9][0-9].tsv')):
    fam=None
    for l in open(p,encoding='utf-8'):
        if l.startswith('## '): fam=l[3:].split()[0]; continue
        a=l.rstrip('\n').split('\t')
        if len(a)>2: FAMOF[a[1]]=fam; MARK[a[1]]=a[0]
for p in sorted(glob.glob('in/[0-9][0-9].no.tsv')):
    for l in open(p,encoding='utf-8'):
        a=l.rstrip('\n').split('\t'); 
        if len(a)>1: MARK[a[1]]=a[0]; NOS.add(a[1])
FIX={}
BAD={w for l in open('bad.txt',encoding='utf-8') if l[0]!='#' for w in l.split()}
KEYS={'cut':1,'pos':2,'zh':3,'why':4,'o':5,'en':6,'ez':7}; TRY=sys.argv[sys.argv.index('--try')+1] if '--try' in sys.argv else ''; BADFIX=[]
for p in sorted(glob.glob('fix/[0-9][0-9].tsv'))+['fix.tsv']:
    if TRY and p!=f'fix/{TRY}.tsv' or not os.path.exists(p): continue
    for n,l in enumerate(open(p,encoding='utf-8'),1):
        a=l.rstrip('\n').split('\t')
        if l[0]=='#' or not l.strip(): continue
        if len(a)<2 or a[1]!='X' and len(a)!=8 and any('=' not in c or c.split('=',1)[0] not in KEYS for c in a[1:]): BADFIX.append(f'{p}:{n} {l.strip()[:60]}'); continue
        FIX[a[0]]=a
ROW={}; TZ={}; ORG={}; X=set(); done=set()
for p in sorted(glob.glob('out/[0-9][0-9].tsv')):
    if TRY and p[4:6]!=TRY: continue
    done.add(p[4:6])
    for l in open(p,encoding='utf-8'):
        a=l.rstrip('\n').split('\t')
        if len(a)==2 and a[1]=='X': X.add(a[0])
        elif len(a)==8 and a[0] not in ROW: ROW[a[0]]=a
for w,a in FIX.items():
    if a[1]=='X': ROW.pop(w,None); X.add(w)
    elif len(a)==8: ROW[w]=a; X.discard(w)
    elif w in ROW:
        for c in a[1:]:
            k,v=c.split('=',1); ROW[w][KEYS[k]]=v.strip() or '-'
    elif TRY: BADFIX.append(f'{w}：这一份里没有这个词')
for w in BAD: ROW.pop(w,None); X.add(w)
# 后补的例句：少见词原来没有句子
for p in sorted(glob.glob('ex/[0-9][0-9].tsv')):
    if TRY: break
    for l in open(p,encoding='utf-8'):
        a=l.rstrip('\n').split('\t')
        if len(a)>2 and a[0] in ROW and ROW[a[0]][6] in('-',''):
            ROW[a[0]][6],ROW[a[0]][7]=a[1],a[2]
            if len(a)>3 and a[3][:3]=='zh=' and a[0] not in FIX: ROW[a[0]][3]=a[3][3:]
vote={}
for p in sorted(glob.glob('out/[0-9][0-9].t.tsv'))+sorted(glob.glob('fix/[0-9][0-9].t.tsv'))*3:
    for l in open(p,encoding='utf-8'):
        a=l.rstrip('\n').split('\t')
        if len(a)>1: vote.setdefault(a[0],collections.Counter())[a[1]]+=1
        if len(a)>2 and a[2].strip(): ORG[a[0]]=a[2].strip()
TZ={k:v.most_common(1)[0][0] for k,v in vote.items()}
if os.path.exists('tzh.tsv'):
    for l in open('tzh.tsv',encoding='utf-8'):
        a=l.rstrip('\n').split('\t'); 
        if len(a)>1 and l[0]!='#': TZ[a[0]]=a[1]
def cut1(s,n=7):
    a=re.sub(r'（.*?）|\(.*?\)|\[.*?\]','',re.split('[；;]',s)[0]); a=re.sub(r'^[^一-鿿]+','',a).strip(); a=a if len(a)<=n else re.split('[，,、/]',a)[0]; a=re.sub('[^一-鿿、]','',a); return a[:8]
def libzh(w,n=7):
    if w in LIB: return cut1(LIB[w][2],n)
    e=ec.get(w); 
    if not e: return ''
    for t in e[5].split('\\n'):
        if t[:1]!='[':
            z=cut1(re.sub(r'^[a-z]+\.\s*','',t),n)
            if z: return z
    return ''
def pos1(p): return 'n' if re.match('n',p) else 'v' if re.match('v',p) else 'a' if re.match(r'a(dj)?\.',p) else 'd' if re.match(r'ad',p) else 'o'
def libpos(w):
    if w in LIB: return pos1(LIB[w][1])
    e=ec.get(w); m=re.match(r'([a-z]+\.)',e[5]) if e else None; return pos1(m.group(1)) if m else 'o'
if DRAFT:
    for p in sorted(glob.glob('in/[0-9][0-9].tsv')):
        if p[3:5] in done: continue
        for l in open(p,encoding='utf-8'):
            a=l.rstrip('\n').split('\t')
            if len(a)<4 or l[0]=='#': continue
            q=parse(a[2]); 
            if not q or not 2<=len(q)<=4 or not align(a[1],q): continue
            z=libzh(a[1]); ps=libpos(a[1]); o='-'
            m=re.match(r'已定:(\S) (\S+)( o)?',a[4]) if len(a)>4 else None
            if m: ps,z,o=m.group(1),m.group(2),'o' if m.group(3) else '-'
            if z: ROW[a[1]]=[a[1],a[2],ps,z,'-',o,'-','-']
for w in BAD: ROW.pop(w,None)
# ── 字块：同样的字面就是同一块 ──
FZ={}
for f in RT: FZ[f]=RT[f]
SRC={}
for l in open('roots.txt',encoding='utf-8'):
    a=l.split()
    if len(a)>3 and l[0]!='#': SRC[a[0]]=(a[1],a[2],a[3:])
SENSE={}
if os.path.exists('sense.tsv'):
    for l in open('sense.tsv',encoding='utf-8'):
        a=l.rstrip('\n').split('\t')
        if len(a)>2 and l[0]!='#': SENSE.update({(a[0],w):a[1] for w in a[2].split()})
# 字块核对交回来的：格式同 sense.tsv，排在后面，但不盖掉 sense.tsv 里逐词定好的；意思写 O 的是假来历，标成讲不通
FAKE=set(); SENSE1=set(SENSE)
for p in sorted(glob.glob('faces/[0-9][0-9].fix.tsv')):
    for n,l in enumerate(open(p,encoding='utf-8'),1):
        a=l.rstrip('\n').split('\t')
        if not l.strip() or l[0]=='#': continue
        if len(a)<3: print('字块修正看不懂',p,n,l.strip()[:60]); continue
        f,z,ws=a[0].strip().strip('-'),a[1].strip(),a[2].split()
        if z in('O','o'): FAKE.update(ws); continue
        if not re.fullmatch('[一-鿿、]{1,7}',z): print('字块修正的意思不对',p,n,l.strip()[:60]); continue
        for w in ws:
            if w=='*': TZ[f]=z; SENSE.setdefault((f,'*'),z)
            elif (f,w) not in SENSE1: SENSE[f,w]=z
for w in FAKE:
    if w in ROW: ROW[w][5]='o'; ROW[w][4]='-'
GLOB={}
for (f,w),z in SENSE.items():
    if '*' in w and w!='*': GLOB.setdefault(f,[]).append((re.compile(w.replace('*','.*')),z))
def gloss(k,f,w):
    if (f,w) in SENSE: return SENSE[f,w]
    for r,z in GLOB.get(f,()):
        if r.fullmatch(w): return z
    if (f,'*') in SENSE and k=='r': return SENSE[f,'*']
    if k=='p': 
        if f in P: return P[f]
    if k=='s' and f in S: return S[f]
    if f in RT and f not in TZ or f in RT and len(f)<4 and f not in LIB:
        L=RT[f]; fam=FAMOF.get(w); return next((z for a,z in L if a==fam),L[0][1])
    if f in TZ: return TZ[f]
    if f in RT: return RT[f][0][1]
    if f in P: return P[f]
    return libzh(f,4)[:4] or f
# 英美两种写法都收了的只留美式（uk.tsv）；只收了英式的换成美式（us.tsv：英式、美式、拆法）。英式写在词卡上
rows=lambda p:[l.split('\t') for l in open(p,encoding='utf-8').read().split('\n') if '\t' in l and l[0]!='#']
UK={a[0]:a[1] for a in rows('uk.tsv')}; ALT={}
for w,u in UK.items():
    if w in ROW and u in ROW: ALT.setdefault(u,[]).append(w); ROW.pop(w)
for w,u,q in rows('us.tsv'):
    if w not in ROW: continue
    a=list(ROW.pop(w))
    if u not in ROW: a[0]=u if a[0]==w else a[0]; a[1]=q; a[6]=re.sub('(?i)('+w[0]+')'+w[1:],lambda m:m.group(1)+u[1:],a[6]); ROW[u]=a
    ALT.setdefault(u,[]).append(w)
# 外贸词（trade.tsv）：中文写行里的说法，词性跟着改；例句由 tools/detail.mjs 取用
if not TRY:
    for l in open('trade.tsv',encoding='utf-8'):
        a=l.rstrip('\n').split('\t')
        if l[0]=='#' or len(a)<4: continue
        if a[0] not in ROW: print('外贸词不在词表里',a[0]); continue
        if a[1]!='-':
            z=a[1].split(':')
            if len(z)>1: ROW[a[0]][2]=z[0]
            ROW[a[0]][3]=z[-1]
use={}; seqs={}; bad=[]
for w,a in ROW.items():
    q=parse(a[1]); r=align(w,q) if q else None
    if not r: bad.append(w); continue
    out=[]
    for (k,f,g),s in zip(q,r):
        z=gloss(k,f,w); u=use.setdefault(f,{'k':collections.Counter(),'g':collections.Counter()}); u['k'][k]+=1; u['g'][z]+=1; out.append([f,k,z,s])
    seqs[w]=[out]
# 有些长词拿现成的整词当一块（occasion -al -ly）。那一块自己也是拼出来的，同家的词就再认一种拼法，不然 occasion＋al 摆在一起不亮
WHOLE={f for f in use if f in seqs and len(seqs[f][0])>1 and use[f]['k'].get('r')}
for w in list(seqs):
    q=seqs[w][0]
    for i in range(len(q)):
        for j in range(i+2,len(q)+1):
            t=''.join(x[3] for x in q[i:j]); m=next((f for f in WHOLE if f!=w and [x[0] for x in seqs[f][0]]==[x[0] for x in q[i:j]]),None)
            if not m or j-i==len(q) or [x[2] for x in seqs[m][0]]!=[x[2] for x in q[i:j]]: continue   # 每块的意思也得一样：trans＋parent 不是父母
            if not align(w,[(x[1],x[0],x[3] if x[3]!=x[0] else None) for x in q[:i]]+[('r',m,None)]+[(x[1],x[0],x[3] if x[3]!=x[0] else None) for x in q[j:]]): continue   # 拼写要合常规：rely＋ion 不是 religion
            z=gloss('r',m,w); u=use[m]; u['k']['r']+=1; u['g'][z]+=1; seqs[w].append(q[:i]+[[m,'r',z,t]]+q[j:])
# 字块一模一样的：只是英美两种写法的并成一条（留更常用的，另一种写进卡片）；真是两个词的都留，网页上先后都能亮
def norm(w):
    w=re.sub('is(e|ing|ed|er|ation|ational|able)$',r'iz\1',w); w=re.sub('ys(e|ed|er|ing)$',r'yz\1',w); w=w.replace('our','or').replace('dgement','dgment').replace('i','y'); w=re.sub('tre$','ter',w); w=re.sub('mme$','m',w); w=re.sub('ence$','ense',w); w=re.sub('^scep','skep',w); w=w.replace('ae','e').replace('arte','arty').replace('grandd','grand'); w=re.sub('eable$','able',w); w=re.sub('ll$','l',w); w=re.sub('ye$','y',w); return re.sub(r'([a-z])\1',r'\1',w)
SAME={}
for w,q in seqs.items(): SAME.setdefault('.'.join(x[0] for x in q[0]),[]).append(w)
APART=[{'dinner','diner'},{'later','latter'},{'navy','navvy'}]  # 只差一个双写字母，但不是同一个词
twins=[]
for k,L in SAME.items():
    if len(L)<2: continue
    L.sort(key=lambda w:(rank(w),w)); keep=[]
    for w in L:
        m=next((x for x in keep if norm(x)==norm(w) and {x,w} not in APART or (x+'s'==w or w+'s'==x) and ROW[x][2]==ROW[w][2] and (ROW[x][2] in 'do' or ROW[x][3]==ROW[w][3])),None)
        if m: ALT.setdefault(m,[]).append(w); seqs.pop(w); ROW.pop(w)
        else: keep.append(w)
    if len(keep)>1: twins.append(' '.join(keep))
if not TRY: print('两种写法并掉',sum(map(len,ALT.values())),'；字块相同的两个词',len(twins),twins[:60]); json.dump(ALT,open('alt.json','w',encoding='utf-8'),ensure_ascii=False)
if TRY:
    H=[w for w in FIX if w in ROW and w in bad]; L=[w for w in FIX if w in ROW and len(ROW[w][3])>7]; Y=[w for w in FIX if w in ROW and len(ROW[w][4])>24]
    print(f'第 {TRY} 份修正 {len(FIX)} 条；格式不对 {len(BADFIX)}，拼不回去 {len(H)}，中文超过七个字 {len(L)}，讲法太长 {len(Y)}')
    for x in BADFIX+[f'拼不回去：{w} {ROW[w][1]}' for w in H]+[f'中文太长：{w} {ROW[w][3]}' for w in L]+[f'讲法太长：{w} {ROW[w][4]}' for w in Y]: print('  ',x)
    sys.exit()
if BADFIX: print('修正表里格式不对的',len(BADFIX),BADFIX[:5])
print('收词',len(seqs),'字块',len(use),'拼不回去',bad[:20])
# 字面凑巧也能拼出来的真词：照样能亮，但标明讲不通
faces=set(use); extra=0; GONE={x for L in ALT.values() for x in L}
def lit(w,i=0,acc=()):
    if i==len(w): return acc if 2<=len(acc)<=4 else None
    if len(acc)==4: return None
    for j in range(len(w),i,-1):
        s=w[i:j]
        if s in faces and s!=w and (len(s)>1 or i==0 and s in('a','e','o') or s=='y' and j==len(w)):
            r=lit(w,j,acc+(s,))
            if r: return r
    return None
OK2=lambda w:(w in LIB or w in TAG or rank(w)<16000) and not infl(w) and not name(w) and len(w)>3
left=[]
for w in sorted(set(LIB)|set(ec)):
    if w in seqs or w in BAD or w in GONE or w in X or not re.fullmatch('[a-z]+',w) or not OK2(w): continue
    if lit(w): left.append(w)
print('字面能拼、还没人看过的',len(left),' '.join(sorted(left,key=rank)[:60])); open('left.txt','w').write('\n'.join(left))
# ── 级别 ──
def level(w):
    t=(ec.get(w) or ['']*8)[7].split() if w in ec else []
    if 'zk' in t or 'gk' in t: return 0
    if 'cet4' in t: return 1
    if 'cet6' in t or 'ky' in t: return 2
    if 'toefl' in t or 'ielts' in t: return 3
    if 'gre' in t: return 4
    if w in LIB: r=rank(w); return 0 if r<2500 else 1 if r<5000 else 2 if r<9000 else 3
    return 5
both=lambda f,w:min(f(x) for x in [w]+ALT.get(w,[]))  # 两种写法取更常用、更基础的那个
W=sorted(seqs,key=lambda w:(both(rank,w),w)); print('级别',collections.Counter(LVN[both(level,w)] for w in W))
T=sorted(use,key=lambda f:-sum(use[f]['k'].values())); TI={f:i+1 for i,f in enumerate(T)}
B36='0123456789abcdefghijklmnopqrstuvwxyz'
def b36(n):
    s=''
    while True:
        s=B36[n%36]+s; n//=36
        if not n: return s
tiles=[]; GI={}
for f in T:
    gs=[g for g,_ in use[f]['g'].most_common()]; GI[f]={g:i for i,g in enumerate(gs)}; k=use[f]['k'].most_common(1)[0][0]; tiles.append([f,k,gs])
    # 两个意思都常见的，字块上两个都写（side 边、坐）
    c=use[f]['g'].most_common(2)
    if len(c)>1 and c[1][1]>=.22*sum(use[f]['g'].values()) and len(c[0][0])<3 and len(c[1][0])<3 and c[1][0][0]!=c[0][0][0]: tiles[-1].append(c[0][0]+'、'+c[1][0])
words=[]
for w in W:
    a=ROW[w]; ss=[]
    for q in seqs[w]: ss.append('.'.join(k+b36(TI[f])+('~%d'%GI[f][z] if GI[f][z] else '')+('='+s if s!=f else '') for f,k,z,s in q))
    words.append([w,a[3],a[2],both(rank,w),both(level,w),1 if a[5]=='o' else 0,'|'.join(ss)])
fam=[]
for f,(zh,src,forms) in SRC.items():
    ids=[TI[x] for x in dict.fromkeys(forms) if x in TI and use[x]['k'].get('r')]
    if ids: fam.append([f,zh,re.match(r'[^A-Za-z]*',src).group(0),re.sub(r'^[^A-Za-z]*','',src),ids])
note={TI[x]:z for x,z in ORG.items() if x in TI and z}
json.dump({'n':words and len(words),'t':tiles,'w':words,'f':fam,'o':note},open(OUT+'/book.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
json.dump({w:ROW[w][4] for w in W if ROW[w][4]!='-'},open(OUT+'/why.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
json.dump({w:[ROW[w][6],ROW[w][7]] for w in W if ROW[w][6]!='-'},open('ex.json','w',encoding='utf-8'),ensure_ascii=False)
print('写出',len(words),'词',round(os.path.getsize(OUT+'/book.json')/1024),'KB','讲法',sum(1 for w in W if ROW[w][4]!='-'))
