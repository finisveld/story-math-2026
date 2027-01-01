# 2026 年的数学 · 年度选材讨论稿

合成算术上同调与 Shtuka　／　Finisveld Story　／　核读至 2026 年 12 月 31 日

[提问分镜与出处](2026-questions.md) · [年末选题](2026-last-week.md) · [一月到四月](#spring) · [五月到七月](#summer) · [八月到十月](#autumn) · [十一月](#nov) · [十二月](#dec) · [2027](#next) · [另查 386 组索引](2026-openai-index.md)

先讨论选什么、怎样连起来。开场十条，2026 年内八十一条，十月另选六条细看路线，片尾留四个回访点。暂不定片长。每行是一条能进镜头的材料，一行可能是一个发现、一次重写、一场评审或几项相关工作。一个结果在两处出现，表示故事有了后续。日期取论文首发、公告或明确注明的报道时间。原件链接供内部核读，成片集中署名。

**网页该留多少东西**　让急着往下看的读者看懂一条故事，让愿意停留的人读到这一年的规模。

- **主场**　让读者有时间先猜，再做一次选择，最后看答案怎样改变原来的问题。导演播放会替读者做一次选择。
- **接力**　保留原稿的一处细节、一个人名或一组数字，带出下一件事。只需一句话讲清变化。
- **掠过**　每项有可辨认的名字和对应出处。读者可以停在它上面，展开就地读完，收回仍在原处。导演镜头扫过一整排，停在其中一项。
- **回看**　前面出现的东西原样回来，让新证据改变它的意思。

**贯穿的问题**　先把质疑说得尽量具体。换个数字还会算吗？没见过的卷子呢？没写进书里的证明呢？没人知道答案的题呢？能给数学家一个他们还想接着用的新想法吗？片尾把同一句话问两次，相隔六十年。

各项标记是首轮取舍。短篇保留六次主要停留和它们之间的因果，长篇保留整条时间线与原件。两版都让首尾两道算术题成立。材料来源显示在最右侧。文中的「公布」「提出」只记录当事方报告，「检查」限于给定版本和命题。没有把检查写成授奖。部分消息的独立评审仍在进行。

## 开场素材　同一行答案，难度一直在变

第一眼只有 **1946 + 80 =** 和一个空位。算式由本篇设计。每次答案出现，下一句疑问就写在相同的位置。下列问句是作者拟的画外音，不能挂在数学家名下。

| 时间 | 手里有的原件 | 读者下一句可能问什么 |
| --- | --- | --- |
| 2020 | [GPT-3 表 3.9][gpt]。给几道例题后，两位加法 100%，四位加法 25.5%。只看同一行的两格。 | 多写两位，还算得对吗？ |
| 2021 | [小学应用题小样本对照][gsm]。同一批题，系统答对 55%，受测儿童 60%。 | 如果没有现成的算式呢？ |
| 2022 | [给出中间步骤的示例][cot]帮助大模型解多步题。答案栏下方长出草稿纸。 | 步骤写得像，真的每步都对吗？ |
| 2023 | [FunSearch][fun]在帽集问题上给出新构造。一个程序提出候选，另一个可以直接给候选打分。 | 没人写好打分程序呢？ |
| 2024 年 7 月 | [AlphaProof 和 AlphaGeometry 2][siv]，IMO 银牌线，28/42。专家先翻译，部分题用时长达三天。 | 把原卷递过去，和人同时交卷呢？ |
| 2024 年 9 月 | [o1 测试][o1]。同一套 2024 AIME，单次作答平均从 GPT-4o 的 1.8 题到 o1 的 11.1 题，共 15 题。 | 只交最后那个数，和写出一篇证明差多远？ |
| 2025 年 | [DeepSeek-R1][ds]。随后单独露出 B 站「分析学爱好者」的[原视频标题][bl]《不要投稿Deepseek提供的黎曼猜想证明给我了》。 | 写出来就算证明了吗？ |
| 2025 年 5 月 | [AlphaEvolve][evo]把十一维接吻数下界推到 593。已经可以发现新例子。 | 这组球能摆出来。能证明再也加不进一颗吗？ |
| 2025 年 7 月 | [Gemini Deep Think][gold]，读自然语言原卷、限时、五题全分，35/42，达到 IMO 金牌标准。[OpenAI 也报告金牌水平][gold2]，分别标明评阅来源。 | 考卷有一个共同点。出题的人知道答案。 |
| 2025 年 12 月 | [陶哲轩记录第 1026 题][old]。一处特殊情形有了机器证明，翻旧文献发现 2016 年已有人做过。 | 题库写着「未解」，世界上真的没人做过吗？ |

开场不把专用系统、语言模型和能调用工具的研究系统当成同一个选手。B 站材料目前锁定一个题名与发布账号，题名页标注 2025 年 2 月 19 日，未使用原视频画面或声音。可先用带署名的题名排字。其余收件提示若用，标为情境重构。别给真实帐号配虚构私信。

读完「如果出题的人也不知道答案呢」，下一次滚动，答题线拉满屏宽，**2026** 占满视野。先让数字站住。退远时数字缩成第一份文献上的年份。直到五月出现厄尔多斯的 1946，才解释开头那道题。

**长镜头的试法**　五月把年份下的横线缩成一把长度为一的尺子。先固定下面两点，挪动上面两点。第五条线亮起来后，保留点和尺，把四点示范交给大点阵。新构造的图从原稿另取，不能让四点图重复铺满冒充反例。镜头找到论文署名里的 Bloom，顺着同一个名字读进七天后的和积论文。在 5 月 20 日的九人署名中也给 Tsimerman 留一道记号，等到七月从领奖名单里认出他。

滚动阅读时正文自然走，画面保留当前物件。跨章只在读完一段后的下一次滚动接手一小段动作。反滚能复原，跳章直达。导演在读者离手的地方接着放，观众自己挪点就让出控制。每个长段停在哪里，要等读过原件再定。

<a id="spring"></a>

## 一月到四月　这道题以前有人做过吗？

| 时点 | 建议 | 进画面的东西 | 核读位置 |
| --- | --- | --- | --- |
| 01.04 | 接力 | 厄尔多斯第 728 题。两名年轻人用 GPT-5.2 Pro 找到解答，再用 Aristotle 检查。当时没找到已有解答，接住第 1026 题。 | [采访与时间线][quanta] |
| 01.26 | 回看 | Feng、Yun、Zhang 的 Shtuka 论文。三位作者算出一个结果后，又看到了金牌版 Gemini 的做法。他们更喜欢后一种，经编辑写进论文。从成绩单里的 IMO Gold 接到文中的同一字样。 | [第 6 页脚注 4][fy6]、[第 46 页式 6.2.1 下方][fy]。只涉及一段论证。 |
| 01.29 | 接力 | Gemini 扫过 700 条标作未解的题。13 条分成两摞，5 条看来有新解，8 条找到了旧文献。第一次让观众自己猜哪一摞更厚。 | [作者 v3 摘要][gem]。按修订版计数。 |
| 01.30 | 掠过 | 算术几何中一批过去只算过特例的系数。Aletheia 给出办法，Tony Feng 重写论文。和四天前的工作相接。 | [论文第 2 节][eigen] |
| 02.02 | 掠过 | 从互相排斥的粒子，到多元独立多项式的下界。人机一起研究。 | [Lee、Seo 原稿][lee]、[协作说明][aletheia] |
| 02.05 | 接力 | First Proof 将十道未公开过答案的研究题放上网。答案先加密，13 日解封。 | [首版][first]、[组委会][unlock] |
| 02.05 | 接力 | Axiom 披露 Fel 猜想的一份证明。数值半群问题竟和拉马努金遗稿里的恒等式相遇。 | [团队说明与形式化范围][axiom] |
| 02.11 公布 | 掠过 | Aletheia 的工作方式里有一种正式出口，允许它说没做出来。这个出口留到十月的倒扣分。 | [作者的流程图][aletheia] |
| 02.13–14 | 回看 | 纳尔逊点评第二题。要求给出一个对所有情况都管用的对象，有些答卷却每次挑一个。画成一把通用钥匙与一串钥匙。 | [点评 §4.2][second]。钥匙为比喻。 |
| 03.06 报道、04.18 修订 | 掠过 | 孤独跑者。九人、十人沿同一跑道跑，能否等到每个人各有一刻和其他人拉开距离？ | [报道][has]、[论文第二版][run]。首稿为 2025 年。 |
| 03.19 | 接力 | 法尔廷斯获阿贝尔奖。曲线上用分数标得出的点可能只有有限个。知道有尽头，距离找到最后一个还差多远？ | [授奖理由][mordell]。1983 年的证明，限定亏格至少二。 |
| 04.26 | 掠过 | Ma、Shen、Xie 的拉姆齐数工作更新。桌上摆六张椅子，随后增加人数和颜色。 | [第二版][ramsey]。首版为 2025 年，六人例为经典旧题。 |

<a id="summer"></a>

## 五月到七月　一个新点子，别人接得过去吗？

| 时点 | 建议 | 进画面的东西 | 核读位置 |
| --- | --- | --- | --- |
| 05.01 | 接力 | 厄尔多斯第 1196 题。挑出一组数，让其中谁也不能整除另一个。模型提示了新方法，研究者把它扩展到更多问题。 | [论文摘要与署名][set] |
| 05.20 | **主场一** | 单位距离。四个点，正方形有四对相距一。挪成两个共边正三角形，出现第五对。把问题推远到点数不断增加，1946 年的猜测被一族新构造推翻。 | [原始发布][distance]、[九人核读稿定理 1.1][nine]。四个点只教规则，最大值仍有问题可问。 |
| 05.21 | 掠过 | 另一组研究报告正式证明搜索的结果。353 道厄尔多斯问题中 9 道、492 条数列猜想中 44 条。 | [作者 v2 摘要][proof]。与一月的样本分开。 |
| 05.25 | 掠过 | Lin、Niu 的新工作接住春天的拉姆齐数。 | [原稿][improve]、[六月追述][june] |
| 05.27 | 回看 | 让刚才的点落到数轴上。实数和积猜想也出现反例。作者明说单位距离促使他们重试，主要想法几乎全由人完成。 | [论文第 4 页关于 AI 的说明][prod1]。实数情形。 |
| 06.10 | 回看 | First Proof 第二轮。四套系统合看，十题中七题有通过的答案。第五题有个让评审意外的新解，第四题全军覆没。 | [正式报告第 4–5 页][two] |
| 07.20–21 | 接力 | 三维雅可比猜想反例。把一处处看上去可逆的变换拉远，几个不同的输入却到达同一处。 | [陶哲轩 21 日解读][jac]。按当日口径，二维另论。 |
| 07 月 | 回看 | 去年的成绩栏从 35/42 变成 42/42。华为、小红书分别报告满分表现。成绩和人类参赛者名次分列。 | [7 月 24 日报道][china]，按企业报告呈现。 |
| 07.23 | **主场二** | 费城。王虹高中在杂志上读过陶哲轩拿菲尔兹奖，今年新闻里换成她和邓煜。第一次让画面停在读这则消息的人的位置。 | [新华社采访][philly]、[四份授奖词][fields] |
| 同场 | 接力 | 王虹、Joshua Zahl 的三维挂谷。转一根针，让所有方向都放得下。针可以挤得很密，维数仍是三。 | [论文][needle]。成果首发 2025 年，2026 年授奖，满维不等同于正体积。 |
| 同场 | 接力 | 邓煜与合作者从小球相撞的规则推到稀薄气体的整体方程。让运动留到九月。 | [国际数学联盟][fields] |
| 同场 | 掠过 | John Pardon。辛几何、曲线计数和纽结。留一根线到十二月。 | [国际数学联盟][fields] |
| 同场 | 回看 | Jacob Tsimerman。让名字从五月九人署名中再次亮起。他因算术与复代数几何等工作获奖。 | [署名][nine]、[授奖理由][fields] |
| 同场 | 掠过 | Shayan Oveis Gharan 获算盘奖章。算法研究从组合与概率走进多项式几何。 | [IMU][ab] |
| 同场 | 掠过 | Yurii Nesterov 获高斯奖。让优化中的一步怎样选择留在画面。 | [IMU][gauss] |
| 同场 | 掠过 | Graeme Segal 获陈省身奖章。拓扑、物理、表示论和范畴论相遇。 | [IMU][chern] |
| 同场 | 掠过 | Hannah Fry 获 Leelavati 奖。给把数学说给普通人听的人一个位置。 | [IMU][fry] |

<a id="autumn"></a>

## 八月到十月　来得及读吗？

| 时点 | 建议 | 进画面的东西 | 核读位置 |
| --- | --- | --- | --- |
| 08.01 | 接力 | 同一批十项研究一起出现。高维球堆积给出密度新上界。由紧贴的球转入球面上应当怎样散开一组点。 | [十项发布第 1、2 项][ten]，二元码与球面码同列。 |
| 同批 | 掠过 | 非 sofic 群的构造、Connes 刚性猜想的反例。只看一种代数特征，能不能认出原来的群？ | [第 3、4 项][ten] |
| 同批 | 掠过 | 算术电路、量子博弈的平行重复、格上的距离问题。只作研究目录题名。 | [第 5–7 项][ten] |
| 同批 | 接力 | Ehrhart 体积问题。边界在格点间撑开，内部只许重心这一个格点。凸体最大能多大？ | [第 8 项][ten]，本场取体积界。 |
| 同批 | 回看 | 聚会桌上的边染成多种颜色。多色三角形拉姆齐数、极值图论里的两道猜想，对应厄尔多斯第 183、146、180 题。 | [第 9、10 项][ten] |
| 08.07 | 掠过 | Feng、Yun、Zhang 的高阶 theta 级数工作。年初研究曲线的一组作者再次出现。 | [9 月修订版][theta] |
| 08.13 | 回看 | 黎曼 ζ 函数。至少三分之二的非平凡零点既是单零点又在临界线上。作者说明发现证明的是 Claude。 | [Alpöge、Furman][zeta]。这是比例估计，和十一月的命题分开。 |
| 08.28 | 接力 | 临界渗流。在三至十维格点间随机保留一些边，恰好到临界时会出现无穷连通块吗？Leder 公布模型证明，后来有人改到随机保留顶点的版本。 | [采访与保留意见][grid]。区别点与边。 |
| 09.04 | 接力 | 费马大定理有了可由计算机逐步核对的一份证明。题目旁边留一个小小的年份，提醒读者人类早已证明。 | [Anthropic 团队说明][fermat] |
| 09.07 | 掠过 | 受迫的不可压多孔介质、Boussinesq、欧拉方程，三项关于有限时间内出现奇性的工作。 | [陶哲轩当天解读][fluid] |
| 09.08 | **主场三** | 纳维–斯托克斯千禧年问题。一股平滑变化的外力能否把起初静止的流体推到方程失去光滑性的时刻？把「外力」两个字留在原处。 | [团队][ns]、[SIAM][siam]、[克雷数学研究所][clayns]。数学构造，杯里的水只给直觉。 |
| 同批 | 掠过 | 还有全空间、无外力的欧拉方程结果。名字接近，方程与条件各不相同。 | [发布材料][ns] |
| 09.15 | 掠过 | 1954 年菲尔兹奖得主塞尔百岁。一天可以涌出很多稿子，一位数学家也可以影响几代人。 | [IMU 纪念][imu] |
| 09.16、21 | 接力 | Chair44。一个三维拼块，能铺满空间，又不容许周期重复。先看开发者借助 AI 找到的形状，接着看别人怎样重新讲清楚。 | [首稿][chair]、[重写][chair2]、[采访][chair3] |
| 10 月初 | 掠过 | 3SUM 和全点对最短路。只留地图上一对点向所有点对扩展的过程。 | [Anthropic 项目表][anth] |
| 10.06 | **主场四** | 镜头从一篇稿子的标题退到 722 篇。[首日目录](https://raw.githubusercontent.com/openai/math/adc7f1241b42e322a6451854ab7e4b4c146bf78a/CONTENTS.md)分 372 组，Quanta 同期报道的计数是 377 个问题。当中有新证明、部分进展和后来撤回的稿。 | [发布][oct]、[当日报道][burst]、[次日修订][october7] |
| 同日 | 回看 | Thomas Bloom 宣布暂停厄尔多斯网站的新题下评论与证明申报。镜头从一月那片活跃的讨论区退到站长说明。 | [维护者署名原文][bloom]。同日并置，不推断前一事件触发后一事件。 |
| 10.07 | 接力 | 一处符号错误牵动另外两篇，三篇一并撤回。让三张纸留在原位，页上多出撤回通知。 | [撤回记录与三篇题名][october7] |
| 10.14 | 回看 | First Proof 第三轮。五个系统合计覆盖十道题，最佳单个系统做对九道。引入倒扣分，正确、表达、归属三件事分开判。 | [第三轮评审公告][third] |
| 10 月 | 掠过 | 考拉兹猜想（3n+1）的部分进展。一部分起始数能较快到达 1，研究给出显式的正比例下界。 | [Axiom 的十月目录][collatz]。保留「一部分」。 |
| 10.26 | 回看 | 波方程局部光滑性、挂谷和傅里叶限制问题。七月的那根针从三维走进高维。 | [10 月 26 日增订][october26]。与首批 074 组分开。 |
| 10.26 | 掠过 | Axiom 发布有限单群分类的形式化成果。让一个定理背后的几百篇论文展开一瞬。 | [团队说明][groupt]。分类定理有几代人的历史。 |
| 10.26–27 | 掠过 | 两个团队先后报告关于指数时间假设的工作。放在理论计算机科学分支，保留可查标题。 | [OpenAI 记录][october26]、[Anthropic 目录][anth] |

### 十月的长镜头可以停在哪些地方

[按原件整理的 386 组中文检索词](2026-openai-index.md)是年末版本，含首批之后的增补。开画面时按首发快照，往后才让增补进入。每个小标题都是进原稿的入口，暂时只选焦点，避免让观众在运动中读完一面字。

| 镜头追的物件 | 目录里可点名的组别 | 为什么停一下 |
| --- | --- | --- |
| 一排数 | 004 有理数域上的希尔伯特第十问题、005 卡塔兰常数、017 π 的无理性指数、025 埃及分数 | 都从一支铅笔写得下的问题开始。 |
| 一根针 | 073 Falconer 距离、074 三维和四维挂谷、077 傅里叶限制 | 让人认出王虹七月的研究对象。 |
| 一个点 | 158 平面五色、166 高维不同距离、167 平面距离、191 最小三角形 | 五月学会数一对点，十月换四个问题来问。 |
| 一盘棋 | 155 三维铺砖、187 Snaky、188 随机删三角形、238 洗牌 | 让读者走一步。一次点击就能看见这一步的后果。 |
| 一团气体 | 263 原子电离、267 玻色–爱因斯坦凝聚、364 玻尔兹曼动力学、369 热点、376 受迫流体 | 从七月的小球和九月的水流回来。 |
| 一串零点 | 003 拟黎曼猜想及其配套工作 | 留下十一月要看的那条直线。 |

<a id="nov"></a>

## 十一月　那条投稿又来了

| 时点 | 建议 | 进画面的东西 | 核读位置 |
| --- | --- | --- | --- |
| 11.04 | 掠过 | Axiom 公布 Stacks Project 在 Lean 中的形式化。读者看到一条定义背后还要调用多少前面的定义。 | [团队发布][stack] |
| 11.05 报道 | 接力 | Landau–Siegel 零点。有人把十月研究里的一份论证一再改短。 | [数学家们的重写][simplify] |
| 11.20 | 回看 | 九月的「外力」二字淡去。当日公布无外力欧拉方程与无外力纳维–斯托克斯方程的新证明主张。 | [陶哲轩当日分述][nov]。分别核对方程、空间和检查范围。 |
| 11.20 | **主场五** | 开场出现过的 B 站标题逐字原样回来。停一拍。下方出现新的日期和新的署名，Alpöge 宣布借助 Claude 得到黎曼猜想的证明。 | [原题名][bl]、[公告及程序检查入口][rhcheck]。两件事没有作者或证明上的延续关系。 |
| 11.20–27 | 接力 | 先让人连续数一段素数，再退到 17,374,215 行 Lean 源文件的规模。然后只读一行核验结果。 | [独立核验页][rhcheck]，总行数含空行。同批另有狄利克雷 L 函数结果。 |
| 11.23–24 | 掠过 | VP 和 VNP，两组关于代数计算的证明先后公布。画面下方写明「P 与 NP 仍是另一道题」。 | [同期报道][nov2]、[版本说明][november24] |
| 11.24 | 接力 | 欧氏张量几何。几项关于矩阵乘法、整数乘法、傅里叶变换与向日葵问题的工作用了同一套想法。 | [第 379 组七篇][november24]。留一个几何图案到十二月。 |
| 同批 | 掠过 | 强多项式线性规划与多面体上的最短边路。选最好的一个顶点，要沿边走多远？ | [第 380 组两篇][november24] |
| 11.25 起 | 回看 | 更短的狄利克雷 L 函数相关证明进入核验。机器检查结束后，重写仍在继续。 | [Sutherland 的日期索引][drew] |

十一月这一停的旁白只试一句。**「这一份，先别划走。」** 这是本片在对读者说话。原视频作者无需出场回应，原投稿也没有因此变成正确的证明。

<a id="dec"></a>

## 十二月　如果这些题之间有一条路

| 时点 | 建议 | 进画面的东西 | 核读位置 |
| --- | --- | --- | --- |
| 12.01 | 回看 | First Proof 第四轮发出征集。十格答卷先留空。 | [主办方计划][four] |
| 12.02 | 接力 | 不变子空间。有限维时习惯的几何直觉，进入无穷维还管用吗？Anthropic 公布可分复 Hilbert 空间情形的反例。 | [项目目录][anth]、[背景][dec] |
| 12.04、07 | 接力 | 两份有关四维光滑庞加莱猜想的反例。拓扑上认得出是球面，要求光滑时却有差别。 | [两份代码及核验记录][sphere]。与佩雷尔曼解决的三维问题区分。 |
| 12.06 | 接力 | 奇点消解与半稳定约化。匿名提交的 Lean 代码，由 Bhargav Bhatt 与 János Kollár 发布资料。把焦点放在尖点附近。 | [原始材料与修订][sing]。限原题所给正特征、混合特征等条件。 |
| 12.07 | 接力 | Alpöge 宣布与一位合作者借助 Claude 获得一组数论结果，涉及 abc、丢番图逼近等，另提绝对 Shtuka 的候选概念。 | [公告转存][early]、[十二月后续核验][acc]。最初的命题清单与后来提交的证明分开。 |
| 12.12 | 回看 | 从十一月留下的图案开始。欧氏张量几何发展出算术张量几何，发布者用它研究超越数等问题。 | [第 382 组][december12]。这是有作者说明的一次方法迁移。 |
| 同批 | 掠过 | Schanuel 及其 p 进版本、奇数处 ζ 值的代数独立性、Leopoldt、Gross–Kuz’min。 | [目录与原文][december12]、[各项核读入口][drew] |
| 同批 | 掠过 | 周期之间的代数关系与 Mumford–Tate 猜想。 | [第 382 组][december12] |
| 同批 | 回看 | 另一组 abc、Vojta、强 Bombieri–Lang、有效 Zilber–Pink 研究。再次看到七月出现的算术几何。 | [第 383 组][december12]、[abc 核验][abc]。与 7 日公告分开署名。 |
| 同批 | 回看 | Dedekind ζ 函数的扩展黎曼猜想。十一月的直线又出现一次，范围改变。 | [第 384 组记录][erh] |
| 12.14 | 回看 | Beal 猜想。费马大定理再次出现，这一次以更大命题的推论出现。另有 Erdős–Mollin–Walsh 与幂数研究。 | [第 385 组][december14]、[形式核验][beal] |
| 12.18 | 掠过 | Luke Sernau 重新整理 Alpöge 等人的部分证明，做成更短的版本。 | [重写与核验][sernau] |
| 12.19 | 接力 | Birch 和 Swinnerton-Dyer 猜想，简称 BSD。把分数点的问题换成在各个素数处计数，问两种信息怎样连起来。首批涉及有理数域上椭圆曲线的秩。 | [首批论文目录][december19]、[核验][weak]。三月的有限性定理不适用于此处的椭圆曲线。 |
| 同批 | 掠过 | Tate–Shafarevich 群的有限性、椭圆曲线及其对称幂的黎曼猜想、正特征下除子的 Tate 猜想。 | [第 386 组四篇][december19] |
| 12.23 | 接力 | 克雷数学研究所把严格的人类理解列为接下来的工作。让观众看到一个消息可以有公布日、检查日和更长久的理解过程。 | [机构原文][clay]。这份说明先于 25 日稿件。 |
| 12.25 署期、27 日合入 | **主场六，上半** | 合成算术上同调。五月用数论回答摆点问题，镜头在这里转向反方向。几何方法能不能帮我们把一大堆局部记录读成一个整体？ | [八篇目录][history]、[合入时间][merge]、[第四篇][sac]。四篇以此命名，另有四篇配套研究。 |
| 同批 | 接力 | BSD 从秩走向首项系数，范围还涉及数域上的阿贝尔簇。另有 Artin 全纯性、扭曲与等变问题。 | [按稿件列的原件及条件](synthetic.md)、[独立检查][full]。29 日 06:46 UTC 表中 88 项通过，其中 9 个命题使用作者补丁。 |
| 12 月下旬 | **主场六，下半** | 整数上的 Shtuka。找回一月第 46 页，把一月的标题和新稿里那个词对齐。曲线上的方法已经能用，能不能把类似的工具带到整数世界？ | [一月原稿][fy]、[匿名库题面][statement]、[核验页][gcheck]。30 日 15:40 UTC 表列 6 项通过，2 项因导出过大无判定。比较器调整了内存分配设置。 |
| 12.29 | 回看 | 朔尔策把匿名库与自己的讲义列在一起，仍不清楚两者关系。到这里才把「数学也有万物理论吗？」整句摆出来。 | [本人增订][reply]、[讲义脚注 6][course]。该保留意见针对匿名研究与其课程，不能扩大成对所有工作的判断。 |
| 12.29 见到的版本 | 回看 | 二月点评过答卷的保罗·纳尔逊，正在逐题练习 AI 拆出的新证明。一册讲 BSD，一册讲朗兰兹的一个问题。 | [编者说明][work]、[BSD 分册][bsdwork]、[朗兰兹分册][lgn]。练习来自新的研究。 |

压轴并列属于选题判断。已有资料支持不同问题之间的具体联系，也留有相当大的空白。两项压轴工作的技术关系见[独立对读](connections.md)，不能剪成已经发现一套推出全年所有结果的理论。

<a id="next"></a>

## 2027　还是那一道加法

[普林斯顿高等研究院的档案][letter]给出一个天然的落点。1967 年 1 月，朗兰兹写给韦伊的信有十七页。月份来自档案考订，原信没有写日期。信里的设想把数论和对称性的研究联系起来。韦伊没有书面回信，但曾请人准备更容易读的打字稿。

同一个机位，同一条答题线。**1967 + 60 = 2027**。两段拟写的问答分列在这道算式的前后。

| 可以回访的日期 | 让观众带走的问题 |
| --- | --- |
| 1 月 14 日 | [First Proof 第四轮计划公布结果][four]。十道还没公开解法的题，评审觉得哪些答案值得人读？ |
| 1 月 19–23 日 | [MIT 的丢番图方程资料库工作坊][mit]。带一道新题去，能找到谁做过相近的题吗？ |
| 1 月到 2 月 | [波恩的 Shtuka 课表][bonn]。下一版讲义，会不会把眼下还对不齐的地方讲清楚？ |
| 留空 | 谁会用合成算术上同调或整数上的新几何，提出一道原稿里没有的问题？ |

信件收起后，再打出「你见过上帝吗？」。1967 年的回答是「没有。」。2027 年，同一句话得到的回答先是 No，停一秒半，才补成 **Not yet.** 这两次对话均为拟写，不归在数学家名下。

## 范围与资料

本轮从原始研究、赛事、奖项、研究者评述、独立程序核验与年度报道中做选材，另用 [Quanta 年终回顾][endyear]核对遗漏。没有把一家公司的全部稿件或一张榜单等同于全球数学产出。选题列表不保证穷尽全年文献。技术细节、日期差异和核验边界沿用[年度资料](../YEAR.md)与[专题笔记](../README.md)。没有重跑大型形式化工程。原件只作研究索引，尚未核准外部图像、视频或录音的再使用。

[wiles]: https://www.claymath.org/wp-content/uploads/2022/05/birchswin.pdf#page=1
[classical]: https://arxiv.org/pdf/2411.10248v1#page=8
[gpt]: https://arxiv.org/pdf/2005.14165#page=23
[gsm]: https://openai.com/index/solving-math-word-problems/
[cot]: https://arxiv.org/abs/2201.11903
[fun]: https://deepmind.google/blog/funsearch-making-new-discoveries-in-mathematical-sciences-using-large-language-models/
[siv]: https://deepmind.google/blog/ai-solves-imo-problems-at-silver-medal-level/
[o1]: https://openai.com/index/learning-to-reason-with-llms/
[ds]: https://arxiv.org/abs/2501.12948v1
[bl]: https://www.bilibili.com/video/BV1b8AkePE7F/
[evo]: https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/
[gold]: https://deepmind.google/blog/advanced-version-of-gemini-with-deep-think-officially-achieves-gold-medal-standard-at-the-international-mathematical-olympiad/
[gold2]: https://www.axios.com/2025/07/21/openai-deepmind-math-olympiad-ai
[old]: https://terrytao.wordpress.com/2025/12/08/the-story-of-erdos-problem-126/
[quanta]: https://www.quantamagazine.org/why-the-legendary-erdos-problems-are-falling-to-ai-20260803/
[fy6]: https://arxiv.org/pdf/2601.18557v1#page=6
[fy]: https://arxiv.org/pdf/2601.18557v1#page=46
[gem]: https://arxiv.org/abs/2601.22401v3
[eigen]: https://arxiv.org/pdf/2601.23245v1#page=5
[lee]: https://arxiv.org/abs/2602.02450
[aletheia]: https://deepmind.google/blog/accelerating-mathematical-and-scientific-discovery-with-gemini-deep-think/
[first]: https://arxiv.org/abs/2602.05192v1
[unlock]: https://1stproof.org/first-batch.html
[axiom]: https://axiommath.ai/research/proof-of-concept/
[second]: https://1stproof.org/documents/FirstProofSolutionsComments.pdf#page=7
[has]: https://www.quantamagazine.org/new-strides-made-on-deceptively-simple-lonely-runner-problem-20260306/
[run]: https://arxiv.org/abs/2511.22427v2
[mordell]: https://abelprize.no/citation/citation-abel-prize-committee-gerd-faltings
[ramsey]: https://arxiv.org/abs/2507.12926v2
[set]: https://arxiv.org/abs/2605.00301
[distance]: https://openai.com/index/model-disproves-discrete-geometry-conjecture/
[nine]: https://arxiv.org/pdf/2605.20695v1#page=1
[proof]: https://arxiv.org/abs/2605.22763v2
[improve]: https://arxiv.org/abs/2605.25843v2
[june]: https://www.quantamagazine.org/after-80-years-mathematicians-give-famed-erdos-method-an-upgrade-20260626/
[prod1]: https://arxiv.org/pdf/2605.28781v1#page=4
[two]: https://1stproof.org/assets/docs/report.pdf#page=4
[jac]: https://terrytao.wordpress.com/2026/07/21/a-digestion-of-the-jacobian-conjecture-counterexample/
[china]: https://www.taipeitimes.com/News/world/archives/2026/07/24/2003861308
[philly]: https://www1.xinhuanet.com/20260724/150c6a810ece4c66976b6f6e7211379f/c.html
[fields]: https://www.mathunion.org/imu-awards/fields-medal/fields-medals-2026
[needle]: https://arxiv.org/abs/2502.17655
[ab]: https://www.mathunion.org/imu-awards/imu-abacus-medal/abacus-medal-2026
[gauss]: https://www.mathunion.org/imu-awards/carl-friedrich-gauss-prize/carl-friedrich-gauss-prize-2026
[chern]: https://www.mathunion.org/imu-awards/chern-medal-award/chern-medal-award-2026
[fry]: https://www.mathunion.org/imu-awards/leelavati-prize/leelavati-prize-2026
[ten]: https://openai.com/index/ten-advances-in-mathematics/
[theta]: https://arxiv.org/abs/2608.07173v2
[zeta]: https://arxiv.org/abs/2608.13637
[grid]: https://www.quantamagazine.org/updates/transformation/major-lattice-proof-percolates-through-math/
[fermat]: https://www.anthropic.com/research/formalizing-fermats-last-theorem
[fluid]: https://terrytao.wordpress.com/2026/09/07/
[ns]: https://openai.com/index/navier-stokes-solution/
[siam]: https://www.siam.org/publications/siam-news/articles/openai-s-navier-stokes-construction-what-c-infty-forcing-changes
[clayns]: https://www.claymath.org/news/navier-stokes-announcement/
[imu]: https://www.mathunion.org/?id=prizewinners&lang=en
[chair]: https://arxiv.org/abs/2609.19214
[chair2]: https://arxiv.org/abs/2609.24779
[chair3]: https://www.quantamagazine.org/updates/transformation/software-developer-finds-first-3d-einstein-tile/
[anth]: https://github.com/anthropics/formal-math
[oct]: https://openai.com/index/sharing-ai-progress-in-mathematics/
[burst]: https://www.quantamagazine.org/updates/transformation/deluge-of-377-openai-proofs-bewilders-the-math-world/
[october7]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/history.md#october-7-2026
[bloom]: https://terrytao.wordpress.com/2026/10/06/changes-to-the-erdos-problems-web-site/
[third]: https://1stproof.org/third-batch-press-release.html
[collatz]: https://axiommath.ai/research/publications/
[october26]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/history.md#october-26-2026
[groupt]: https://axiommath.ai/research/the-enormous-theorem-formalized/
[stack]: https://axiommath.ai/research/the-stacks-project-formalized/
[simplify]: https://www.quantamagazine.org/updates/transformation/mathematicians-race-to-simplify-ai-proofs-2/
[nov]: https://terrytao.wordpress.com/2026/11/20/unforced-euler-singularity-unforced-navier-stokes-singularity-and-the-generalized-riemann-hypothesis/
[rhcheck]: https://math.mit.edu/~drew/grh/
[nov2]: https://www.quantamagazine.org/updates/transformation/dual-proofs-of-the-longstanding-vp-versus-vnp-conjecture/
[november24]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/history.md#november-24-2026
[drew]: https://math.mit.edu/~drew/
[four]: https://1stproof.org/fourth-batch.html
[dec]: https://www.quantamagazine.org/the-ai-avalanche-continues-to-sweep-over-math-20261211/
[sphere]: https://math.mit.edu/~drew/exotic4sphere/
[sing]: https://www.math.ias.edu/~bhatt/resolutions/index.html
[early]: https://www.teapawt.org/__alpoge__/status/2130080183470411888
[acc]: https://math.mit.edu/~drew/alpoge-anon-claude/
[december12]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/history.md#december-12-2026
[abc]: https://math.mit.edu/~drew/abc/
[erh]: https://math.mit.edu/~drew/erh/
[december14]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/history.md#december-14-2026
[beal]: https://math.mit.edu/~drew/beal/
[sernau]: https://math.mit.edu/~drew/abc-lean/
[december19]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/history.md#december-19-2026
[weak]: https://math.mit.edu/~drew/openai-bsd/
[clay]: https://www.claymath.org/news/millennium-prize-problems-update-2/
[history]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/history.md#december-25-2026
[merge]: https://github.com/openai/math/commit/0364b3e06d1c3b91010358658966a9ae79491f15
[sac]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-IV-L-functions-of-abelian-varieties-December-25-2026/paper.pdf#page=1
[full]: https://math.mit.edu/~drew/full-bsd/
[statement]: https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Challenge.lean#L37755
[gcheck]: https://math.mit.edu/~drew/gln/
[reply]: https://mathoverflow.net/a/519575
[course]: https://people.mpim-bonn.mpg.de/scholze/Jugendtraum.pdf#page=15
[work]: https://ultronozm.github.io/grh-workbook/
[bsdwork]: https://ultronozm.github.io/grh-workbook/bsd.html
[lgn]: https://ultronozm.github.io/grh-workbook/lgn.html
[letter]: https://publications.ias.edu/rpl/section/21
[mit]: https://math.mit.edu/~roed/conferences/Dioph27/
[bonn]: https://www.mpim-bonn.mpg.de/node/23369/program/all/index.html
[endyear]: https://www.quantamagazine.org/the-year-mathematics-changed-forever-20261223/

[year-end]: https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/history.md#december-31-2026
[merge-12]: https://github.com/openai/math/pull/12
[guide]: https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/preprints/The-arithmetic-tensor-curve-December-30-2026/guide/README.md
[degree]: https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/preprints/The-arithmetic-tensor-curve-December-30-2026/guide/guide.tex#L464-L469
[comparison]: https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/preprints/The-arithmetic-tensor-curve-December-30-2026/guide/guide.tex#L254-L260
[family-158]: https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/lean/docs/158.md
[family-388]: https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/lean/docs/388.md
[family-389]: https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/lean/docs/389.md
[family-390]: https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/lean/docs/390.md
[collapse-i]: https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/preprints/Vacuum-gravitational-collapse-I-Failure-of-weak-and-strong-cosmic-censorship-in-vacuum-December-30-2026/paper.pdf
[strong-background]: https://web.math.princeton.edu/~dafermos/research/structure-of-singularities/strong-cosmic-censorship.html
[family-391]: https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/lean/docs/391.md
