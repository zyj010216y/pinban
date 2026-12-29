// 进度：只存在这台设备上。词按写法记，词表以后变了也不丢。
import { review, dayNo, recall } from './fsrs.js';
const KEY = 'pinban2', LOG = 'pinban2log', RANKS = [[0, '学徒'], [100, '拣字工'], [300, '排字工'], [600, '校对'], [1000, '领班'], [1500, '编辑'], [2200, '主编'], [3000, '总编']];
/** 编期的版次：期号重排过就加一。老进度里记的期号作废，词的记录照留 */
export const ED = 3;
const bare = o => Object.assign(Object.create(null), o); // 没有原型的表：constructor 这个词不会查到系统自带的东西
const blank = () => ({ v: 2, ed: ED, words: bare(), known: bare(), best: 0, plays: 0, mute: false, seen: 0, vocab: 4500, cur: '', day: {}, bak: 0 });
/** 存下来的变成手上用的；期号重排过的，从头排手上印哪一期，没印完的那一版作废 */
const wake = x => { const y = { ...blank(), ...x, words: bare(x.words), known: bare(x.known) }; if (x.ed !== ED) { y.ed = ED; y.cur = ''; y.game = null; y.told = 0; delete y.stamps; } return y; };
export let S = blank(); let t = 0; export const today = () => dayNo(Date.now());
export function load() { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 2) S = wake(x); else { const o = JSON.parse(localStorage.getItem('pinban1')); if (o) { S.seen = o.seen || 0; S.best = 0; S.mute = !!o.mute; } } } catch { /* 读不到就当新来的 */ } return S; }
export const flush = () => { clearTimeout(t); t = 0; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* 存不下就算了 */ } };
export const save = () => { if (!t) t = setTimeout(flush, 250); }; addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
/** 卡片 w: [印过几次, 稳定度, 难度, 上次日号, 到期日号, 复习次数, 忘过几次, 第一次日号] */
const card = a => (a && a[1] ? { s: a[1], d: a[2], t: a[3], due: a[4], n: a[5], x: a[6] } : null);
export const knows = w => !!S.known[w]; /** 订单来要过，排了复习的。顺手拼出来的不算考过 */ export const asked = w => !!(S.words[w] && S.words[w][1]); /** 印过，或者自己说会的 */ export const has = w => !!(S.words[w] && S.words[w][0]) || !!S.known[w]; export const times = w => (S.words[w] ? S.words[w][0] : 0);
/** 会的词点掉：当成印过，不再考、不再复习；点错了能改回来 */
export const know = (w, yes = true) => { if (yes) S.known[w] = today(); else delete S.known[w]; save(); };
/** 记一次。g：0 只记印过，不排复习 1 没想起来 2 勉强 3 想起来了；同一天只算头一回，忘了例外。printed：真的印出来了 */
export function mark(w, g, printed) { const d = today(), a = S.words[w] || [0, 0, 0, 0, 0, 0, 0, d], fresh = printed && !a[0], c = card(a); if (printed) a[0]++; if (g && (!c || c.t !== d || g === 1)) { const n = review(c, g, d); a[1] = +n.s.toFixed(2); a[2] = +n.d.toFixed(2); a[3] = n.t; a[4] = g === 1 ? d + 1 : n.due; a[5] = n.n; a[6] = n.x; } S.words[w] = a; if (fresh) { const q = (S.day[d] ||= [0, 0]); q[0]++; } save(); return fresh; }
/** 难度跟着人走：不靠提示交上生一点的词，估的词量涨一点；常用词没想起来，降一点 */
export const adapt = (r, ok) => { const v = S.vocab; if (ok && r > v * .8) S.vocab = Math.min(16000, Math.round(v * 1.02)); if (!ok && r < v * 1.2) S.vocab = Math.max(1500, Math.round(v * .98)); save(); };
/** 到日子该复习的词，最可能忘的排前面 */
export function dueWords() { const d = today(), out = []; for (const w in S.words) { const a = S.words[w]; if (a[1] && a[4] <= d && !S.known[w]) out.push([w, recall(d - a[3], a[1])]); } return out.sort((x, y) => x[1] - y[1]).map(x => x[0]); }
export const nextDue = w => { const a = S.words[w]; return a && a[1] ? a[4] - today() : null; };
/** 记得多牢：0 没排复习 1 刚认识 2 熟了 3 牢了（自己说会的也算） */
export const firm = w => { const a = S.words[w]; return S.known[w] ? 3 : !a || !a[1] ? 0 : a[1] < 4 ? 1 : a[1] < 21 ? 2 : 3; };
export const total = () => { let n = 0; for (const w in S.words) if (S.words[w][0]) n++; return n; };
export const rankOf = n => { let k = 0; RANKS.forEach((r, i) => { if (n >= r[0]) k = i; }); return { k, name: RANKS[k][1], next: RANKS[k + 1] || null }; }; export { RANKS };
export function dump() { flush(); return JSON.stringify(S); } export const backed = () => { S.bak = today(); save(); }; export function restore(s) { const x = JSON.parse(s); if (!x || x.v !== 2 || !x.words) throw new Error('不是拼版的存档'); S = wake({ ...x, game: null }); S.bak = today(); flush(); }
/** 几天没抄存档了；从来没抄过的，从印第一个词那天算起 */
export const sinceBak = () => { if (S.bak) return today() - S.bak; let d = today(); for (const w in S.words) if (S.words[w][7] < d) d = S.words[w][7]; return today() - d; };
/* 玩的记录：每一局走了几步、花了多久，每张单交没交上。只在这台设备上，自己抄走才出得去 */
export const notes = () => { try { return JSON.parse(localStorage.getItem(LOG)) || []; } catch { return []; } };
export const note = r => { try { localStorage.setItem(LOG, JSON.stringify([...notes(), r].slice(-300))); } catch { /* 存不下就算了 */ } };
export const wipe = () => { S = blank(); for (const k of [LOG, 'pinban1']) localStorage.removeItem(k); flush(); }; // 离开网页时会再存一次，所以先换成空的，不能只删
