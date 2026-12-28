// FSRS-6 间隔重复。公式与默认参数照官方公开的算法写，测试里和 ts-fsrs 逐项对过。
export const W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
export const AGAIN = 1, HARD = 2, GOOD = 3, EASY = 4;
export const DAY = 86400000;
const DECAY = -W[20], FACTOR = Math.pow(0.9, 1 / DECAY) - 1;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const d0 = g => W[4] - Math.exp(W[5] * (g - 1)) + 1;
/** 过了 t 天还记得的概率 */
export const recall = (t, s) => Math.pow(1 + (FACTOR * Math.max(0, t)) / s, DECAY);
/** 想在记得率掉到 r 之前复习，隔几天 */
export const interval = (s, r = 0.9, max = 365) => clamp(Math.round((s / FACTOR) * (Math.pow(r, 1 / DECAY) - 1)), 1, max);
/** 一天从凌晨四点算起，熬夜到两点仍算前一天 */
export const dayNo = (ms, tz = -new Date(ms).getTimezoneOffset()) => Math.floor((ms + tz * 60000 - 4 * 3600000) / DAY);
/**
 * 记一次复习，返回新卡片。卡片 {s 稳定度, d 难度, t 上次日号, due 到期日号, n 次数, x 忘记次数}
 * @param {object|null} c 旧卡片 @param {1|2|3|4} g 评分 @param {number} day 今天日号
 */
export function review(c, g, day, r = 0.9) {
  let s, d;
  if (!c || !c.s) { s = W[g - 1]; d = clamp(d0(g), 1, 10); }
  else {
    const t = Math.max(0, day - c.t); const R = recall(t, c.s);
    d = c.d - W[6] * (g - 3) * ((10 - c.d) / 9); d = clamp(W[7] * d0(4) + (1 - W[7]) * d, 1, 10);
    if (t === 0) { let k = Math.exp(W[17] * (g - 3 + W[18])) * Math.pow(c.s, -W[19]); if (g >= 3) k = Math.max(1, k); s = c.s * k; }
    else if (g === 1) { const f = W[11] * Math.pow(c.d, -W[12]) * (Math.pow(c.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)); s = Math.min(f, c.s / Math.exp(W[17] * W[18])); }
    else s = c.s * (1 + Math.exp(W[8]) * (11 - c.d) * Math.pow(c.s, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1));
  }
  s = clamp(s, 0.001, 36500);
  return { s: +s.toFixed(4), d: +d.toFixed(4), t: day, due: day + interval(s, r), n: (c?.n || 0) + 1, x: (c?.x || 0) + (g === 1 && c?.s ? 1 : 0) };
}
/** 现在还记得的概率；没学过算 0 */
export const strength = (c, day) => (c && c.s ? recall(Math.max(0, day - c.t), c.s) : 0);
/** 掌握程度五档：0 没见过 1 刚认识 2 熟了 3 牢了 4 长在脑子里 */
export const level = c => (!c || !c.s ? 0 : c.s < 4 ? 1 : c.s < 21 ? 2 : c.s < 90 ? 3 : 4);
