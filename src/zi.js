// “说文”的料：一家一个大字。网页和检查脚本共用，不碰页面。
// z 当锚的汉字，f 词根，ws 照讲的顺序；下面几项只写跟规矩不一样的词：own 换成别的字，pz 前头那块在这个词里到底取哪个意思，mv 换一个动作，say 多说一句
export const BU = [
  { z: '形', f: 'form', from: '来自拉丁语 forma，“形状”。', ask: 'uniform 是制服，inform 是通知。衣服和报信，怎么都带个 form？', ws: 'reform transform uniform conform deform inform platform perform'.split(' '),
    own: { platform: ['平', '形'], perform: ['成'] }, pz: { reform: '再', deform: '离', perform: '全' }, mv: { deform: 'off' }, say: { perform: '这个 form 不是“形”，是古法语 fornir“办成”，后来写混了。' } },
  { z: '运', f: 'port', from: '来自拉丁语 portare，“搬运”。', ask: 'export 是出口，好懂。report 是报告，报告运的是什么？', ws: 'export import transport report support deport'.split(' '),
    pz: { report: '回', deport: '离' }, mv: { support: 'up', deport: 'off' } },
  { z: '看', f: 'spect', from: '来自拉丁语 specere，“看”。', ask: 'inspect 是查验，suspect 是怀疑。都是看，差在往哪儿看？', ws: 'inspect expect respect suspect prospect aspect'.split(' '),
    pz: { respect: '回' }, say: { expect: 'x 里已经带着 s 的音，spect 头上那个 s 就省了。', suspect: 'sus 和 spect 碰到一起，两个 s 并成一个。' } },
];
/** 一个词拆成前后两截：p 前头那块，r 剩下的（照这个词自己的写法），cut 词根头上省掉的字母，pz、rz 意思，k 前头那块也是词根 */
export function partsOf(book, w, B) { const o = w.keys[0], F = o.ids.map((t, j) => (o.g ? o.g[j] : book.tiles[t].f)), r = F.slice(1).join(''); return { p: F[0], r, cut: r !== B.f && B.f.endsWith(r) ? B.f.slice(0, -r.length) : '', pz: B.pz?.[w.w] || o.zs[0], rz: o.zs[1], k: o.ks[0] !== 'p' }; }
/** 这一家用到的大字 */
export const zisOf = B => [...new Set([B.z, ...Object.values(B.own || {}).flat()])];
