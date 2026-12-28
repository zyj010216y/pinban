# 列字块：每块印的什么、在哪些词里各是什么意思（不算“讲不通”的词）。python3 -I faces.py [--multi]  只看一块有几个意思的
import json,collections,sys
b=json.load(open('../site/d/book.json')); T=b['t']; M=collections.defaultdict(lambda:collections.defaultdict(list))
for w in b['w']:
    if w[5]: continue
    for q in w[6].split('|'):
        for c in q.split('.'):
            a,_,s=c.partition('='); k=a[0]; n,_,z=a[1:].partition('~'); t=T[int(n,36)-1]; M[t[0]][(k,t[2][int(z or 0)])].append(w[0])
if __name__=='__main__':
    n=int(sys.argv[2]) if len(sys.argv)>2 else 14
    for f,d in sorted(M.items(),key=lambda x:-sum(map(len,x[1].values()))):
        if '--multi' in sys.argv and len({z for _,z in d})<2: continue
        print(f,'｜',' ｜ '.join(f'{k}:{z} {len(L)}（{" ".join(L[:n])}）' for (k,z),L in sorted(d.items(),key=lambda x:-len(x[1]))))
