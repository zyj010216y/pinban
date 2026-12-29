// 拼版的规则：四乘四的版面、连成词、开印、发字。不碰界面，页面和模拟共用。
export const N = 4, CELLS = 16, HAND = 3, BASE = [0, 0, 10, 40, 160];
export const LINES = [...Array(4)].flatMap((_, i) => [[0, 1, 2, 3].map(j => i * 4 + j), [0, 1, 2, 3].map(j => j * 4 + i)]); // 偶数是横行，奇数是竖列
const OF = [...Array(16)].map((_, c) => [LINES[(c >> 2) * 2], LINES[(c & 3) * 2 + 1]]);
const B = 8192; // 字块编号的进位，四块字连成一个数
/** 把词表变成好查的样子。字块用小整数编号，0 是空格；同样的字面就是同一块。
 *  raw.t: [字面, 类别 p r s, [意思…]]；raw.w: [词, 中文, 词性, 词频排名, 级别, 讲不通, 拆法]；raw.i: 每一期 [级别, 名字, 词根, 词] */
export function makeBook(raw) {
  const id = {}, tiles = [null]; for (const [f, k, gs, both] of raw.t) { id[f] = tiles.length; tiles.push({ id: tiles.length, k, f, zh: both || gs[0], gs }); }
  const words = raw.w.map(([w, zh, p, r, lv, x, s], i) => ({ i, w, zh, p, r, lv, x, s, keys: [] })), at = new Map(words.map(w => [w.w, w.i])), dict = new Map(), key = a => a.reduce((s, x, i) => s + x * B ** i, 0), byRoot = new Map(), byTile = new Map(), push = (M, k, o) => { const a = M.get(k); a ? a.push(o) : M.set(k, [o]); };
  for (const w of words) for (const q of w.s.split('|')) { const ids = [], ks = [], zs = [], g = []; for (const c of q.split('.')) { const [a, s] = c.split('='), [n, z] = a.slice(1).split('~'), t = parseInt(n, 36); ids.push(t); ks.push(a[0]); zs.push(tiles[t].gs[z || 0]); g.push(s || tiles[t].f); }
    const o = { i: w.i, ids, ks, zs, g: g.some((s, j) => s !== tiles[ids[j]].f) ? g : null, n: ids.length, root: ids[Math.max(0, ks.indexOf('r'))] }; const k = key(ids), d = dict.get(k); if (!d || words[d.i].x && !w.x) dict.set(k, o); else if (d.i !== w.i && !w.x) (d.same ||= [d]).push(o); /* 同样几块字、两个词（attitude aptitude）：先后都能亮 */ w.keys.push(o); for (const t of new Set(ids)) push(byTile, t, o); const R = new Set(ids.filter((_, j) => ks[j] === 'r')); if (!R.size) R.add(o.root); for (const r of R) push(byRoot, r, o); }
  const memo = new Map();
  /** 一行四格里能连成的词怎么亮：互不重叠，挑总分最高的一套；ord 是来件要的词，它优先 */
  function line(a, b, c, d, ord = -1) {
    const k = a + b * B + c * B * B + d * B * B * B; let R = memo.get(k); if (!R) { const v = [a, b, c, d], all = []; for (let n = 4; n > 1; n--) for (let s = 0; s + n <= 4; s++) { let q = 0, ok = 1; for (let i = 0; i < n; i++) { if (!v[s + i]) { ok = 0; break; } q += v[s + i] * B ** i; } const o = ok && dict.get(q); if (o) all.push({ s, n, o }); } R = { all, best: solve(all, -1), i: new Set(all.flatMap(x => (x.o.same || [x.o]).map(o => o.i))) }; if (memo.size > 60000) memo.clear(); memo.set(k, R); }
    return ord >= 0 && R.i.has(ord) ? solve(R.all, ord) : R.best;
  }
  const isOrd = (o, ord) => o.i === ord || !!o.same && o.same.some(y => y.i === ord);
  function solve(all, ord) { if (all.length < 2) return all; let top = [], m = -1; const go = (i, used, pts, got) => { if (i === all.length) { if (pts > m) { m = pts; top = got; } return; } const x = all[i], k = (1 << x.n) - 1 << x.s; if (!(used & k)) go(i + 1, used | k, pts + BASE[x.n] * (isOrd(x.o, ord) ? 3 : 1), [...got, x]); go(i + 1, used, pts, got); }; go(0, 0, 0, []); return top; }
  // 每个词根能拼多少常用词；大的排前面
  const wd = new Map(); for (const [r, L] of byRoot) { const s = new Set(); for (const o of L) if (!words[o.i].x && words[o.i].r <= 16000) s.add(o.i); wd.set(r, s.size); } const wide = r => wd.get(r) || 0, bases = [...wd.keys()].filter(r => tiles[r].k === 'r' && wide(r) >= 12).sort((a, b) => wide(b) - wide(a));
  const issues = (raw.i || []).map(([lv, name, roots, ws], n) => ({ n, lv, name, roots, words: ws }));
  // 每个词的细节放在哪一份里：在期里的跟着期走；没排期的按词根挨着放，满一百二十个另起一份，编号接在各期后面
  const wAt = new Map(), rAt = new Map(); issues.forEach(x => { x.words.forEach(i => wAt.set(i, x.n)); x.roots.forEach(r => rAt.has(r) || rAt.set(r, rAt.size)); });
  const far = new Map(), rest = new Map(); if (issues.length) { for (const w of words) if (!wAt.has(w.i)) { const o = w.keys[0]; push(rest, o.ids.find(t => rAt.has(t)) ?? o.root, w.i); } let k = issues.length, c = 0; for (const [, L] of [...rest].sort((a, b) => (rAt.get(a[0]) ?? 1e6 + a[0]) - (rAt.get(b[0]) ?? 1e6 + b[0]))) { if (c && c + L.length > 120) { k++; c = 0; } c += L.length; for (const i of L) far.set(i, k); } } const homeOf = i => wAt.get(i) ?? far.get(i) ?? 0;
  const FM = new Map(); for (const [name, zh, lang, word, ids] of raw.f || []) for (const i of ids) FM.set(i, { name, zh, from: lang + (word ? ` ${word}` : ''), forms: ids.map(j => [tiles[j].f, j]) }); const famOf = t => FM.get(t) || null, noteOf = t => (raw.o || {})[t] || '';
  return { key, homeOf, famOf, noteOf, issueOf: i => wAt.get(i), tiles, words, id, dict, byRoot, byTile, line, issues, wide, bases, get: s => id[s.includes(':') ? s.slice(2) : s], find: w => (at.has(w) ? words[at.get(w)] : null) };
}
/** 整张版面上亮着的词；seen 告诉它哪些印过了，同样几块字的两个词先亮没印过的 */
export function lit(book, b, ord = -1, seen = null) { const out = []; LINES.forEach((L, j) => { for (const x of book.line(b[L[0]], b[L[1]], b[L[2]], b[L[3]], ord)) { const cells = L.slice(x.s, x.s + x.n), S = x.o.same, o = S ? S.find(y => y.i === ord) || (seen && S.find(y => !seen(y.i))) || x.o : x.o; out.push({ cells, m: cells.reduce((s, c) => s | 1 << c, 0), n: x.n, o, i: o.i, down: j % 2 === 1 }); } }); return out; }
/** 共用字块的词连成一组，一组一起印 */
export function groups(L) { const G = []; for (const x of L) { let g = { m: x.m, L: [x] }; for (let i = G.length - 1; i >= 0; i--) if (G[i].m & g.m) { g = { m: g.m | G[i].m, L: [...G[i].L, ...g.L] }; G.splice(i, 1); } G.push(g); } return G; }
/** 一组里同一个词只算一次 */
export function uniq(L) { const M = new Map(); for (const x of L) { const y = M.get(x.i); if (!y || y.n < x.n) M.set(x.i, x); } return [...M.values()]; }
/** 一组能得多少：每个词按块数算，订单上的三倍，连着几个不同的词就乘几 */
/** 这一组里哪个词交得上订单：就是它，或者中文、词性都一样的（drily / dryly）。交不上回 -1 */
export const met = (book, L, order) => { if (order < 0) return -1; const w = book.words[order], x = L.find(x => x.i === order) || L.find(x => book.words[x.i].zh === w.zh && book.words[x.i].p === w.p); return x ? x.i : -1; };
export function worth(L, order = -1) { let s = 0; const U = uniq(L); for (const x of U) s += BASE[x.n] * (x.i === order ? 3 : 1); return s * U.length; }
/** 来件的词一印，挨着这一组的废字跟着清走（别的亮着的词不动） */
export function sweep(b, m, L) { let keep = 0; for (const x of L) keep |= x.m; const out = []; for (let c = 0; c < 16; c++) if (b[c] && !(keep >> c & 1) && ((c & 3) && m >> c - 1 & 1 || (c & 3) < 3 && m >> c + 1 & 1 || c > 3 && m >> c - 4 & 1 || c < 12 && m >> c + 4 & 1)) out.push(c); return out; }
export { OF };
