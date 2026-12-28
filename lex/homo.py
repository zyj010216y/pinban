# 同字不同意：一个写法既是词根又是现成的英文单词（side 坐／边，ride 笑／骑）。先按搭的前后缀猜一遍，再人工改。
# python3 homo.py 看；python3 homo.py --write 把猜的写进 sense.tsv（已经定过的不动）
import json,sys,re,os,glob,collections; os.chdir(os.path.dirname(os.path.abspath(__file__)))
RT=collections.defaultdict(list)
for l in open('roots.txt',encoding='utf-8'):
    a=l.split()
    if len(a)>3 and l[0]!='#':
        for f in a[3:]: RT[f].append((a[0],a[1]))
TZ=collections.defaultdict(collections.Counter)
for p in glob.glob('out/*.t.tsv')+glob.glob('fix/*.t.tsv'):
    for l in open(p,encoding='utf-8'):
        a=l.rstrip('\n').split('\t')
        if len(a)>1: TZ[a[0]][a[1]]+=1
DONE={}
if os.path.exists('sense.tsv'):
    for l in open('sense.tsv',encoding='utf-8'):
        a=l.rstrip('\n').split('\t')
        if len(a)>2 and l[0]!='#':
            for w in a[2].split(): DONE[a[0],w]=a[1]
FAM={}; fam=''
for p in sorted(glob.glob('in/[0-9][0-9].tsv')):
    for l in open(p,encoding='utf-8'):
        a=l.rstrip('\n').split('\t')
        if l.startswith('## '): fam=l[3:].split()[0]
        elif len(a)>2: FAM[a[1]]=fam
use=collections.defaultdict(list)
for p in sorted(glob.glob('out/[0-9][0-9].tsv')):
    for l in open(p,encoding='utf-8'):
        a=l.rstrip('\n').split('\t')
        if len(a)<8: continue
        q=[re.sub(r'\(.*?\)','',x) for x in a[1].split()]
        for x in q:
            if '-' not in x: use[x].append((a[0],a[3],q))
ENG=set('a- be- by- fore- mid- mis- out- over- un- under- up- down- off- on- with- after- self- non- super- inter- anti- co- re-'.split())  # 贴在现成单词前面的
LAT=set('-ion -ent -ence -ency -ant -ance -ive -ic -al -or -ity -ity -ure -ible -id -ate -ation -it -ory -ary -ial -ual -ule -acy'.split())  # 贴在词根后面的
def guess(f,q,native):
    pre=[x for x in q if x.endswith('-')]; suf=[x for x in q if x.startswith('-')]; other=[x for x in q if '-' not in x and x!=f]
    if other: return native
    if pre and all(x in ENG and x not in ('re-','inter-','co-','super-') for x in pre): return native
    if pre: return not native if False else 'root'
    if suf and suf[0] in LAT: return 'root'
    return native
out=[]; n=0
for f in sorted(use):
    R=RT.get(f,[]); W=[z for z,_ in TZ.get(f,{}).items() if z not in {b for _,b in R}]
    W=[max(TZ[f],key=TZ[f].get)] if len(W)>1 and TZ[f] and max(TZ[f],key=TZ[f].get) in W else W[:1]
    if not (len({z for _,z in R})>1 or R and W): continue
    g=collections.defaultdict(list)
    for w,zh,q in use[f]:
        if (f,w) in DONE or (f,'*') in DONE: continue
        k=guess(f,q,'word') if W else 'root'
        if k=='root':
            z=next((b for a,b in R if a==FAM.get(w)),R[0][1])
        else: z=W[0]
        g[z].append((w,zh))
    if not g: continue
    n+=1; print(f,'｜',' '.join(f'{a}={b}' for a,b in R),('｜单词 '+W[0]) if W else ''); 
    for z,L in g.items(): print('   ',z,'←',' '.join(w+zh for w,zh in L)); out+= [f'{f}\t{z}\t'+' '.join(w for w,_ in L)]
print('要定的写法',n)
if '--write' in sys.argv: open('sense.tsv','a',encoding='utf-8').write('\n'.join(out)+'\n')
