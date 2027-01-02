"""切字体：只留这一页用得到的字。用法：~/dev/huozi/design/.venv/bin/python tools/fonts.py   输出 site/f/*.woff2 和 src/fonts.css"""
import sys, os, json, glob, shutil, collections
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); H = os.environ.get('HUOZI', os.path.join(R, '../huozi')); sys.path.insert(0, H + '/design/tools')
import build_fonts as B
from fontTools import subset
OUT = R + '/site/f'; os.makedirs(OUT, exist_ok=True)
for f in glob.glob(OUT + '/*'): os.remove(f)
HAN = lambda s: [c for c in s if ord(c) > 0x2E7F]
bk = json.load(open(R + '/site/d/book.json')); ui = set(B.PUNCT) | {'＋', '＝', '→', '〔', '〕', '▢'}
for p in glob.glob(R + '/src/*.js') + glob.glob(R + '/src/*.html') + glob.glob(R + '/src/style.css'): ui |= set(HAN(open(p, encoding='utf-8').read()))
# 粗宋给词义，仿宋给讲法和例句；都按出现得多不多分片，用到哪片取哪片
song, fang = collections.Counter(), collections.Counter()
for t in bk['t']: fang.update(c for g in t[2] for c in HAN(g))
for w in bk['w']: k = 4 if w[3] < 5000 else 2 if w[3] < 12000 else 1; song.update({c: k for c in HAN(w[1])}); fang.update({c: k for c in HAN(w[1])})
for x in bk.get('i', []): song.update({c: 6 for c in HAN(x[1])})
for f in bk.get('f', []): fang.update(HAN(f[1] + f[2]))
for z in json.load(open(R + '/site/d/why.json')).values(): fang.update(HAN(z))
for z in bk.get('o', {}).values(): fang.update(HAN(z))
for p in glob.glob(R + '/site/d/e/*.json'):
    for d in json.load(open(p)).values():
        for s in d.get('s', []): song.update(HAN(s[1]))
        for s in d.get('x', []) + d.get('c', []): fang.update(HAN(s[1]))
        fang.update(HAN(d.get('k', '')))
def cut(cnt, N=230):
    rest = [c for c, _ in cnt.most_common() if c not in ui]; return [sorted(ui)] + [rest[i:i + N] for i in range(0, len(rest), N)]
slices, slicef = cut(song), cut(fang); print('界面字', len(ui), '粗宋', sum(map(len, slices)), '字', len(slices), '片，仿宋', sum(map(len, slicef)), '字', len(slicef), '片')
def rng(cs):
    a = sorted(ord(c) for c in cs); out = []; s = p = a[0]
    for x in a[1:] + [None]:
        if x is not None and x == p + 1: p = x; continue
        out.append(f'U+{s:X}' if s == p else f'U+{s:X}-{p:X}'); s = p = x
    return ','.join(out)
css, tot, lost = [], 0, set()
def make(path, family, name, chars, latin, alias={}):
    global tot
    o = subset.Options(); o.flavor = 'woff2'; o.hinting = False; o.desubroutinize = True; o.notdef_outline = True; o.layout_features = ['kern'] if latin else ['halt', 'palt', 'kern', 'locl', 'ccmp']
    f = subset.load_font(os.path.join(B.SRC, path), o); cm = f.getBestCmap(); lost.update(c for c in chars if ord(c) not in cm and ord(c) not in alias and ord(c) > 0x7F)
    for a, b in alias.items():
        for s in f['cmap'].tables:
            if s.isUnicode() and b in s.cmap: s.cmap[a] = s.cmap[b]
    if 'Song' in family: B.upright_bang(f); B.move_left(f)
    s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(f); n = f['name']; n.names = [r for r in n.names if r.nameID in {0, 13, 14}]
    for i, v in {1: family, 2: 'Regular', 3: name, 4: family, 6: name, 10: f'Subset of {os.path.basename(path)}, renamed as the OFL requires.'}.items(): n.setName(v, i, 3, 1, 0x409)
    if 'CFF ' in f: c = f['CFF '].cff; c.fontNames = [name]; t = c.topDictIndex[0]; t.FullName = family; t.FamilyName = family
    d = f'{OUT}/{name}.woff2'; subset.save_font(f, d, o); tot += os.path.getsize(d)
face = lambda fam, name, w, ur='': css.append(f'@font-face{{font-family:"{fam}";src:url(f/{name}.woff2) format("woff2");font-weight:{w};font-display:swap{";unicode-range:" + ur if ur else ""}}}')
J = 'chill-jinshu-mincho-b2-soft/ChillJinshuMinchoB2Soft'
for i, cs in enumerate(slices): make(J + 'Bold.otf', 'PB Song', f'PBSong-{i}', set(cs), False); face('PB Song', f'PBSong-{i}', 700, rng(cs))
make(J + 'ExtraBold.otf', 'PB Head', 'PBHead', set('拼版号外停印'), False); face('PB Head', 'PBHead', 800)
# 当锚用的大汉字，单独一套，免得和标题里的字粗细不齐
import re; ZI = set(''.join(re.findall(r"'([\u4e00-\u9fff])'", open(R + '/src/zi.js', encoding='utf-8').read()))); make(J + 'ExtraBold.otf', 'PB Zi', 'PBZi', ZI, False); face('PB Zi', 'PBZi', 800)
for i, cs in enumerate(slicef): make('zhuque-fangsong/ZhuqueFangsong-Regular.ttf', 'PB Fang', f'PBFang-{i}', set(cs), False); face('PB Fang', f'PBFang-{i}', 400, rng(cs))
AB = set(map(chr, range(0x20, 0x7F))) | set('×·–—’‘“”')
# 音标用仿宋里自带的那套，长音符它没有，拿冒号顶上
IPA = set(map(chr, range(0x61, 0x7B))) | set("əɪʊʌɑɒɔæɛɜɝɚɹɾŋθðʃʒɡˈˌː'/(),.- "); ACC = set('éèêëàâäçñöüïîôåáíóúø£€¥®©°½¼²³')
for st, w in (('Regular', 400), ('Bold', 700)): make(f'old-standard-tt/OldStandard-{st}.ttf', 'PB Roman', f'PBRoman-{st}', AB | ACC, True); face('PB Roman', f'PBRoman-{st}', w)
make('zhuque-fangsong/ZhuqueFangsong-Regular.ttf', 'PB IPA', 'PBIPA', IPA, True, {0x2D0: 0x3A}); face('PB IPA', 'PBIPA', 400)
open(R + '/src/fonts.css', 'w', encoding='utf-8').write('\n'.join(css) + '\n')
for d in ('chill-jinshu-mincho-b2-soft', 'zhuque-fangsong', 'old-standard-tt'): lic = next(f for f in os.listdir(os.path.join(B.SRC, d)) if f in ('LICENSE.txt', 'OFL.txt')); shutil.copyfile(os.path.join(B.SRC, d, lic), f'{OUT}/LICENSE-{d}.txt')
print('字体共', round(tot / 1024), 'KB；字体里没有的字：', ''.join(sorted(lost)))
