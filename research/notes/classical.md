# 经典 Shtuka · 两个点能改出什么

核读至 2026 年 12 月 29 日。纸片和九格是本篇设计的两个实验，依据见 C1–C8。**只许在指定的点改条件。全部改完，还要和起点经过 Frobenius 拉回得到的副本对得上。** 这份副本怎样指定，是从曲线走向整数时要停下来问的事。

## 先分清两张地图

- 在 $\operatorname{Spec}\mathbb Z$ 上，素数 $p$ 对应闭点 $(p)$，剩余域是 $\mathbb F_p$。还要留出泛点 $(0)$，对应 $\mathbb Q$。可以先只照亮闭点，随后补出泛点。不要把泛点放在数轴的零刻度上，也不要把实无穷处画成这里的另一个闭点。见 C5 第 6–7 页、[Stacks 00DY](https://stacks.math.columbia.edu/tag/00DY)。
- 换景到 $X=\mathbb P^1_{\mathbb F_3}$ 后，本例只标两个有理点 $0,\infty$。这里的 $\infty$ 是剩余域为 $\mathbb F_3$ 的闭点。屏幕边沿保留底域标签，勿将这两个点与整数图上的两个素数逐个连线。
- 经典情形本来就有同一个有限域 $\mathbb F_q$ 作底。整数环里 $n\mapsto n^q$ 连加法都不保持，取 $1+1$ 即得 $2^q\ne2$。模各个素数以后仍有各自的 Frobenius。这里失败的是把**同一个取幂公式**直接搬到 $\mathbb Z$，并未排除别的构造。见 [Stacks 0CC6](https://stacks.math.columbia.edu/tag/0CC6) 与 C5 第 10–11、16 页。

## 两次修改

按 C1 的约定，$X$ 是有限域 $\mathbb F_q$ 上光滑、射影、几何连通的曲线，$S$ 是该域上的参数概形。这里仅讨论向量丛，不添额外的级结构。每条腿是一个映射 $x_i:S\to X$，指出允许修改的位置。设 $U$ 为 $X\times S$ 去掉这些映射的图像后剩下的部分。合在一起看，需要给出同构

$$
\alpha:E|_U\xrightarrow{\sim}(\tau E)|_U,
\qquad
\tau E=(\mathrm{id}_X\times\mathrm{Fr}_S)^*E.
$$

$\mathrm{Fr}_S$ 在参数端把函数取 $q$ 次幂。下例中曲线坐标 $t$ 保持不动。分步看，每次只在该步指定的位置允许修改，最终的丛要在**全曲线上**与 $\tau E$ 同构。C1 §2.2.2 说明，腿互不相交时可以忘掉中间步骤而不损失这份数据。C5 定义 2.5 取相反方向，在 $U$ 上要改用 $\alpha^{-1}$。

**给观众的选择**　把射影直线上的函数写在纸片上，系数都按模三计算。起初只有三张，分别写着 $0,1,2$。因为我们要求函数处处没有极点，只有常数符合。允许函数在 $0$ 处有至多一阶极点后，纸片变成九张。接下来，在 $\infty$ 要求函数取零，还是也允许一个极点？

取 $S=\operatorname{Spec}\mathbb F_3$，于是这一次 $\tau$ 不改变起点。把线丛 $\mathcal O(D)$ 的全局截面写成有理函数，非零时须满足 $\operatorname{div}(f)+D\geq 0$，始终包括零函数。表中 $a,b,c$ 各取 $0,1,2$。纸片计数是全局截面的个数，不能解释成曲线的点数、线丛的秩或 Shtuka 的个数。见 C2。

| 操作 | 除子 $D$ | 允许的全部全局截面 | 维数 | 张数 |
| --- | --- | --- | ---: | ---: |
| 起点 | $0$ | $a$ | 1 | 3 |
| 在 $0$ 放宽 | $[0]$ | $a+b/t$ | 2 | 9 |
| 分支甲，在 $\infty$ 要求取零 | $[0]-[\infty]$ | $b/t$ | 1 | 3 |
| 分支乙，在 $\infty$ 也放宽 | $[0]+[\infty]$ | $a+b/t+ct$ | 3 | 27 |

为什么表里没有漏掉别的函数？先将分子、分母约到互素。若分母里有 $t$ 之外的不可约因子，便会在别的闭点产生极点。故分母只能是 $t$ 的幂，允许的函数是 $t$ 的若干整数次幂的线性组合。$0$ 处限制最低次，$\infty$ 处限制最高次。

在 $\infty$ 附近换坐标 $z=1/t$，九张纸片就写成 $a+bz$。在 $z=0$ 取值为 $a$，所以甲保留三张 $a=0$ 的纸片。画面用筛选，不能画成每张纸片都被送到一张新纸片。把两次包含和最后的同构依次写出

$$
\mathcal O\hookrightarrow\mathcal O([0])
\hookleftarrow\mathcal O([0]-[\infty])
\xrightarrow{\ \times t\ }\tau\mathcal O.
$$

**为什么甲能接上**　$\operatorname{div}(t)=[0]-[\infty]$，所以乘 $t$ 把 $b/t$ 送到 $b$。在 $0$ 它把局部生成元 $1/t$ 送到 $1$，在 $\infty$ 把 $z$ 送到 $1$，其余各点 $t$ 是单位。这给出了全局线丛同构。忘掉中间步骤后，$U=X\setminus\{0,\infty\}$ 上的 $\alpha$ 正是乘 $t$。若从 C5 的方向读，就是乘 $1/t$。仅凭最后又有三张纸片，得不出这个同构。

**为什么乙接不上**　末端线丛的度是 $2$，目标的度是 $0$。单看全局截面，27 张也不可能跟 3 张一一对应。乙是一串修改，缺少 Shtuka 要求的末端同构。此处的结论限于本例，不能推广成所有 Shtuka 都必须恰有两条腿。

**完整版可选的一步**　若只看上例，很容易遗漏 Frobenius。保留 $X$，改取 $S=\operatorname{Spec}\mathbb F_9$，写 $\mathbb F_9=\mathbb F_3[u]/(u^2+1)$。拉回使 $t-u$ 变成 $t-u^3=t+u$。于是取 $E=\mathcal O([u])$，先加 $[-u]$，再减 $[u]$，得到 $\mathcal O([-u])=\tau E$。本来由 $t^2+1$ 指定的一个二次闭点，在扩域后分成这两个点。Frobenius 对写出的除子有可见作用，两个一次除子对应的线丛仍然同构。镜头只变方程里的系数，不把 $t$ 变为 $t^3$。

## 九种要求

**重新开始，撤掉放宽极点的条件。** 这次研究普通线丛上同调，不要求修改后接回起点。前一幕的九张纸片代表九个有理函数，这里的九格代表向两个点提出的九组取值要求。

先让全局正则函数在 $0$ 取零，只剩零函数。再要求它在 $\infty$ 取零，还是只剩零函数。第二条要求改变了什么？

把问题倒过来。任选目标值 $(x,y)$，能否在整条曲线上找到一个正则函数，在 $0,\infty$ 分别取这两个值？全局常数只能给出 $(a,a)$。给两处同时加同一个常数，差值 $y-x$ 不动。九格由此分三类。

| $y-x\bmod 3$ | 对应的 $(x,y)$ | 能由全局正则函数给出吗 |
| ---: | --- | --- |
| 0 | $(0,0), (1,1), (2,2)$ | 能 |
| 1 | $(0,1), (1,2), (2,0)$ | 不能 |
| 2 | $(0,2), (1,0), (2,1)$ | 不能 |

这是一个能直接算出 $H^1$ 的例子。取 $D=[0]+[\infty]$。将 $0\to\mathcal O(-D)\to\mathcal O\to\mathcal O_D\to0$ 取上同调，由 $H^1(X,\mathcal O)=0$ 得

$$
0\longrightarrow H^0(X,\mathcal O(-D))\longrightarrow
\mathbb F_3\xrightarrow{a\mapsto(a,a)}\mathbb F_3^2
\longrightarrow H^1(X,\mathcal O(-D))\longrightarrow0.
$$

所以 $H^0$ 是零空间，$H^1$ 是按对角线取商得到的一维空间，有三个元素，包含零类。只要求一个点时，取值映射满射，$H^1$ 也为零。两次的 $h^0=\dim H^0$ 都是 $0$，$h^1$ 从 $0$ 变成 $1$，故 $h^0-h^1$ 从 $0$ 变成 $-1$。这和射影直线上的 $\chi(\mathcal O(-D))=1-\deg D$ 一致。见 C2。

**与合成线的接点**　[合成算术上同调 I，12 月 25 日版](https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Synthetic-arithmetic-cohomology-I-Construction-and-Riemann-Roch-December-25-2026/paper.pdf) 第 2 页也以局部数据能否来自全局截面为动机。第 3 页定义 1.1 的交错和用实值长度。例 1.2 在界 $B=0$ 时每层都数到三个整数 $-1,0,1$，但 $\log(3)/N\to0$。与本篇 $\mathbb F_3$ 上的三个常数、维数一并置，是编辑类比。原文此处比较的对象是 Connes–Consani 的绝对上同调。若再讲第 4 页对角线与两条纤维的欧拉示性数之差 $g$，须提醒 $\mathbb P^1$ 的亏格为零，在本例看不出非零差别。

## 一个等式

两次修改解释一个对象。恽之玮与张伟研究的是参数化这类对象的模叠，以及其中一个特定代数循环的自交。**可用旁白**　「在一类函数域上，数学家能用一种几何自交数，读出某些 $L$ 函数在中心的偶数阶导数。」不要画成数两条腿碰了几次。

C3 定理 1.2 的条件是 $k=\mathbb F_q$，特征大于 $2$，$X$ 光滑、固有、几何连通，$X'\to X$ 是几何连通的有限 étale 二重覆盖。置 $F=k(X), F'=k(X')$，取 $\mathrm{PGL}_2(\mathbb A_F)$ 的处处非分歧尖点自守表示 $\pi$。$r$ 为非负偶数，修改符号 $\mu$ 正负各半。把 Heegner–Drinfeld 循环按文中式 (1.5) 投影后记为 $Z_\pi$，则

$$
(Z_\pi,Z_\pi)_\pi=
\frac{|\omega_X|}{2(\log q)^r}\,
\mathcal L^{(r)}(\pi_{F'},1/2).
$$

这里 $|\omega_X|=q^{-\deg\omega_X}$，$\mathcal L$ 按式 (1.2) 归一化，包含伴随 $L$ 值作分母。若写 Taylor 系数，还要将导数除以 $r!$。定理 1.6 的上同调版本用 $\ell\ne\operatorname{char} k$ 的紧支撑 $\ell$ 进上同调。它与上一幕曲线上的层上同调、合成手稿中的复形各有自己的定义。

前面的 $\mathbb P^1$ 只用来讲定义。按 C3 §1.1，覆盖的亏格须满足 $g'=2g-1$，代入 $g=0$ 会得 $-1$，所以这个例子根本不满足主定理条件。2019 年的续篇 C4 允许某些分歧，不能用它删除第一篇的限制。

## 资料索引

以下均为转述。期刊论文按刊页定位，预印本和讲义按 PDF 页定位。C1–C5 供正片核对，C6–C8 留作延伸阅读。

| 号 | 版本与定位 | 支持的内容与证据范围 |
| --- | --- | --- |
| C1 | Zhiwei Yun，[Introduction to Shtukas and their moduli](https://arxiv.org/pdf/2411.10248v1#page=8)，2024-11-15，§§2.1、2.2.1–2、2.3.1–2，例 2.3.6，第 4–9 页，问题 3.3.5 第 16 页 | [IHÉS 2022 暑校](https://indico.math.cnrs.fr/event/6909/timetable/?view=standard_numbered_inline_minutes)讲义。定义、秩一的度条件和关于 $\mathbb Q$ 上多素数处有腿的 **iso-Shtuka** 的提问。问题保留为问题。 |
| C2 | Andrew V. Sutherland，[MIT 18.782 第 21 讲](https://math.mit.edu/classes/18.782/2023sp/LectureNotes21.pdf)，页眉 2013-11-19，定义 21.2、例 21.3–5、引理 21.6 和 21.12。Stacks Project [0C4S](https://stacks.math.columbia.edu/tag/0C4S) 定义 31.15.1、[01XS](https://stacks.math.columbia.edu/tag/01XS) 引理 30.8.1 | 课程与标准参考。除子给出的极点界、乘函数的方向和射影直线上同调。纸片、九格均为本篇算例。 |
| C3 | Yun–Zhang，[Annals 186 (2017), 767–911](https://annals.math.princeton.edu/2017/186-3/p02)，[刊本](https://math.mit.edu/~zyun/Taylor_Expansion_published.pdf#page=6) §§1.1–1.5、5.1.2，第 769–774、807–808 页，§9.3.2 第 879 页。另对照 [arXiv v3](https://arxiv.org/pdf/1512.02683v3#page=5) | 已发表。定理 1.2、1.6 和归一化。刊本第 770 页与 v3 第 3 页在展开式下方另印有 $s=0$，与同页展开中心及定理中的 $1/2$ 不一致。镜头直接采用定理，避免照排那行。 |
| C4 | Yun–Zhang，[Annals 189 (2019), 393–526](https://annals.math.princeton.edu/2019/189-2/p02)，[刊本](https://math.mit.edu/~zyun/GZW_ramified_published.pdf#page=6) 定理 1.2、1.3，第 397–398 页 | 已发表。二重覆盖分歧集与级结构集合 $\Sigma$ 不交，$\Sigma$ 处为 Steinberg 表示的非分歧扭，$r$ 与其中惰性处的数目同奇偶。定理 1.3 涉及两项中心导数的乘积。 |
| C5 | Peter Scholze，[Shtukas over Spec(Z) · Ein Jugendtraum](https://people.mpim-bonn.mpg.de/scholze/Jugendtraum.pdf#page=6)，2026 年 12 月，69 页，第 5–7、10–11、13、15、16、19 页 | 课程初稿，自注明未校对。第 13 页明引 C3，第 15 页脚注 6 提到另一候选构造并保留其与讲义关系未知。第 11 页 §1.3 为设想。 |
| C6 | V. G. Drinfeld，[ICM Helsinki 1978，卷二](https://www.mathunion.org/fileadmin/ICM/Proceedings/ICM1978.2/ICM1978.2.ocr.pdf#page=63) §1.1 刊页 567。Laurent Lafforgue，[Invent. Math. 147 (2002)](https://www.laurentlafforgue.org/math/fulltext.pdf) 第 1 页。Vincent Lafforgue，[arXiv:1209.5352v10](https://arxiv.org/abs/1209.5352v10) 摘要及[作者导读第 1–2 页](https://arxiv.org/pdf/1803.03791#page=1) | 历史一手文献。早期 $F$-层，函数域 $\mathrm{GL}_r$，以及约化群多次修改的自守到 Galois 方向。两位 Lafforgue 应分开署名。 |
| C7 | Tony Feng、Zhiwei Yun、Wei Zhang，[Arithmetic volumes of moduli stacks of Shtukas](https://arxiv.org/pdf/2601.18557v1#page=5)，2026-01-26，§1.3、定理 1.3.8 | 预印本。分裂半单群、满足可容许性条件的 minuscule dominant coweights 序列、满足 5.6.1 交换性假设的类。把正则化算术体积与 $L$ 函数高阶导数相联，仍在函数域。 |
| C8 | 同三位作者，[Modularity of Higher Theta Series III](https://arxiv.org/pdf/2608.07173v2#page=2)，2026-08-07 初稿，09-16 v2，§1.1、定理 1.1.1 | 预印本。奇特征有限域上光滑固有几何连通曲线及 étale 二重覆盖。厄米 Shtuka 上相关高阶 theta 级数与拉格朗日子丛选择无关。可作同年函数域进展旁注。 |

## 复核与素材

在上面六个例子的取值范围 $d_0,d_\infty\in\{-1,0,1\}$ 内，本地已按 $b/t+a+ct$ 的三个系数枚举全部 27 种。保留非零项的指数 $m$ 满足 $-d_0\le m\le d_\infty$ 的组合，即得 $\mathcal O(d_0[0]+d_\infty[\infty])$ 的全局截面。按上表四行再加 $(-1,0),(-1,-1)$ 两行，结果为 $3,9,3,27,1,1$。另核九组差值各类三组、$u^3=-u$ 和 $u^9=u$。这些核对只检验本篇教学例子。

本篇拟自行排公式、画点和纸片。研究用 PDF 留在忽略目录 `research/archive/classical/`。C1 与 C3 的 arXiv 页面标注[非独占分发许可](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)，对象是 arXiv。C7 标注 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，C8 标注 [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/)。未采用原页、原图、录音或录像，其他文件不预设可再分发。

<details>
<summary>2026-12-29 核读的本地 PDF 与 SHA-256</summary>

在本仓库运行 `Get-ChildItem -LiteralPath research/archive/classical -File | Get-FileHash -Algorithm SHA256 | Format-List` 可比对。

```text
yun-2411.10248v1.pdf                      7e2058c6003986d5c88c989f00896e7b31ae7448d90d44e0d435b83cc12e411e
sutherland-2013-lecture21.pdf            b268b5d3713a7735dcb154e59f18a6b647eaee4154afcb61af972fbf493d7117
yz-annals-2017.pdf                        b02ed5cbe5e6443a59360551cd41048ebb1e589d3c4cbe89f7fcbbbec50fc111
yz-1512.02683v3.pdf                       76bb3576bc75dc1c5214597197e3d8ef62abc10784e2b2625657a0e7ea1821ff
yz-annals-2019.pdf                        700e0b09f2320912b75f5a16968c5aa3f96a0ad74e3ca375aacedec7e85d296c
scholze-jugendtraum-2026-12-29.pdf         6d7e95abfee8d1224ce0c8243555dfe02827fadfaea371e49f58841913e226a0
fyz-2601.18557v1.pdf                      9da060c3de6ea83225ba313df73d5dcf3cf674f0b4e1657dfe2033a38b074fb6
fyz-2608.07173v2.pdf                      86de94260199ad7533bbd74e9c232b80a0653423108553d4a88affcdc4a30a5c
```

</details>
