import type { Shot } from './edition'

// A short line plays with the image. The complete passage sits beside the
// links for that shot, so a reader can check qualifications at their own pace.
type Pair = [string, string]
const captions:Record<string,Pair>={
  aime:['The AIME has 15 questions. With one try each, GPT-4o averaged 1.8 correct and o1 averaged 11.1. Where would you write a proof?','美国数学邀请赛共 15 题。每题只答一次，GPT-4o 平均答对 1.8 题，o1 答对 11.1 题。可证明写在哪儿？'],
  variants:['Change just the numbers in a word problem. The method stays the same. Several models scored lower.','应用题只换了几个数，解法照旧。几种模型的得分都降了。'],
  spheres:['Six coins fit around one coin. In eleven dimensions AlphaEvolve fitted 593 balls around a central ball. How do we rule out a 594th?','六枚硬币正好围住中间那枚。换成十一维的球，AlphaEvolve 摆下了 593 个邻居。怎样排除第 594 个？'],
  'gold-review':['The IMO graded Google’s work. OpenAI arranged its own assessment.','谷歌的卷子由奥赛官方评阅。OpenAI 另请了评卷人。'],
  beyond:['Does the proof hold up? Has anyone been here before?','证明站得住吗？以前有人做过吗？'],
  'first-pages':['Two researchers found a proof with GPT-5.2 Pro. Aristotle checked the steps. This time, no earlier solution turned up.','两位年轻人借助 GPT-5.2 Pro 解题，Aristotle 逐步核对。这回没查到旧解。'],
  footnote:['Feng, Yun and Zhang had already proved this step. They liked Gemini’s argument enough to put it in their paper in place of their own.','Feng、Yun 和 Zhang 早就证完了这一步。读过 Gemini 的写法，三位作者决定把自己的那段换掉。'],
  shelves:['Gemini tried 700 problems listed as open. After a literature search, five of its answers were marked as possibly new.','Gemini 试了 700 道标着「未解」的题。查过文献，余下五份也只能说「可能是新解」。'],
  coefficients:['Only a few cases had been calculated. Aletheia found a more general method. Tony Feng rewrote the argument for other readers.','过去只算得出几个特例。Aletheia 找到了更一般的算法，Tony Feng 把论证重写给同行读。'],
  fel:['Stamps worth 3 or 5. You can make 6 and 8. Which amounts are missing?','邮票只有 3 分和 5 分。凑得出 6 分、8 分。还缺哪些数？'],
  decline:['Aletheia could pass. Checking a plausible mistake could cost someone a day.','Aletheia 可以交白卷。一份貌似合理的错解，会让人白查一整天。'],
  exam:['Mathematicians set aside their own solutions and gave the problems to machines. An analogy for Paul Nelson’s objection on problem two. He wanted one key for every door. An answer gave each door its own key.','数学家把解答封存，拿研究题考机器。第二题，保罗·纳尔逊评卷。打个比方，他要一把钥匙开所有门。有份答卷给每扇门各配了一把。'],
  runners:['Nine runners set off together at different constant speeds. Can each find a moment with a ninth of a lap clear on either side?','九个人从同一点出发，以不同速度匀速绕圈。每人能否各挑一刻，前后各空出九分之一圈？'],
  curve:['A point is rational if both coordinates are fractions. Faltings proved that certain curves have only finitely many such points. How do we recognise the last one?','横纵坐标都能写成分数的点，叫有理点。法尔廷斯证明，某些曲线上的有理点只有有限个。可怎么认出最后一个？'],
  party:['Six people. Red for friends, blue for strangers. There is always a triangle of one colour.','六个人，认识的连红线，陌生的连蓝线。总能找到一个同色三角形。'],
  'other-desk':['A search found nine proofs in 353 Erdős problems. Show just the proofs and 344 attempts disappear.','机器试了 353 道厄尔多斯问题，证出 9 道。只把证明摆出来，另外 344 次尝试就看不见了。'],
  product:['Take the same numbers in pairs. Can both the sums and the products give very few distinct answers? The dots brought Bloom and colleagues back to this question. They too found a counterexample.','同一组数，两两相加、两两相乘。两张表能同时只有很少几种结果吗？摆点的消息让布卢姆和同行重拾旧题，他们也找到了反例。'],
  'test-two':['Four systems between them solved seven of ten problems. On problem five, one solution surprised the examiners.','四套系统合起来解出十题中的七题。第五题有个解法，连评卷人也没想到。'],
  jacobian:['Two routes lead to the same place. Can the destination tell you where you started? A preprint claims a counterexample in three dimensions.','两条路通向同一个终点，光看终点，怎么找回起点？一份稿件称在三维找到了这样的反例。'],
  kinetic:['A unit needle must fit in every direction, though its position can change. Wang and Zahl proved that in three dimensions such a set must have dimension three. Deng and colleagues derived the equation of motion of a gas from particle collisions.','一根长为 1 的针，朝每个方向都得放得下，位置可以换。王虹和 Zahl 证明，在三维空间里，这样的集合也得有三维。邓煜和同事从粒子的碰撞推出了气体的运动方程。'],
  volume:['In May we counted how many neighbours can touch one ball. Now pack equal balls as tightly as possible. What fraction of space can they fill?','五月数的是一个球能碰到几个邻居。八月问，把一样大的球堆得尽可能密，能占到空间的几成？'],
  'volume-two':['Draw a convex polygon on a lattice. All its vertices are lattice points. The only lattice point inside is its centre of mass. How large can its area be?','顶点全落在格点上，内部只有一个格点，恰好是重心。这样的凸多边形，面积最大有多大？'],
  'volume-three':['Join six guests in pairs. Red and blue force a triangle of one colour. A third colour lets six guests escape. How many guests would force one now?','给六个人两两连线。红蓝两色，总有一个同色三角形。再给一种颜色，就能避开。要几个人才能再逼出一个？'],
  critical:['Mark where the zeta function vanishes. Riemann predicted that every nontrivial zero has real part 1/2. Alpöge and Furman report that at least two thirds are simple zeros on that line.','把让 ζ 函数等于零的点标出来。黎曼猜，非平凡零点全在实部为 1/2 的直线上。Alpöge 和 Furman 报告，至少三分之二在这条线上，且是单零点。'],
  lattice:['Wiles proved the theorem decades ago. Now a computer can check the steps.','怀尔斯三十多年前就证明了它。如今，计算机可以逐步核查这份证明。'],
  century:['Chair44 tiles three-dimensional space. However you tile it, no nonzero shift brings the entire pattern back onto itself.','用 Chair44 铺满三维空间。无论怎样铺，把整幅图案平移任何非零距离，都对不回原样。'],
  routes:['Your map finds the shortest way home. Now make every junction a starting point and every junction a destination.','从一个路口到家的最短路，导航会算。现在，每个路口都当一回起点，也当一回终点。'],
  closed:['Everyone wants to be first. Who will explain how they solved it?','人人抢着报一句「我做出来了」，还有谁肯写清楚思路？'],
  penalty:['A blank scores zero. The best system solved nine of ten. Five sets of answers covered all ten.','最好的一套系统答对 9 道。合看五套答卷，才凑齐 10 道。'],
  collatz:['Halve an even number. Triple an odd one and add 1. From 6 we get 3, 10, 5, 16, 8, 4, 2, 1. Does every positive integer reach 1?','偶数除以 2，奇数乘 3 再加 1。6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1。换个正整数出发，也总能到 1 吗？'],
  kakeya:['Wang and Zahl proved the three-dimensional case. A paper on waves claims the result in all higher dimensions.','三维的结果来自王虹和扎尔。一篇研究波传播的稿件称，放到更高维，针也得占足所有维度。'],
  october:['Axiom is working through the classification of finite simple groups and the Stacks Project, reference by reference.','有限单群分类、Stacks Project。Axiom 要把引用过的定理也一并译过去。'],
  shorter:['After several rewrites, Barreto could explain the October argument about Landau–Siegel zeros in three pages.','十月那份关于朗道–西格尔零点的论证，经过几次改写，Barreto 用三页纸就讲完了。'],
  denominator:['Of 200 conjectures drawn at random, about 60% got a proposed solution. How many are right? Review is still under way.','随机抽了 200 道猜想，约六成有了候选解。其中有多少正确？专家还在读。'],
  unforced:['In September the fluid started at rest and a force kept pushing it. Now it starts in motion. The authors report that even with no further force, the speed can grow without bound in finite time.','九月，水从静止出发，外力一直在推。十一月，水起初就在流。新稿称，此后即使没有外力，流速也能在有限时间内冲破一切上限。'],
  why:['There are 25 primes up to 100. How far off might our estimate be at a hundred million? That depends on where the zeros lie. The independent check covered 17,374,215 lines of Lean, including blank lines.','100 以内有 25 个素数。估算一亿以内有多少，会差多远？误差和零点的位置有关。独立核验通过的 Lean 文件共有 17,374,215 行，含空行。'],
  'small-rh':['An odd prime leaves remainder 1 or 3 on division by 4. Counting primes in each class leads to Dirichlet L-functions. Do their nontrivial zeros also lie on that line?','除以 4，奇素数的余数是 1 或 3。想估算两组各有多少，就会遇到狄利克雷 L 函数。它们的零点也都在那条中线上吗？'],
  polytope:['From one vertex to the optimum, even the shortest route along edges can be long. Could a different algorithm take a shortcut?','从一个顶点出发，沿着边去找最优解，最短的路线也可能很长。换个算法，能抄近路吗？'],
  fourth:['First Proof put out a call for problems for round four.','First Proof 第四轮，开始征题。'],
  december:['Stretch the paper sideways. Points on the horizontal axis stay on it. Does every linear transformation preserve a nontrivial closed subspace? Anthropic reports a counterexample in infinite dimensions.','横着拉长一张纸，横轴上的点仍在横轴上。换一种线性变换，总能找到这样的子空间吗？Anthropic 报告了无穷维情形的反例。'],
  'sphere-four':['Two four-spheres match point for point, continuously in both directions. Can we find a match that is smooth both ways? Three days apart, two teams reported counterexamples.','已经能把两个四维球面上的点一一对应，来回都连续。能不能让来回都光滑？相隔三天，两支团队先后报告了反例。'],
  abc:['Multiply 1, 8 and 9. The result is 72. Factor it as 2 × 2 × 2 × 3 × 3. Keep each prime once to get 2 × 3 = 6. For any two coprime positive integers, how large can their sum be compared with that product?','1 × 8 × 9 = 72。拆成 2 × 2 × 2 × 3 × 3，每种素因子只留一个，得到 2 × 3 = 6。换两个互素的正整数相加，它们的和能比这样算出的数大多少？'],
  beal:['Add two powers and get another power. All three bases are positive integers, all three exponents greater than 2. Must one prime divide every base? Group 385 claims it must.','两个幂相加，和又是一个幂。三个底数都是正整数，指数都大于 2。一定有一个素数能同时整除三个底数吗？第 385 组称有。'],
  rank:['Set aside points of finite order. How many independent rational points do we need to generate the others by addition and subtraction? That number is the rank. A paper connects it to the first exponent. Keep an eye on the coefficient.','撇开有限阶的点，要从几个独立的有理点出发，才能用加减法得到其余的有理点？这个数叫秩。新稿把它和首项的指数联系起来。再看指数前面的系数。'],
  'last-a':['List every frequency at which a closed surface can vibrate. Count each one as often as it occurs.\nFor a generic surface, the authors say this list determines its shape, down to the distances between points.','让一张封闭的曲面振动，记下全部频率。相同的频率出现几次，就记几次。\n三位作者说，一般情形下，单凭这份清单，就能还原曲面上任意两点之间的距离关系。'],
  'last-b':['Our square in May could lean without stretching a single rod. What about a frame in space?\nTwo authors report a test for rigidity in a typical placement. All it needs is a list of which joints are connected.','五月的正方形一推就歪，四根杆却都没变长。换成立体架子呢？\n两位作者给出一种算法。只要知道哪些接头之间有杆，就能判断一般摆法下架子能不能变形。'],
  'last-c':['Take one step along the grid at a time. Never revisit a point. You could still finish close to home.\nGive every walk the same chance. A paper sets a lower bound on the average distance home. Four times the steps doubles that bound.','在方格纸上每步走一格，不许重踩旧点。一百步后，你仍可能就在家门口。\n把所有走法一视同仁。新稿给出了平均直线距离的下限，步数翻四倍，这个下限就翻一倍。'],
  cohomology:['Use remainders on division by 3, then 5, then 7. We draw 3, 7 and 7 points. Add one at infinity each time. The last two counts agree, though the dots sit in different places. Can one geometric object tell us all these counts?','把坐标换成除以 3 的余数，再换成 5 和 7。三张图上各有 3、7、7 个点，另各加一个无穷远点。后两张图点数相同，位置却不同。能从一个几何对象读出所有这些数吗？'],
  coefficient:['On the 19th the authors linked the curve’s rank to the first exponent. Six days later they reported a formula for the coefficient too.','19 日的稿件把曲线的秩和首项的指数联系起来。六天后，新稿为这一项的系数也给出了公式。'],
  'bsd-check':['Eleven statements, eight checks each. Nine proofs needed patches. The statements stayed the same.','11 个命题，每个查 8 项。作者修订了其中 9 份证明，命题本身没改。'],
  'last-d':['Two edges meet at each corner of a triangle. They need different colours. Try it. The last edge needs a third colour.\nTake a planar graph with r edges at each point. The authors say r colours suffice if at least r edges leave every set of odd size.','三角形的每个角只接两条边。试着涂一涂，第三条边却非用第三种颜色不可。\n换一张平面图，每点接 r 条边。新稿称，只要每一组奇数个点都有至少 r 条边通向组外，r 色就够。'],
  'last-e':['Use every square exactly once. No gaps, no overlaps. Can they make a rectangle?\nMorikawa gives an example. Just writing down the side length of the biggest square takes 602,061 digits.','边长从 1、2、3 一直取到 n。每块都要用，不能重叠，不能留缝。能拼成长方形吗？\nMorikawa 给出了一个例子。光是把最后那块正方形的边长写下来，就要 602,061 位数字。'],
  'last-f':['On a round unit sphere the shortest walk from pole to pole has length π. That’s the diameter, measured along the surface.\nOn the standard four-sphere, fix the Ricci curvature at 3 in every unit direction. Shrinking everything to scale would break that rule.\nCan the diameter fall below 0.01? Li and Sun say yes. Pick any positive number and they can make even the farthest pair closer than that.','沿半径为 1 的圆球面走，从北极到南极，最短也要走 π。这就是球面的直径。\n换到标准四维球面。现在规定每个单位方向的里奇曲率都是 3。把整个球等比例缩小，会破坏这条规定。\n还能把直径压到 0.01 以下吗？Li 和 Sun 的新稿说可以。无论你给出多小的正数，都有一种量法，让最远的两点也比它更近。'],
  'last-g':['Join every pair of dots. Give each edge a different number. Follow increasing numbers without revisiting a dot.\nCan you always visit half the dots? With enough dots, Graham says, even a tenth or a hundredth can be too much to ask.','把所有点两两相连，每条边编一个不同的号。走过的点不能再走，边号只能越来越大。\n总能走过一半的点吗？Graham 的新稿说，点多了，连十分之一、百分之一也未必能保证。'],
  'last-h':['Make a single tile from several rectangles. Cover the plane with copies. You may slide them, never turn them.\nLi and Zhang report a tile that can repeat in one direction. No tiling with it repeats in two independent directions.','把几块长方形合成一块拼片。用它的副本铺满平面，只能平移，不能转动。\nLi 和 Zhang 的拼片可以沿一个方向重复。可无论怎样铺，都找不到两个互不平行的方向，让整幅图案平移后各自重合。'],
  censorship:['We just nudged the starting velocity of a fluid. Now consider spacetime itself. Keep every bit of the initial data the same.\nEinstein’s equations uniquely determine a region of spacetime. In its smooth form, the conjecture says that for generic data this region has no smooth extension.\nA paper in group 390 reports infinitely many ways past a boundary called the Cauchy horizon. Each gives a different smooth solution of the same vacuum equations.\nCompare two solutions. Follow the same freely falling observer and measure the tidal stretch. The readings agree right up to the crossing. In any interval afterwards, however brief, the records can be told apart.\nEven a small change to the initial data can leave this ambiguity intact. It occurs for a whole open set of data.\nWeak censorship asks what light gets out. Here, light from arbitrarily high curvature reaches infinity.','刚才，我们把水流的初速度改了一点。这次换成时空本身。把最初的条件全部定下来，一项也不改。\n从这些条件出发，爱因斯坦方程能唯一确定一片时空。猜想说，对一般的初始条件，到了这片时空的尽头，就无法再光滑地延伸。\n第 390 组的新稿却给出了无穷多种接法。越过那道叫作「柯西视界」的边界，每种接法都光滑，都满足同一套真空方程。\n选两种接法，跟着同一个自由下落的人，量一量潮汐力怎样拉伸他的身体。到越过视界的那一刻，两份记录完全吻合。此后，哪怕只多看极短的一段时间，也能分辨出两者。\n在允许的范围内，把初始条件稍稍改动一下，仍会有多种接法。\n弱猜想问的是远方能看见什么。新稿中，光能从曲率任意高的区域传到无穷远。'],
  reciprocity:['Turn to the prime 5. Count seven points and one at infinity. On the left, 5 + 1 − 8 = −2. On the right, the coefficient of q⁵ is also −2. Langlands predicted systematic matches of this kind.','翻到素数 5。左边数点，7 个再加无穷远点，5 + 1 − 8 = −2。右边看 q⁵ 的系数，也是 −2。朗兰兹预言，这样的吻合有规律可循。'],
  'check-gln':['A separate check of the anonymous project. Six tests passed. Two files were too large to finish checking.','这是匿名项目的另一份核验记录。六项通过，另外两份文件太大，程序没跑完。'],
  shtuka:['We went to page 46 for the lines the authors took from a machine. Now look at the title. Shtukas. On a curve, we can mark the points where a geometric structure may change. For the integers, could primes play the part of those points?','一月我们读到第 46 页，三位作者在那里采用了机器的写法。现在看题名里的 Shtuka。在曲线上，可以标出几个点，只在这些地方改动几何结构。换成整数，能让素数来当这些点吗？'],
  'last-j':['The argument on consecutive integers relies on two preprints. The random-cluster result assumes 1 ≤ q < 4. The Yang–Mills mass gap result concerns 2+1 dimensions and finite volume.','相邻整数的论证依赖两篇预印本。随机簇模型限于 1 ≤ q < 4。杨–米尔斯谱隙的结果限于 2+1 维、有限体积。'],
  letter:['Langlands wrote to Weil. Weil had the handwritten letter typed so he could read it more easily. He sent no written reply.','朗兰兹写给韦伊。韦伊没回信。他请人把手写的原信打了一份，读起来方便些。'],
  calendar:['First Proof expects round four results on the 14th. MIT’s equations database workshop opens on the 19th. The course on shtukas continues in Bonn.','14 日，First Proof 预计公布第四轮结果。19 日，MIT 方程资料库工作坊开幕。波恩，Shtuka 课继续。']
}

