// 进度：只存在这台设备上。词按写法记，词表以后变了也不丢。
import { review, dayNo, recall } from './fsrs.js';
const KEY = 'pinban2', RANKS = [[0, '学徒'], [100, '拣字工'], [300, '排字工'], [700, '校对'], [1500, '领班'], [3000, '编辑'], [5500, '主编'], [9000, '总编']];
const bare = o => Object.assign(Object.create(null), o); // 没有原型的表：constructor 这个词不会查到系统自带的东西
const blank = () => ({ v: 2, words: bare(), best: 0, plays: 0, mute: false, seen: 0, vocab: 4500, cur: '', day: {}, stamps: {} });
export let S = blank(); let t = 0; export const today = () => dayNo(Date.now());
export function load() { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 2) S = { ...blank(), ...x, words: bare(x.words) }; else { const o = JSON.parse(localStorage.getItem('pinban1')); if (o) { S.seen = o.seen || 0; S.best = 0; S.mute = !!o.mute; } } } catch { /* 读不到就当新来的 */ } return S; }
export const flush = () => { clearTimeout(t); t = 0; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* 存不下就算了 */ } };
export const save = () => { if (!t) t = setTimeout(flush, 250); }; addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
/** 卡片 w: [印过几次, 稳定度, 难度, 上次日号, 到期日号, 复习次数, 忘过几次, 第一次日号] */
const card = a => (a && a[1] ? { s: a[1], d: a[2], t: a[3], due: a[4], n: a[5], x: a[6] } : null);
export const has = w => !!(S.words[w] && S.words[w][0]); export const times = w => (S.words[w] ? S.words[w][0] : 0);
/** 记一次。g：1 没想起来 2 勉强 3 想起来了；同一天只算头一回，忘了例外。printed：真的印出来了 */
export function mark(w, g, printed) { const d = today(), a = S.words[w] || [0, 0, 0, 0, 0, 0, 0, d], fresh = printed && !a[0], c = card(a); if (printed) a[0]++; if (!c || c.t !== d || g === 1) { const n = review(c, g, d); a[1] = +n.s.toFixed(2); a[2] = +n.d.toFixed(2); a[3] = n.t; a[4] = g === 1 ? d + 1 : n.due; a[5] = n.n; a[6] = n.x; } S.words[w] = a; if (fresh) { const q = (S.day[d] ||= [0, 0]); q[0]++; } save(); return fresh; }
/** 难度跟着人走：不靠提示交上生一点的词，估的词量涨一点；常用词没想起来，降一点 */
export const adapt = (r, ok) => { const v = S.vocab; if (ok && r > v * .8) S.vocab = Math.min(16000, Math.round(v * 1.02)); if (!ok && r < v * 1.2) S.vocab = Math.max(1500, Math.round(v * .98)); save(); };
/** 到日子该复习的词，最可能忘的排前面 */
export function dueWords() { const d = today(), out = []; for (const w in S.words) { const a = S.words[w]; if (a[1] && a[4] <= d) out.push([w, recall(d - a[3], a[1])]); } return out.sort((x, y) => x[1] - y[1]).map(x => x[0]); }
export const nextDue = w => { const a = S.words[w]; return a && a[1] ? a[4] - today() : null; };
/** 记得多牢：0 没见过 1 刚认识 2 熟了 3 牢了 */
export const firm = w => { const a = S.words[w]; return !a || !a[1] ? 0 : a[1] < 4 ? 1 : a[1] < 21 ? 2 : 3; };
export const total = () => { let n = 0; for (const w in S.words) if (S.words[w][0]) n++; return n; };
export const rankOf = n => { let k = 0; RANKS.forEach((r, i) => { if (n >= r[0]) k = i; }); return { k, name: RANKS[k][1], next: RANKS[k + 1] || null }; }; export { RANKS };
export function dump() { flush(); return JSON.stringify(S); } export function restore(s) { const x = JSON.parse(s); if (!x || x.v !== 2 || !x.words) throw new Error('不是拼版的存档'); S = { ...blank(), ...x, words: bare(x.words), game: null }; flush(); }
