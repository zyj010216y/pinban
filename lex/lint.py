# 机器能查的毛病先扫一遍：python3 lint.py [NN…]　例句里拼错的词、没用到这个词、半角标点、同一家里中文一模一样
import json,re,sys,os,glob,collections; os.chdir(os.path.dirname(os.path.abspath(__file__)))
EC=set(json.load(open('../raw/ec.json',encoding='utf-8'))); CM={l.split()[0].split('(')[0] for l in open('../raw/cmudict/cmudict.dict',encoding='utf-8')}
fam={}; f=''
for p in sorted(glob.glob('in/[0-9][0-9].tsv')):
    for l in open(p,encoding='utf-8'):
        a=l.rstrip('\n').split('\t')
        if l.startswith('## '): f=l[3:].split()[0]
        elif len(a)>1: fam[a[1]]=f
want=sys.argv[1:]; N=collections.Counter(); same=collections.defaultdict(list)
for p in sorted(glob.glob('out/[0-9][0-9].tsv')):
    n=p[4:6]
    if want and n not in want: continue
    for l in open(p,encoding='utf-8'):
        a=l.rstrip('\n').split('\t')
        if len(a)!=8: continue
        w,cut,pos,zh,why,o,en,ez=a; same[n,fam.get(w,w),zh,pos].append(w)
        def say(k,x): N[k]+=1; print(n,k,w,'｜',x)
        if en!='-':
            bad=[t for t in re.findall(r"[A-Za-z][A-Za-z'’]*",en) if (s:=re.sub(r"(['’](s|re|ve|ll|d|m|t)|['’])$",'',t.lower())) not in EC and s not in CM and t.lower() not in CM and not t[0].isupper()]
            if bad: say('拼写',f'{bad} {en}')
            st=w[:max(3,len(w)-3)].lower()
            if st not in en.lower() and w.lower() not in en.lower(): say('没用到',en)
            if len(en.split())>14 or len(en.split())<3: say('长短',en)
            if re.search(r'[,.!?;:]',re.sub(r'\d[.,:]\d','',ez)) or re.search(r'[A-Za-z]{3,}',ez): say('译文标点',ez)
            if not re.search(r'[.!?"”]$',en): say('句尾',en)
        if re.search(r'[A-Za-z,.!?;:。！]',why) and why!='-': say('讲法标点',why)
        if re.search(r'[A-Za-z,.!?;:。！，（）()…]',zh): say('中文标点',zh)
        if pos=='a' and not re.search(r'的$|的、',zh) and len(zh)>1: say('形容词没带的',zh)
        if pos in 'n' and zh.endswith('的') and len(zh)>2: say('名词带的',zh)
        if pos=='d' and zh.endswith('的'): say('副词带的',zh)
for (n,f,z,p),L in same.items():
    if len(L)>1: N['同家同义']+=1; print(n,'同家同义',f,z,p,' '.join(L))
print(dict(N))
