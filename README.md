# 拼版

把英语单词拆成一块块铅字，在版面上重新拼出来。网址：<https://zyj010216y.github.io/pinban/>

前缀、词根、后缀各是一块字。版面四乘四，手里三块，每步放一块；横着或竖着连成真词就亮，点红的印掉。拼成一个词，就知道它是怎么来的。

- 二、三、四块的词值 10、40、160 分。共用字块的词连成一组一起印，几个不同的词就乘几。
- 上面的订单只给中文，拼出来算三倍，还清走旁边的废字。
- 版面塞满又没词可印，停版。

## 收了多少词

一共 16,534 个，用到 4,291 块不同的字：

| | 个数 |
|---|---|
| 中考、高考 | 1,908 |
| 四级 | 1,158 |
| 六级、考研 | 1,597 |
| 托福、雅思 | 3,023 |
| GRE | 2,018 |
| 大纲以外：常见的派生词和复合词 | 6,830 |

其中 13,122 个排成 182 期，慢慢印。剩下 3,412 个是少见的派生词，或者拆开讲不通的词，不排期，拼出来照样亮、照样收进字典。

一家词根的词都排在同一期里，一期大多七八十个。英式、美式两种写法只算一个词，按美式拼，英式写在词卡上。

还有进不来的：中考到 GRE 的大纲词加上活字报的词库共 14,590 个，9,748 个拼得出来，2,500 个本身就是一块字，剩下 2,342 个（again、chapter、hello 这种）拆不开，这个玩法教不了。

每个词有音标、读音、拆法、中文和一句例句，例句也有读音；从字面看不出意思的，再加一句话讲它怎么来的。常用词还有搭配、近反义。有些词真是这么拼成的，但今天拆开讲不通（understand、become），只标「整个记」，不编故事。

## 怎么让人记住

- **先看后拼**　开印前先看六个生词，接着在版面上按中文把它们拼出来。看过马上自己想一遍，比再看一遍记得牢。
- **到日子再考**　印过的词按 [FSRS-6](https://github.com/open-spaced-repetition/fsrs4anki) 排复习日，到日子就变成订单。拼出来了隔得更久，没拼出来明天再来。
- **一家一家学**　认得 spect 是「看」，inspect、respect、prospect 就一起认得了。
- **难度跟着人走**　头一回测一分钟估词汇量，后面交上了难的就往上调，常用的都没想起来就往下调。

进度只存在自己的浏览器里，能抄走、能放回。没有账号，不收集任何东西。

## 跑起来

```bash
node tools/build.mjs --serve
```

需要 esbuild，本仓库或隔壁的 `../huozi` 里装了就行。`site/` 整个目录就是成品网页。

| 命令 | 做什么 |
|---|---|
| `python3 lex/build.py` | 把 `lex/out`、`lex/fix` 里写好的词合成词表 |
| `node tools/issues.mjs` | 编期 |
| `node tools/detail.mjs` | 每个词的细节，按期分片 |
| `python tools/say.py` | 补音标，查出合成引擎会念错的词 |
| `python tools/tts.py 3`、`python tools/tts_ex.py 3` | 给没有录音的词和例句配音 |
| `node tools/rec.mjs --clean` | 登记哪些词有录音，清掉用不上的 |
| `python tools/fonts.py` | 按用到的字切字体 |
| `node test/rules.mjs` | 规则测试 |
| `node tools/par.mjs 16 5000 '{}' 随手 想剩6` | 让几种打法各打 16 局，比分数和局长 |

模拟只能说明选择有没有用，说明不了好不好玩。

## 署名

代码 [MIT](LICENSE)。

| 用在哪 | 出处 | 许可 |
|---|---|---|
| 一部分词条、释义、例句和录音 | [Word Atlas](https://github.com/designfuchen/word-atlas) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)；释义有改写，录音是合成的 |
| 选词、词频、考试分级 | [ECDICT](https://github.com/skywind3000/ECDICT) | MIT |
| 其余单词和例句的读音 | [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) 本机合成 | Apache-2.0 |
| 其余单词的音标 | [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict)，转成国际音标 | [BSD 式许可](site/d/CMUDICT-LICENSE.txt) |
| 字体 | 寒蝉锦书明朝、朱雀仿宋、Old Standard TT，切了子集并改名 | SIL OFL 1.1，原文在 `site/f/` |

拆法、讲法和 Word Atlas 以外的例句是 AI 写的，另换一批 AI 核对过，没有逐条请人校对。发现错的，[提一条](https://github.com/zyj010216y/pinban/issues)就改。
