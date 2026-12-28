// 一个词演哪一幕：词根给图形和动作，前缀给红的那一笔，后缀给收尾，看得见摸得着的词最后换成它自己的样子。网页和打包脚本共用。
const FORM = { n: ['人', '物', '名', '状态', '材料', '场所'], a: ['形'], v: ['动', '使'], d: ['副'] };
const FOLK = /(?:[人者员家师手商生客主士派户官犯匠徒长汉兵盗众医警佬族贼王童妻妇娘鬼贩匪民傅友仆丁丐星才卒工父狂迷敌兄弟姐妹侣]|分子|骗子|疯子|傻子|孩子|妻子|司机|主管|顾问|祖先|先驱|教练|裁判|后代|经理|编辑|家教|代表|青少年|小孩|股东|后卫|线卫|前锋|边锋|粉丝|指挥|裁缝|主角|保姆|主播|总统|教授|皇帝|会计|前任|继任|中尉|父亲|母亲|嘉宾|看守|坏蛋|笨蛋|知己|同谋|保安|先知|卧底|女郎|中介|被告|编剧|名流|老板|名人|翻译|导演|首脑|领袖|将军|上将|少校|元帅|冠军|新郎|新娘|公爵|伯爵|奴隶|懒虫)$/, STUFF = /(?:分母|饰品|家具)$/;
/** 后缀在这个词里收什么尾：er 有时是人，有时是物；语法用的后缀只看最后一个 */
function endOf(z, last, w, S) {
  if (!z.includes('、') || S[z]) { const e = S[z] || 'none'; return last || !/^(adj|noun|verb|adv)$/.test(e) ? e : ''; }
  if (!last) return ''; const P = z.split('、'), q = P.find(x => (FORM[w.p] || []).includes(x)) || P[0]; if (q === '人') { const h = w.zh.split('、')[0]; return FOLK.test(h) && !STUFF.test(h) ? 'who' : 'noun'; } return S[q] || { 物: 'noun', 名: 'noun', 状态: 'noun', 材料: 'verb', 场所: 'place' }[q] || 'none';
}
const part = s => (s[0] === '=' ? { f: s.slice(1), k: 'pop' } : { i: s.slice(0, s.indexOf('/')), k: s.slice(s.indexOf('/') + 1) });
/** C 是查图的表：r 每块字每个意思一条，p 前缀意思 → 动作，s 后缀意思 → 收尾，w 词 → 自己的图形，f 弱的也得换的词 */
export function sceneOf(book, C, i) {
  const w = book.words[i], o = w.keys[0], sc = { a: [], p: [], s: [], z: '', zk: '' };
  o.ids.forEach((t, j) => { const T = book.tiles[t], f = o.g ? o.g[j] : T.f, z = o.zs[j]; if (w.x) { sc.a.push({ f, k: 'pop' }); return; } if (o.ks[j] === 'r') sc.a.push({ f, ...part(((C.r[t] || '').split(' '))[Math.max(0, T.gs.indexOf(z))] || '=' + f) }); else if (o.ks[j] === 'p') sc.p.push(C.p[z] || 'plain'); else { const e = endOf(z, j === o.ids.length - 1, w, C.s); if (e) sc.s.push(e); } });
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
