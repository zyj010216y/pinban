# 拼版

[活字报](https://github.com/zyj010216y/huozi)的一个核心玩法小样，单独一页：<https://zyj010216y.github.io/pinban/>

四乘四的版面，手里三块字：前缀、词根、后缀。

- 每步放一块。横着或竖着连成真词就亮，亮了就能印，印掉才腾得出地方。
- 二、三、四块的词值 10、40、160 分。共用字块的词连成一组，一起印，几个不同的词就乘几。
- 上面的订单只给中文，拼出来算三倍，还清走旁边的废字。
- 版面塞满又没词可印，停版。

拼成就亮中文、念一遍，顶上一行写它是怎么来的。有些词凑巧能拼出来，但跟这几块字的来历没关系（sister、seventy），照样算分，只标「拆开讲不通，整个记」。

## 跑起来

```bash
node tools/build.mjs --serve
```

需要 esbuild，本仓库或隔壁的 `../huozi` 里装了就行。`site/` 整个目录就是成品网页。

| 命令 | 做什么 |
|---|---|
| `node test/rules.mjs` | 规则测试 |
| `node tools/par.mjs 16 5000 '{}' 随手 想剩6 想等到满` | 让几种打法各打 16 局，词汇量 5000，比分数和局长 |
| `node tools/s3par.mjs 8 20` | 抽真实局面往后推演，看每步有几种差不多好的走法 |
| `node tools/data.mjs` | 重新生成词表，要用到活字报的词库和一份大词典 |

模拟只能说明选择有没有用，说明不了好不好玩。

## 署名

代码 [MIT](LICENSE)。

| 用在哪 | 出处 | 许可 |
|---|---|---|
| 一部分词条、释义和单词录音 | [Word Atlas](https://github.com/designfuchen/word-atlas) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)；释义有改写，录音是合成的 |
| 其余的词、词频 | [ECDICT](https://github.com/skywind3000/ECDICT) | MIT |
| 其余单词的读音 | [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) 本机合成 | Apache-2.0 |
| 字体 | 寒蝉锦书明朝、朱雀仿宋、Old Standard TT，切了子集并改名 | SIL OFL 1.1，原文在 `site/f/` |

中文释义和拆法没有逐条请人校对。
