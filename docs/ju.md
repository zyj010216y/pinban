# 小剧怎么写

外贸十二期，561 个词，一个词一出小剧，两三秒。目的只有一个：**遮住字，单看最后一格，外行也能猜出大概是什么意思。**

以前的画演的是词根的字面：“生产”是一块路牌加箭头，“供应商”是一只桶，“昂贵”是一台秤。没人看得懂。现在让真东西上场：毛衣、纸箱、吊牌、船、钱、单子、人。

先看八出样板，它们就是标准：`inspect`（09）`return`（12）`shrinkage`（06）`produce`（08）`export`（10）`deposit`（11）`discount`（02）`turtleneck`（03）。

```
node tools/ju.mjs strip inspect return shrinkage produce
```

## 一出戏三拍

1. **摆好**（前两成时间）：一眼看清在哪、有谁。
2. **一个动作**：只一个。前缀那一下用红的：ex 往外、in 往里、re 掉头回来、pre 抢在前头、post 往后、pro 往前、con 凑到一起、dis 和 un 拿掉或打叉、sub 从下面、trans 跨过去、over 盖过头。
3. **定格**（最后一成半）：停稳。这一格是海报，列表里、考试里只放这一格。

字面和意思对得上就一起演（export：箱子往外运，船开过国境线）。对不上就演意思，别硬凑。

## 画面

- 台面 200 宽 160 高。主角要大，占画面高度六成以上；四边留 6 以上，别贴边别出框（从画外伸进来的手、开出去的车除外）。
- 一出最多三样东西。不要背景，不要装饰。地面一条线就够。
- 黑的是东西。红的只给一处：前缀那个动作，或者全场最要紧的那一点。MID 只做水、地、影子、没点亮的东西。不许用别的颜色。
- **不许写字母、单词、中文**，那等于把答案写上去。只许数字和符号：10、30%、$、?、!、勾、叉。不许有牌子、公司名、真实价钱。
- 最小会缩到 60 像素宽（打牌时那一格）。末格缩到那么小也得认得出主角和动作，细节不能是关键。
- 谁是谁，全场统一：穿绞花毛衣的是我们，打红领带（`tie: 1`）的是买手。货就是毛衣，或者印着小毛衣的纸箱。

## 同一家的词，末格要分得开

同根的词可以共用一套布景，但考试会让人看图认词，两个词不能长得一样：

- 动词：演那一下。
- -er、-or 的人：人要上场，手里拿着干这活的家伙。
- -tion、-ment、-ance 这些名词：落到一样东西上。单子、章、证书、账、尺寸线。
- 形容词：演对比，或者演“是这样”的状态。
- 反义的（import 和 export、tighten 和 loosen）：同一套布景反着来，方向一眼看得出。

同义的（respond 和 response、confirm 和 confirmation）按上面的词性分。

## 抽象词用一件小事演

别拿符号代替，找一件做这行天天碰上的事：

| 词 | 演什么 |
|---|---|
| available 有货 | 货架都空了，还剩一件，手够得着 |
| exclusive 独家 | 门里一个买手抱着毛衣，门一关，外头三个进不来 |
| competitive 有竞争力 | 两只吊牌赛跑，数小的先撞线 |
| approximately 大约 | 秤的指针在 10 两边晃，停在边上一点 |
| breathable 透气 | 几道气流从毛衣身上穿过去，出来还是那几道 |
| versatile 百搭 | 毛衣不动，底下裙子、裤子一件件换 |
| sustainable 可持续 | 毛衣拆成线团，线团又织成毛衣，转一圈 |
| feasible 可行 | 桥板一块块搭上，车开得过去 |
| responsible 负责 | 箱子从高处掉下来，伸手接住 |
| unfortunately 可惜 | 人跑到码头，船刚开走 |
| immediately 马上 | 电话一响，人已经冲出去了 |

## 动得好看

- 起步前往回缩一点，到头冲过去再回来（`bk`），落地压扁一下。走路用 `walk`，轮子用 `roll`。
- 东西要有先后，别一起动。一样接一样，差 0.1 到 0.15。
- `ms` 在 2400 到 3600 之间。
- 只许用 `t` 算时间。不许用 `Math.random`、`Date`，要乱一点用 `rnd(i)`。`t` 到 1 必须停稳：会晃的东西写成 `t < 1 ? 晃 : 0`。

## 代码

每期一个文件 `src/ju/01.js` 到 `12.js`，`export default { 词: { ms, f(k, t) { … } }, … }`。词就是 `words` 列出来的那个写法。

画具全在 `src/ju/kit.js`，开头的注释就是说明，动手前通读一遍。常用：

- `knit(k, {x, y, s, L, R, neck, vee, sl, len, wid, open, skin, hole, mode, dash})` 毛衣，返回两个袖口的位置。袖子角度 0 朝右，PI/2 朝下，-PI/2 朝上。花样：cable stitch rib bars cols diag argyle dots snow flower plain，也可以自己写一个函数。
- `man(k, {x, y, s, sx, L, R, walk, lean, tie, hat, glass, sit})` 人，返回两只手和头的位置，好把东西递到手里。
- `hand(k, {x, y, r, pose})` 从画外伸进来的大手：flat 托 pinch 捏 point 指 thumb 竖大拇指 palm 挡 fist 拳。
- 货：carton container ship truck plane rack；房子：factory shop door；钱和单子：tag coin pile bill sheet board book mail seal stamper；量和时间：lens snip ruler tape span cal clock sand scales weigh；车间：loom cone ball needles tub iron hanger form gear；杂件：say laptop phone lock key umbrella flame flask chart star globe flag。
- 笔：pen arrow loop rays tick cross box poly disc hoop txt；挪动 at；裁切 clip；抛过去 hop。
- 底色写 `K.bg`（页面不同底色会变），别写死。

缺的道具在自己的文件里写个小函数，风格照画具箱：大块的黑，里头用底色勾线，线宽 1 到 2.6，圆角 1 到 4。**不许改 kit.js**，有毛病记下来报告。

几出戏布景一样，就写一个函数，传不同的参数。

## 怎么算做完

```
node tools/ju.mjs words 4         看这期的词、拆法、讲法、例句
node tools/ju.mjs check 4         少了谁、算坏没有、写了字母没有、末格撞脸没有
node tools/ju.mjs sheet 4         末格拼成一张
node tools/ju.mjs sheet 4 s       缩到手机上最小那么大
node tools/ju.mjs sheet 4 blind   不写词，只有编号，自己猜
node tools/ju.mjs strip 词 词 词   一出截八格，看动作
```

图在 `.ju/` 里，打开看。一次做十来个，做完就看，看完就改，别攒到最后。

1. `check` 全过。
2. 每期的 `sheet` 逐格看过。遮住字问自己：没学过的人会说这是什么？说不出来就重画，换一件事演，别只是把线改粗。
3. 每一出都用 `strip` 看过动作：没有东西凭空冒出来、穿过去、飞出框、乱抖。
4. `s` 那张里认得出来。
