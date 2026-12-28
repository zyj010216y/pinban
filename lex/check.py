# 查一份词表：python3 check.py NN [--quiet]
import sys,re,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); os.chdir(os.path.dirname(os.path.abspath(__file__))); from split import *
def parse(s):
    out=[]
    for t in s.split():
        m=re.fullmatch(r'(-?)([a-z]+)(-?)(?:\(([a-z]+)\))?(-?)',t)
        if not m: return None
        a,f,b,g,b2=m.groups(); b=b or b2
        if a and b: return None
        out.append(('s' if a else 'p' if b else 'r',f,g))
    return out
def align(w,q):
    res=[None]*len(q)
    def go(i,j):
        if j==len(q): return i==len(w)
        k,f,g=q[j]; last=j==len(q)-1
        if g: opts=[(g,0)]
        else:
            opts=[(f,None)]
            if not last:
                for kk in (['s'] if k=='s' else ['r','f'] if k=='r' else ['p']): opts+= [x for x in after(f,kk) if x not in opts]
            if f=='ly' and j and q[j-1][1]=='ic': opts.append(('ally',0))
        for s,c in opts:
            if not w.startswith(s,i): continue
            r=w[i+len(s):]
            if c not in(None,0) and not fits(s,c,r,f): continue
            res[j]=s
            if go(i+len(s),j+1): return True
        return False
    return res if go(0,0) else None
BADZ=re.compile('仿佛|宛如|赋予|彰显|承载|意味着|！|!|…|\\(|（')
def main(n,quiet=False):
    want={}; order=[]
    for l in open('in/%s.tsv'%n,encoding='utf-8'):
        if l.startswith('##') or not l.strip(): continue
        a=l.rstrip('\n').split('\t'); want[a[1]]=a[0]; order.append(a[1])
    extra={l.split('\t')[1]:l.split('\t')[0] for l in open('in/%s.no.tsv'%n,encoding='utf-8') if l.strip()}
    T={}; err=[]
    if os.path.exists('out/%s.t.tsv'%n):
        for i,l in enumerate(open('out/%s.t.tsv'%n,encoding='utf-8'),1):
            a=l.rstrip('\n').split('\t')
            if not l.strip(): continue
            if len(a)<2 or not re.fullmatch('[a-z]+',a[0]) or not re.fullmatch('[一-鿿、]{1,5}',a[1]): err.append('字块表第%d行：%s'%(i,l.strip()[:50])); continue
            T[a[0]]=a[1:]
    got={}; nx=0; need=set(); ns=0; ny=0
    for i,l in enumerate(open('out/%s.tsv'%n,encoding='utf-8') if os.path.exists('out/%s.tsv'%n) else [],1):
        if not l.strip(): continue
        a=l.rstrip('\n').split('\t'); w=a[0]; e=[]
        if w in got: e.append('重复')
        got[w]=1
        if w not in want and w not in extra: e.append('底稿里没有这个词')
        if len(a)==2 and a[1]=='X': nx+=1; 
        elif len(a)!=8: e.append('要 8 栏，现在 %d 栏'%len(a))
        else:
            _,sp,p,zh,why,fl,en,ez=a; q=parse(sp); m=want.get(w) or extra.get(w)
            if not q: e.append('拆法看不懂：'+sp)
            else:
                if not 2<=len(q)<=4: e.append('要 2–4 块')
                for k,f,g in q:
                    if k=='p' and f not in P: e.append('前缀 %s- 不在 affix.txt'%f)
                    if k=='s' and f not in S: e.append('后缀 -%s 不在 affix.txt'%f)
                    if k=='r' and f not in RT: need.add(f)
                    if g and f==w: e.append('拆出来还是它自己')
                if not align(w,q): e.append('拼不回去：%s（用括号写实际写法）'%sp)
            if p not in('n','v','a','d','o'): e.append('词性要 n v a d o')
            if not re.fullmatch('[一-鿿、]{1,8}',zh): e.append('中文：'+zh)
            if why!='-':
                ny+=1
                if len(why)>22: e.append('讲法太长 %d 字'%len(why))
                if BADZ.search(why) or why.endswith('。'): e.append('讲法用词或标点：'+why)
                if fl=='o': e.append('标 o 的讲法写 -')
            if fl not in('-','o'): e.append('标记只能 - 或 o')
            if m in('☆','·'):
                if en=='-' or ez=='-': e.append('缺例句')
                else:
                    ns+=1; t=re.findall(r"[A-Za-z']+",en)
                    if not re.search(r'(?<![A-Za-z])'+w+r'(?![A-Za-z])',en,re.I): e.append('例句里没有原样的 '+w)
                    if not 3<=len(t)<=14: e.append('例句 %d 个词'%len(t))
                    if not re.search(r'[.?!]"?$',en): e.append('例句句尾标点')
                    if len(ez)>28 or not re.search('[。？！”]$',ez) or re.search(r'[,?!;]',ez): e.append('例句中文：'+ez)
        if e: err.append('第%d行 %s：%s'%(i,w,'；'.join(e)))
    miss=[w for w in order if w not in got]; mt=[f for f in sorted(need) if f not in T]
    noo=[f for f in T if f not in ec and f not in LIB and f not in RT and len(T[f])<2]
    print('份',n,'收',len(got)-nx,'X',nx,'例句',ns,'讲法',ny,'字块',len(T),'｜错',len(err),'漏',len(miss),'字块表缺',len(mt),'缺来历',len(noo))
    if not quiet:
        for x in err[:40]: print(' ',x)
        if miss: print('  漏的：',' '.join(miss[:60]))
        if mt: print('  字块表缺：',' '.join(mt[:80]))
        if noo: print('  不是独立单词，要写来历：',' '.join(noo[:40]))
    return len(err)+len(miss)+len(mt)+len(noo)
if __name__=='__main__': sys.exit(1 if main(sys.argv[1],'--quiet' in sys.argv) else 0)
