// 会动的小插图怎么上页面。图形用到再取；看得见才画，滑走就把画布收掉（一页开几百张画布，浏览器会整批变成空白）。
import { draw, W, H } from './cut.js'; import { sceneOf, bare, artOf, tileScenes } from './scene.js'; import { book, homeOf, j, txt } from './data.js'; import { calm } from './ui.js';
const REAL = { '@who': 'character', '@lady': 'female' }, art = new Map(), asked = new Map(), packs = new Map(), made = new Map(), real = n => REAL[n] || n, g = n => art.get(real(n)) || null; let C = null, CP = null;
/** 查图的表：哪块字配什么图、怎么动。开门时取一次 */
export const loadCut = () => (CP ||= j('d/cut.json').then(x => (C = x)).catch(() => { CP = null; return null; }));
const keep = (n, d) => { if (!art.has(n)) art.set(n, new Path2D(d)); };
/** 一整期要用的图形，一次取来 */
export const pack = h => { if (LOAD[h]) return loadJu(h); if (!packs.has(h)) packs.set(h, j(`d/c/${h}.json`).then(x => { for (const n in x) keep(n, x[n]); }).catch(() => { packs.delete(h); })); return packs.get(h); };
const one = n => { if (!asked.has(n)) asked.set(n, txt(`i/${n}.txt`).then(d => keep(n, d)).catch(() => {}).then(() => { asked.delete(n); })); return asked.get(n); };
/* ── 小剧：外贸期的词，让毛衣、箱子、船自己上场演意思。一期一包，用到再取 ── */
const LOAD = [() => import('./ju/01.js'), () => import('./ju/02.js'), () => import('./ju/03.js'), () => import('./ju/04.js'), () => import('./ju/05.js'), () => import('./ju/06.js'), () => import('./ju/07.js'), () => import('./ju/08.js'), () => import('./ju/09.js'), () => import('./ju/10.js'), () => import('./ju/11.js'), () => import('./ju/12.js')], JU = [], jus = []; let act = null;
const loadJu = n => (jus[n] ||= Promise.all([import('./ju/kit.js'), LOAD[n]()]).then(([k, m]) => { act = k.play; JU[n] = m.default; }).catch(() => { jus[n] = null; })), juOf = i => JU[homeOf(i)]?.[book.words[i].w] || null;
/** 拆开的那一幕：词根给图形，前缀给红的那一笔 */
export const split = i => { if (!C) return null; let s = made.get(i); if (!s) made.set(i, (s = sceneOf(book, C, i))); return s; };
/** 第 i 个词演哪一幕；only：只演拆法，不亮出它自己的样子（小剧里没有字母，不用藏） */
export const scene = (i, only) => { const z = juOf(i); if (z) return { ju: z, i }; const s = split(i); return s && only ? bare(s) : s; };
export const scenesOf = t => (C ? tileScenes(book, C, t) : []);
/** 配在订单里会不会露出字母（没有图形、拿字块本身当演员的那几个词） */
export const safe = i => { if (juOf(i)) return true; const s = split(i); if (!s) return false; const o = book.words[i].keys[0], F = o.ids.map((t, k) => (o.g ? o.g[k] : book.tiles[t].f)); return s.a.every(a => a.i || !F.includes(a.f)); };
const lack = s => artOf(s).map(real).filter(n => !art.has(n));
/** 把一幕要的图形备齐；取不到的先拿铅字顶着，不耽误演 */
export async function fetchFor(s, h = -1) { if (s.ju) return; let L = lack(s); if (L.length && packs.has(h)) { await packs.get(h); L = lack(s); } if (L.length) await Promise.all(L.map(one)); }
export const ready = async i => { const h = homeOf(i); if (LOAD[h]) { await loadJu(h); if (juOf(i)) return true; } await loadCut(); const s = split(i); if (s) await fetchFor(s, h); return !!s; };

/* ── 放映 ── */
const live = new Set(); let raf = 0; const paint = (f, t) => { const { cv } = f, k = cv.getContext('2d'); k.clearRect(0, 0, cv.width, cv.height); if (f.sc.ju) act(k, f.sc.ju, t, { w: cv.width, bg: f.bg }); else draw(k, f.sc, t, g, { w: cv.width, still: t >= 1, bg: f.bg }); };
const tick = now => { raf = 0; for (const f of [...live]) { const t = Math.min(1, (now - f.t0) / f.ms); if (!f.cv.isConnected || !f.cv.width) { live.delete(f); f.ok(); continue; } if (t < 0) continue; if (t >= 1) live.delete(f); paint(f, t); if (t >= 1) f.ok(); } if (live.size && !raf) raf = requestAnimationFrame(tick); };
const halt = cv => { for (const f of [...live]) if (f.cv === cv) { live.delete(f); f.ok(); } };
const size = (cv, w) => { const x = Math.round(w * Math.min(3, devicePixelRatio || 1)), y = Math.round(x * H / W); if (cv.width !== x || cv.height !== y) { cv.width = x; cv.height = y; } };
/** 在这张画布上演一遍：w 多宽，ms 演多久（小剧按它自己的长短，quick 是催着演的长短），wait 等多久开始，still 只要最后一格。演完才算完 */
export function roll(cv, sc, { w, ms = 1200, quick, wait = 0, bg, still = false } = {}) { halt(cv); if (!sc || !w) return Promise.resolve(); size(cv, w); const f = { cv, sc, bg, ms: sc.ju ? quick || sc.ju.ms : ms, t0: performance.now() + wait }; if (still || calm.matches) { paint(f, 1); return Promise.resolve(); } if (wait < 300) { if (sc.ju) paint(f, 0); else cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); } return new Promise(ok => { f.ok = ok; live.add(f); if (!raf) raf = requestAnimationFrame(tick); }); }
/** 收掉画布，把内存还回去 */
export const clear = cv => { halt(cv); cv.width = cv.height = 0; };

