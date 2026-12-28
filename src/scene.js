// 一个词演哪一幕：词根给图形和动作，前缀给红的那一笔，后缀给收尾，看得见摸得着的词最后换成它自己的样子。网页和打包脚本共用。
const FORM = { n: ['人', '物', '名', '状态'], a: ['形'], v: ['动', '使'], d: ['副'] }, BY = { n: '名', v: '动', a: '形', d: '副' };
const FOLK = /(?:[人者员家师手商生客主士派户官犯匠徒长汉兵盗众医警佬族贼王童妻妇娘鬼贩匪民傅友仆丁丐星才卒工父狂迷敌兄弟姐妹侣]|分子|贩子|黑子|花花公子|冒牌货|猎头|人物|冤大头|组织核心|半吊子|一代|男高音|放贷方|发行方|出资方|污染的一方|公司|出版社|监管机构|精炼厂|装瓶厂|装备店|报刊店|骗子|疯子|傻子|孩子|妻子|司机|主管|顾问|祖先|先驱|教练|裁判|后代|经理|编辑|家教|代表|青少年|小孩|股东|后卫|线卫|前锋|边锋|粉丝|指挥|裁缝|主角|保姆|主播|总统|教授|皇帝|会计|前任|继任|中尉|父亲|母亲|嘉宾|看守|坏蛋|笨蛋|知己|同谋|保安|先知|卧底|女郎|中介|被告|编剧|名流|老板|名人|翻译|导演|首脑|领袖|将军|上将|少校|元帅|冠军|新郎|新娘|公爵|伯爵|奴隶|懒虫)$/, STUFF = /(?:分母|饰品|家具|扳手|后者)$/;
const folk = w => { const h = w.zh.split('、')[0]; return FOLK.test(h) && !STUFF.test(h); }, PLACE = /(?:厂|室|所|场|馆|台|堂|库|院|舍|庄|店|宅邸|领土|洗手间|炼狱|保管处)(?:、|$)/, SICK = /病|症|炎|结核|纤维化/, MADE = /^(?:gold|wood|wool|silk|earth|ash|lead|oak|braz|lin)en$/;
/** 夹在中间、照规则会判错的，逐词定 */
const ONE = Object.fromEntries(Object.entries({ 更: 'posterity preposterous outerwear', 形: 'slippery easterly referential favoritism', 名: 'oriental exponential sonorous timorous dolorous', 物: 'criterion criteria', 人: 'pictorial sartorial ministry actress waitress reportorial protectorate', 动: 'administration administrative administrate ministration hindrance' }).flatMap(([q, L]) => L.split(' ').map(w => [w, q])));
/** 说的是一件事、一种心情，算不上“物”：terror 恐惧、accident 事故 */
const ABST = new Set('error terror horror humor vigor tremor clamor splendor rigor fervor candor squalor furor valor stupor rancor ardor torpor languor misdemeanor manor parlor river dinner supper corner quarter manner prayer soccer merger frontier remainder homer ouster patter breather misnomer rejoinder qualifier doubleheader decider refresher glacier restaurant covenant penchant accident incident precedent gradient coefficient occident median prerequisite perquisite'.split(' '));
/** 夹在中间的那块，连同它前面的，先拼成了哪个词：educator 里的 educate、mysterious 里的 mystery */
function baseOf(book, o, j) {
  const w = book.words[o.i].w, L = k => (o.g ? o.g[k] : book.tiles[o.ids[k]].f), fit = q => q && q.ks[q.ids.length - 1] === 's' && q.zs[q.ids.length - 1] === o.zs[j] && !book.words[q.i].x, d = book.dict.get(book.key(o.ids.slice(0, j + 1))), D = d ? [d, ...(d.same || [])].filter(q => fit(q) && q.zs.join() === o.zs.slice(0, j + 1).join()) : [];
  const near = D.find(q => w.startsWith(book.words[q.i].w.replace(/[ey]$/, ''))) || D[0]; if (near) return near;
  for (let s = 0; s < j && (!s || o.ks[s - 1] === 'p'); s++) { let u = ''; for (let i = s; i <= j; i++) u += L(i); for (const v of [u, u + 'e', u.replace(/i$/, 'y')]) { const x = book.find(v); if (x && !x.x && fit(x.keys[0])) return x.keys[0]; } } return null;
}
/** 后缀在这个词里到底是哪个意思。同一个写法有好几种：看词性，看中文，夹在中间的看它前面已经拼成了什么词。讲法和画都听它的 */
export function tailOf(book, o, j) {
  const z = o.zs[j], P = z.split('、'), w = book.words[o.i], p = w.p, f = book.tiles[o.ids[j]].f;
  if (j < o.ids.length - 1) {
    if (P.length < 2) return z; if (P.includes('人') && Object.hasOwn(ONE, w.w)) return ONE[w.w];
    if (o.ks[j + 1] === 's' && /^(?:副|副、形)$/.test(o.zs[j + 1]) && P.includes('形')) return '形'; if (z === '动、形' && /^(?:ion|ive|ory|ed|ing)$/.test(book.tiles[o.ids[j + 1]].f)) return '动';
    const q = j ? baseOf(book, o, j) : null; if (q) return tailOf(book, q, q.ids.length - 1); return P.includes('人') && P.includes('形') || z === '副、形' ? '形' : z === '人、物' ? '物' : z === '场所、名' ? '名' : P[0];
  }
  if (P.length < 2) return z === '人' && (p !== 'n' || !folk(w) && !/(?:会|方|党)$/.test(w.zh)) ? BY[p] || z : z;
  if (P.includes('人')) return /^[eo]r$/.test(f) && (p === 'a' || p === 'd' || w.w === 'latter') ? '更' : p === 'n' ? (folk(w) ? '人' : ABST.has(w.w) ? '名' : '物') : BY[p] || P[0]; // major、senior、later 里的是“更”
  if (z === '使、材料') return MADE.test(w.w) ? '材料' : p === 'v' ? '使' : '形'; if (z === '场所、名') return p === 'n' && PLACE.test(w.zh) ? '场所' : '名'; if (z === '形、处') return p === 'n' ? (PLACE.test(w.zh) ? '处所' : '名') : '形';
  if (z === '时期、身份') return f === 'heid' || w.w === 'apartheid' ? '名' : /^(?:child|boy|girl|adult|woman|man)hood$/.test(w.w) ? '时期' : /^(?:neighbor|likeli|liveli|false)hood$/.test(w.w) ? '名' : '身份'; if (z === '病、过程') return p === 'v' ? '动' : SICK.test(w.zh) ? '病' : '过程'; if (z === '免、无') return '无'; if (p === 'o' && f === 'ing') return '正在'; // during、including
  return P.find(x => (FORM[p] || []).includes(x)) || BY[p] || P[0];
}
/** 收哪一笔尾：语法用的后缀只看最后一个 */
const ENDS = { 物: 'noun', 状态: 'noun', 材料: 'adj', 场所: 'place', 处所: 'place', 时期: 'noun', 病: 'ill', 过程: 'noun' };
function endOf(book, o, j, S) { const last = j === o.ids.length - 1; if (!last && o.zs[j].includes('、') && !S[o.zs[j]]) return ''; const q = tailOf(book, o, j), e = S[q] || ENDS[q] || 'none'; return last || !/^(adj|noun|verb|adv)$/.test(e) ? e : ''; }
const part = s => (s[0] === '=' ? { f: s.slice(1), k: 'pop' } : { i: s.slice(0, s.indexOf('/')), k: s.slice(s.indexOf('/') + 1) });
/** C 是查图的表：r 每块字每个意思一条，p 前缀意思 → 动作，s 后缀意思 → 收尾，w 词 → 自己的图形，f 弱的也得换的词 */
export function sceneOf(book, C, i) {
  const w = book.words[i], o = w.keys[0], sc = { a: [], p: [], s: [], z: '', zk: '' };
  o.ids.forEach((t, j) => { const T = book.tiles[t], f = o.g ? o.g[j] : T.f, z = o.zs[j]; if (w.x) { sc.a.push({ f, k: 'pop' }); return; } if (o.ks[j] === 'r') sc.a.push({ f, ...part(((C.r[t] || '').split(' '))[Math.max(0, T.gs.indexOf(z))] || '=' + f) }); else if (o.ks[j] === 'p') sc.p.push(C.p[z] || 'plain'); else { const e = endOf(book, o, j, C.s); if (e) sc.s.push(e); } });
  if (!sc.a.length) { sc.a.push({ f: o.g ? o.g[0] : book.tiles[o.ids[0]].f, k: 'pop' }); } // 没有词根的（upward）：第一块字自己就是演员，照样往上走
  const own = C.w[i]; if (own && own[0] === '=') { sc.z = own; sc.zk = 'pop'; } else if (own) { const [g, k] = own.split('/'); if (!(sc.a.length === 1 && sc.a[0].i === g && !sc.p.length)) { sc.z = g; sc.zk = k; } } return sc;
}
/** 只要拆法那一幕，不亮出词自己的样子：订单里提示用 */
export const bare = sc => (sc.z ? { ...sc, z: '', zk: '' } : sc);
/** 这一幕要用到哪些图形 */
export const artOf = sc => { const s = new Set(); for (const a of sc.a) if (a.i) s.add(a.i); if (sc.z && sc.z[0] !== '=') s.add(sc.z); for (const e of sc.s) if (e === 'who') s.add('@who'); else if (e === 'lady') s.add('@lady'); return [...s]; };
/** 一块字自己的画，每个意思一幅：词根演它的意思；前缀、后缀拿这块字当演员，看它往哪儿动、收什么尾 */
export function tileScenes(book, C, t) { const T = book.tiles[t]; if (T.k === 'r') { const L = (C.r[t] || '').split(' '); return T.gs.map((z, k) => [z, { a: [{ f: T.f, ...part(L[k] || '=' + T.f) }], p: [], s: [], z: '', zk: '' }]); }
  const out = [], had = new Set(); for (const z of T.gs) for (const q of T.k === 's' && !C.s[z] ? z.split('、') : [z]) { const m = T.k === 'p' ? C.p[q] || 'plain' : C.s[q] || { 人: 'who', 物: 'noun', 名: 'noun', 状态: 'noun', 形: 'adj', 动: 'verb', 使: 'verb', 副: 'adv', 材料: 'verb', 场所: 'place' }[q] || 'none'; if (had.has(m)) continue; had.add(m); out.push([q, { a: [{ f: T.f, k: 'still' }], p: T.k === 'p' ? [m] : [], s: T.k === 's' ? [m] : [], z: '', zk: '' }]); } return out; }
