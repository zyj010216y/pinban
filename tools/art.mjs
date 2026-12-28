// 从 game-icons 的图标集里抽出用到的图形，坐标取整。用法：node tools/art.mjs <icons.json>   输出 lex/cut/art.json
import fs from 'node:fs'; const R = new URL('..', import.meta.url).pathname, I = JSON.parse(fs.readFileSync(process.argv[2])).icons, own = JSON.parse(fs.readFileSync(R + 'lex/cut/own.json')), used = new Set(['character', 'female']); for (const f of fs.readdirSync(R + 'lex/cut').filter(f => /^(sense\d|tile|word|fam)\.txt$/.test(f))) for (const t of fs.readFileSync(R + 'lex/cut/' + f, 'utf8').split(/\s+/).filter(Boolean)) { const s = t.slice(t.lastIndexOf(':') + 1); if (s[0] !== '=') used.add(s.split('/')[0]); }
const LEN = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
/** 一条 path 改成整数坐标：每一笔都从取整后的落点算起，走多远都不跑偏 */
export function slim(d) {
  const tk = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/g); let i = 0, c = '', x = 0, y = 0, sx = 0, sy = 0, X = 0, Y = 0, SX = 0, SY = 0, out = '', last = ''; const n = () => +tk[i++], r = Math.round;
  // 圆弧的两个旗子常和后面的数粘在一起写（a1 1 0 01.5.5），单独拆开
  const flag = () => { const t = tk[i]; if (t.length > 1 && /^[01]/.test(t) && !/^[01]$/.test(t)) { tk[i] = t.slice(1); return +t[0]; } i++; return +t; };
  const put = (k, a) => { let s = k === last && k !== 'm' ? '' : k; for (const v of a) { const t = String(v); s += (s && !/[a-z]$/i.test(s) && v >= 0) || (!s && v >= 0) ? ' ' + t : t; } out += s; last = k; };
  while (i < tk.length) { if (/[a-zA-Z]/.test(tk[i])) c = tk[i++]; const u = c.toUpperCase(), rel = c !== u, ox = rel ? x : 0, oy = rel ? y : 0;
    if (u === 'Z') { out += 'z'; last = 'z'; x = sx; y = sy; X = SX; Y = SY; continue; }
    if (u === 'M') { x = ox + n(); y = oy + n(); sx = x; sy = y; const a = r(x), b = r(y); out += `M${a}${b < 0 ? '' : ' '}${b}`; last = 'M'; X = SX = a; Y = SY = b; c = rel ? 'l' : 'L'; continue; }
    if (u === 'H') { x = ox + n(); const a = r(x); if (a !== X) put('h', [a - X]); X = a; continue; } if (u === 'V') { y = oy + n(); const b = r(y); if (b !== Y) put('v', [b - Y]); Y = b; continue; }
    if (u === 'A') { const rx = n(), ry = n(), ro = n(), f1 = flag(), f2 = flag(); x = ox + n(); y = oy + n(); const a = r(x), b = r(y); if (a !== X || b !== Y) put('a', [r(rx * 10) / 10, r(ry * 10) / 10, r(ro), f1, f2, a - X, b - Y]); X = a; Y = b; continue; }
    const P = []; for (let k = 0; k < LEN[u]; k += 2) P.push([ox + n(), oy + n()]); const Q = P.map(([a, b]) => [r(a), r(b)]), e = Q[Q.length - 1]; [x, y] = P[P.length - 1]; if (Q.every(([a, b]) => a === X && b === Y)) { if (u !== 'S' && u !== 'T') continue; }
    if (u === 'L') { if (e[1] === Y) put('h', [e[0] - X]); else if (e[0] === X) put('v', [e[1] - Y]); else put('l', [e[0] - X, e[1] - Y]); } else put(u.toLowerCase(), Q.flatMap(([a, b]) => [a - X, b - Y])); [X, Y] = e; }
  return out; }
const A = {}, miss = []; let a = 0, b = 0; for (const k of [...used].sort()) { if (own[k]) { A[k] = own[k]; continue; } const d = I[k] && I[k].body.match(/ d="([^"]+)"/)[1]; if (!d) { miss.push(k); continue; } A[k] = slim(d); a += d.length; b += A[k].length; } fs.writeFileSync(R + 'lex/cut/art.json', '{\n' + Object.entries(A).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n}\n'); console.log(`用到 ${Object.keys(A).length} 个图形，${a >> 10} KB 压到 ${b >> 10} KB`, miss.length ? '没有：' + miss.join(' ') : '');
