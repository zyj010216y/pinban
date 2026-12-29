// 取数据：词表一次取全；讲法、例句这些细节按期取，用到再拿。
import { makeBook } from './core.js'; import { tailOf } from './scene.js';
const V = globalThis.PBV || '', get = u => fetch(u + (V ? '?' + V : '')).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r; }); export const j = u => get(u).then(r => r.json()), txt = u => get(u).then(r => r.text());
export let book = null; let why = {}; const chunk = new Map();
export async function loadBook() { book = makeBook(await j('d/book.json')); return book; }
let whyP = null; export const loadWhy = () => (whyP ||= j('d/why.json').then(x => { why = x; }).catch(() => { whyP = null; }));
/** 哪些词的录音在自己这边 */
export const loadRec = () => j('d/rec.json').then(s => w => { const b = book.find(w); return !b || s[b.i] === '1'; }).catch(() => null);
/** 一句讲法，没有就是空 */
export const whyOf = w => (Object.hasOwn(why, w) ? why[w] : '');
export const homeOf = i => book.homeOf(i);
export function details(n) { if (!chunk.has(n)) chunk.set(n, j(`d/e/${n}.json`).catch(e => { chunk.delete(n); throw e; })); return chunk.get(n); }
export const detail = async i => { try { return (await details(homeOf(i)))[book.words[i].w] || null; } catch { return null; } };
/** 每块在这个词里是什么意思：in 有时是“里”，有时是“不”；后缀看整个词的词性 */
const LONG = { 名: '变名词', 动: '变动词', 形: '变形容词', 副: '变副词' };
export function sense(o, j) { const z = o.ks[j] === 's' ? tailOf(book, o, j) : o.zs[j]; return LONG[z] || z; }
/** 排了期的词才派单、才复习；没排期的（生僻词）拼出来照样亮、照样记，但是不考 */
export const sched = i => book.issueOf(i) !== undefined;
/** 第 n 期叫什么：外贸 · 第三期、卷一 · 第三期 */
export const VOL = ['外贸', '卷一', '卷二', '卷三', '卷四', '卷五'], FULL = ['一张单子从头走到尾', '最常用的', '常用，第二档', '常用，第三档', '常用，第四档', '常用里偏生的'], volOf = n => { const L = book.issues, k = L[n].lv; return [k, L.filter(x => x.lv === k).indexOf(L[n])]; }; const NUM = '〇一二三四五六七八九', han = n => (n < 10 ? NUM[n] : n < 20 ? '十' + (n % 10 ? NUM[n % 10] : '') : NUM[Math.floor(n / 10)] + '十' + (n % 10 ? NUM[n % 10] : '')); export const titleOf = n => { const [k, j] = volOf(n); return `${VOL[k]} · 第${han(j + 1)}期`; };
