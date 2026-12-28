import sys,json,collections,random
from multiprocessing import Pool
sys.path.insert(0,'.'); from split import *
def one(w):
    L=sorted(set(splits(w)),key=cost); return w,L[:4]
if __name__=='__main__':
    U=set(LIB)|{w for w in TAG if not infl(w) and not name(w)}|{w for w in ec if re.fullmatch('[a-z]{4,}',w) and rank(w)<=30000 and not infl(w) and not name(w)}
    print('总候选',len(U),'词库',len(LIB),'大纲',len([w for w in TAG if not infl(w)]))
    with Pool(8) as p: R0=dict(p.imap_unordered(one,sorted(U),chunksize=64))
    core=set(LIB)|{w for w in TAG if not infl(w) and not name(w)}
    for n,s in (('词库',set(LIB)),('大纲外加',core-set(LIB)),('大纲外常见',U-core)):
        a=[w for w in s if R0[w]]; b=[w for w in s if R0[w] and cost(R0[w][0])<4.2]; print(n,len(s),'有拆法',len(a),'其中像样',len(b))
    json.dump({w:[[[k,f,s] for k,f,s in x] for x in L] for w,L in R0.items()},open('cand.json','w'))
    random.seed(5); no=[w for w in core if not R0[w]]; print('没拆法',len(no)); print(' '.join(random.sample(no,260)))
