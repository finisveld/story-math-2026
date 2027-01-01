# 整数上的 Shtuka · 哪一次返回可以画出来

截至 2026 年 12 月 29 日，时间均为 UTC。以下为中文转述、源码释读和注明的演示。**走了 $\log 5$，到底什么回到了原处？** 在匿名库的一组条件里，某些取值没有变，Galois 一侧却还记录着 Frobenius。由此可以接到合成算术上同调的局部图。两边各自定义了什么，须分画面说明。

<a id="old"></a>

## 第一批 · 四十一项命题与一个候选名称

| 记录 | 能核对的内容 | 片中用法 |
| --- | --- | --- |
| I1　12 月 7 日 23:21，Levent Alpöge 的[公告第六项](https://x.com/__alpoge__/status/2130080183470411888)，据[公开转存](https://www.teapawt.org/__alpoge__/status/2130080183470411888)核读 | 他和一位当时匿名的合作者大量使用 Claude，称有一个绝对 Shtuka 的候选概念。同期[原始压缩包](https://alpo.ge/statements_only.tar.gz)里的 41 个 Lean 文件均以占位证明声明命题。 | 用作当事人的宣告。别把清单第六项配到按文件名排序的第六个命题。 |
| I2　12 月 12 日收到证明，16 日 16:08 的 [Andrew V. Sutherland 核验记录](https://math.mit.edu/~drew/alpoge-anon-claude/) | 14 个原包、15 个工程。核验针对可读版，记录含[名称说明](https://github.com/AndrewVSutherland/alpoge-anon-claude/blob/d4095ece07abc1a29b3b774a14932f72dc158b13/README.md#L37)及 [12 处调整](https://github.com/AndrewVSutherland/alpoge-anon-claude/blob/d4095ece07abc1a29b3b774a14932f72dc158b13/edits/EDITS.md)。41 项由 56 个证明文件中的 59 条定理承接。每文件 8 项，共 448 项通过，另有 50 次完整依赖重放通过。 | 可以说指定命题已有 Lean 接受的证明。结论的通行释义、候选命名、同行评议各须另查。 |
| I3　12 月 14 日 22:41，[Peter Scholze 答复第三版](https://mathoverflow.net/revisions/519575/3) | Scholze 转述，Alpöge 告诉他，这批公开的 Lean 里没有所说的 Shtuka 定义。 | 与次日的重构稿对读。12 月 12 日第二版谈及的 OpenAI 文稿早于 25 日的合成算术上同调系列。 |
| I4　12 月 15 日，Ulam.ai [重构稿，第 1–2 页](https://www.ulam.ai/archive/shtukas-over-spec-z.pdf#page=1)及[定义 5.3、例 5.5，第 14 页](https://www.ulam.ai/archive/shtukas-over-spec-z.pdf#page=14) | 该稿把一个算术对象和一个 Frobenius 秩条件合称 Shtuka。署名方明示这项识别是推断，范畴化也有提案部分。 | 作为人们试图读懂代码的插叙，不能署为 Alpöge 的正式定义。 |

**可展示的一对文件。** 最初的 [AbcInequalityRationals](https://github.com/AndrewVSutherland/alpoge-anon-claude/blob/d4095ece07abc1a29b3b774a14932f72dc158b13/statements/AbcInequalityRationals.lean#L15-L49) 对每个自然数 $n$ 取 $\varepsilon=1/(n+1)$，$K=T_3(12n+90)$，其中 $T_0(x)=x$，$T_{h+1}(x)=2^{T_h(x)}$。正整数 $a,b$ 互素且 $a+b=c$ 时，要求 $c\le K\,\operatorname{rad}(abc)^{1+\varepsilon}$。$\operatorname{rad}$ 只乘各个不同素因子。例 $1+8=9$ 给出 $\operatorname{rad}(72)=6$，只演示记号。[项目 11 的证明入口](https://github.com/AndrewVSutherland/alpoge-anon-claude/blob/d4095ece07abc1a29b3b774a14932f72dc158b13/projects/11-abc-roth-subspace-class-groups/src/Statements/AbcInequalityRationalsProved.lean#L5-L17) 核对定义和类型，最后调用 `Arithmetic.abcInequalityRationals`。别把最初的 `sorry` 当成后来解答中的一步。

**旧重构能落实到哪一行。** 对照[原稿第 53 页](https://www.ulam.ai/archive/shtukas-over-spec-z.pdf#page=53)，在可读版项目 13，[M32461 的结构](https://github.com/AndrewVSutherland/alpoge-anon-claude/blob/d4095ece07abc1a29b3b774a14932f72dc158b13/projects/13-abc-number-fields/src/P/Framework/GaussianModels/StepRankIntegrals/ArithmeticGaussianGeometry.lean#L26-L58) 叫 `ArithmeticGaussianGeometry`。[M69616 的额外条件](https://github.com/AndrewVSutherland/alpoge-anon-claude/blob/d4095ece07abc1a29b3b774a14932f72dc158b13/projects/13-abc-number-fields/src/P/AbcPolynomialMethod/AllDegreesAbc/ScalarColumnImage.lean#L22-L27) 比较约化子空间经矩阵 $t$ 与逐项取 $p$ 次幂的 $t^{(p)}$ 映射后的秩。矩阵系数可在 $\overline{\mathbb F}_p$ 中。只用 $\mathbb F_p$ 系数会让检验失去区分力。项目 14 [同型条件](https://github.com/AndrewVSutherland/alpoge-anon-claude/blob/d4095ece07abc1a29b3b774a14932f72dc158b13/projects/14-l-function-zeros/src/P/GaloisGaussianGeometry/BaseGeometryExistence/Pair.lean#L52-L55) 又叫 `IsFrobeniusRankInvariant`，所以只凭名称不够。

**例 5.5 的可选演示。** 在 $\mathbb F_4=\mathbb F_2[u]/(u^2+u+1)$ 中固定直线 $S=\mathbb F_4(1,u)$。把行向量 $(u,1)$ 换成 $(u^2,1)$，作用在生成元上，先得 $u+u=0$，再得 $u^2+u=1$。像维数从 0 变成 1。这个例子显示**条件会失败**，只涉及那条秩条件的普通线性代数模型，不代表完整算术对象。

<a id="new"></a>

## 第二批 · 匿名库里能指认的命题

**I5　归属。** [12 月 29 日 10:05 的第五版答复](https://mathoverflow.net/revisions/519575/5)把读者引向 [constantterm/gln](https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/README.md)，措辞仍有保留。Scholze 同时给出自己的[讲义初稿](https://people.mpim-bonn.mpg.de/scholze/Jugendtraum.pdf)，说两者关系尚不清楚。仓库署名匿名，不能从重合的文件或术语推定作者、机构或模型。不要把 Ulam.ai 的重构、这里的定义、Scholze 的方案和 Le Blanc 的同名系列合并署名。

**I6　独立核验快照。** [Sutherland 的第二张表](https://math.mit.edu/~drew/gln/)标为 12 月 29 日 15:31。8 项中 5 项通过，`comparator` 仍在运行，`con-ron` 两种模式因容量限制没有作出判定。表中无拒绝。通过的五项含挑战导出、`con-leche --compare`、Lean paranoid、nanoda 与 `con-leche`。这是检查项目数，不能折算为定理正确率。

**12 月 30 日 15:40 UTC 补记。** [同一固定版核验记录](https://math.mit.edu/~drew/gln/)已更新。调整 Lean 内核的内存分配器设置后，比较器通过。现为 6 项通过、2 项因导出过大未判定，无拒绝记录。

[固定版配置](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/comparator.json#L1-L35)列 3,858 个目标，含 29 个 `Results` 结论，其余为辅助目标。这里只跟踪其中一个。[挑战文件第 37755 行](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Challenge.lean#L37755)的 `Results.shtukas_definition` 把 `AbelianMotives.Shtukas` 与另外两项关于曲线测度、滤子的要求打包。实际解答在[另一文件第 62–63 行](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Results/Definitions.lean#L62-L63)。即使这些检查全部通过，也只针对给定的形式化定义。

<a id="return"></a>

## 正片特写 · 在 5 上方，哪件事没变

**I7　一次返回。** 从 [Base.E](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Motives/AbelianVarieties/Model/BaseHypothesis.lean#L24-L43) 展开 [Extension](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/GaussianModel/Foundations/Statement/SlidingFunctions.lean#L11-L14) 和 [Frobenius](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/GaussianModel/Foundations/Statement/Coherence.lean#L59-L65)。取一个素数 $p$，在 [placesOver 的测度](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/GaussianModel/Foundations/Statement/Codes.lean#L58-L61)下，对几乎所有 $v$，可同时读出以下三件事。

1. $z=\theta(p,v)$ 是群里的元素。[实坐标](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/GaussianModel/Foundations/Flow/Defs.lean#L7-L22)满足 $\operatorname{pos}(z)=\log p$。这只给出了 $z$ 的一项信息。
2. $z$ 属于 [act.periods v](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/GaussianModel/Foundations/Statement/Codes.lean#L100-L101)。对指定范围内每个对象 $B$，作用前后 $\operatorname{val}_v(z\cdot B)=\operatorname{val}_v(B)$。被保留的是取值，不能直接写成 $z\cdot B=B$。
3. 在 Galois 一侧，其像与某个算术 Frobenius 相差一个[源码定义的惯性子群](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/GaussianModel/Foundations/Statement/GaloisSystems.lean#L11-L15)中的元素。这里的 Frobenius 在相应剩余域按 $x\mapsto x^p$ 作用。别把它和别处约定的逆元互换。

**镜头草案。** 左边让游标从 0 走到 $\log 5\approx1.609438$，右边把作用前后的取值上下排齐。观众再按一次，刻度到 $\log 25=2\log 5\approx3.218876$。下方保留 Galois 记号。静态版用三列并排。两次取值相同不足以抹去作用，也不足以宣布这是最短周期。不要把左边整条实轴直接粘成一个圆。

**I8　何时能多说一句。** [Base.tied.isMatch](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Motives/AbelianVarieties/Model/BaseHypothesis.lean#L12-L17) 还包含 [Matches.large 与 TrueMod](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/GaussianModel/Foundations/Motives/Conductors/Defs.lean#L8-L21)。固定有限 Galois 扩张 $E/\mathbb Q$，对充分大的素数 $p$，存在一点 $x$，其周期子群的实投影正好是 $(\log p)\mathbb Z$，投影到 $\log p$ 的元素在 $E$ 上与某个算术 Frobenius 一致。[HasLength](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/GaussianModel/Foundations/Zeros/Defs.lean#L11-L14) 同时要求长度为正、能取到、其他投影都是它的整数倍。这条没有给出可把 $5$ 填进去的阈值，也没有指定上一段的同一个 $v$。另一个 `Tied.frob` 条件明确要求 $p\ge5$，并以所选素位、稳定子和指定投影为前提。

<a id="witness"></a>

## 完整版旁注 · 见证究竟是什么

**I9　读解答。** [shtukas 第 7–14 行](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Motives/AbelianVarieties/ClassicalResults/Assembly/MainTheorems/Shtukas.lean#L7-L14) 通过 [base_exists](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Motives/AbelianVarieties/BaseExistence/Main.lean#L13-L31) 取得基底，再给出带高度的系统 $W$ 等数据。同时满足缩放、表示、整数上的 Lang 型条件和正性。其中的表示条件可以按以下三步核对。

- [RepresentationHasShtuka](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Motives/AbelianVarieties/Shtukas/Statement/RepresentationHasShtuka.lean#L49-L54) 要求数域 $K$ 上非零有限维、连续、半单的 $\ell$ 进 Galois 表示，除有限多个有限位外不分歧。给定 $C,\alpha\in\mathbb R$ 且 $\alpha\ge0$，除有限多个有限位外，每个相应 Frobenius 的迹都须为整数，绝对值不超过 $C(Nv)^\alpha$。这里将源码参数 $\theta$ 改写成 $\alpha$，避免与前面的群元素记号混淆。[连续性与不分歧](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Challenge.lean#L15299-L15307)及[整数迹界](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Challenge.lean#L27550)可逐条查。
- [theoremD 第 51–76 行](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Motives/AbelianVarieties/Shtukas/Shtuka/RepresentationHasShtuka.lean#L51-L76) 给出迹映射 `tr` 和族 `T.shtuka W`。在任意规定的指标系统和正尺度族上，它们满足 [ShtukaOf 的七组条件](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Motives/AbelianVarieties/Shtukas/Statement/RepresentationHasShtuka.lean#L15-L47)。该处的 `unique` 用指定的渐近比较关系，不能转述为全部理论的唯一性。
- 其中 `frobenius` 一项把 $s_i$ 改为 $s'_i=p_i^{j_i}s_i$。从放大后的族向原族用 $F_i^{j_i}$ 所诱导的共轭，反向用逆共轭，两向都要求 [Bdd 的参数为零](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Challenge.lean#L28118-L28147)。`FrobAt` 的前提包含对[超滤子](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Challenge.lean#L27732-L27751)而言最终为好素数等条件。好素数须大于 3、不整除 $K$ 的判别式，且在其上方惯性作用平凡。单算 $5s$ 不构成见证。

**I10　同一刻度，两种读法。** 在[合成算术上同调第一篇第 30 页](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/build/main.tex#L2476-L2483)，手稿沿用 Deninger 的闭轨道设想，写下 $(t,g)\sim(t+\log p,g\phi_w)$。这里 $\phi_w$ 是模惯性的算术 Frobenius。只把时间向前推一圈，再把 $(t+\log p,g)$ 写回同一截面，标签变成 $g\phi_w^{-1}$。剩余标记可能需要多圈才复原。匿名库 I7 说的是特定群元素保持取值，未提供从该群到这幅商空间图的比较映射。剪辑可以对齐 $\log p$，要重新标明各自的返回规则。

OpenAI [12 月 25 日四篇手稿](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/history.md#december-25-2026)里，第一篇[文献表的 shtukas](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/build/main.tex#L37703-L37704) 是 Kedlaya 的书目题名。在本次核对的手稿与匿名库上述命题中，未找到将两套构造等同的定理。

<a id="checks"></a>

## 核对与复用

- 两份仓库的代码链接均固定到提交。第二批用 Sutherland 核验的 `2e2c0bfdd88e`，后继提交 `9924a353b78b` 只加 README。第一批 `d4095ece07ab` 比核验后整理版 `91ea0fd91b5f` 只多 README 说明。
- 本次将原包内 41 份声明与第一批仓库的 `statements/` 按 Git blob 逐一比对，全部吻合。第二批挑战文件和配置的 SHA-256 与 Sutherland 表中相同。抽查了上列定义和解答路径，枚举了例 5.5 直线的四个元素。未自行编译或重跑两批证明。哈希只用来对版。
- 手工复核可下载[第二批纯文本](https://raw.githubusercontent.com/constantterm/gln/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/Challenge.lean)，在编辑器跳到 17436、17567、28909、37222、37755 行。PowerShell 可用 `Get-FileHash -Algorithm SHA256 -LiteralPath .\Challenge.lean` 对照下表。
- [第一批 NOTICE](https://github.com/AndrewVSutherland/alpoge-anon-claude/blob/d4095ece07abc1a29b3b774a14932f72dc158b13/NOTICE) 与[第二批 LICENSE](https://github.com/constantterm/gln/blob/2e2c0bfdd88ec0fd0bc137d3b503558aeb2d7474/LICENSE) 标示 Apache 2.0。若分发源码或改写版，保留适用许可和通知，注明修改。当前方案仅转述并链接。帖子、论文页面、网站截图和录音未作素材授权核定。

| 核对对象 | SHA-256 |
| --- | --- |
| 原始声明包 | `8320c39d8c43ba74d4ba5d3b2e3bb87a6340764d1c2e5d923d3f99f848636796` |
| Ulam.ai 12 月 15 日版 | `9288b5471eaed7db31e592e826bb8657de0a37c0e0dedf5f15ee6d3413ad3ba1` |
| gln 挑战文件 | `7192667d9446d5714487fb3907e57df3184e74b949f0810ab0477fc7f0b54e1d` |
| gln 配置 | `ed38cb3f4b485b1110c11b77529d609d00f75b31283bc1e75ced2452e8e7b18e` |
