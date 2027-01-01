# 合成算术上同调 · 九张纸片以后

核读至 2026 年 12 月 29 日，时间均为 UTC。最值得拍的是同样的九个位置，换一条规则以后，下一层会有多少个。**从观众能数清的整数，走到他们能亲手核对的一条公式。** 再问公式能告诉我们什么，哪些事还要查别的证据。

## 三个数的检验

[《Synthetic arithmetic cohomology I》例 1.2，第 3 页][I3]给一条算术轴规定无穷处的大小上限与素数 $p$ 处的整除条件。以下是自选参数的演算，$\log$ 取自然对数。取正整数 $M$，令 $a=v_p(M)$ 为 $p$ 在 $M$ 中的指数，按原稿取 $A=\log M$、$s=a\log p$。第 $N$ 层把满足下式的整数 $x$ 全写下来，负数和零也算。

$$
|x|\le M^N,\qquad p^{aN}\mid x.
$$

写成 $x=p^{aN}k$，就只要数 $-u^N\le k\le u^N$，其中 $u=M/p^a$。于是

$$
C_N=2u^N+1,\qquad
\frac{\log C_N}{N}=\log u+\frac{\log(2+u^{-N})}{N}\ \longrightarrow\ \log u.
$$

| 固定 $p=3$ | 第 1 层怎样排 | $C_1$ | $C_2$ | $C_3$ | 一轴截面的长度 |
| --- | --- | ---: | ---: | ---: | --- |
| $M=12$ | 从 $-12$ 到 $12$，每隔 3 写一个 | 9 | 33 | 129 | $\log 4$ |
| $M=18$ | 从 $-18$ 到 $18$，每隔 9 写一个 | 5 | 9 | 17 | $\log 2$ |
| $M=36$ | 从 $-36$ 到 $36$，每隔 9 写一个 | 9 | 33 | 129 | $\log 4$ |
| 对照 $M=9$ | 每层只有 $-9^N,0,9^N$ | 3 | 3 | 3 | $0$ |

**能播的旁白**　“把十二放大到三十六，边界远了三倍。每一步也跨得远了三倍。你刚才数出的九个位置，一个都没多。” 画面同时保留边界和步长。只有在 $s$ 随 $M$ 这样选择时，12 与 36 才有这里的比较。换 $p=2$，则 18 与 36 同长，都是 $\log 9$。长度是归一化的对数增长率，恒有三项也能是零。它和[经典曲线的九个截面](classical.md)计数对象不同，不能把这里的 9 读成维数或 Shtuka 的个数。

**再用一次 9**　把标题从「截面的整除条件」切到「一次位移的权重」。对 $p=3$，在 $+2\log3$ 与 $-2\log3$ 各打一记，标出权重 $\log3$ 与 $(\log3)/9$。这里 $9=3^2$ 是第 2 次返回，刻度仍相距 $\log3$。在下文的分圆交数里，$\Phi_9(q)=q^6+q^3+1$，代入 $q=1$ 得 3。反观 12、18、36，作为整体都不是素数幂，$\Lambda$ 都为零。这一问与上表用的是不同公式，不能用交数填上表最后一列。见 [SAC I 定义 5.9][I26]、[SHTUKA I 第 6 页][L6]、[SHTUKA V 推论 4.5][LV22]。

## 八篇手稿

OpenAI 在[仓库说明][root]将材料定位为内部模型产生的研究资料。[版本史][hist]记载 12 月 19 日版先报有理数域上椭圆曲线的秩等式和数域上阿贝尔簇的 Tate–Shafarevich 群有限性。12 月 25 日版第 387 组共八篇，[合入主分支][merge]在 12 月 27 日 07:10。以下均为**该版作者主张的转述**，按用途选读，页码为原稿页码。I–IV 简称 SAC。