/* ── 挂在页面里的 ── */
/** 外贸期的词演的是小剧，画面大一号 */
export const big = i => !!LOAD[homeOf(i)];
/** 页面里写的占位：play 是头一回看见时演一遍、点一下再演；不写就只放最后一格 */
export const pic = (i, cls = '', play = false) => `<i class="pic ${cls}${big(i) ? ' ju' : ''}" data-pic="${i}"${play ? ' data-play role="button" aria-label="再演一遍"' : ' aria-hidden="true"'}></i>`;
const rigs = new WeakMap(), PAGE = '#EBE1CA', SHEET = '#F6F0E1'; let turn = 0;
/* 小剧一出两三秒，几幅同时露面就排队：一幅演完再演下一幅，没轮到的先摆着末格 */
const line = []; let on1 = null; const call = () => { if (on1) return; let j = -1; line.forEach((q, n) => { if (q.go() && (j < 0 || q.e.compareDocumentPosition(line[j].e) & 4)) j = n; }); for (let n = line.length - 1; n >= 0; n--) if (!line[n].e.isConnected) line.splice(n, 1), n < j && j--; if (j < 0) return; const q = line.splice(j, 1)[0]; on1 = q; q.run().then(() => { on1 = null; setTimeout(call, 240); }); };
/** 挂好这一页的画：快滑到了就备着，看见了才演，几幅同时露面就一幅接一幅 */
export function hang(root, own = null) {
  rigs.get(root)?.(); const L = [...root.querySelectorAll('[data-pic]')]; if (!L.length) { rigs.delete(root); return; } const bg = root.classList.contains('card') ? SHEET : PAGE, on = new Map(), of = e => (own ? own(e) : scene(+e.dataset.pic));
  const start = e => { const s = on.get(e); if (!s || !s.ok || !s.see || s.ran) return; if (of(e)?.ju) { if (s.in) return; s.in = 1; line.push({ e, go: () => on.get(e) === s && s.see && !s.ran, run: () => { s.ran = e.dataset.ran = 1; return roll(s.cv, of(e), { w: e.clientWidth, bg }); } }); setTimeout(call, 160); return; } s.ran = e.dataset.ran = 1; const now = performance.now(), at = Math.max(now + 160, turn); turn = at + 620; roll(s.cv, of(e), { w: e.clientWidth, ms: 1400, wait: at - now, bg }); };
  const load = async e => { if (on.has(e)) return; const s = { cv: document.createElement('canvas'), see: e._see }; s.cv.width = s.cv.height = 0; on.set(e, s); e.append(s.cv); if (own) { await loadCut(); const x = of(e); if (x) await fetchFor(x); } else await ready(+e.dataset.pic); if (on.get(e) !== s || !e.isConnected) return; s.ok = 1; if ('play' in e.dataset && !e.dataset.ran) { roll(s.cv, of(e), { w: e.clientWidth, still: true, bg }); start(e); } else roll(s.cv, of(e), { w: e.clientWidth, still: true, bg }); };
  const drop = e => { const s = on.get(e); if (!s) return; on.delete(e); clear(s.cv); s.cv.remove(); };
  const near = new IntersectionObserver(E => { for (const x of E) x.isIntersecting ? load(x.target) : drop(x.target); }, { root, rootMargin: '240px 0px' }), eye = new IntersectionObserver(E => { for (const x of E) { x.target._see = x.isIntersecting; const s = on.get(x.target); if (s) { s.see = x.isIntersecting; s.see && s.in && !s.ran ? setTimeout(call, 60) : start(x.target); } } }, { root, threshold: .55 });
  for (const e of L) { near.observe(e); if ('play' in e.dataset) eye.observe(e); } const again = e => { const s = on.get(e); if (s && s.ok) roll(s.cv, of(e), { w: e.clientWidth, ms: 1400, bg }); }; root._again = again;
  rigs.set(root, () => { near.disconnect(); eye.disconnect(); for (const e of [...on.keys()]) drop(e); });
}
/** 点一下，再演一遍 */
export const again = e => { for (let r = e; r; r = r.parentElement) if (r._again) { r._again(e); return; } };
