"""每个词怎么念：词光没有音标的词，从 CMU 发音词典取；CMU 也没有的，用配音引擎自己的发音，重音跟词干对一遍。
~/dev/huozi/tools/.venv/bin/python tools/say.py
输出 lex/ipa.json（给人看的音标）、lex/say.json（配音引擎会念错、要照这个念的词）
CMU Pronouncing Dictionary，Copyright (C) 1993-2015 Carnegie Mellon University，放在 raw/cmudict/"""
import collections, json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; H = os.environ.get('HUOZI', R + '../huozi') + '/'
B = json.load(open(R + 'site/d/book.json')); WA = {x['w']: x.get('us') for x in json.load(open(H + 'content/build/words.json'))}
CMU = collections.defaultdict(list)
for l in open(R + 'raw/cmudict/cmudict.dict', encoding='utf-8'):
    a = l.split('#')[0].split(); CMU[re.sub(r'\(\d\)$', '', a[0])].append(a[1:])
VO = {'AA': 'ɑː', 'AE': 'æ', 'AH': 'ʌ', 'AO': 'ɔː', 'AW': 'aʊ', 'AY': 'aɪ', 'EH': 'e', 'ER': 'ɝː', 'EY': 'eɪ', 'IH': 'ɪ', 'IY': 'iː', 'OW': 'oʊ', 'OY': 'ɔɪ', 'UH': 'ʊ', 'UW': 'uː'}
CO = {'B': 'b', 'CH': 'tʃ', 'D': 'd', 'DH': 'ð', 'F': 'f', 'G': 'ɡ', 'HH': 'h', 'JH': 'dʒ', 'K': 'k', 'L': 'l', 'M': 'm', 'N': 'n', 'NG': 'ŋ', 'P': 'p', 'R': 'r', 'S': 's', 'SH': 'ʃ', 'T': 't', 'TH': 'θ', 'V': 'v', 'W': 'w', 'Y': 'j', 'Z': 'z', 'ZH': 'ʒ'}
ON = set('p b t d k ɡ f v θ ð s z ʃ ʒ h m n l r j w tʃ dʒ pl pr pj bl br bj tr tw dr dw kl kr kw kj ɡl ɡr ɡw fl fr fj vj θr θw ʃr sp st sk sm sn sl sw sf spl spr spj str skr skw skj mj hj'.split())

def cmu(P):
    """ARPAbet → [(音, 重音级别或 None)]"""
    out = []
    for p in P:
        if p[-1].isdigit():
            v, s = p[:-1], int(p[-1]); q = VO[v]
            if not s: q = {'AH': 'ə', 'ER': 'ər', 'IY': 'i', 'UW': 'u', 'AO': 'ɔː'}.get(v, q)
            out.append((q, s))
        else: out.append((CO[p], None))
    k = [i for i, (_, s) in enumerate(out) if s == 1]  # 标了两个主重音的，留头一个
    return [(q, 2 if i in k[1:] else s) for i, (q, s) in enumerate(out)]

ES = [('eɪ', 'eɪ'), ('aɪ', 'aɪ'), ('aʊ', 'aʊ'), ('ɔɪ', 'ɔɪ'), ('oʊ', 'oʊ'), ('tʃ', 'tʃ'), ('dʒ', 'dʒ'), ('iː', 'iː'), ('uː', 'uː'), ('ɑː', 'ɑː'), ('ɔː', 'ɔː'), ('oː', 'ɔː'), ('ɜː', 'ɝː'), ('ɛ', 'e'), ('ɐ', 'ə'), ('ᵻ', 'ɪ'), ('ɚ', 'ər'), ('ɹ', 'r'), ('ɾ', 't'), ('ɔ', 'ɔː'), ('ɑ', 'ɑː'), ('u', 'u'), ('i', 'i'), ('ʔ', 't'), ('ɡ', 'ɡ')]
VS = set(VO.values()) | {'ə', 'ər', 'i', 'u'}
def espeak(us, gb):
    flap = [c for c in re.sub(r'tʃ|dʒ', '', gb) if c in 'td']; k = 0; seen = 0; out = []; st = 0; i = 0
    while i < len(us):
        c = us[i]
        if c in 'ˈˌ': st = 1 if c == 'ˈ' else 2; i += 1; continue
        if c in '.  ̩ː': i += 1; continue
        a, b = next(((a, b) for a, b in ES if us.startswith(a, i)), (c, c))
        if a in ('t', 'd', 'ɾ'):
            if a == 'ɾ' and k < len(flap): b = flap[k]
            k += 1
        out.append((b, st if b in VS else None)); st = 0 if b in VS else st; i += len(a)
    return out