const shortCaptions:Record<string,Pair>={
  cap:['A program can spot three dots in a line at once.','三点排成一线，程序当场就能指出来。'],
  curve:['Faltings proved that certain curves have only finitely many points with rational coordinates. How do we recognise the last one?','能把坐标写成分数的点叫有理点。法尔廷斯证明，某些曲线上的有理点只有有限个。怎么认出最后一个？'],
  product:['Take a set of numbers in pairs. Can both the sums and the products give very few answers? Bloom and colleagues found a counterexample too.','同一组数，两两相加、两两相乘。两张表能同时只有很少几种结果吗？布卢姆和同行也找到了反例。'],
  kinetic:['A unit needle in every direction. Wang and Zahl proved that in three dimensions the set needs all three.','每个方向都要放得下一根单位线段。王虹和扎尔证明，在三维空间里，集合的维数也得是三。'],
  names:['Group 003 · Quasi-Riemann. The paper excludes zeros to the right of 7/8. The centre line is at 1/2.','第 003 组，拟黎曼猜想。稿件只排除了 7/8 右边的零点。那条中线，在 1/2。'],
  why:['There are 25 primes up to 100. How far off will our estimate be at a hundred million? That depends on the zeros.','100 以内有 25 个素数。估一估一亿以内有多少，会差多远？得看零点落在哪儿。'],
  seven:['57 new papers. In October, five colours fell short. The authors now rule out six colours. A seven-colour tiling was already known.','新增 57 篇。十月的稿子说，五色不够。新稿称，六色也躲不开相距 1 的同色点。七色早就够了。'],
  stability:['The authors still find finite-time blowup near a particular initial velocity.','新稿称，在特定初速度附近做小扰动，仍会在有限时间爆破。'],
  censorship:['Fix every bit of the initial data. How far can Einstein’s equations predict a unique future?\nThe conjecture says the region fixed by Einstein’s equations generally has no smooth extension.\nA paper reports infinitely many. Compare two. The same falling observer feels the same tidal stretch up to the Cauchy horizon. Beyond it, the readings can differ.','让起初的一切完全相同。爱因斯坦方程能把唯一的未来算到哪里？\n强宇宙监督猜想说，方程唯一确定的那片时空，一般无法再光滑地延伸。\n新稿却给出无穷多种接法。选两种比较，同一个人自由下落，越过柯西视界之前受到的拉伸完全一样，此后却能测出差别。'],
  'tensor-curve':['39 papers. The authors place the nontrivial zeros of a family of L-functions on the same line. Follow one citation back to Volume I.','39 篇稿件。作者称，一大族 L 函数的非平凡零点也在这条线上。沿着引文，翻回第一卷。'],
  reciprocity:['Turn to the prime 5. On the left, count points. Five plus one minus eight gives −2. On the right the coefficient of q⁵ is also −2.','翻到素数 5。左边数点，5 + 1 − 8 = −2。右边看 q⁵ 的系数，也是 −2。']
}

export function reading(scene:Shot,en:boolean,long:boolean){
  const i=en?0:1, id=scene.id
  const body=((long?undefined:shortCaptions[id])??captions[id])?.[i]
  if(!body)return {...scene,note:''}
  const heading=id==='penalty'&&en?'Wrong answers cost points':scene.title
  const label=!long&&id==='kinetic'?(en?'23 Jul · Fields Medal · Hong Wang':'07.23 · 菲尔兹奖 · 王虹')
    :!long&&id==='why'?(en?'November · Counting primes':'十一月 · 数素数'):scene.label
  return {...scene,title:heading,label,body,note:scene.body}
}