| 稿件与定位 | 数学动作、输入和边界 | 取舍 |
| --- | --- | --- |
| [Artin holomorphy and positive interpolation][A]，定理 1.1、1.3，推论 6.5，第 1–2、23 页 | 针对有限像复表示处理完成的 Artin $L$ 函数。固定有限 Galois 层，用非负函数匹配各零点处直至重数减一阶的傅里叶数据。SAC I 定理 5.13 明引推论 6.5。 | 交代输入 |
| [SAC I · Construction and Riemann–Roch][I]，定义 1.1，定理 1.3、2.8，推论 13.13，第 1–5、10、105 页 | 用局部图和限制映射模拟假想的算术乘积。各轴有极点界，各对轴在平移对角线上有带符号的重数。复形的上同调有实值可加长度，欧拉示性数是这些长度的交错和。 | 主镜头 |
| [SAC II · Comparison to Galois cohomology][II]，定义 1.1，定理 1.5，推论 1.6，定理 52.21，第 1–5、359 页 | 对数域 $k$、有限连续 $G_{k,S}$ 模，$S$ 含 $2,\infty$、分歧素数和系数阶的素因子。固定系数、$r$ 条活跃轴时，紧支撑比较在次数 $j<r$ 为同构，$j=r$ 只保单射。两轴恢复整个局部化图需辅助系数和分圆层，导出同构非典范。 | 深读 |
| [SAC III · Periods, heights and regulators][III]，定理 1.1，例 89.3，第 1–3、623 页 | 对 $\mathbb Q$ 上两列阿贝尔簇，若乘积几何同源且有理秩相等，在共同实现中，复原后的势之差按平面密度趋于 BSD 预言值之比的对数。绝对常数可在相减时消失。 | 展示相对量 |
| [The strong Birch and Swinnerton-Dyer conjecture for elliptic curves over ℚ][Q]，定理 1.1、1.8，第 1–2、7 页 | 对有理数域上椭圆曲线，取秩 0、1 的二次扭曲作比较。导子 389 的例子里，分子的阶为 $2+0$，分母为 $1+1$，相消后才读商的中心值。 | 可选例子 |
| [SAC IV · L-functions of abelian varieties][IV]，定理 1.2、1.3、1.6，第 1–3、8 页 | 对数域 $K$ 上阿贝尔簇 $A$，从欧拉积延拓到达 $1$ 邻域的每个分支，写 $L(A/K,1+z)=z^r u(z)$。给出 $r=\operatorname{rank}A(K)$ 及 $\lvert u(0)\rvert$。关于全平面的定理 1.6 处理 $\mathbb Q$ 上的对数导数。 | 保留绝对值号 |
| [The Birch and Swinnerton-Dyer conjecture for abelian varieties over number fields][B]，定理 1.1–1.3，第 1–2、6 页 | 用 Frobenius 迹的抵消，得到从实轴右侧来的正首项。除掉 $(s-1)^r$ 后，单值全纯无零的区域是 $\Re s>1$ 与 $1$ 周围一个圆盘的并。一般情形的[全平面亚纯延拓与函数方程][Bnote]仍被列作开放问题。 | 补正号的来源 |
| [Artin twists and the equivariant Birch and Swinnerton-Dyer conjecture][X]，定理 1.1、推论 1.2，第 1–2、9 页 | 有限 Galois 扩张上的不可约扭曲，消失阶与表示重数对应。一般只给首项模长，有理值特征标等情形可进一步取值。一般相位与整系数等变 Tamagawa 数猜想仍待解决。 | 留在注脚 |

**从一处改动到一项系数。** [SAC IV 第 1 页][IV]对好素数 $p$ 给出省略欧拉因子后的系数比 $\#E(\mathbb F_p)/p$。分镜里[选 5 得到 $8/5$](examples.md#eight)。同页接着说明工作思路。规定一组局部展开，问它们能否来自同一个全局截面。障碍为复形提供各项。再多允许一个素数处的极点，对应省略那个欧拉因子。手稿将对数行列式与欧拉积比较，再在 1 附近用周期、高度和格的指数解释它们。这是把第四篇和第一篇第 2 页的动机接起来的原文依据。片中数点是检验系数变化的特例。

**第一卷的两道边界。** 在二轴特例，取非负光滑紧支撑函数 $f$，记 $P(s)=\int_{\mathbb R}f(t)e^{st}\,dt$。原稿式 (1.1) 为

$$
\chi=(a-P(0))(b-P(1))-\tfrac12\sum_{\rho}|P(\rho)|^2 .
$$

$\rho$ 为非平凡黎曼ζ零点，按重数计。取 $a=P(0)$ 时只可能有 $H^1$ 贡献。原稿[第 5 页][I5]明确说 Artin 零点位置已作为输入。推论 13.13 在固定 Galois 层用**无限序列**的长度恢复零点和重数。几次有限计数无法推出黎曼猜想。