def show(L, cut=None):
    """排成词典里的样子：重音点在音节前头，主重音后面的次重音不标；cut = 前缀占几个音，重音前的辅音别越过它"""
    v = [i for i, (q, s) in enumerate(L) if s is not None]; m = next((i for i in v if L[i][1] == 1), None)
    if m is None and v: m = v[0]
    pos = {}
    for n, i in enumerate(v):
        s = 1 if i == m else L[i][1]
        if s not in (1, 2) or i > m or len(v) == 1: continue
        if s == 2 and n + 1 < len(v) and v[n + 1] == m and L[i][0] in ('ɪ', 'ə', 'e', 'ʌ', 'ər', 'i', 'æ', 'ʊ'): continue
        lo = v[n - 1] + 1 if n else 0; j = i
        while j > lo and ''.join(q for q, _ in L[j - 1:i]) in ON: j -= 1
        if not n: j = 0
        if n and cut and j < cut <= i: j = cut
        pos[j] = 'ˈ' if i == m else 'ˌ'
    return '/' + ''.join(pos.get(i, '') + q for i, (q, _) in enumerate(L)) + '/'

def tidy(w, L, e=None):
    if w.startswith('un') and L[0][0] == 'ə' and L[1][0] == 'n': L[0] = ('ʌ', L[0][1])
    o = []
    for i, (q, s) in enumerate(L):
        if q == 'ər' and i + 1 < len(L) and L[i + 1][0] == 'r': q = 'ə'
        if q == 'r' and o and o[-1][0] == 'r': continue
        o.append((q, s))
    # CMU 把弱读的 i 一律记成 ə，引擎照拼写分 ɪ 和 ə，两边辅音一样就听引擎的
    if e and len(e) == len(o) and all((a[1] is None) == (b[1] is None) and (a[1] is not None or a[0] == b[0]) for a, b in zip(o, e)):
        o = [('ɪ', s) if q == 'ə' and b[0] == 'ɪ' else (q, s) for (q, s), b in zip(o, e)]
    return o
def cutat(w, L, seq):
    """词头那块占几个音：剩下的字母自己是个词、音也对得上，就从那儿断"""
    f = seq[0][0] if len(seq) > 1 and (seq[0][1] == 'p' or len(seq) == 2 and seq[1][1] == 'r') else ''  # 词根后头跟后缀的不从中间断
    for r in ({w[len(f):]} if f and w.startswith(f) else set()):
        for p in CMU.get(r, []):
            q = cmu(p); k = len(L) - len(q)
            if 0 < k and all((a[1] is None) == (b[1] is None) and (a[1] is not None or a[0] == b[0]) for a, b in zip(L[k:], q)): return k
GBV = re.compile('eɪ|aɪ|aʊ|ɔɪ|əʊ|eə|iə|ʊə|oː|ɔː|ɑː|ɜː|iː|uː|[ɒaæʌəɐɪiʊuɛeɔo]')
def polish(w, L, seq, e, gb):
    """只管印出来的样子：弱读的长音写短，in- un- 后头的鼻音照拼写写，hot 和 law 两个音照英式的分法分清，parallel 这类写 æ"""
    n = len(L); o = [list(x) for x in L]; v = [i for i, (_, s) in enumerate(L) if s is not None]
    for i in v:
        q, s = L[i]; near = i + 1 < n and L[i + 1][1] is not None
        if not s and q == 'ɝː': o[i][0] = 'ər'
        if not s and (q in ('iː', 'ɪ') and near or q == 'iː' and i == n - 1): o[i][0] = 'i'
        if not s and q == 'uː' and near: o[i][0] = 'u'
    f = seq[0][0] if seq else ''; k = {'in': 1, 'un': 1, 'en': 1, 'non': 2, 'con': 2}.get(f)
    if k and n > k + 1 and L[k][0] == 'ŋ' and L[k + 1][0] in ('k', 'ɡ') and (f != 'con' or not L[1][1]): o[k][0] = 'n'
    g = GBV.findall(gb); u = [q for q, s in e if s is not None]
    for m, i in enumerate(v):
        q, x = L[i][0], L[i + 1][0] if i + 1 < n else ''
        if len(g) == len(v):
            if q == 'ɔː' and g[m] == 'ɒ' and x in ('p', 't', 'k', 'b', 'd', 'tʃ', 'dʒ', 'z', 'ʃ', 'm', 'l', 'v') and 'au' not in w and ('al' not in w or 'qual' in w): o[i][0] = 'ɑː'
            if q == 'ɑː' and g[m] == 'ɔː' and x != 'r': o[i][0] = 'ɔː'
        if len(u) == len(v) and q == 'e' and x == 'r' and u[m] == 'æ': o[i][0] = 'æ'
    return [tuple(x) for x in o]
def late(w, L, pos, seq):
    """over- under- out- 开头的动词，重音落在后半（CMU 常常标在前半）"""
    if pos != 'v' or len(seq) < 2 or seq[0][0] not in ('over', 'under', 'out') or w in ('outlaw', 'outline', 'outsource', 'outfit'): return L
    v = [i for i, (_, s) in enumerate(L) if s is not None]; k = 1 if seq[0][0] == 'out' else 2
    if len(v) <= k or L[v[0]][1] != 1: return L
    m = next((i for i in v[k:] if L[i][1] == 2), v[k]); return [(q, s if s is None else 1 if i == m else 2 if i == v[0] else 0) for i, (q, s) in enumerate(L)]
