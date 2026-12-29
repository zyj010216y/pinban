// 发字：一版只用这一期的词根。手边常备几个，前后缀按“跟这几个词根能拼出多少词”来发，没印过的词多给机会；隔一阵换一个词根。开头手松，越往后越紧。
export const DEAL = { k0: 3, k1: 7, grow: 20, use0: .78, use1: .04, warm: 8, ramp: 46, ext: .6, cap0: 6000, cap1: 8000, life: 7, mix: [.34, .33, .33], order: 12, help: .5, far: .75, fresh: 4, review: .4, vocab: 4500, rich: 14, keen: 1, base: .7, lean: .3, loose: 3, floor: 5, times: 2, gap: [7, 12] };
/** set: { roots 这一期的词根, words 这一期的词, got 印过的词, due 到日子该复习的词, news 开印前刚看过的新词, skip 自己说会的，不再要 }，后几个是 Set 或数组 */
export function makeDealer(book, rand, set, opt = {}, from = null) {
  const O = { ...DEAL, ...opt }, T = book.tiles, W = book.words, aim = new Set(set.words), got = new Set(set.got), skip = new Set(set.skip), due = [...(set.due || [])], news = [...(set.news || [])], newR = r => news.some(i => !done.has(i) && W[i].keys[0].ids.includes(r)); let step = from ? from.step : 0, order = from ? from.order : null, memo = null; const active = from ? from.active.slice() : [], used = new Map(from ? from.used : []), past = from ? from.past.slice() : [], done = new Set(from ? from.done : []), again = (from?.again || []).map(x => x.slice()), tries = new Map(from?.tries || []);
  /** 返单：刚认的词一局里要考两回，隔一阵再要一次；没交上的看过答案，很快再来 */
  const back = (i, gap, most) => { if ((tries.get(i) || 0) < most && !again.some(x => x[0] === i)) again.push([i, step + gap]); };
  const at = () => Math.min(1, Math.max(0, step - O.warm) / O.ramp), rank = () => O.cap0 + (O.cap1 - O.cap0) * at(), kBase = () => Math.min(O.k1, O.k0 + Math.floor(step / O.grow)), kNow = () => kBase() + extra, gw = r => (r < O.vocab * .5 ? 1 : r < O.vocab ? .75 : r < O.vocab * 2 ? .4 : .2);
  const val = i => (aim.has(i) && !got.has(i) ? O.fresh * Math.max(O.keen, gw(W[i].r)) : gw(W[i].r)), ok = i => aim.has(i) || !W[i].x && W[i].r <= rank();
  const pick = (a, w) => { let s = 0; for (const x of a) s += w(x); let x = rand() * s; for (const y of a) { x -= w(y); if (x <= 0) return y; } return a[a.length - 1]; };
  const fam = r => (book.byRoot.get(r) || []).filter(o => ok(o.i)), left = r => (book.byRoot.get(r) || []).filter(o => aim.has(o.i) && !got.has(o.i)).length;
  // 大词根：能拼的常用词多。每版总有几个打底，这一期不够就从全部大词根里借，借来的正好复习
  const rich = r => book.wide(r) >= O.rich, many = () => active.filter(rich).length;
  // 换词根：这一期里没印完的先来；尽量跟手边的词根共用前后缀，拼起来才纵横都通
  // 有的期大词根少、散词多：手边多备几个小词根，不然这一期的词轮不到
  const thin = 1 - set.words.filter(i => W[i].keys[0].ids.some(r => T[r].k === 'r' && set.roots.includes(r) && rich(r))).length / Math.max(1, set.words.length), extra = Math.round(thin * O.loose), base = O.base - thin * O.lean;
  function newRoot() { memo = null; const need = many() < Math.round(Math.max(Math.min(active.length + 1, kBase()), O.k0) * base), mine = set.roots.filter(r => !active.includes(r)); let c = mine.filter(r => !past.slice(-8).includes(r) && (need ? rich(r) && left(r) : !rich(r) || left(r))); if (!c.length && need) c = book.bases.filter(r => !active.includes(r) && !past.slice(-10).includes(r) && book.wide(r) >= O.rich * 1.3); if (!c.length) c = mine.filter(r => !past.slice(-3).includes(r)); if (!c.length) c = mine; if (!c.length) c = book.bases.filter(r => !active.includes(r)); if (!c.length) return 0;
    const aff = new Set(active.flatMap(r => fam(r).flatMap(o => o.ids.filter(x => x !== r)))), r = pick(c, r => (newR(r) ? 5 : 1) * (1 + 2 * Math.min(6, left(r))) * (1 + new Set(fam(r).flatMap(o => o.ids.filter(x => aff.has(x)))).size)); active.push(r); used.set(r, 0); past.push(r); return r; }
  /** 眼下每块字该发多少：词根一份，前后缀按能拼出的词算 */
  function weights(b = [], hand = []) { if (memo && memo.step === step) return memo.w; const w = new Map(), a = new Map(); let sp = 0, ss = 0; for (const r of new Set([...active, ...b, ...hand].filter(x => x && T[x].k === 'r'))) { const L = fam(r), all = L.reduce((s, o) => s + val(o.i), 0), k = all ? Math.max(1, O.floor / all) : 1; for (const o of L) for (const x of o.ids) if (x !== r) { const v = val(o.i) * k / (o.n - 1); a.set(x, (a.get(x) || 0) + v); T[x].k === 'p' ? (sp += v) : (ss += v); } } const both = sp && ss ? 1 : 2; { const q = active.map(r => (rich(r) ? 1 : b.includes(r) || hand.includes(r) ? .15 : .8)), s = q.reduce((x, y) => x + y, 0); active.forEach((r, i) => w.set(r, O.mix[0] * q[i] / s)); } for (const [x, v] of a) w.set(x, (w.get(x) || 0) + (T[x].k === 'p' ? O.mix[1] * both * v / sp : O.mix[2] * both * v / ss)); memo = { step, w: [...w] }; return memo.w; }
  /** 这块字放到版面上，最多能让几块的词亮起来 */
  function useful(b, t) { let m = 0; for (let c = 0; c < 16; c++) { if (b[c]) continue; for (let k = 0; k < 2; k++) { const s0 = k ? c & 3 : c & 12, d = k ? 4 : 1, p = k ? c >> 2 : c & 3, v = [b[s0], b[s0 + d], b[s0 + 2 * d], b[s0 + 3 * d]]; if (!(p && v[p - 1] || p < 3 && v[p + 1])) continue; v[p] = t; for (const x of book.line(v[0], v[1], v[2], v[3])) if (p >= x.s && p < x.s + x.n && ok(x.o.i)) m = Math.max(m, x.n); } } return m; }
  const near = (i, b, h) => W[i].keys[0].ids.every(t => weights(b, h).some(([x]) => x === t));
  /** 手里已经有的不再发：两块一样，等于少一个选择 */
  const other = (b, hand) => { const Q = weights(b, hand), q = Q.filter(([t]) => !hand.includes(t)); return q.length ? q : Q; };
  function draw(b, hand) { step++; while (active.length < Math.min(kNow(), set.roots.length)) if (!newRoot()) break; const Q = other(b, hand), w = ([t, v]) => v / (1 + 1.2 * b.filter(x => x === t).length);
    if (order) { const need = W[order.i].keys[0].ids.filter(t => !hand.includes(t) && !b.includes(t)); if (need.length && rand() < (order.far ? O.far : O.help)) return need[Math.floor(rand() * need.length)]; }
    if (rand() < O.use0 + (O.use1 - O.use0) * at()) { const c = Q.map(([t, v]) => [t, v, useful(b, t)]).filter(x => x[2] > 1), l = c.filter(x => x[2] > 2); if (l.length && rand() < O.ext) return pick(l, x => w(x) + .004)[0]; if (c.length) return pick(c, w)[0]; } return pick(Q, w)[0]; }
  /** 下一块各字的真实机会（给会打的人和测试用） */
  function dist(b, hand) { const Q = other(b, hand).map(([t, v]) => [t, v, useful(b, t)]), S = a => a.reduce((s, x) => s + x[1], 0) || 1, u = O.use0 + (O.use1 - O.use0) * at(), c = Q.filter(x => x[2] > 1), l = c.filter(x => x[2] > 2), sw = S(Q), sc = S(c), sl = S(l); return Q.map(([t, v, n]) => [t, c.length ? (1 - u) * v / sw + (n > 1 ? u * (l.length ? (1 - O.ext) * v / sc + (n > 2 ? O.ext * v / sl : 0) : v / sc) : 0) : v / sw]); }
  /** 出一张新订单，只给中文。一半是到日子该复习的旧词，一半是这一期还没印过的 */
  function newOrder(b, hand) { const seen = new Set(b.concat(hand)), on = new Set(); for (let j = 0; j < 4; j++) { for (const x of book.line(b[j * 4], b[j * 4 + 1], b[j * 4 + 2], b[j * 4 + 3])) on.add(x.o.i); for (const x of book.line(b[j], b[j + 4], b[j + 8], b[j + 12])) on.add(x.o.i); }
    const all = active.flatMap(r => fam(r)), zh = new Map(); for (const o of all) { const w = W[o.i]; if (!zh.has(w.zh)) zh.set(w.zh, new Set()); zh.get(w.zh).add(o.i); } // 中文撞车的、已经亮着的不出
    const free = i => !done.has(i) && !skip.has(i) && !on.has(i) && !W[i].x && W[i].keys[0].n < 4 && (!order || order.i !== i), hold = i => W[i].keys[0].ids.filter(x => seen.has(x)).length;
    // 刚看过的新词和到日子的旧词轮着来；手边够得着的优先
    const ask = (L, old) => { const a = L.filter(free); return a.length ? put(pick(a.slice(0, 40), i => (1 + hold(i)) * (near(i, b, hand) ? 3 : 1)), old) : null; };
    const put = (i, old) => { tries.set(i, (tries.get(i) || 0) + 1); return (order = { i, left: O.order, old, far: near(i, b, hand) ? 0 : 1 }); }, ripe = again.filter(x => x[1] <= step && !on.has(x[0]) && (!order || order.i !== x[0])).sort((x, y) => x[1] - y[1])[0]; if (ripe) { again.splice(again.indexOf(ripe), 1); return put(ripe[0], 2); }
    const o1 = rand() < O.review ? ask(due, 1) || ask(news, 0) : ask(news, 0) || ask(due, 1); if (o1) return o1;
    let c = all.filter(o => free(o.i) && aim.has(o.i) && !got.has(o.i) && zh.get(W[o.i].zh).size === 1); if (!c.length) c = all.filter(o => free(o.i) && ok(o.i) && zh.get(W[o.i].zh).size === 1); if (!c.length) return (order = null);
    const o = pick(c, o => val(o.i) * (o.n === 3 ? .8 : 1) * (1 + hold(o.i))); return put(o.i, got.has(o.i) ? 1 : 0); }
  const api = { start(b) { while (active.length < Math.min(O.k0 + extra, set.roots.length)) if (!newRoot()) break; const h = []; while (h.length < 3) h.push(draw(b, h)); step = 0; memo = null; return h; }, draw, dist, weights, active, newOrder, set,
    /** 每走一步订单少一格，到头就换；返回刚过期的那张 */
    tick(b, hand) { if (!order) { newOrder(b, hand); return null; } if (--order.left > 0) return null; const o = order; done.add(o.i); back(o.i, O.gap[0], O.times + 1); newOrder(b, hand); return o; },
    /** 想不起来，先看答案：这张作废，换下一张，过几步再来要 */
    pass(b, hand) { if (!order) return null; order.left = 1; return api.tick(b, hand); },
    /** 记下印掉的词；返回交掉的订单 */
    printed(L) { let hit = null; memo = null; for (const x of L) { got.add(x.i); for (const Q of [due, news]) { const k = Q.indexOf(x.i); if (k >= 0) { Q.splice(k, 1); if (Q === news && (!order || order.i !== x.i)) back(x.i, O.gap[1], O.times); } } if (order && (x.i === order.i || W[x.i].zh === W[order.i].zh && W[x.i].p === W[order.i].p)) { hit = order; done.add(x.i); done.add(order.i); if (order.old !== 1) back(order.i, O.gap[1], O.times); order = null; } for (const r of new Set(x.o.ids)) { if (!active.includes(r)) continue; used.set(r, (used.get(r) || 0) + 1); if (used.get(r) >= O.life || !left(r) && used.get(r) >= (rich(r) ? 4 : 1)) { active.splice(active.indexOf(r), 1); newRoot(); } } } return hit; },
    left: () => set.words.filter(i => !got.has(i)).length, got,
    get order() { return order; }, set order(v) { order = v; }, get step() { return step; }, fork: rnd => makeDealer(book, rnd, { ...set, got, due, news }, opt, { step, order: order && { ...order }, active, used, past, done, again, tries: [...tries] }), save: () => ({ step, order, active: active.slice(), used: [...used], past: past.slice(), done: [...done], again: again.map(x => x.slice()), tries: [...tries] }) };
  return api;
}
