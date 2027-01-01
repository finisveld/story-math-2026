# 先把问题打出来

2026 年的数学　／　中文长短版分镜试读　／　核读至 12 月 31 日（UTC）

[短版试读](../../.renders/math-2026-short.html) · [完整版试读](../../.renders/math-2026-reader.html) · [原导演稿](../../SCREENPLAY.md) · [原选材 81 条](2026-longlist.md) · [最后八天补页](2026-last-week.md)

**让观众有一次抢答的机会。** 不先挂出 35 / 42。先打「这次，能和人同时交卷吗？」留半拍。左边卷上是三天，右边卷上是两场各四个半小时。等原题、时限、自然语言证明都对齐，再批分数。下一页，数字不再变大，光标打出「可出题人还知道答案。」换行，再打「如果连出题人也不知道答案呢？」

## 问句从哪里来

下表的问句都是本片拟写。原件有时记录了质疑，有时只报告实验条件，片中据此追问。没有证据表明存在一个意见始终一致、不断改口的群体。把「谁提出了什么限制条件」放在题下，比一排匿名嘲讽更有戏。原视频只用题名与署名，保留原拼法。下文所有机器核验均据所链记录，未在本机重跑。

| 画面先问 | 到底在质疑什么 | 可以放在问号后面的证据 |
| --- | --- | --- |
| 多写两位，还算得对吗？ | 位数增加后能否稳定外推。 | [GPT-3 表 3.9](https://arxiv.org/pdf/2005.14165#page=23) 同一模型同为少样本，2D+ 与 4D+ 分别为 100% 与 25.5%。开场算式是道具。 |
| 把算式藏起来呢？ | 能否从文字选出运算。 | [GSM8K 小样本](https://openai.com/index/solving-math-word-problems/)只比较同批题，系统 55%，孩子 60%。不给所有儿童排名。 |
| 答案对了，过程就对吗？ | 末行得分能否替每一步担保。 | [Wei et al. §4.1, Appendix D.1, Table 9](https://arxiv.org/pdf/2201.11903#page=26) 抽查 50 份答对的解答。正文和附录对错误的归类有差异。片中只展示表 9 的苹果派例题，吃掉和剩下的数量颠倒，所得数值仍是 26。前一幕把它改写成加法，注明为示例。
| 谁写的评分规则？ | 能不能事先把「好」写成程序。 | [FunSearch](https://deepmind.google/blog/funsearch-making-new-discoveries-in-mathematical-sciences-using-large-language-models/)提供可执行评价函数。无自动评分器的问题在这个实验范围外。 |
| 这卷子，谁替它读的？ | 比赛条件是否相同。 | [2024 银牌](https://deepmind.google/blog/ai-solves-imo-problems-at-silver-medal-level/)有人工翻译，个别题达三天。[2025 金牌](https://deepmind.google/blog/advanced-version-of-gemini-with-deep-think-officially-achieves-gold-medal-standard-at-the-international-mathematical-olympiad/)再回答原卷、时限和评阅。 |
| 数字换掉，还会做吗？ | 题型熟悉和稳健迁移有多远。 | [GSM-Symbolic，2024 年 10 月](https://arxiv.org/abs/2410.05229)观察到只改数值也会掉分。不能从掉分断定背题。把它从旧稿的 2021 年挪走。 |
| 分数能替它交证明吗？ | 评量最终数字还是论证。 | [AIME 单样本](https://openai.com/index/learning-to-reason-with-llms/)与 [IMO 证明评阅](https://deepmind.google/blog/advanced-version-of-gemini-with-deep-think-officially-achieves-gold-medal-standard-at-the-international-mathematical-olympiad/)分屏。B 站[题名页](https://www.bilibili.com/video/BV1b8AkePE7F/)标 2025-02-19，只能证明这条投稿提醒存在。 |
| 第 594 个真放不下吗？ | 找到可行构造和证明全局最优相差一个上界。 | [AlphaEvolve 原文](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/)给十一维下界。画面只把 ≥ 翻出来。 |
| 出题人也不知道呢？ | 赛题、藏起人类解答的研究题、未找到旧解的问题是三种考试。 | [First Proof 首轮](https://1stproof.org/first-batch.html)有封存答案。[第 728 题报道](https://www.quantamagazine.org/why-the-legendary-erdos-problems-are-falling-to-ai-20260803/)记载当时找不到旧解。 |
| 「未解」两字，靠得住吗？ | 题库状态和新颖性。 | [陶哲轩的第 1026 题记录](https://terrytao.wordpress.com/2025/12/08/the-story-of-erdos-problem-126/)只回指一个特例。[700 题研究 v3](https://arxiv.org/abs/2601.22401v3)把八项旧解与五项看来新的解法分列。 |
| 数学家会换掉自己的写法吗？ | 一段论证有没有人愿意采用。 | [Feng、Yun、Zhang，第 46 页](https://arxiv.org/pdf/2601.18557v1#page=46)说明作者比较并编辑后采用了一步。保留原作者和范围。 |
| 每次换把钥匙，也算吗？ | 「存在一个，适用于所有」和「每次都能另找一个」的量词次序。 | [Paul Nelson 评第 2 题，§4.2](https://1stproof.org/documents/FirstProofSolutionsComments.pdf#page=7)明确说某些答案让 W 随 π 改变。钥匙是本片比喻。 |
| 不会做时，它肯交白卷吗？ | 出错自知和评测激励。 | [Aletheia](https://deepmind.google/blog/accelerating-mathematical-and-scientific-discovery-with-gemini-deep-think/)允许报失败。[第三轮](https://1stproof.org/third-batch-press-release.html)错答扣分，还查引文。两项独立。 |
| 一个好点子，别人会接着用吗？ | 新意有没有可追溯的后续。 | [单位距离核读稿，定理 1.1](https://arxiv.org/pdf/2605.20695v1#page=1)给下界。[和积作者，第 4 页](https://arxiv.org/pdf/2605.28781v1#page=4)说受启发重试，主要想法几乎全来自人。不能剪成照搬。 |
| 拿掉外力呢？ | 初始条件、方程和外力改变，命题也会改变。 | [SIAM](https://www.siam.org/publications/siam-news/articles/openai-s-navier-stokes-construction-what-c-infty-forcing-changes)说明受迫情形本在克雷选项内。[11 月 20 日分述](https://terrytao.wordpress.com/2026/11/20/unforced-euler-singularity-unforced-navier-stokes-singularity-and-the-generalized-riemann-hypothesis/)分别谈两条无外力方程。 |
| 一处符号错了，要撤几篇？ | 依赖关系会传播错误，多少篇不能代替可信度。 | [撤回说明](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/history.md#october-7-2026)一篇有误、两篇依赖它。另有 14 篇修订、13 篇联动更新引用。 |
| 留下了证明，讨论去哪了？ | 贴出优先权记录，是否还在解释问题。 | [Thomas Bloom 本人说明](https://terrytao.wordpress.com/2026/10/06/changes-to-the-erdos-problems-web-site/)针对网站讨论生态。和 722 篇同日，不能剪成前者被后者逼停。 |
| 机器查过了，人从哪行读起？ | 形式命题被核验，和人能复述关键理由、认可题意相符，分开。 | [RH 核验](https://math.mit.edu/~drew/grh/)给文件和行数。[克雷 12 月 23 日声明](https://www.claymath.org/news/millennium-prize-problems-update-2/)讨论理解和接受，早于 25 日稿。 |
| 同一个词，就是同一套数学吗？ | 新定义、讲义和既有方法之间究竟有什么对应。 | [Scholze 12 月 29 日增订](https://mathoverflow.net/a/519575)保留意见只针对匿名库和他的讲义。[两线对读](connections.md)另列合成算术上同调。统一性是片尾提问。 |
| 只读标题，会漏掉什么？ | 命题依赖的假设、边界条件和维数。 | [3-full 摘要](https://hexagonmath.org/2612.11268v1)列出前提。[随机簇回路](https://hexagonmath.org/2612.11726v1)说明边界与参数。[谱隙稿](https://hexagonmath.org/2612.12554v1)写明有限体积与 2+1 维。 |

## 让题目、争论和证据轮流占据画面

- **追问**通常直接当大标题。第一字入场，约每 80 毫秒一字，问号出现后留一拍，再给证据。让金牌页的答卷停住，别在读问号的同时缩放整张纸。
- **大问题**先打题名，再在它下面用汉语打出题面。以五月为例，先读 **Unit Distance**，再读 **平面上摆 n 个点，最多有多少对相距 1？** 问号落下才出四点。正方形四条，转到两个等边三角形五条。下一屏才从 4 换成 n。上界和下界各用一句话解释。
- **同页点名**的密集批次整行入场，十月先让一张纸退成 722 张，版面计数跟着变。题名总表直接排印。右下角展开后从上至下是放映、目录、篇幅和配乐。点篇幅，向左展开「短版」和「完整版」。手动滚入、从目录进入、离场后重返都会自动演示。连续放映另由齿轮中的播放按钮开启。减少动态时保留完整题面。时间是试读假设。
- **短版十月**先盯住五月的尺，再从同一把尺读到平面五色。下一页只留有理数域上的希尔伯特第十问题、三四维挂谷、拟黎曼猜想。接三篇撤回，再沿拟黎曼的直线去十一月。可省片长的是分类铺陈，四个名字和一对真问题留下。
- **长版十月**除上述两页外，让点、针、棋盘、气体各带回一串名字。右下角进目录，选择「翻阅全部题名」，可逐篇对照首日、撤回后、12 月 27 日和 31 日四版，点篇名打开对应原行。目录不相加。年末把 BSD 的秩、首项系数、GLₙ 互反、整数上的 Shtuka 分成不同停顿。

- **讨论**选取 [九条有署名的发言](../../src/lib/voices.ts)，按阅读顺序重排，以中文转述。五月标题浓缩了 Gowers 读解答前想到的一种可能。他没有断定模型靠运气找到了反例。九月的星期二、二十年和四年是三位评论者各自的判断。十一月的先后指留言者看到消息的次序。原帖链接不代表社群投票或正式核验。
- **挂谷回扣**用同一根针串起七月的授奖词、10 月 6 日第 074 组和 [10 月 26 日第 079 组增稿](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/history.md#october-26-2026)。一般维结论涵盖三维挂谷满维这个命题。王虹的授奖词还包括其他成果。

## 可试读的剪辑表

完整版在十月精选之后插入「这 722 篇，都在问什么？」一页。按首日目录原序排题名，左列小号数字是组号。放映时整页滚过，手动读可以停在任意一行。三篇次日撤回的稿件保留题名并标明日期。短版跳过这段，目录仍能查到全部篇名。

「共」进两版，「长」加在原处。沿用原场次名，细分处加新名。题名空白时，问句独占大字。末栏是[选材清单](2026-longlist.md)中 2026 年的行序，只有讲到该材料才记入。来源键沿用该表，三位数为首发目录组号，补页用日期索引。年份、书信和原题名保留各自的语气。

| 版 | 场次 | 页眉 | 大题名 | 主行 | 随后才给的证据 | 出处 | 年表 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 共 | answer-line | 序幕 | | 1946 + 80 = | | | |
| 共 | arithmetic | 2020 · GPT-3 | | 多写两位，还算得对吗？ | 两位加法，100%。换成四位，25.5%。 | gpt | |
| 共 | words | 2021 · 小学应用题 | | 把算式藏起来呢？ | 先得读懂题，才知道该加还是该减。同一小组题，孩子答对六成，系统答对五成半。 | gsm | |
| 共 | steps | 2022 · LaMDA 的解答 | | 答案对了，过程就对吗？ | 研究者抽查了 50 份答对的草稿。其中一份把吃掉的和剩下的写反了，结果仍是 26。 | chain | |
| 共 | cap | 2023 · FunSearch | | 谁写的评分规则？ | 机器找到新的帽集构造。检查每一种摆法的程序，人已经写好了。 | fun | |
| 长 | cap-limit | 2023 · 留一道空题 | | 没人会写评分程序呢？ | 这次实验没有回答。能把一个例子交给程序打分，给一篇证明打分又是另一回事。 | fun | |
| 共 | silver | 2024.07 · IMO | | 这卷子，谁替它读的？ | 人先翻译题目。有的题，机器算了三天。AlphaProof 与 AlphaGeometry 2 拿到 28 / 42，银牌水平。 | siv | |
| 长 | aime | 2024.09 · AIME | | 分数能替它交证明吗？ | 每题只填一个数。十五题单次作答，GPT-4o 平均对 1.8 题，o1 对 11.1 题。理由还没交上来。 | o1 | |
| 长 | variants | 2024.10 · GSM-Symbolic | | 数字换掉，还会做吗？ | 研究者只换题里的数，受测模型的成绩就下降了。掉分还不足以说明它背过原题。 | variant | |
| 共 | inbox | 2025.02 | | 老师，您看看这次呢？ | 老师，我证明了黎曼猜想。／老师，这是 DeepSeek 给我的证明。 | ds bl | |
| 共 | mail | 2025.02.19 · 分析学爱好者 | | 不要投稿Deepseek提供的黎曼猜想证明给我了 | | bl | |
| 长 | spheres | 2025.05 · 十一维接吻数 | | 第 594 个真放不下吗？ | AlphaEvolve 摆出了 593 个球。它给出的数，前面还带着一个符号。≥ 593。 | evo | |
| 共 | gold | 2025.07 · IMO | | 这次，能和人同时交卷吗？ | 原卷。两场，各四个半小时。自然语言写证明。Gemini Deep Think 五题满分，35 / 42，达到金牌标准。 | gold | |
| 长 | gold-review | 2025.07 · 评阅 | | 谁在给这份卷子打分？ | Gemini 由 IMO 官方评阅。OpenAI 同期报告的金牌水平来自另请的评阅人。 | gold gold2 | |
| 共 | library | 2025.12 · 厄尔多斯第 1026 题 | | 「未解」两字，靠得住吗？ | 机器给一个特例写出了证明。有人翻到 2016 年，九年前的论文里已经有了。 | old | |
| 共 | beyond | 考卷的背面 | | 如果连出题人也不知道答案呢？ | | old quanta | |
| 共 | year-2026 | 1946 + 80 = | | 2026 | | | |
| 共 | first-pages | 01.04 · 厄尔多斯第 728 题 | | 这回，旧书里也有吗？ | 两位年轻人用 GPT-5.2 Pro 找到解法，又请 Aristotle 检查。这一次，人们没找到旧解。 | quanta | 1 |
| 共 | footnote | 01.26 · 第 46 页 | | 数学家肯换掉自己的写法吗？ | Feng、Yun、Zhang 已经会做这一步。他们比较两份论证，选了 Gemini 的那一份，改过，写进论文。 | fy6 fy | 2 |
| 长 | shelves | 01.29 · 七百条未解记录 | | 十三份答案，几份是新的？ | 八份找到了旧文献。另五份，在作者看来可能是新解。 | gem | 3 |
| 长 | coefficients | 01.30 — 02.02 · 合作 | | 谁来写最后一稿？ | Aletheia 提出办法，Tony Feng 重写了算术几何中的系数计算。另一组从互斥粒子研究多元独立多项式。 | eigen lee aletheia | 4 5 |
| 长 | fel | 02.05 · Fel 猜想 | | 哪些数永远凑不出来？ | 给一组正整数，允许反复相加。Axiom 公布的数值半群证明里，出现了拉马努金遗稿中的恒等式。 | axiom | 7 |
| 长 | decline | 02.11 · Aletheia | | 不会做时，它肯交白卷吗？ | 研究团队给系统留了一种回答。没做出来。 | aletheia | 8 |
| 共 | exam | 02.05 — 14 · First Proof | | 每次换把钥匙，也算吗？ | 十道研究题先封存人类解答。纳尔逊评第二题，题目要一把通用钥匙，有的答案给每扇门各配一把。 | unlock second | 6 9 |
| 长 | runners | 03 — 04 · 孤独跑者 | | 什么时候能甩开所有人？ | 九人沿圈匀速跑，速度各异。每个人都能有一刻离其余人至少九分之一圈吗？十人时换成十分之一。 | has run | 10 |
| 共 | curve | 03.19 · 阿贝尔奖 | | 知道有限，就能找全吗？ | 法尔廷斯证明，亏格至少为二的光滑射影曲线上，给定数域里的点只有有限个。可怎么知道已经找到最后一个？ | mordell | 11 |
| 长 | party | 04.26 — 05.01 · 拉姆齐数 | | 多用几种颜色呢？ | Ma、Shen、Xie 更新多色拉姆齐数研究。第 1196 题换成挑一组数，谁也不能整除另一个。 | ramsey set | 12 13 |
| 共 | unit-distance | 05.20 · 单位距离问题 | Unit Distance | 平面上摆 n 个点，最多有多少对相距 1？ | 先摆四个点。正方形有四对。保持边长，把它轻轻推斜。 | distance nine | 14 |
| 共 | unit-reveal | 1946 — 2026 · 厄尔多斯的猜想被推翻 | | 只是碰巧？ | OpenAI 的模型用数论构造出一系列点集，连出的线比猜想允许的还多。下界抬高了，真正的最大值仍然未知。 | nine distance | |
| 长 | other-desk | 05.21 — 25 · 两批题 | | 换一叠题，分母还一样吗？ | 形式化搜索报告，厄尔多斯题 9 / 353，数列猜想 44 / 492。另一路，Lin、Niu 又推进了拉姆齐数的界。 | proof improve june | 15 16 |
| 共 | product | 05.27 · 实数和积猜想 | | 这个点子，别人接得过去吗？ | 七天后，Bloom 等人给出实数和积猜想的反例。他们说，单位距离让他们决定重试。主要想法几乎全由人提出。 | prod1 | 17 |
| 长 | test-two | 06.10 · First Proof 第二轮 | | 谁找到评委没想到的办法？ | 第五题有了意外的新解。第四题四套系统都没过。合看十题，有七题拿到通过的答卷。 | two | 18 |
| 长 | jacobian | 07.20 — 21 · 三维 | 雅可比猜想 | 每一小块都能倒回去，整张图也行吗？ | 七月公布的反例针对三维。有两个不同的起点，会落到同一个地方。 | jac | 19 |
| 长 | perfect | 07 · 再看 IMO | | 满分以后，还能考什么？ | 华为、小红书分别报告了 42 / 42 的表现。考卷上没有地方再加分了。 | china | 20 |
| 共 | philadelphia | 07.23 · 费城 | | 当年读杂志的女孩呢？ | 高中时，王虹读到陶哲轩获得菲尔兹奖的消息。今年她与邓煜、John Pardon、Jacob Tsimerman 一同获奖。 | philly fields | 21 |
| 长 | honors | 07.23 · 菲尔兹奖 | | 五月那份署名里，有谁？ | Pardon 研究辛几何、曲线计数与纽结。研究算术几何与复代数几何的 Tsimerman，也是五月九人核读稿的作者之一。 | fields nine | 24 25 |
| 长 | more-awards | 07.23 · 同一座礼堂 | | 还有谁走上了领奖台？ | 算盘奖章 · Shayan Oveis Gharan／高斯奖 · Yurii Nesterov／陈省身奖章 · Graeme Segal／Leelavati 奖 · Hannah Fry | ab gauss chern fry | 26 27 28 29 |
| 共 | kinetic | 07.23 · 菲尔兹奖 · 王虹与邓煜 | | 一根针能挤进多小的地方？ | 王虹和 Joshua Zahl 证明，三维空间里，能容纳每个方向一根单位线段的集合，维数必定是三。邓煜和合作者从小球碰撞推到了稀薄气体的方程。 | needle fields | 22 23 |
| 长 | volume | 08.01 · 十项研究之一至四 | | 球能堆多密？ | 高维球堆积密度上界／二元码与球面码／非 sofic 群／Connes 刚性猜想反例 | ten | 30 31 |
| 长 | volume-two | 08.01 · 之五至八 | | 只留重心一个内部格点，能撑多大？ | 算术电路／量子博弈的平行重复／格上的距离问题／Ehrhart 体积问题 | ten | 32 33 |
| 长 | volume-three | 08.01 — 07 · 之九、十及后续 | | 四月的颜色还记得吗？ | 多色三角形拉姆齐数、极值图论两猜想，牵出第 183、146、180 题。六天后，Feng、Yun、Zhang 发表高阶 theta 级数研究。 | ten theta | 34 35 |
| 共 | critical | 08.13 · ζ 函数 | | 有多少个零点落在这条线上？ | Alpöge、Furman 的工作给出一个比例。至少三分之二的非平凡零点在临界线上，而且是单零点。 | zeta | 36 |
| 长 | lattice | 08.28 — 09.04 · 临界渗流与费马大定理 | | 把旧证明写给机器看，也算新解吗？ | 三至十维的临界渗流研究问无穷连通块能否存在。另一边，费马大定理有了形式证明，人早已知道结论。 | grid fermat | 37 38 |
| 长 | pressure | 09.07 — 08 · 流体 | | 这几杯水，题面一样吗？ | 受迫的不可压多孔介质、Boussinesq、欧拉方程。另有全空间无外力欧拉方程。下一张纸，只盯住「外力」。 | fluid ns | 39 41 |
| 共 | current | 09.08 · 千禧年难题 · 三维 · 从静止出发 | 纳维–斯托克斯方程 | 光滑的外力，能让流速在有限时间内失去上限吗？ | OpenAI 公布了这样的构造。克雷的题面允许施加外力。 | ns siam clayns | 40 |
| 长 | century | 09.15 — 21 · 塞尔百岁与 Chair44 | | 铺得满，就能周期重复吗？ | 塞尔迎来百岁生日。次日，一种三维拼块引起注意。Chair44 可以铺满空间，却不容许周期重复。 | imu chair chair2 chair3 | 42 43 |
| 长 | routes | 10 月初 · 计算 | | 一次算出所有最短路呢？ | 从地图上两个点，换成每一对点。Anthropic 公布全点对最短路与 3SUM 工作。 | anth | 44 |
| 共 | papers | 10.06 · OpenAI 首批目录 | | 同一天。 | 372 组，722 篇稿件。先找回五月的那把尺。 | oct day burst | 45 |
| 共 | unit-again | 10.06 · 167 与 158 | 平面染色 | 只用五色，能让相距 1 的两点永远不同色吗？ | 涂满整个平面，第 158 组的答案是五色不够。第 167 组则给五月那道题压低了上界。 | 158 167 | |
| 共 | names | 10.06 · 同批稿件 | | 同一天，还有 | 004　有理数域上的希尔伯特第十问题／074　三维挂谷极大估计、四维挂谷维数／003　拟黎曼猜想 | 004 074 003 | |
| 长 | numbers | 10.06 · 一支铅笔 | | 分数能把 π 逼得多近？ | 017　π 的无理性指数为 2／005　卡塔兰常数的无理性／025　短埃及分数／002　低 Selmer 余秩下的 BSD 公式 | 017 005 025 002 | |
| 长 | needle-again | 10.06 · 再看七月的针 | | 从三维，到四维。 | 073　Falconer 距离／074　三维挂谷极大估计与四维满维／077　正曲率曲面的傅里叶限制／079　三维局部光滑性 | 073 074 077 079 | |
| 长 | dots | 10.06 · 一组点 | | 数线段，还是数不同的长度？ | 166　高维不同距离／167　平面不同距离与单位距离的界／191　Heilbronn 最小三角形面积 | 166 167 191 | |
| 长 | board | 10.06 · 一盘棋 | | 几步能抢出一条小蛇？ | 187　Snaky 先手至多落 21 子／155　三维平移铺砌／188　随机删三角形／238　Thorp 洗牌 | 187 155 188 238 | |
| 长 | gas | 10.06 · 一团气体 | | 那些小球，后来去哪了？ | 263　原子电离／267　玻色–爱因斯坦凝聚／364　玻尔兹曼动力学／369　平面区域热点／376　受迫流体中的通用计算 | 263 267 364 369 376 | |
| 长 | half-plane | 10.06 · 一串零点 | | 多一个「拟」字，隔着多远？ | 第 003 组主张，狄利克雷 L 函数在实部大于 7/8 的区域没有零点。到十一月，要盯住的是 1/2。 | 003 | |
| 长 | title-roll | 10.06 · 首日目录 · 372 组 | | 这 722 篇，都在问什么？ | | day | |
| 共 | withdrawn | 10.07 · 第 032 组 | | 一处符号错了，要撤几篇？ | 一篇的抵消论证失效，另外两篇用到了它的构造。三篇一起撤回。三张纸留在原位。 | 032 october7 | 47 |
| 长 | closed | 回到 10.06 · 厄尔多斯问题网站 | | 留下了证明，讨论去哪了？ | 布卢姆暂停接收题下新评论和解题申报。他担心，人们忙着登记谁先做出，却不再解释怎么做。 | bloom | 46 |
| 长 | penalty | 10.14 · First Proof 第三轮 | | 交白卷，还是赌一下？ | 错答扣分。五套系统合看十题都有答案过关，单套最高九题。写作和引文仍须另判。 | third | 48 |
| 长 | collatz | 10 月 · 考拉兹猜想 | | 从 6 能走到 1，别的数呢？ | 6，3，10，5，16，8，4，2，1。新进展给出能较快到达 1 的起点占比下界。还没有覆盖所有起点。 | collatz | 49 |
| 共 | kakeya | 10.26 · 第 079 组增稿 | | 每一个维度。 | 还记得王虹获菲尔兹奖时的那根针吗？她和 Zahl 证明了三维的情形。十月，OpenAI 的波方程局部光滑性证明稿把结论推到了任意维。／任取 n ≥ 2。在 n 维空间里，能容纳所有方向的单位线段的集合，维数必为 n。 | fields needle 074 october26 | 50 |
| 长 | october | 10.26 — 11.04 · 后续 | | 哪几篇是后来才加的？ | OpenAI 增补指数时间假设研究。Anthropic 另有指数时间假设工作。Axiom 先后公布有限单群分类、Stacks Project 的形式化。 | october26 anth groupt stack | 51 52 53 |
| 长 | shorter | 11.05 · 朗道–西格尔零点 | | 能把它讲短一点吗？ | 数学家接着重写十月的论证。Barreto 的一版压到三页。 | simplify | 54 |
| 长 | denominator | 回到 10.29 · OpenConjecture | | 如果题目由抽签决定呢？ | Jenne 等随机抽了 200 条猜想。约六成收到候选解，研究者没有逐题做专家核验。这不能当作六成解出率。 | random | |
| 共 | unforced | 11.20 · 再看九月的方程 | | 拿掉外力呢？ | Alpöge 和 Buckmaster 公布了无外力的三维纳维–斯托克斯爆破构造。这次，流体一开始就在动。同日，两人与 Coiculescu 还公布了无外力欧拉方程的结果。 | nov nsbare | 55 |
| 共 | inbox-return | 回放 · 2025.02.19 · 分析学爱好者 | | 不要投稿Deepseek提供的黎曼猜想证明给我了 | 这一份，先别划走。 | bl | 56 |
| 共 | riemann | 11.20 · 同一天 · 黎曼猜想的新稿 | 黎曼猜想 | 所有非平凡零点，都在实部为 ½ 的直线上吗？ | 从 1859 年到今天，167 年。Levent Alpöge 宣布，他与 Claude 找到了证明。 | remark rhcheck | |
| 共 | why | 11.27 · 独立核验记录 | | 老师，你从哪一行讲起？ | 17,374,215 行 Lean 源文件，含空行。检查通过。要讲清它和素数计数的误差有什么关系，还得从头读。 | rhcheck clay | 57 |
| 长 | small-rh | 11.25 起 · 另一份核验 | | 那一千七百万行，能缩短吗？ | 同批还有狄利克雷 L 函数的黎曼假设。Sernau 另交了两份较短的证明。 | drew | 61 |
| 共 | tensor | 11.24 · OpenAI 第 379 组 | 张量欧氏几何 | 两种乘法，同一副骨架。 | 算 23 × 14，十位在进位前要加两项。换成矩阵相乘，左上角用到的也是这两项。<br>十一月的几篇稿件，用同一套张量几何来研究大整数乘法和矩阵乘法。文中谈的是代数计算里的 VP 与 VNP。P 与 NP 仍然悬着。 | nov2 november24 | 58 59 |
| 长 | polytope | 11.24 · 线性规划 | | 找最优点，得沿边走多远？ | 第 380 组把两件事分开。强多项式时间线性规划算法，和简单多面体图直径的超多项式下界。 | november24 | 60 |
| 长 | fourth | 12.01 · First Proof | | 下一张卷子，谁来出？ | 第四轮开始征题。十格先空着。 | four | 62 |
| 共 | december | 12.02 · Anthropic | 不变子空间问题 | 反复做同一个变换，总能困在一块更小的空间里吗？ | 在可分无限维复 Hilbert 空间，团队公布了一个有界线性算子，声称它没有非零、真、闭的不变子空间。 | isp dec | 63 |
| 共 | sphere-four | 12.04 与 07 · OpenAI 和 Anthropic | 四维光滑庞加莱猜想 | 拓扑上是球面，光滑地看也一样吗？ | 两个团队先后给出反例主张。这里问四维，和佩雷尔曼解决的三维问题分开。 | sphere | 64 |
| 长 | resolution | 12.06 · Bhatt 与 Kollár 发布 | 奇点消解 | 把尖点放大，能把它理顺吗？ | 匿名提交的 Lean 材料涉及正特征完美域上的奇点消解，以及不同条件下的半稳定约化等问题。 | sing | 65 |
| 共 | abc | 12.07 · Alpöge 与一名合作者 | abc 猜想 | a + b = c。只看不同素因子，能限制 c 多大吗？ | 取互素的正整数 a、b。像 1 + 8 = 9，三数相乘是 72，不同素因子只乘一遍，得 2 × 3 = 6。先有命题清单，后来才交证明。 | early acc | 66 |
| 长 | adams | 12.11 与 14 · Axiom | | 写成机器能查的证明，查的是什么？ | Stanley《枚举组合学》两卷正文的形式化。另有 Kitchloo 的 p 局部稳定 Adams 猜想证明核查。 | enum adams | |
| 共 | powers | 12.12 · OpenAI 第 382 组 | 算术张量几何 | 乘法的几何，进了数论。 | 十一月，我们看的是两张乘法表。十二月，第 382 组把这套几何带进算术。<br>把 3、5、7 这样的奇数代进 ζ 函数。得到的这些数，彼此之间藏着代数关系吗？ | december12 drew | 67 68 |
| 长 | periods | 12.12 · 第 382 至 384 组 | | 这个月，为什么又有一份 abc？ | OpenAI 公布另一条路线。同批有周期与 Mumford–Tate、Vojta 与强 Bombieri–Lang、有效 Zilber–Pink，还有 Dedekind ζ 函数的扩展黎曼猜想。 | december12 abc erh | 69 70 71 |
| 共 | beal | 12.14 · 第 385 组 | Beal 猜想 | 两个高次幂相加还是高次幂，三个底数必须有公因子吗？ | 底数取正整数，三个指数都大于二。OpenAI 的稿件主张答案为是。费马大定理在这里成了推论。 | december14 beal | 72 |
| 长 | powers-two | 12.14 — 18 · 幂数与重写 | | 连续三个整数都能是幂数吗？ | 每个素因子都至少出现两次，才叫幂数。第 385 组还涉及 Erdős–Mollin–Walsh 猜想。Sernau 另行缩写了 Alpöge 等人的部分证明。 | december14 sernau | 73 |
| 共 | rank | 12.19 · 有理数域上的椭圆曲线 | BSD 猜想 | 生成所有分数点，需要几个独立的起点？ | 除去有限阶的点，这个数叫秩。第 386 组主张，它等于 L 函数在 1 处的消失阶。首项前面的系数还没算完。 | december19 weak | 74 |
| 长 | tate | 12.19 · 同批其余三篇 | | 同一条曲线，还藏着哪些问题？ | Tate–Shafarevich 群的有限性／有理数域上椭圆曲线及其对称幂的黎曼假设／正特征下除子的 Tate 猜想 | december19 | 75 |
| 共 | avalanche | 12.23 · 克雷数学研究所 | | 证明检查完了，问题就结束了吗？ | 克雷谈到黎曼猜想和 19 日的 BSD 公告。接下来的工作，是让人严格理解这些证明。 | clay | 76 |
| 长 | last-a | 12.23 · 补页一 | | 只听声音，能认出曲面吗？ | 一般闭曲面的谱刚性／闭曲面的 Smale 稠密性公告／四维 Hamilton–Seifert 反例／聚焦型非线性薛定谔方程爆破 | +a | |
| 长 | last-b | 12.23 · 补页二 | | 怎样认出一副不会变形的骨架？ | 三维一般刚性判定／哈密顿图的圈长／平面三角剖分的实色根／数学形式化工具 Golden Library | +b | |
| 长 | last-c | 12.24 — 25 · 补页三 | | 一条不走回头路的路，能走多远？ | 方格自避游走／形如 a² + b⁶ 的素数／多项 abc／Calabi 的超曲面猜想／Busemann–Petty 第五问 | +c | |
| 共 | cohomology | 12.25 署期 · OpenAI 第 387 组 | 合成算术上同调 | 同一条曲线，数了三遍。 | 同一条曲线，先把坐标换成除以 3 的余数，再换成 5 和 7。满足方程的点，三张图上各有 3、7、7 个，另各加一个无穷远点。<br>能不能造一个几何对象，一次读出各个素数下的记录？这是理解合成算术上同调的一条思路。 | history merge sac | 77 |
| 共 | coefficient | 12.25 · 数域上的阿贝尔簇 | | 那个系数呢？ | 19 日问从几次幂开始。新稿还要算出第一项的系数，范围也扩到数域上的阿贝尔簇。 | history full wiles | 78 |
| 长 | bsd-check | 12.31 · 387 · Sutherland | | 八十八次通过，查了几个命题？ | 十一个，每个八项检查。九个命题使用作者补丁。另见 Artin 全纯性、扭曲与等变 BSD，核验表还列出 Sato–Tate 等分布。 | full history | |
| 长 | last-d | 12.27 · 补页四 | | 同样是涂色，换一张图呢？ | Erdős–Hajnal 反例稿／Seymour 平面 r 图边染色／五元域 Alon–Jaeger–Tarsi／四一致超图的 Turán 密度 | +d | |
| 长 | last-e | 12.27 — 28 · 补页五 | | 边长从 1 到 n 的正方形，能拼成一个长方形吗？ | 顺序正方形铺矩形／平面弱 ε 网／Borel 函数的 Martin 猜想第一部分／混合有限型移位的共轭判定 | +e | |
| 长 | last-f | 12.28 · 补页六 | | 四维球面又来了，这次换了什么？ | 标准四维球面上的 Einstein 度量／模空间的 F 猜想／相对 Andrews–Curtis 猜想／Rudolph 的代数纽结问题 | +f | |
| 长 | last-g | 12.28 — 29 · 补页七 | | 总能走一条足够长的上升路吗？ | 边有序完全图的递增路／双临界图／四圈对完全图的拉姆齐数／Bollobás–Eldridge–Catlin 图打包／中间增长群 | +g | |
| 长 | last-h | 12.29 — 30 · 补页八 | | 铺满平面，非得重复吗？ | 平面平移铺砌反例稿／Besicovitch 二分之一问题／C² 闭合引理反例稿／幂零群的拟等距刚性 | +h | |
| 共 | seven | 12.31 · 22:34 UTC · OpenAI | | 六色够吗？ | 目录从 764 篇增至 821 篇。十月，第 158 组说五色不够。这次的新稿称，哪怕用六色，也总有相距 1 的两点同色。七色早就有铺法。 | merge-12 year-end family-158 | |
| 共 | stability | 12.31 · 388 · 三维 · 无外力 | | 起步时，轻轻推偏一点呢？ | 新稿称，在一组特定的初速度附近，做足够小的无散扰动，流体仍会在有限时间内爆破。时间和地点可以变。 | family-388 | |
| 长 | censorship | 12.31 · 390 · 四维真空 | | 光能从奇点逃出来吗？ | 新稿称，在同一片开集上，强、弱两种宇宙监督猜想都失效。 | family-390 | |
| 长 | escape | 12.31 · 391 · 牛顿引力 | | 多快能逃到无穷远？ | 新稿称，从六体起，能在有限时间逃逸的初始状态占有正的相空间体积。质量都为正，平面和三维都算。 | family-391 | |
| 共 | tensor-curve | 12.31 · 389 · 算术张量曲线 | | 线没动，函数换了。 | 39 篇稿件中的第七篇称，数域上 GLₙ 的酉尖点表示，其标准 L 函数的非平凡零点都在实部为 1/2 的直线上。第八篇讨论朗兰兹互反。导读从第一篇引回《合成算术上同调》第一卷定理 27.1。 | family-389 guide degree | |
| 共 | reciprocity | 12.27 — 30 · 另一个项目 · constantterm/gln | 朗兰兹互反 | 从两种不同的数学语言，能读到同一份信息吗？ | 匿名库给出数域上 GLₙ 互反等形式命题与证明，另列 Ramanujan、Selberg 等。原题怎样对应这些定义，仍须逐项读。 | gln gcheck lmfdb-32.a3 lmfdb-32.2.a.a | |
| 长 | check-gln | 12.31 · 23:42 UTC · constantterm/gln | | 两项没有判定，就是错了吗？ | 八项检查，六项通过。两项因导出过大无法判定。没有拒绝记录。这是程序的状态，不能换算成定理正确率。 | gcheck | |
| 共 | shtuka | 12.29 · 翻回一月第 46 页 | Shtuka | 曲线上能做的事，整数上也能做吗？ | 一月的论文研究曲线上的 Shtuka。匿名库出现一个候选定义。它和朔尔策的讲义有什么关系？他本人仍留着问号。 | fy classical statement reply course comparison | 79 80 |
| 共 | everything | | | 万物理论？ | | | |
| 长 | last-j | 12.29 — 30 · 翻到摘要第一行 | | 只读标题，会漏掉什么？ | 相邻两个正整数相乘，总有素因子只出现一两次？这份论证依赖另两篇预印本。／随机簇回路换了边界条件，方格上的参数限在 1 ≤ q < 4。／SU(2) 杨–米尔斯谱隙这一稿，限于 2+1 维、有限体积。 | +j | |
| 共 | triple | 12.30 · James Leng 提交 · 预印本 v2 | 同色勾股数 | 用有限种颜色涂正整数，能拆散每一组勾股数吗？ | 就算拆散了 3、4、5，还有 5、12、13。新稿主张总会剩下一组同色。投稿页问人已理解了多少，贡献者选了「没有哪一部分」。 | +i | |
| 共 | unity | 12 月 · 先前的两本练习册 | | 轮到纳尔逊做题了。 | 十二月，保罗·纳尔逊的桌上多了两本练习册。一本讲 BSD，一本讲朗兰兹。题目是 AI 根据新证明拆出来的。他正一道一道往下做。 | second work bsdwork lgn | 81 |
| 共 | letter | 1967 年 1 月 · 普林斯顿档案考订 | | 十七页的信，等到回信了吗？ | 朗兰兹写信给韦伊。没有书面回信。也许，六十年来，回信一直有人在写。 | letter | |
| 长 | calendar | 2027 · 预告 | | 下一批题，谁来出？ | 1 月 14 日，First Proof 第四轮计划公布结果。19 日起，MIT 方程资料库工作坊。波恩的 Shtuka 课仍将继续。 | four mit bonn | |
| 共 | last-line | 尾声 | | 1967 + 60 = | 没有。 | | |
| 共 | year-2027 | 1967 + 60 = | 2027 | 你见过上帝吗？ | Not yet. | four bonn mit | |

## 版本与复查

[首日目录](https://raw.githubusercontent.com/openai/math/adc7f1241b42e322a6451854ab7e4b4c146bf78a/CONTENTS.md) 722 篇，372 组。[同期报道](https://www.quantamagazine.org/updates/transformation/deluge-of-377-openai-proofs-bewilders-the-math-world/)写 377 个问题。两种单位分开。第 032 组当时含撤回的三篇。[撤回后目录](https://raw.githubusercontent.com/openai/math/fd4aeeb2ee4fc729c18d98444fed42fd0529eeeb/CONTENTS.md) 719 篇，372 组。公告署 7 日，提交合入已是 UTC 8 日。[12 月 27 日目录](https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/CONTENTS.md) 764 篇，382 组。后增的 45 篇里，44 篇在新组，一篇在旧组 079。12 月 31 日 22:34 UTC 合入的目录增至 821 篇、386 组。新组 388 至 391 共 55 篇，第 158 组另补两篇。首日有两篇同名而路径不同，不能按标题去重。原题名只作本地书目核读，不分发原件。

编辑本表后，先运行 `python -X utf8 research/tools/question_cut.py`，再运行 `yarn build`。所需四份目录若不在研究存档，添加 `--fetch` 获取固定版本。脚本核对摘要、篇数、分组、撤回记录、年表和引用。`--check` 只比对数据。构建生成站点和两份独立离线文件。Hexagon 题录截至 12 月 30 日。另见 [12 月 31 日版原件与核对方法](december-31.md)。

[nsbare]: https://github.com/tristanbuckmaster/navier-stokes/blob/main/lean/README.md#theorem-11
[chain]: https://arxiv.org/pdf/2201.11903#page=26
[variant]: https://arxiv.org/abs/2410.05229
[day]: https://raw.githubusercontent.com/openai/math/adc7f1241b42e322a6451854ab7e4b4c146bf78a/CONTENTS.md
[random]: https://arxiv.org/abs/2610.40382
[remark]: https://alpo.ge/remark.pdf
[isp]: https://github.com/anthropics/formal-math/blob/main/isp-hilbert-spaces/README.md
[enum]: https://axiommath.ai/research/enumerative-combinatorics-formalized-in-lean/
[adams]: https://axiommath.ai/research/a-50-year-tangle-in-topology-is-resolved/
[gln]: https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/README.md
[lmfdb-32.a3]: https://www.lmfdb.org/EllipticCurve/Q/32/a/3
[lmfdb-32.2.a.a]: https://www.lmfdb.org/ModularForm/GL2/Q/holomorphic/32/2/a/a/