多轴情形的定理 2.8 在正能量边构成森林时给出行列式公式。第三条边闭成三角形时，应停下公式。[第 111 页][I111]指出仅靠一元差分无法定出此项。Jouni Helminen 的后续稿由 [12 月 28 日 v1][H1] 的约束推进到 [29 日 v2 定理 7.3、推论 7.4][H2] 的计算主张，尚未在此核证。可讲版本变化，勿断言如今仍无人会算。

## Lean 核验

**先读被检查的句子。** [第 387 组范围表][scope]列 11 项，SAC I 的例 1.2 和定理 1.3 没有各自的独立挑战项。以数域 BSD 为例，沿着 [Points 与 IsAV][leanav]、[算术常数与 L 函数条件][leanarith]、[题面末行][challenge]、[解答][solution]、[比对配置][config] 阅读。形式陈述量化带 $A.\mathrm{IsAV}$ 证明的点函子，要求有理点有限生成、相关群有限、算术数据和 $L$ 函数存在，各选法给同一个正首项。题面末尾的占位符用来出题，解答在另一文件。另如等变情形，[题面][twists]只查消失阶。

**再读通过的是哪一版。** [Andrew V. Sutherland 的记录][mit]更新于 12 月 29 日 06:46。每项 8 个检查，共 88 项通过。原提交完成了椭圆曲线黎曼假设与连通代数单值群的 $\ell$ 独立性两项挑战的全套检查。另 9 项含数域 BSD，原提交的导出在 Lean 内核复查时遇到内存瓶颈，完整通过用的是[作者提供两份补丁的版本][patches]。两份补丁改 6 个解答文件，未改挑战题面。许可公理为 $\mathtt{propext}$、$\mathtt{Classical.choice}$、$\mathtt{Quot.sound}$。这是 11 份形式命题与解答的比对记录，不能据此为八篇手稿的每一段背书。

[Michael Rubinstein 的独立记录][uw]另列原提交和补丁版。12 月 29 日 22:28 留档，22:58 的页面再读，原提交 11 对导出均通过两种 $\mathtt{compare}$ 比对。补丁版报告逐模块重放完成，其中 14,152 个未受影响的模块沿用先前结果。两组记录的检查口径不同，不加总。此处没有本机重跑 Lean，也未见足以认定整套手稿已经同行评议或所有自然语言定义均经独立审定的材料。[MathOverflow 当日的提问][mo]显示有读者在追问增长率和对角线条件的动机，适合作为选题线索。

**另有一处文字订正。** [12 月 19 日版有限性稿的 12 月 25 日修订][fix]针对第 479 页命题 18.3 的证明，分开处理两张列表的数量界，定理陈述未改。它与上述两份 Lean 补丁是不同事件。

## SHTUKA 对读

**有文献依据的联系。** SAC III 第 62 页定理 9.4 的[证明][pair]从格对子使用 Fargues 等价。[Scholze–Weinstein 讲义第 115 页定理 14.1.1][sw]的第 (2)、(5) 项是格对子与 Breuil–Kisin–Fargues 模，第 (1) 项是几何点上的单腿 $p$ 进 Shtuka。这是一条具体的局部联系。

另一条是引文路径。[Artin 稿第 1 页][A]承认 Alpöge、匿名合作者和 Claude 关于 Artin 全纯性与 Dedekind ζ 的在先工作，书目指向第 14 项。[第 20 页 §5.2][A20]经 Nelson 汇编的 [ART 3 定义 3.3.1][nelson]采用非负特征标权。随后 [Artin 稿推论 6.5][A23]供 [SAC I 定理 5.13][I28]调用。这支持具体技术的沿用，未建立两个全局构造之间的等价。

**四个名字指向不同材料。**

- [Le Blanc I 第 10、13 页定义 2.2][L13]在 $R=\mathbb Z[[h]]$、$q=1+h$ 上取有限自由模与 $\psi_s(q)=q^s$ 的相容比较，规定素数处行列式的支撑。此处的 $q$ 是形式变量。其 [IV 第 3、7、148 页][L3]说明用了范数缩放的思路，未将分圆模型识别为 Scholze 的 Gestalten。I、III 的书目还引用了更早的 OpenAI 算术张量和 Dedekind ζ 工作。
- [Scholze 课程初稿第 11 页 §1.3][dream]设想绝对乘积上的上同调。第 15 页脚注 6 指向后出的 gln，并保留关系未明。其 [12 月 14 日的 MathOverflow 补注][schmo]针对当时一批 Lean 文件，不能据此否认其后别处出现的定义。
- 匿名 [constantterm/gln 的 ShtukaOf][gln]给满足迹界的半单 $\ell$ 进 Galois 表示配备带尺度、格和 Frobenius 条件的数据。[组合命题][glnp]与[题面][glnt]可以定位。这与 SAC 的第 387 组挑战分属两个仓库，核验记录不可借用。
- SAC I–IV 全文按作者名、题名及 Hexagon 编号查找，未检出 Le Blanc 这五篇的引文。显式的 “shtukas” 落在 SAC I 第 439 页的 Kedlaya 书目，正文[一处][ked1]与[另一处][ked2]引用的是半范数论证。只搜名称会漏掉 SAC III 实际使用的局部等价。

