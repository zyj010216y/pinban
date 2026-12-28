// 声音：铅字落盘、开印、小铃铛，还有念单词。第一次碰屏幕以后才出声（浏览器的规矩）。
let ctx = null, on = true, tail = 0; const raw = new Map(), dec = new Map();
/** 活字报那边有例句录音，同一个网址下可以直接拿 */
export const EX = '/huozi/media/ex/', US = '/huozi/media/us/';
/** 每个词的录音在哪边：自己的 a/ 还是活字报的；没告诉就先找自己的 */
let at = null; export const where = f => { at = f; }; const urls = w => { const k = w.toLowerCase(), a = `a/${k}.mp3`, b = `${US}${k}.mp3`; return at ? [at(w) ? a : b] : [a, b]; }; const voice = async w => { for (const u of urls(w)) { const b = await sound(u); if (b) return b; } return null; };
const C = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());
export const setOn = v => { on = v; };
export const unlock = () => { try { const c = C(); if (c.state !== 'running') c.resume(); } catch { /* 没有声音也能玩 */ } };
const bytes = u => { if (!raw.has(u)) raw.set(u, fetch(u).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).catch(() => { raw.delete(u); return null; })); return raw.get(u); };
const sound = u => { if (!dec.has(u)) dec.set(u, bytes(u).then(b => (b ? new Promise((ok, no) => C().decodeAudioData(b.slice(0), ok, no)) : null)).catch(() => null).then(b => { if (!b) dec.delete(u); return b; })); return dec.get(u); };
const start = (b, vol, rate, at) => { const c = C(), s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(c.destination); s.start(at); };
export const prime = u => { bytes(u); };
export async function sfx(n, vol = .5, rate = 1, wait = 0) { if (!on || !ctx) return; const t = C().currentTime + wait, b = await sound(`s/${n}.mp3`); if (b && on) start(b, vol, rate, Math.max(t, C().currentTime)); }
/** 念一个词；前一个没念完就排在后面 */
export async function say(w, wait = .16) { if (!on || !ctx) return; const t = C().currentTime + wait, b = await voice(w); if (!b || !on) return; const n = C().currentTime; if (tail - n > 1.6) return; const at = Math.max(t, tail, n); start(b, 1, 1, at); tail = at + b.duration - .1; }
/** 小铃铛：词越长、连得越多，音越高 */
export function ding(step = 0, wait = 0) { if (!on || !ctx) return; const c = C(), f = 659.26 * 2 ** ([0, 5, 9, 12, 17][Math.min(4, step)] / 12), t = c.currentTime + wait; for (const [m, v, d] of [[1, .16, .5], [2.76, .05, .22], [5.4, .018, .1]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + .02); } }
/** 放一整段（例句），放完才算完；再叫一次就停掉上一段 */
let now = null; export const hush = () => { try { now?.stop(); } catch { /* 已经停了 */ } now = null; };
export async function clip(u) { hush(); if (!ctx) return false; const b = await sound(u); if (!b) return false; return new Promise(ok => { const c = C(), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.onended = () => { if (now === s) now = null; ok(true); }; now = s; s.start(); }); }

/** 点一下念一个词，念完才算完 */
export const word = async w => { for (const u of urls(w)) if (await clip(u)) return true; return false; };
export const primeWord = w => { if (at) bytes(urls(w)[0]); };
