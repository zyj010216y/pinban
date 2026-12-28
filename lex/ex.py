# 查补的例句：python3 ex.py NN
import sys,re; n=sys.argv[1]; I=[l.rstrip('\n').split('\t') for l in open(f'ex/{n}.in.tsv',encoding='utf-8') if l.strip()]; O={}; bad=[]
for k,l in enumerate(open(f'ex/{n}.tsv',encoding='utf-8'),1):
    a=l.rstrip('\n').split('\t')
    if not l.strip(): continue
    if len(a) not in(3,4): bad.append(f'{k} 栏数不对：{l.strip()[:50]}'); continue
    w,e,z=a[:3]
    if w in O: bad.append(f'{k} 重复：{w}')
    O[w]=1
    if not re.search(rf'\b{w}\b',e,re.I): bad.append(f'{k} 句子里没有原样的 {w}：{e}')
    c=len(re.findall(r"[A-Za-z0-9'’-]+",e))
    if not 4<=c<=13: bad.append(f'{k} {w} 长度 {c} 个词')
    if not re.search(r'[.?!]"?$',e): bad.append(f'{k} {w} 英文句尾没标点')
    if len(re.sub(r'[^一-鿿]','',z))>26 or not re.search('[。？！]”?$',z): bad.append(f'{k} {w} 中文太长或没句号：{z}')
    if len(a)==4 and not re.fullmatch('zh=[一-鿿、]{1,8}',a[3]): bad.append(f'{k} {w} 第四栏格式')
S={a[0] for a in I}; lack=[a[0] for a in I if a[0] not in O]; more=[w for w in O if w not in S]
print(f'{n}：要 {len(I)}，写了 {len(O)}，错 {len(bad)}，漏 {len(lack)}，多 {len(more)}'); [print('  ',b) for b in bad[:40]]; lack and print('  漏：',' '.join(lack[:60])); more and print('  多：',' '.join(more[:30]))
import collections; h=collections.Counter(l.split('\t')[1].split()[0] for l in open(f'ex/{n}.tsv',encoding='utf-8') if l.count('\t')>1); print('  开头最多的：',h.most_common(6))
