# 两条路在哪里相遇

Finisveld Story 02　·　交叉核读　·　资料截面 2026 年 12 月 29 日（UTC）

**最值得拍的是一个可以量出来的共同问题。** 绕着素数走一圈，什么回到了原位，什么变了？Deninger 给出了 $\log p$ 这把尺。Scholze 讨论它要在哪一种空间上起作用。匿名的 `gln` 文件写出了一组返回条件。合成算术上同调手稿则用它辨认局部坐标。下面把明确引用、结构相似和假设分开。

## 一圈的长度

各行均为转述。片中用自然对数。右栏是剪辑判断。

| 代号与原件 | 原件实际给出的内容 | 可以怎样拍 |
| --- | --- | --- |
| D1　Christopher Deninger，[ICM 1998，§4，刊页 181](https://ems.press/content/book-chapter-files/27103?nt=1#page=19) | 在寻找的动力系统中，设想素数对应长度 $\log p$ 的闭轨道。对一般闭点写 $\log N(x)$。 | 标「设想」。从两枚点拉出长度不同的纸条。这里尚无普通 $\operatorname{Spec}\mathbb Z$ 上现成的轨道。 |
| D2　Deninger，[Primes, knots and periodic orbits，v1](https://arxiv.org/pdf/2301.11643v1#page=7)，2023-01-27，第 7、9、[12 页](https://arxiv.org/pdf/2301.11643v1#page=12) | 从类比走向满足部分要求的构造。在这个构造里，一个闭点对应一族周期轨道，族内长度相同。 | 单圈是取代表的简图。拉远时补出一族，不把「一素数恰一条圈」当作该构造的定理。 |
| D3　Peter Scholze，[Geometry and Higher Category Theory](https://people.mpim-bonn.mpg.de/scholze/Gestalten.pdf#page=85)，冬季 2025/26，序言署 2026 年 2 月，第 IX 讲 85–86 页 | 希望用某种 $S\times\operatorname{Spec}\mathbb Z$ 和 $\mathbb R_{\ge1}$ 的乘法作用来谈向量丛与 Frobenius。第 86 页另述一个具体的 Berkovich 对象和范数重标度。 | 把「乘 $p$」换成「对数坐标加 $\log p$」。构造出一个有用的空间与实现整套纲领须分别说明。 |
| D4　Scholze，[Ein Jugendtraum，2026 年 12 月初稿](https://people.mpim-bonn.mpg.de/scholze/Jugendtraum.pdf#page=7)，第 5–11、13–15 页 | 第 6–7 页从素数与重数出发，第 7–9 页讨论 Deninger。第 11 页写出期望的上同调。第 13 页明引 Yun–Zhang。第 15 页脚注 6 提到 `gln`，本人表示两者关系尚不清楚。 | 可用第 9 页辨认作者想象的层次，原图不直接用。第 5 页的未校对声明与脚注 6 同屏交代。 |
| D5　匿名 `constantterm/gln` 固定版本 `2e2c0bfd`，[Coherence](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/GaussianModel/Foundations/Statement/Coherence.lean#L59-L65) 和 [SlidingFunctions](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/GaussianModel/Foundations/Statement/SlidingFunctions.lean#L11-L14) | `Frobenius.pos_θ` 把位置投影定为 $\log p$。在 `Extension` 中，每个 $p$ 的相应测度下几乎处处，选出的元素保持该素位并带有指定的 Galois 信息。 | 可标「一次返回的实投影」。另一个 `Matches.large` 固定有限 Galois 扩张后只保证充分大的素数，不能据它断言 5 的最短周期。见[源码与见证](integer-shtuka.md#return)。 |
| D6　OpenAI，[合成算术上同调 I，第 30 页](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/build/main.tex#L2476-L2482)，下文简称 SAC | 手稿明确引 D1、D2。在局部约定下 $(t,g)\sim(t+\log p,g\phi_w)$，其中 $\phi_w$ 是模惯性的算术 Frobenius。 | 将 $(t+\log p,g)$ 放回同一截面，读到 $(t,g\phi_w^{-1})$。表盘走足一圈，标签可能仍未复位。逆号和右乘都要保留。 |
| D7　Antoine-Auguste Le Blanc，[SHTUKA IV，v2](https://hexagonmath.org/pdf/2612.03822v2#page=62)，§10 | 讨论分圆模型上的流与 Deninger 轨道的对应及返回方向。[存档记录](https://hexagonmath.org/2612.03822v2)标示文本主要由 AI 生成，提交者未标示有已由人理解的部分。 | 作为展开阅读。该模型、匿名库与 Scholze 的设想有各自的定义，不能凭系列名认同一对象。 |

**镜头实验**　令 $p=5$，在同一把尺上画出 $\log5\simeq1.60944$。第一条纸带只显示有理层的位置，第二条在缝边保留有限层的标签。当指针越过接缝，只有第二条还看得出标签变了。取 [三次单位根的实例](examples.md#five-turns)，两圈才复原。这个圈数随所选的层与素数而变。影片的秒数另定。

## 三种可追溯的关系

**一条实际用到的局部定理。** SAC III 定理 9.4 的证明第 62 页，从格对子取对象时[引 Scholze–Weinstein 的定理 14.1.1 (2)、(5)](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-III-Periods-heights-and-regulators-December-25-2026/build/main.tex#L4870-L4883)。回到 [Berkeley Lectures，印刷页 115](https://people.mpim-bonn.mpg.de/scholze/Berkeley.pdf#page=125)。Fargues 定理在书中给定的代数闭非阿基米德域 $C/\mathbb Q_p$ 等条件下，将带 $B_{\mathrm{dR}}^+$ 格的有限自由 $\mathbb Z_p$ 模、Breuil–Kisin–Fargues 模，以及第 (1) 项的单腿局部 Shtuka 放在等价的范畴中。镜头先亮起 (2)、(5)，再翻到 (1)。这能说明引文为何与 **局部** Shtuka 有关。不能由此画出从 2026 年全局候选到 SAC 的推导箭头。

**一条经由练习册的技术引用。** 12 月 7 日公布的第一批工作里有 Artin 相关形式命题。[Sutherland 的归档](https://github.com/AndrewVSutherland/alpoge-anon-claude/tree/d4095ece07abc1a29b3b774a14932f72dc158b13/projects)保留了编号 14 的项目。Paul D. Nelson 编的[旧版 Artin 习题](https://ultronozm.github.io/grh-workbook/artin-original-route/index.html)保留 12 月 18 日的内容，标明哪些结果直接取自 Lean。打开 [ART 3 定义 3.3.1，标签 E62B](https://ultronozm.github.io/grh-workbook/artin-original-route/20261231T030000--a-nonnegative-test-for-a-complex-vector__workbook.html#def:test)，看实部前加常数这一笔。OpenAI 配套稿《Artin holomorphy and positive interpolation》在[第 3 页](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Artin-holomorphy-and-positive-interpolation-December-25-2026/build/main.tex#L279-L283)和[第 20 页 §5.2](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Artin-holomorphy-and-positive-interpolation-December-25-2026/build/main.tex#L1591-L1607)注明改用了前述合作者的非负特征权，规范化有别。SAC I [第 5 节](https://github.com/openai/math/tree/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026)用到该配套稿的正插值。能够追到的是**方法的引用**。这里没有用到「Ulam 辨认的结构就是绝对 Shtuka」这个判断。

**一个共同的算术问题。** 在 [Yun–Zhang 2017](https://annals.math.princeton.edu/2017/186-3/p02) 的限定条件下，几何循环的配对给出函数域中归一化 $L$ 函数的高阶中心导数。Scholze 在 D4 第 13 页把这项工作放进高秩 BSD 的动机中。SAC 研究稿另在数域上走向 BSD 的首项系数。提问可以相接，定理的对象、中心点、归一化与证明不能替换。详见[经典定理](classical.md#一个等式)与[八篇手稿](synthetic.md)。

## 读者怎样加入

| 讨论与材料 | 可用事实及取舍 |
| --- | --- |
| [Scholze 的答复与五次版本](https://mathoverflow.net/posts/519575/revisions) | 以编辑记录分屏。12 月 12 日的评论只针对当时的 OpenAI 材料，14 日说的是早先那批 Lean。29 日出现新链接。片中保留每次的作者与日期，不能剪成他为 SAC 或匿名库背书。 |
| [Adam W 的问题](https://mathoverflow.net/questions/521086/understanding-the-counting-category-of-synthetic-arithmetic-cohomology-in-the-op)，12 月 29 日 16:03 UTC 提问，16:52 编辑 | 读者问为何从有界集合改看放大后的增长，又怎样想到轴之间的约束。用它引出一轴实验。提问者的类比不充当定义。 |
| [Nelson 练习册总入口](https://ultronozm.github.io/grh-workbook/)、[BSD 分册](https://ultronozm.github.io/grh-workbook/bsd.html)、[LGN 分册](https://ultronozm.github.io/grh-workbook/lgn.html) | 编者说明习题由 AI 起草、逐步修订。LGN 11 的[命题 11.4.1 与问题 11.4.3](https://ultronozm.github.io/grh-workbook/20270215T110000--theorem-d-in-rank-one__workbook.html#pr:compare)给出与片尾同构思的练习。平凡特征与 $\mathbb Q(i)$ 的二次特征在 7 处的值一正一负，标量的共轭作用却相同。按练习册所采用的定理，它们的数组有相同的泛等价类。这个等价类看不全特征。题后 Remark 1 也交代了与经典情形的距离。文件名中的数字串不作发布日期。 |
| [Przemysław Chojecki，2026-09-26](https://www.ulam.ai/archive/arithmetic_shtukas.pdf#page=7)，命题 2.7、定义 3.7 | 第 7 页先考察固定除子下的障碍，第 11 页给出随流移动的腿的模型。这一篇早于 12 月的 [Ulam 重构](https://www.ulam.ai/archive/shtukas-over-spec-z.pdf)。同一站点上有两种不同任务。 |
| [Lucas Duchet-Annez，v3](https://hexagonmath.org/pdf/2612.05608v3#page=7)，2026-12-22，Remark 2.4 | [版本说明](https://hexagonmath.org/2612.05608v3)和正文都特意说明某个乘积结构是输入。可作「哪些东西是预先给定的」旁注，不由单素数信息自动推出整体。 |
| [Jouni Helminen，v2](https://hexagonmath.org/pdf/2612.10132v2#page=15)，2026-12-29，定理 7.3、推论 7.4 | SAC I §13.9 讨论从森林到三角形时原有信息的不足。后续稿自称算出三角形和简单环的修正。两件事均可带版本说，不据后续稿判定已公认解决，亦不再用「无人研究」作结。 |
| [Pérez-Marco 的对读建议](https://x.com/rperezmarco/status/2137712913867477440) | 记录为社群提出的问题。逐条回到两组原件，见 [SHTUKA 对读](synthetic.md)。相似公式和发布日期都不足以判定来源、优先权或不当使用。 |

## 可用范围

研究副本按本地目录归档。对期刊、讲义、课件、论坛、练习册与社交贴，当前只用自撰转述、原始链接和自绘算例。D4 第 9 页和 SAC I 的图适合查阅。无复用授权记录的插图、录音和视频不纳入成片。Hexagon 记录的许可与提交者自述应逐版读取，记录自述与外部审阅分开。本文未复跑大型形式证明。