**一次公开的引文请求。** 12 月 29 日 00:50，Ricardo Pérez-Marco [发帖][rpm]提出八处对读，正文据[公开镜像][mirror]核对。下表逐处回到手稿，行号按帖子次序。表中相似性是编辑对照，无法单凭日期、相同公式或遗漏引文推断优先权、影响方向或抄袭。

| 项 | OpenAI 12 月 25 日稿 | Le Blanc 第二版 | 对读后可说到哪里 |
| --- | --- | --- | --- |
| 1 | [II 引理 37.1][II251]、[定理 73.6][II536] | [IV 定理 9.4，第 51–52 页][L51] | $v(p)=1$ 下分圆参数给出 $p/(p-1)$。前者用来对齐两套相位投影，后者从特征零极限定半径随时间的变化。 |
| 2 | [IV 命题 10.2，第 40 页][IV40] | [IV 命题 24.3，第 142 页][L142] | 一圈后的差给二项复形。前者在 pro 对象上用 $1-p^{-z}F$，次数 1、2，$z=s-1$。后者在有限维空间用 $p^{-s}A-1$，次数 0、1。形似不足以认定两复形已相互比较。 |
| 3 | [IV 定理 44.2，第 252 页][IV252] | [V 命题 5.5，第 29 页][LV29] | 正时间的 Poisson–Newton 公式。前者对全局对数导数求和，文后才谈单因子。后者对单个返回行列式。取倒数会反号。两边均引 [Muñoz 与 Pérez-Marco 定理 4.1][mp]。 |
| 4 | [I §6.1，第 30 页][I30] | [IV 定理 7.1][L34]、[10.1][L57]、[10.5][L62] | 素数基本周期 $\log p$。带标记可能需多圈。Le Blanc 的闭点比较要核对时间方向。共同前史可读 [Deninger 定理 6.1][den]。 |
| 5 | [II 定义 18.6，第 128 页][II128] | [IV 定理 9.2][L49]、[命题 10.8][L64] | 固定 Galois 层，$(t,g)\sim(t+\log p,g\varphi)$，正向绕回时右乘**逆**算术 Frobenius，模惯性群。另一稿从范数圆和分圆层平均迹着手。 |
| 6 | [II 定义 27.6，第 197 页][II197] | [IV 定理 7.1][L34]、[9.2][L49] | SAC 保留全部 Galois 层，以绝对 Galois 群和分解群给商。分圆分支的参数空间要单独辨认。 |
| 7 | [III §23][III159]、[§55][III366]、[§59.1][III397] | [IV 定理 7.1][L34]、[20.1][L105] | 整数倍 $\log p$ 的平移。SAC 标签用算术 Frobenius，欧拉因子用几何 Frobenius。另一稿在悬挂空间上考察层的返回。 |
| 8 | [I 定义 5.9][I26]、[6.2][I29] | [I 定理 19.1][L72]、[V 推论 4.5][LV22] | 正负时间的素数幂权重可逐个核对。一边定义位移测度并算局部交数，另一边由两支投影求度。前述例子只取有理层、非零时间的有限素数项。 |

## 版本与复查

[Hexagon 署名目录][catalog]列初次收录日期为 12 月 17–20 日，各 PDF 首页标为 12 月 21 日第二版。以上引用固定为 [SHTUKA I][LI]、[II][LII]、[III][LIII]、[IV][LIV]、[V][LV] 的 v2。提交者均自报主要由 AI 生成，I、II 的人类理解栏为部分，III–V 为无。III 的黎曼猜想论证是作者提出的证明。这里仅核对指定文字与例子，未审定证明。平台标注 CC BY 4.0，OpenAI 仓库有 [Apache 2.0 许可][license]。本笔记保留原链接和自撰转述，不嵌入图版、社交帖截图或论文副本。