def compound(seq, w):
    """两个单词拼的词：两半各念各的，前半重"""
    if len(seq) != 2 or any(k != 'r' for _, k in seq): return None
    a, b = (f for f, _ in seq)
    if a + b != w or a not in CMU or b not in CMU or len(a) < 3 or len(b) < 3: return None
    x, y = cmu(CMU[a][0]), cmu(CMU[b][0]); return [(q, s if s is None else s) for q, s in x] + [(q, 2 if s == 1 else 0 if s == 2 else s) for q, s in y]
def stress(L):
    v = [s for _, s in L if s is not None]; return (v.index(1), len(v)) if 1 in v else (0, len(v))
def same(a, b): (x, n), (y, m) = stress(a), stress(b); return x == y or n - x == m - y
KO = {'e': 'ɛ', 'ɝː': 'ɜː', 'r': 'ɹ', 'ər': 'ɚ'}
def speak(L):
    """反过来写成配音引擎认的样子"""
    v = {i for i, (_, s) in enumerate(L) if s is not None}; o = ''
    for i, (q, s) in enumerate(L):
        if q == 't' and i - 1 in v and i + 1 in v and not L[i + 1][1]: q = 'ɾ'
        o += ('ˈ' if s == 1 else 'ˌ' if s == 2 else '') + KO.get(q, q)
    return o

NEU = ['ness', 'less', 'ful', 'ly', 'ment', 'er', 'or', 'ing', 'ed', 'able', 'ship', 'hood', 'ish', 'y', 'some', 'like', 'proof', 'wise', 'ist', 'ism', 'ward']
def stem(w):
    """不挪重音的后缀：重音跟词干走"""
    for s in NEU:
        if w.endswith(s) and len(w) - len(s) > 2:
            b = w[:-len(s)]
            for x in (b, b + 'e', re.sub(r'(.)\1$', r'\1', b), re.sub('i$', 'y', b)):
                if x in CMU: return cmu(CMU[x][0]), s
    return None, None

FIX = {}
if os.path.exists(R + 'lex/say.fix.tsv'):
    for l in open(R + 'lex/say.fix.tsv', encoding='utf-8'):
        a = l.rstrip('\n').split('\t')
        if len(a) > 1 and l[0] != '#': FIX[a[0]] = a[1]
if __name__ == '__main__':
    from kokoro_onnx.tokenizer import Tokenizer
    T = Tokenizer(); ipa = {}; say = {}; N = collections.Counter(); odd = []
    TID = B['t']
    for w in B['w']:
        x = w[0]; tiles = []
        for q in w[6].split('|')[0].split('.'):
            c, _, g = q.partition('='); n = int(c[1:].split('~')[0], 36) - 1; tiles.append((g or B['t'][n][0], c[0]))  # (这个词里怎么写, 类别)
        if WA.get(x): N['词光'] += 1; continue
        gb = T.phonemize(x, 'en-gb'); e = espeak(T.phonemize(x, 'en-us'), gb); C = [cmu(p) for p in CMU.get(x.lower(), [])]; P = None; F = FIX.get(x)
        if F and F not in 'EC': P = cmu(F.split()); say[x] = speak(P); N['自己写的'] += 1
        elif F == 'E': P = e; N['判给引擎'] += 1
        elif C:
            P = next((c for c in C if same(c, e)), None); N['CMU'] += 1
            if not P: P = C[0]; say[x] = speak(P); N['判给词典' if F else '重音打架还没判'] += 1; F or odd.append((x, show(tidy(x, e)), show(tidy(x, P, e))))
        elif (c := compound(tiles, x)):
            N['两半拼'] += 1; P = c
            if len([1 for _, s in c if s is not None]) != len([1 for _, s in e if s is not None]) or stress(c)[0] != stress(e)[0]: say[x] = speak(P); N['两半拼、引擎不对'] += 1
        else:
            N['引擎'] += 1; P = e; s, suf = stem(x)
            if s and stress(s)[0] != stress(e)[0]: N['跟词干对不上'] += 1; odd.append((x, show(e), '词干 ' + show(s)))
        Q = late(x, P, w[2], tiles)
        if Q is not P: P = Q; say[x] = speak(P); N['动词重音挪后'] += 1
        P = polish(x, tidy(x, P, e), tiles, tidy(x, e), gb); ipa[x] = show(P, cutat(x, P, tiles) if tiles else None)
    json.dump(ipa, open(R + 'lex/ipa.json', 'w'), ensure_ascii=False); json.dump(say, open(R + 'lex/say.json', 'w'), ensure_ascii=False)
    print(dict(N)); json.dump(odd, open(os.environ.get('ODD', '/dev/null'), 'w'), ensure_ascii=False)
