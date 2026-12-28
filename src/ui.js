// 界面的零碎：建元素、动画、翻页
export const $ = i => document.getElementById(i);
export const mk = (p, cls, html = '', tag = 'div') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; if (p) p.append(e); return e; };
export const wait = ms => new Promise(r => setTimeout(r, ms)); export const calm = matchMedia('(prefers-reduced-motion:reduce)');
export const play = (e, f, o) => (e.animate ? e.animate(f, { fill: 'both', ...o, duration: calm.matches ? 1 : o.duration, delay: calm.matches ? 0 : o.delay }).finished.catch(() => {}) : Promise.resolve());
export const POS = { n: '名', v: '动', a: '形', d: '副', o: '' }, POSL = { n: '名词', v: '动词', a: '形容词', d: '副词', o: '' };
export const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** 例句里把这个词标粗，变了形的也认（groceries、stopped） */
export const mark = (en, w, d) => { const z = w.slice(-1), h = w.slice(0, -1), f = [w + '(?:s|es|ed|d|ing|ly)?', w + z + '(?:ed|ing)']; if (z === 'y') f.push(h + 'i(?:es|ed|er|est|ly)'); if (z === 'e') f.push(h + 'ing'); if (d && d.f) f.push(...d.f.map(x => x[1])); return esc(en).replace(new RegExp(`\\b(${f.join('|')})\\b`, 'ig'), '<b>$1</b>'); };
const NUM = '〇一二三四五六七八九'; export const han = n => (n < 10 ? NUM[n] || '〇' : n < 20 ? '十' + (n % 10 ? NUM[n % 10] : '') : n < 100 ? NUM[Math.floor(n / 10)] + '十' + (n % 10 ? NUM[n % 10] : '') : String(n).split('').map(c => NUM[+c]).join(''));
export const comma = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
/** 单词里词根那几个字母加粗 */
export const faceOf = (book, o) => o.ids.map((t, j) => { const s = o.g ? o.g[j] : book.tiles[t].f; return o.ks[j] === 'r' ? `<b>${s}</b>` : s; }).join('');
/** 翻页：网址后面的 #… 就是现在在哪一页，手机的返回键也管用 */
const pages = {}; let cur = '', prev = null; export const page = (n, f) => { pages[n] = f; };
export function show() { const [n, a] = decodeURIComponent(location.hash.slice(1)).split('/'), k = pages[n] ? n : 'home', u = k + '/' + (a || ''); if (u === cur) return; const old = prev; cur = u; prev = k; document.querySelectorAll('.page').forEach(e => { e.hidden = e.dataset.p !== k; }); document.body.dataset.p = k; const el = document.querySelector(`.page[data-p="${k}"]`); if (el && old !== k) el.scrollTop = 0; pages[k](a, el, old); }
export const go = (h, rep) => { const u = '#' + h; if (location.hash === u) { cur = ''; show(); return; } if (rep) { history.replaceState(null, '', u); show(); } else location.hash = u; }; addEventListener('hashchange', show); export const redo = () => { cur = ''; show(); };