在本仓库执行 [算例检查](../tools/check_examples.py) 可重算主表。

```powershell
python research/tools/check_examples.py
```

<details>
<summary>原件校验与定位</summary>

八篇 OpenAI PDF 及其 TeX 源码均已对照固定提交的 Git 对象编号。资料副本不进 Git。在本仓库用下列 PowerShell 命令复核本地 PDF。表内按上文稿件简称给出 SHA-256，L 开头对应 Le Blanc 第二版，H 对应 Helminen 两版。

```powershell
Get-ChildItem -LiteralPath research/archive/synthetic -Filter '*.pdf' -Recurse -File | Get-FileHash -Algorithm SHA256 | Format-List
```

```text
I     21323c3f3258581e5b81f430eeedfbe57edfb272678686cc890a12df74741ac7
II    6b16b23b1b0b6a2754e4a0d36f05fbaa5a86b98e646d6eafcab4006a206b5fc7
III   7aafcdcb865bf740f43ac0350369b9ae04b6d8720c0a382fa5f5ffc1e0a05aad
IV    17902720d960885cfbbc030cdcfc591b33c1ad3f1a65ef50dca17a8475caadb6
Artin 3e1c369c635ffd3428b690c7afb231ba6f17d754a9d49a4ccdcbccd12d303d99
Q     c63f7ec6b9640ba064c35c20f07a91d25abeb2c61378a792e7b7571e34164a30
B     b761ec6c8cb361117e186a701ca1816325b7d13f9411d490afa85f0268181311
X     f0d6e32c0660d6b2723ce2e2db02dc5d00b71ce5018c33767a3fd34531c0ed97
LI    426961c70aec428838e6501a934a3a0cf47b97dcdf6a72058ed027768b354455
LII   986e34a39f018a66ef483ee38b984c662a67dfbba22695d57e5b37d09a76a8c9
LIII  bdf93601bbb4d3b08ca65c23c86881035bb863d3b05148b89621a02a7cf79a17
LIV   b6875941dfd0d443b49544bc75754f4b82a76e6369cf5fe2935a6ce10a44789b
LV    b5e01447c73460ce6c8acac19af5893ea46e6a52fd83fd74fa4766955973c9f3
H1    7fe95451b8ff445b626995d5167f4feb0a11b2345d77ed26e1810345978bafae
H2    53b3fc451de29ee1052fc0a0f2e75d29bbf066782e9ab90457de69da0ccc0585
```

</details>

