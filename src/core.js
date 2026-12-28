// 拼版的规则：四乘四的版面、连成词、开印、发字。不碰界面，页面和模拟共用。
export const N = 4, CELLS = 16, HAND = 3, BASE = [0, 0, 10, 40, 160];
export const LINES = [...Array(4)].flatMap((_, i) => [[0, 1, 2, 3].map(j => i * 4 + j), [0, 1, 2, 3].map(j => j * 4 + i)]); // 偶数是横行，奇数是竖列
const OF = [...Array(16)].map((_, c) => [LINES[(c >> 2) * 2], LINES[(c & 3) * 2 + 1]]);
/** 把词表变成好查的样子。字块用小整数编号，0 是空格 */
export function makeBook(raw) {
  const id = {}, tiles = [null]; for (const k in raw.t) { id[k] = tiles.length; tiles.push({ id: tiles.length, k: k[0], f: raw.t[k][0], zh: raw.t[k][1], lv: raw.t[k][2] }); }
  const words = raw.w.map(([w, zh, p, r, a, x], i) => ({ i, w, zh, p, r, a, x: x || 0, keys: [] })), dict = new Map(), key = a => a.reduce((s, x, i) => s + x * 256 ** i, 0);
  for (const [k, i, g] of raw.s) { const ids = k.split('|').map(x => id[x]), o = { i, ids, g: g ? g.split('|') : null, n: ids.length, root: ids.find(x => tiles[x].k === 'r') }; dict.set(key(ids), o); words[i].keys.push(o); }
  const byRoot = new Map(); for (const w of words) for (const o of w.keys) { if (!byRoot.has(o.root)) byRoot.set(o.root, []); byRoot.get(o.root).push(o); }
  const memo = new Map();
  /** 一行四格里能连成的词怎么亮：互不重叠，挑总分最高的一套；ord 是来件要的词，它优先 */
  function line(a, b, c, d, ord = -1) {
    const k = a + b * 256 + c * 65536 + d * 16777216; let R = memo.get(k); if (!R) { const v = [a, b, c, d], all = []; for (let n = 4; n > 1; n--) for (let s = 0; s + n <= 4; s++) { let q = 0, ok = 1; for (let i = 0; i < n; i++) { if (!v[s + i]) { ok = 0; break; } q += v[s + i] * 256 ** i; } const o = ok && dict.get(q); if (o) all.push({ s, n, o }); } R = { all, best: solve(all, -1), i: new Set(all.map(x => x.o.i)) }; memo.set(k, R); }
    return ord >= 0 && R.i.has(ord) ? solve(R.all, ord) : R.best;
  }
  function solve(all, ord) { if (all.length < 2) return all; let top = [], m = -1; const go = (i, used, pts, got) => { if (i === all.length) { if (pts > m) { m = pts; top = got; } return; } const x = all[i], k = (1 << x.n) - 1 << x.s; if (!(used & k)) go(i + 1, used | k, pts + BASE[x.n] * (x.o.i === ord ? 3 : 1), [...got, x]); go(i + 1, used, pts, got); }; go(0, 0, 0, []); return top; }
  return { tiles, words, id, dict, byRoot, line, get: s => id[s] };
}
/** 整张版面上亮着的词 */
export function lit(book, b, ord = -1) { const out = []; LINES.forEach((L, j) => { for (const x of book.line(b[L[0]], b[L[1]], b[L[2]], b[L[3]], ord)) { const cells = L.slice(x.s, x.s + x.n); out.push({ cells, m: cells.reduce((s, c) => s | 1 << c, 0), n: x.n, o: x.o, i: x.o.i, down: j % 2 === 1 }); } }); return out; }
/** 共用字块的词连成一组，一组一起印 */
export function groups(L) { const G = []; for (const x of L) { let g = { m: x.m, L: [x] }; for (let i = G.length - 1; i >= 0; i--) if (G[i].m & g.m) { g = { m: g.m | G[i].m, L: [...G[i].L, ...g.L] }; G.splice(i, 1); } G.push(g); } return G; }
/** 一组里同一个词只算一次 */
export function uniq(L) { const M = new Map(); for (const x of L) { const y = M.get(x.i); if (!y || y.n < x.n) M.set(x.i, x); } return [...M.values()]; }
/** 一组能得多少：每个词按块数算，订单上的三倍，连着几个不同的词就乘几 */
export function worth(L, order = -1) { let s = 0; const U = uniq(L); for (const x of U) s += BASE[x.n] * (x.i === order ? 3 : 1); return s * U.length; }
/** 来件的词一印，挨着这一组的废字跟着清走（别的亮着的词不动） */
export function sweep(b, m, L) { let keep = 0; for (const x of L) keep |= x.m; const out = []; for (let c = 0; c < 16; c++) if (b[c] && !(keep >> c & 1) && ((c & 3) && m >> c - 1 & 1 || (c & 3) < 3 && m >> c + 1 & 1 || c > 3 && m >> c - 4 & 1 || c < 12 && m >> c + 4 & 1)) out.push(c); return out; }
export { OF };
