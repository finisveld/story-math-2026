# 早期长卷的逐镜设计

下文记录原始镜头和色名，供复核单个镜头的几何动作。当前页序、出场位置和配色以提问版为准。

沿箭头读页序。**长版**读全部页；**短版**跳过所有带 `+` 的页，直接接下一页。`+` 不是页名的一部分。分卷链接查普通镜头；加粗的起止页标出本表逐镜核对的接缝。百分比按每一镜从 `row.start` 到 `row.end` 的滚动距离计算。

## 开场、来信与金牌

从 [开场分镜 · dawn](./dawn.md) 起卷：

`answer-line → arithmetic → words → cap → silver → aime → inbox → mail → spheres → gold → library → year-2026 → first-pages`

**`answer-line → arithmetic` · `dawn`**　看等号的两横变成一对印刷滚筒，压出两张各代表 200 道题的点阵图。宿主把开场直接交给 `dawn`，仍标 `data-cut="six"`。后面从年份取走的 6 属于另一镜 `date`。

**`inbox → mail` · `phrase`**　盯住 `inbox` 的 `.topic`。周围文字原位淡去，词从原字框飞向屏心，前 26% 由墨色转锈红。特写取原大 3.2 倍与视口宽度 72% 两者中较小的尺寸，再按目标字号收回，停在 **`mail` 标题的 `.topic` 中心**。周围的字等它停稳才印出来。

两次 `phrase` 和一次 `prime` 共用以下交字时序：

| 进度 | 画面核对点 |
| --- | --- |
| 0–13% | 旧 `.words` 原位淡尽，副本留在原字的位置。 |
| 13.2–86% | 只有副本在飞，保持不透明。50% 看屏心特写，78% 看它向空出的字位收拢。 |
| 78–90% | `exchange` 逐渐显出目标字本身，但外层新 `.words` 到 86% 仍全透明。 |
| 86–100% | 副本已停，原位淡出；新 `.words` 原位淡入。新旧两行都不做上下平移。 |

**`spheres → gold` · `medal`**　从锈红双圈和圆心看向外围六框。两页原 `figure svg` 暂隐，过渡图从 `spheres` 的图框移向 **`gold` 的 `figure svg`**。六框改变位置、宽高和圆角，内圈、圆点、直径虚线改变浓淡，每框七条横线各自伸缩。19–67% 深绿圆幕随图心扩开，圆内松绿线条换成金色。`spheres` 正文与图注在 1–21% 上退；`gold` 的 `.words` 和 `figcaption` 在 77–97.5% 一起原位显出，显现程度还取决于图与新正文的间距。

**`gold → library` · `archive`**　跟住 `gold` 图中末组的矩形（`figure svg g:last-child rect`）。金边深色纸从这里移到屏心，变成宽高比 1∶√2 的浅色竖页。锈红的「2016」在纸心显出又淡去，纸继续放大越过四边。深底和纸面先后退去，**`library` 的 `.words`** 从下方升入；「2016」不飞进正文。

**`library → year-2026` · `year`**　从 `library` 引文的 `blockquote .rule` 中心找小红环。正文上退，环张大、移向 **`year-2026` 的 `.zero` 中心**。蓝色圆幕随环铺开，环转浅橙后消失。年份 `h2` 以这个 0 为轴从 18% 放到原大，`small` 在 61–93% 原位淡入。这一镜没有旧标题缩成小字的动作。

**`year-2026 → first-pages` · `date`**　改看末位 `.six`。从 6 的字框中心下移 14% 字高处冒出浅橙点。6 随点移动、缩小、消失，蓝幕在 21–83% 以移动的点为圆心收拢。点先胀后缩，转锈红，落在 **`first-pages` 的 `.rule` 中心**。新 `.words` 在 61–95% 原位显出，不随点平移。

## 发现与等边网格

接 [发现分镜 · discovery](./discovery.md)：

`first-pages → footnote → +shelves → +coefficients → exam → +fel → +runners → curve → +party → unit-distance → unit-reveal`

**`unit-distance → unit-reveal` · `lattice`**　从 `#plane` 上的两个等边三角形看起。以前两圆心的横向间距定边长，按 `[data-handle]` 相对第一圆心的左右位置定朝向。镜头拉远，点缩小，松绿边向外接成网；画面下方短暂标出「等边网格示意」。跟住锈红斜线：52–95% 从正或负 60° 转平，从 3 像素收细到 1 像素，对准 **`unit-reveal` 的 `.dash` 中心和宽度**。新正文原位显出，临时线退掉。这里是拉远示意，不是证明步骤。