[I3]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/paper.pdf#page=3
[I26]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/paper.pdf#page=26
[L6]: https://hexagonmath.org/pdf/2612.03516v2#page=6
[LV22]: https://hexagonmath.org/pdf/2612.04656v2#page=22
[root]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/README.md
[hist]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/history.md#december-25-2026
[merge]: https://github.com/openai/math/commit/0364b3e06d1c3b91010358658966a9ae79491f15
[A]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Artin-holomorphy-and-positive-interpolation-December-25-2026/paper.pdf
[I]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/paper.pdf
[II]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-II-Comparison-to-Galois-cohomology-December-25-2026/paper.pdf
[III]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-III-Periods-heights-and-regulators-December-25-2026/paper.pdf
[Q]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/The-strong-Birch-and-Swinnerton-Dyer-conjecture-for-elliptic-curves-over-Q-December-25-2026/paper.pdf
[IV]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-IV-L-functions-of-abelian-varieties-December-25-2026/paper.pdf
[B]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/The-Birch-and-Swinnerton-Dyer-conjecture-for-abelian-varieties-over-number-fields-December-25-2026/paper.pdf
[Bnote]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/The-Birch-and-Swinnerton-Dyer-conjecture-for-abelian-varieties-over-number-fields-December-25-2026/README.md
[X]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Artin-twists-and-the-equivariant-Birch-and-Swinnerton-Dyer-conjecture-December-25-2026/paper.pdf
[I5]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/paper.pdf#page=5
[I111]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/paper.pdf#page=111
[H1]: https://hexagonmath.org/pdf/2612.10132v1
[H2]: https://hexagonmath.org/pdf/2612.10132v2#page=15
[scope]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/docs/387.md
[leanav]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/ComparatorChallenges/NumberFieldBSD.lean#L19-L50
[leanarith]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/ComparatorChallenges/NumberFieldBSD.lean#L590-L622
[challenge]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/ComparatorChallenges/NumberFieldBSD.lean#L626-L632
[solution]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/OAI/AlgebraicGeometry/AbelianVariety/BirchSwinnertonDyer.lean#L13-L28
[config]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/ComparatorChallenges/NumberFieldBSD.json
[twists]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/ComparatorChallenges/EquivariantBSDRank.lean#L180-L189
[mit]: https://math.mit.edu/~drew/full-bsd/
[patches]: https://math.mit.edu/~drew/full-bsd/#patches
[uw]: https://mrubinst.github.io/openai-bsd-lean-check/
[mo]: https://mathoverflow.net/questions/521086
[fix]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Finiteness-of-Tate-Shafarevich-groups-of-abelian-varieties-over-number-fields-December-19-2026/README.md#correction-december-25-2026
[pair]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-III-Periods-heights-and-regulators-December-25-2026/build/main.tex#L4873-L4885
[sw]: https://www.math.uni-bonn.de/people/scholze/Berkeley.pdf#page=125
[A20]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Artin-holomorphy-and-positive-interpolation-December-25-2026/paper.pdf#page=20
[nelson]: https://ultronozm.github.io/grh-workbook/artin-original-route/index.html
[A23]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Artin-holomorphy-and-positive-interpolation-December-25-2026/paper.pdf#page=23
[I28]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/paper.pdf#page=28
[L13]: https://hexagonmath.org/pdf/2612.03516v2#page=13
[L3]: https://hexagonmath.org/pdf/2612.03822v2#page=3
[dream]: https://people.mpim-bonn.mpg.de/scholze/Jugendtraum.pdf#page=11
[schmo]: https://mathoverflow.net/a/519575
[gln]: https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/Challenge.lean#L28665-L28689
[glnp]: https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/Challenge.lean#L37216-L37225
[glnt]: https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/Challenge.lean#L37755
[ked1]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/build/main.tex#L23501-L23505
[ked2]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/build/main.tex#L25193-L25199
[rpm]: https://x.com/rperezmarco/status/2137712913867477440
[mirror]: https://teapawt.org/rperezmarco/status/2137712913867477440
[II251]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-II-Comparison-to-Galois-cohomology-December-25-2026/paper.pdf#page=251
[II536]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-II-Comparison-to-Galois-cohomology-December-25-2026/paper.pdf#page=536
[L51]: https://hexagonmath.org/pdf/2612.03822v2#page=51
[IV40]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-IV-L-functions-of-abelian-varieties-December-25-2026/paper.pdf#page=40
[L142]: https://hexagonmath.org/pdf/2612.03822v2#page=142
[IV252]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-IV-L-functions-of-abelian-varieties-December-25-2026/paper.pdf#page=252
[LV29]: https://hexagonmath.org/pdf/2612.04656v2#page=29
[mp]: https://arxiv.org/pdf/1309.1449#page=15
[I30]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/paper.pdf#page=30
[L34]: https://hexagonmath.org/pdf/2612.03822v2#page=34
[L57]: https://hexagonmath.org/pdf/2612.03822v2#page=57
[L62]: https://hexagonmath.org/pdf/2612.03822v2#page=62
[den]: https://arxiv.org/pdf/1807.06400v4#page=39
[II128]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-II-Comparison-to-Galois-cohomology-December-25-2026/paper.pdf#page=128
[L49]: https://hexagonmath.org/pdf/2612.03822v2#page=49
[L64]: https://hexagonmath.org/pdf/2612.03822v2#page=64
[II197]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-II-Comparison-to-Galois-cohomology-December-25-2026/paper.pdf#page=197
[III159]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-III-Periods-heights-and-regulators-December-25-2026/paper.pdf#page=159
[III366]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-III-Periods-heights-and-regulators-December-25-2026/paper.pdf#page=366
[III397]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-III-Periods-heights-and-regulators-December-25-2026/paper.pdf#page=397
[L105]: https://hexagonmath.org/pdf/2612.03822v2#page=105
[I29]: https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/paper.pdf#page=29
[L72]: https://hexagonmath.org/pdf/2612.03516v2#page=72
[catalog]: https://hexagonmath.org/users/user_e9b20470-ff81-48eb-939d-fc04ed333087
[LI]: https://hexagonmath.org/2612.03516v2
[LII]: https://hexagonmath.org/2612.03639v2
[LIII]: https://hexagonmath.org/2612.03712v2
[LIV]: https://hexagonmath.org/2612.03822v2
[LV]: https://hexagonmath.org/2612.04656v2
[license]: https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/LICENSE
