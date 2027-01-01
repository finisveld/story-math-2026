# 十二月的两项压轴工作 · 研究资料

[12 月 31 日的 57 篇增补](notes/december-31.md)　·　[提问分镜与原件](notes/2026-questions.md)　·　[年末选题](notes/2026-last-week.md)　·　[网页导演稿](../SCREENPLAY.md)　·　[年度选材清单](notes/2026-longlist.md)　·　[研究目录](notes/2026-openai-index.md)　·　[早期技术算例](notes/examples.md)　·　[两条路在哪里相遇](notes/connections.md)

这里保留 **2026 年 12 月 29 日** 形成的专题核读资料，核验页时间按 UTC。12 月 30 日改为全年叙事后，下列实验与技术笔记供深入阅读。旧笔记中的场次设想不再代表当前剪辑。表中“通过”的主语是检查程序。新镜头的来源与日期在[年度选材清单](notes/2026-longlist.md)。[早期采编记录](YEAR.md)保留上一版提案的核对过程。

## 从问题找原件

| 观众的问题 | 必读 | 深一层 |
| --- | --- | --- |
| 一张素数图为什么会把 12 和 18 画得一样？ | [Scholze 讲义，第 6–7 页](https://people.mpim-bonn.mpg.de/scholze/Jugendtraum.pdf#page=6) | [算例与负对照](notes/examples.md) |
| Shtuka 究竟改了什么？ | [恽之玮，§2.3](https://arxiv.org/pdf/2411.10248v1#page=8) | [经典线 C1–C8](notes/classical.md)，有两次修改、九格取值和 Yun–Zhang 公式的适用条件 |
| 那个整数上的定义在哪里？ | [Scholze 答复的编辑记录](https://mathoverflow.net/posts/519575/revisions) | [两批代码 I1–I10](notes/integer-shtuka.md)，分开登记声明、可读版、解释稿与匿名新库 |
| 哪些联系有原文支持？ | [Deninger，刊页 181](https://ems.press/content/book-chapter-files/27103?nt=1#page=19) | [对读 D1–D7](notes/connections.md)，包括局部分类、Artin 技术引文、匿名库与 SHTUKA 系列 |
| “合成”在哪里？ | [SAC I 第 1–5 页](https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/paper.pdf#page=1) | [八篇手稿与核验边界](notes/synthetic.md)，含对其他候选构造的逐项比较 |
| 和 BSD 有什么关系？ | [Andrew Wiles 的问题说明，第 1–3 页](https://www.claymath.org/wp-content/uploads/2022/05/birchswin.pdf#page=1) | [Lean 命题目录](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/docs/387.md)与下方四份核验记录 |

## 年表如何读

先读 12 月 7、14、15、29 日，能看到一句“候选定义”怎样变成一个可以追查的文件位置。再从 19 日读到 25 日，区分“在第几次幂上开始”和“前面的系数是多少”。表中 2026 年 12 月以前的材料按研究方向分组。

| 时点 | 发生了什么 | 对剪辑的影响 |
| --- | --- | --- |
| 1960 年代初 | Wiles 的[历史说明](https://www.claymath.org/wp-content/uploads/2022/05/birchswin.pdf#page=3)提到 Birch 与 Swinnerton-Dyer 用剑桥早期 EDSAC 计算机做实验。 | 机器在这里先参与寻找规律。不要把 2026 年的证明检查倒投给这次实验。 |
| 1978 至 2019 | Drinfeld、两位 Lafforgue 的函数域工作与 Yun–Zhang 的两篇论文见 [C3、C4、C6](notes/classical.md#资料索引)。另有张伟 [2016 年 IAS 讲座页](https://www.ias.edu/video/puias/2016/0204-Zhang)。 | 讲座页只用于核说话人、日期和议题。精确假设以期刊版为准。 |
| 1998、2023 | Deninger 的设想，及后来实现其中若干特征的模型。见 [D1–D2](notes/connections.md#一圈的长度)。 | 留下“同样长的一族轨道”这一限定。 |
| 2026-01-26、08-07 | Feng、Yun、Zhang 的[算术体积稿](https://arxiv.org/abs/2601.18557v1)及[高阶 theta 级数第三篇](https://arxiv.org/abs/2608.07173v2)，后者取 09-16 的 v2。 | 同年在函数域本身也有进展，勿把经典线拍成过时的背景板。 |
| 02 月、09-26、10-13 | [Scholze 前一门课](https://people.mpim-bonn.mpg.de/scholze/Gestalten.pdf#page=85)第 IX 讲写出目标。[Chojecki 的移动腿稿](https://www.ulam.ai/archive/arithmetic_shtukas.pdf)给一种模型。MPIM [冬季课程日程](https://www.mpim-bonn.mpg.de/node/23369/program/all/index.html)首列 10-13。 | 这场讨论在 12 月的发布之前就已展开。 |
| 12-07 至 12-16 | Alpöge 公告，12 日 Sutherland 收到证明。Scholze [12 日](https://mathoverflow.net/revisions/519575/2)与 [14 日](https://mathoverflow.net/revisions/519575/3)分别补记。15 日出现 [Ulam.ai 重构](https://www.ulam.ai/archive/shtukas-over-spec-z.pdf#page=2)。16 日第一批核验页报告完成。 | 稿件自称识别出一种结构，仍要区分作者命名与读者重构。 |
| 12 月中下旬 | [Le Blanc 的同名系列](https://hexagonmath.org/users/user_e9b20470-ff81-48eb-939d-fc04ed333087)另有版本链。18 日快照的 [ART 3](https://ultronozm.github.io/grh-workbook/artin-original-route/index.html)后来被 OpenAI 配套稿点名。 | 同名、类比、引用是三种关系。 |
| 12-19、12-23、12-24 | OpenAI [第 386 组](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/history.md#december-19-2026)包括有理数域上椭圆曲线的 BSD 秩问题。[Clay 的 23 日声明](https://www.claymath.org/news/millennium-prize-problems-update-2/)谈的是 19 日材料和严格的人类理解。24 日是核验页的更新时间。 | 23 日的声明无法为后来的第 387 组作评审或授奖证明。 |
| 12-25 署期、12-27 07:10 合入 | [第 387 组](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/history.md#december-25-2026)的八篇稿件与[合并提交](https://github.com/openai/math/commit/0364b3e06d1c3b91010358658966a9ae79491f15)。四篇 SAC 共 1,943 页，八篇合计 2,478 页，按 PDF 物理页计。 | 同批还[订正了上一组有限性稿第 479 页](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Finiteness-of-Tate-Shafarevich-groups-of-abelian-varieties-over-number-fields-December-19-2026/README.md#correction-december-25-2026)对两份清单所用界的说法，定理陈述未改。 |
| 12-28 至 12-29 | Sutherland 分别记录新一批 BSD 挑战与匿名 `gln` 检查。Scholze [29 日 10:05 的增订](https://mathoverflow.net/revisions/519575/5)指向该库和[自己的新讲义](https://people.mpim-bonn.mpg.de/scholze/Jugendtraum.pdf#page=15)。 | 截止当日，讲义与匿名库的关系在他自己的脚注中仍然开放。 |
| 12-29 | [读者追问为什么量增长](https://mathoverflow.net/questions/521086/understanding-the-counting-category-of-synthetic-arithmetic-cohomology-in-the-op)。[Nelson 分册](https://ultronozm.github.io/grh-workbook/lgn.html)把代码改写成练习。[另一篇手稿](https://hexagonmath.org/pdf/2612.10132v2#page=15)开始处理 SAC I 留下的三角形情形。 | 片尾可以回到一个人真能答出来的问题。新稿与练习册均需按自身证据等级署名。 |

## 四份核验记录

| 发布组与见证 | 页面标示的快照时间 | 记录允许说到哪里 |
| --- | --- | --- |
| [Alpöge 等人的 41 项](https://math.mit.edu/~drew/alpoge-anon-claude/) | 12-16 16:08 | 56 个证明文件里的 59 条定理对应 41 项。448 项检查和 50 次依赖重放通过。不能给公告中候选名称盖章。 |
| [OpenAI 第 386 组](https://math.mit.edu/~drew/openai-bsd/) | 12-24 04:33 | 5 个挑战，另从 BSD 证明中提取 1 个，6 × 8 项检查通过。这里的有理数域椭圆曲线秩结论与首项系数公式分开。 |
| [OpenAI 第 387 组](https://math.mit.edu/~drew/full-bsd/#checks) | 12-29 06:46 | 11 × 8 项通过。2 个挑战用公开提交，9 个用加了两处补丁的解答。原版在相关内核检查遇到内存限制。补丁改动 6 个解答文件，题面不变，挑战导出校验值相同。 |
| [匿名 constantterm/gln](https://math.mit.edu/~drew/gln/) | 12-29 15:31 | 旧快照中 5 项通过、1 项运行中、2 项未判定。12-30 15:40 更新为 6 项通过、2 项因导出过大未判定，无拒绝记录。这是程序状态，不能读作数学正确率。 |

四行都是 Andrew V. Sutherland 公开的核验记录。各项包含不同工具与不同检查目的，不能当作四场投票，也不能互相借用。另一组独立运行见 [Michael Rubinstein 的动态记录](https://mrubinst.github.io/openai-bsd-lean-check/)，不同运行不合并计数。**本次研究查阅了记录、题面和选定源码，没有自行重跑大规模 Lean 证明，也没有完成对手稿逐行证明或同行评议的审查。**

适合拍成一场戏的细节有两个。先圈出第 386 组文稿改动的那一句。再换到第 387 组，把补丁前后相同的挑战文件校验值并排。前者改了数学文字，后者改了解答实现。两次都能问「刚才通过检查的是哪一份东西」。两张纸上要始终带组号。

## 复查与使用

- 原文、社群帖、代码和课程都只为研究选取。来源卡标明原作、版本和定位，拟用旁白与画面均为自撰、重排。与版本相关的授权说明分列各笔记末尾。公开课、论坛和社交贴目前只作链接，尤其不用未经授课者同意的课堂录影。
- 原始材料在 Git 忽略的 `archive/`。`classical/` 存经典文献，`integer/` 存公告、重构与核验记录，`synthetic/` 存手稿、TeX 与对读材料，`context/` 存交叉核对用的讲义、论坛、练习和核验页。后者每个本地文件有一份同名 `.meta.json`，记录原址、抓取时间、大小与 SHA-256。工作稿、抽取文本和本地校样在 `work/`。资料室没有录入私人会话或登录数据。
- 从仓库根目录运行 `python research/tools/check_examples.py`，可离线重算分镜中的有限例子。源码中没有引入研究仓库的可执行代码。[复查说明](notes/examples.md)列明可验证的范围。
- 进入制作前重读四个页面表头、[手稿更新历史](https://github.com/openai/math/blob/main/history.md)及 [MathOverflow 修订](https://mathoverflow.net/posts/519575/revisions)。新记录附新日期，保留旧日情形。若发生更正，先改受影响的旁白与资料卡，不能只替换链接。