## 证明、流体与进纸

沿 [证明分镜 · proof](./proof.md) 往下读：

`unit-reveal → +other-desk → product → +test-two → +jacobian → +perfect → philadelphia → +honors → +more-awards → kinetic`

接 [流体分镜 · fluids](./fluids.md)，在 `current` 处分版：

`kinetic → +volume → +critical → +lattice → +pressure → current → +century → +routes → papers`

- **长版 `routes → papers` · `sheet`**　从 `current` 经 `century` 到 `routes`。看 `routes` 的整块 `.words` 留在满屏浅色竖纸上，随纸缩小，移向 **`papers` 的 `canvas` 起幅第一张纸**。
- **短版 `current → papers` · `sheet`**　直接看 `current` 的 `.words` 随纸缩印。中途不闪入 `century` 或 `routes`，同样落到 **`papers` 的 `canvas` 起幅第一张纸**。

两版都先缩真字，31–50% 真字淡去，47–65% 接成十二道松绿墨线，每第四行较短。纸心和纸宽按 `desk(画布宽, 画布高, 722).frame(0)[0]` 对位，定位时加上画布在屏上的偏移。`papers` 的 `.words` 从 56% 起升入，图注从 76% 起原位显出；84–99% 临时纸面和墨线淡出，画布接上。

## 撤回、回信与素数

联查 [稿件分镜 · manuscripts](./manuscripts.md)：

`papers → closed → +penalty → +collatz → +october → +shorter → unforced → inbox-return → riemann → why`

**`papers → closed` · `stamp`**　认准进场那张纸。记下 `frame(0)[0].index`，在尾幅取 `frame(1)[index]`，不按尾幅的排位重新选纸。从它的位置放大一张橙红竖页，移到屏心。白字「撤回」显出又隐去，纸由红转浅并铺满屏幕。深底退去，纸面最后淡掉，**`closed` 的 `.words`** 在 52–96% 从下方升入。

**`inbox-return → riemann` · `phrase`**　这次从 `inbox-return` 重新取 `.topic`。旧行在前 13% 原位淡尽，词在前 26% 转为锈红。13.2% 起跟住它飞向屏心、放大，再按新行字号缩回。78% 时新行仍空，86% 停在 **`riemann` 的 `.topic` 中心**，随后到镜尾由新正文原位接字。

**`riemann → why` · `prime`**　换看 `riemann` 的 `.two`。旧行在前 13% 淡尽，2 从 13.2% 起飞，屏心特写最多放到原大的 1.5 倍，也受 72% 视口宽度限制。墨色转锈红再转深。78% 时素数行仍未显出；86% 停在 **`why` 的 `.two` 中心**，新 `.words` 原位接字。图中 `figure svg text` 按元素顺序在 86–92% 之间依次起显，每个用 8 个百分点恢复到各自原定的浓淡。`figcaption` 在 90–100% 从下方升入。

## 曲线、末行与落款

接 [收尾分镜 · finale](./finale.md)：

`why → +tensor → +december → +powers → +rank → avalanche → cohomology → shtuka → unity → letter → +calendar → last-line → year-2027 → sources`

**`cohomology → shtuka` · `curve`**　看 `cohomology` 的 `figure svg` 折线和线上红点。原图连同图注退去，重画的松绿折线带点放大到屏心，再把各采样点等距排开、压到同一高度。压平后成为 **`shtuka` 的 `h2` 下沿的一条临时底线**：从标题框左缘起，长为标题文字的实测宽度，位于框高的 97% 处。标题在 47–83% 从左往右揭开，线和点在 80–99% 退掉。

长版从日历、短版从信末进入 `last-line`。纸面上只留 1967 和光标。两版共用[收尾镜头](../film/epilogue.mjs)。

**`last-line → year-2027`**　第一次问答退去，留下的 1967 补成算式。光标处的深蓝色圆幕展开，2027 占满画面。年份缩回，原位重打同一个问题。三个点跳动后打出 No，停 1.5 秒，再补完 Not yet.。

**`year-2027 → sources`**　光标闪三次，黑场出现落款。继续滚动进入资料页。静态阅读保留两段完整对话和中间的算式。
