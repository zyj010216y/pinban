# 把每个词拆到最细：词干自己还能拆就继续拆
import json,sys; sys.path.insert(0,'.'); from split import *
C=json.load(open('cand.json'))
def best(w): 
    L=C.get(w) or []; return min(L,key=lambda x:cost(x)) if L else None
from functools import lru_cache
@lru_cache(None)
def atom(w,d=0):
    L=C.get(w)
    if not L: return None
    best=None
    for x in L:
        y=[]; c=0
        for k,f,s in x:
            if k=='f' and f!=w and d<4:
                a=atom(f,d+1)
                if a and a[1]<3.6 and len(f)>5:
                    b=[list(t) for t in a[0]]
                    # 词干末尾的写法跟着变
                    if s!=f:
                        lk,lf,ls=b[-1]; cutn=len(f)-len(s) 
                        if s.startswith(f[:len(f)-len(ls)]): b[-1]=[lk,lf,s[len(f)-len(ls):]]
                    y+=b; c+=.2; continue
            y.append([k,f,s])
        c+=cost(x); 
        if best is None or c<best[1]: best=(tuple(map(tuple,y)),c)
    return best
def show(x): return '|'.join(k+':'+f+('='+s if s!=f else '') for k,f,s in x)
if __name__=='__main__':
    import random; random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 1)
    core=[w for w in C if w in LIB or w in TAG]; A=[w for w in core if atom(w)]
    import collections; print(len(A), collections.Counter(len(atom(w)[0]) for w in A))
    print('\n'.join('  '.join('%-34s'%(show(atom(w)[0])) for w in random.sample(A,3)) for _ in range(60)))
