import type { Shot } from './edition'

// A short line plays with the image. The complete passage sits beside the
// links for that shot, so a reader can check qualifications at their own pace.
type Pair = [string, string]
const questions:Record<string,Pair>={
  'last-d':['How many colours for the edges?','给边涂色，几支笔够？'],
  'last-e':['Can squares of sizes 1 to n tile a rectangle?','从 1 到 n 的正方形，能拼成矩形吗？'],
  'last-f':['Another Einstein metric on the four-sphere?','四维球面，还有别的爱因斯坦度量吗？'],
  'last-g':['How far can the edge labels keep rising?','边上的数越走越大，能走多远？'],
  'last-h':['Can a tile force a pattern never to repeat?','只许平移，能让每种铺法都不重复吗？']
}

const captions:Record<string,Pair>={
  variants:['Same method, different numbers. Several models lost points.','解法照旧，几种模型的得分都掉了。'],
  aime:['One try per question. Out of 15, GPT-4o averaged 1.8 and o1 averaged 11.1. Where would a proof go?','每题只答一次，满分 15 道。GPT-4o 平均答对 1.8 道，o1 答对 11.1 道。证明写在哪儿？'],
  spheres:['AlphaEvolve found room for 593 neighbours in eleven dimensions. Can we rule out one more?','在十一维，AlphaEvolve 摆下了 593 个邻居。凭什么断定再也放不下一个？'],
  'gold-review':['The IMO graded Google’s work. OpenAI arranged its own assessment.','谷歌的卷子由奥赛官方评阅。OpenAI 另请了评卷人。'],
  beyond:['Does the proof hold up? Has anyone been here before?','证明站得住吗？以前有人做过吗？'],
  'first-pages':['GPT-5.2 Pro helped find the proof. Aristotle checked it. No earlier solution turned up.','GPT-5.2 Pro 帮忙解题，Aristotle 逐步核对。没查到旧解。'],
  footnote:['Feng, Yun and Zhang had a proof. They preferred Gemini’s version of this step.','这一步，三位作者早就会证了。他们更喜欢 Gemini 的写法。'],
  shelves:['Of the 700 open problems Gemini tried, five answers might be new.','Gemini 试了 700 道「未解」题。剩下的五份，可能是新解。'],
  coefficients:['Aletheia found a more general method. Tony Feng rewrote the argument for other readers.','Aletheia 找到了更一般的算法。Tony Feng 把论证重写了一遍，给同行读。'],
  fel:['Stamps worth 3 or 5. You can make 6 and 8. Which amounts are missing?','邮票只有 3 分和 5 分。凑得出 6 分、8 分。还缺哪些数？'],
  decline:['Aletheia could pass. Checking a plausible mistake could cost someone a day.','Aletheia 可以交白卷。一份貌似合理的错解，会让人白查一整天。'],
  exam:['Paul Nelson wanted one key for every door. The machine brought a different key for each. An analogy for problem two.','第二题，保罗·纳尔逊评卷。打个比方，他要一把万能钥匙。机器给每扇门配了一把。'],
  runners:['Nine runners. Can each get a ninth of a lap clear on either side, at a time of their own?','九人绕圈。每个人能否各挑一刻，让前后各空出九分之一圈？'],
  curve:['On a smooth projective curve of genus at least two, Faltings proved the rational points are finite in number. What about point eleven?','对亏格至少为二的光滑射影曲线，法尔廷斯证明有理点只有有限个。还有第十一个吗？'],
  party:['Six people. Red for friends, blue for strangers. There is always a triangle of one colour.','六个人，认识的连红线，陌生的连蓝线。总能找到一个同色三角形。'],
  'other-desk':['353 problems. Nine proofs. Where are the other 344 sheets?','试了 353 道。只看这九份，另外 344 张白卷呢？'],
  product:['The dots brought Bloom back to sums and products. His group credits people with nearly all the ideas.','摆点的反例让布卢姆和同行想起和积问题。这一次，按他们的说法，主意几乎全是人想的。'],
  'test-two':['On problem five, one solution taught the examiners a new trick.','第五题倒有个解法，连评卷人也没想到。'],
  jacobian:['What if two roads meet at the same destination? A manuscript claims a counterexample in three dimensions.','两条路通到同一个终点，怎么找回起点？一份稿件称在三维找到了反例。'],
  kinetic:['A unit needle in every direction. Wang and Zahl proved a set like this in three dimensions needs all three. Deng and colleagues tracked collisions in a gas.','每个方向都能放下一根单位线段。王虹和扎尔证明，在三维空间里，集合的维数也得是三。邓煜和同事则从碰撞追到气体的运动。'],
  volume:['In May we counted neighbours. Now, how much space can the balls fill?','五月数相邻的球。八月问，球能占到整个空间的几成？'],
  'volume-two':['A convex lattice polygon. Just one lattice point inside, at its centre of mass. How large can it grow?','凸多边形的顶点都在格点上，内部唯一的格点恰好是重心。面积能有多大？'],
  'volume-three':['Six guests force a triangle in two colours. With a third colour, six can avoid it.','餐巾纸上，红蓝两色逼出了同色三角形。多给一种颜色，六个人就能躲开。'],
  critical:['Riemann predicted every nontrivial zero lies on this line. Alpöge and Furman report at least two thirds there, all simple in that count.','黎曼猜，非平凡零点全在这条线上。Alpöge 和 Furman 报告，至少三分之二在这里，且是单零点。'],
  lattice:['Wiles proved the theorem decades ago. Now a computer can check the steps.','怀尔斯三十多年前就证明了它。如今，计算机可以逐步核查这份证明。'],
  century:['Chair44 tiles three-dimensional space. No nonzero shift can bring the entire pattern back.','Chair44 能铺满三维空间。整幅图案无论平移多远，都对不回原样。'],
  routes:['Anthropic studied the shortest route between every pair of junctions.','每个路口到其余每个路口，最短的路怎么走？'],
  closed:['Everyone wants to be first. Who will explain how?','人人都抢着报答案，谁还肯写清楚思路？'],
  penalty:['A blank scores zero. The best system solved nine of ten. Five sets of answers covered all ten.','最好的一套系统答对 9 道。合看五套答卷，才凑齐 10 道。'],
  collatz:['6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1. Does every positive integer reach 1?','6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1。每个正整数都能到吗？'],
  kakeya:['Wang and Zahl proved the three-dimensional case. A paper on waves claims the result in all higher dimensions.','三维的结果来自王虹和扎尔。一篇研究波传播的稿件称，放到更高维，针也得占足所有维度。'],
  october:['Axiom is working through the classification of finite simple groups and the Stacks Project, reference by reference.','有限单群分类、Stacks Project。Axiom 要把引用过的定理也一并译过去。'],
  shorter:['An October argument about Landau–Siegel zeros, rewritten by Barreto.','Barreto 重写了十月那份关于朗道–西格尔零点的论证。'],
  denominator:['200 conjectures. About 60% got a proposed solution. How many are right?','随机抽了 200 道猜想。六成有候选解。对了几道？还在评。'],
  unforced:['The water starts in motion. With no external force, the authors still find finite-time blow-up.','十一月，水起初就在流。新构造里，外力为零，流速仍会在有限时间里爆破。'],
  why:['25 primes up to 100. A zero off the line could spoil the error bound. The independent check covers 17,374,215 lines of Lean, including blank lines.','100 以内有 25 个素数。估到一亿，误差和零点的位置有关。核验通过的 Lean 文件共 17,374,215 行，含空行。'],
  'small-rh':['Group primes by remainder and the line returns, this time for Dirichlet L-functions.','把素数按余数分组，狄利克雷 L 函数的零点又把我们带回那条线。'],
  polytope:['Even the shortest edge path can be long. Does finding the optimum require that walk?','沿边走，最短的路也可能很长。求最优解，非得绕这一趟吗？'],
  fourth:['First Proof put out a call for problems for round four.','First Proof 第四轮，开始征题。'],
  december:['Stretch the page sideways. Points on the axis stay on it. Anthropic reported a counterexample to the invariant subspace problem in infinite dimensions.','纸横着拉，横轴上的点还在轴上。无穷维里，Anthropic 报告了不变子空间问题的反例。'],
  'sphere-four':['Three days apart, two teams reported counterexamples to the smooth four-dimensional Poincaré conjecture.','相隔三天，两支团队都报告了四维光滑庞加莱猜想的反例。'],
  abc:['Multiply the three numbers. Keep each prime just once. Can what remains tell us how large the sum can be?','三个数相乘，每种素因子只留一个。剩下的数，能管住原来的和吗？'],
  beal:['With all three exponents above two, must the three positive bases share a prime factor? Group 385 claims they do.','三个指数都大于 2，三个正整数底数一定有共同的素因子吗？第 385 组的稿件说有。'],
  rank:['Ignoring torsion, how many independent points do we need? The manuscript identifies this rank with an exponent. Keep the number in front.','撇开有限阶的点，最少需要几个独立的有理点？稿件把这个「秩」和首项的指数联系起来。先记住前面的系数。'],
  'last-a':['Could two different surfaces give exactly the same frequencies?','换一张曲面，能听到完全相同的频率吗？'],
  'last-b':['The square in May could flex. What if the rods form a frame in space?','杆长不变，接头能转。换成立体的呢？'],
  'last-c':['Four choices. Then three. How long before your own path gets in the way?','第一步四个方向，第二步剩三个。往后，自己走过的路也会挡路。'],
  cohomology:['Modulo 3, 5 and 7, the grids show 3, 7 and 7 points. Add one at infinity each time. Could one object tell us all three counts?','模 3、5、7，三张图上各有 3、7、7 个点，另各加一个无穷远点。一个几何对象能记下这三次计数吗？'],
  coefficient:['19 Dec, the exponent. The new manuscript gives a formula for the coefficient too.','19 日有了首项的指数。25 日的新稿，也给出了系数的公式。'],
  'bsd-check':['11 statements × 8 checks. Patches to nine statements were merged on 31 December.','11 个命题，每个查 8 项。其中 9 个命题的补丁已合入。'],
  reciprocity:['Langlands predicted matching data. A separate anonymous project submitted a formal proof for GLₙ. Its definitions still need review.','朗兰兹预言两边的数据相合。另有匿名库提交了 GLₙ 互反的形式化证明，定义仍待核读。'],
  'check-gln':['Sutherland’s check of the anonymous library. Six passes, two files too large to finish.','Sutherland 核查匿名库，六项通过。另两项文件太大，未能判定。'],
  shtuka:['Could primes play the role of points on a curve? Scholze was unsure how the anonymous proposal fit his lectures. A separate local comparison in the tensor curve guide remains open.','让素数来当曲线上的点，行吗？匿名库的定义和讲义怎样对应，朔尔策还不确定。算术张量曲线的导读另有一处局部比较待解。'],
  'last-j':['Two preprints. A restricted range of q. A finite volume. Which conditions did the title leave out?','两篇预印本。1 ≤ q < 4。2+1 维，有限体积。'],
  letter:['Langlands wrote to Weil. Weil had the letter typed, but sent no written reply.','朗兰兹写给韦伊。韦伊请人誊打了一份，没有回信。'],
  calendar:['14 Jan · First Proof results expected. 19 Jan · MIT workshop. Shtukas return in Bonn.','14 日，First Proof 预计公布结果。19 日，MIT 方程资料库工作坊开幕。波恩，Shtuka 课继续。']
}

const shortCaptions:Record<string,Pair>={
  cap:['A program can spot three dots in a line at once.','三点排成一线，程序当场就能指出来。'],
  curve:['Faltings proved that certain curves have only finitely many rational points. How do we recognise the last one?','法尔廷斯证明，有一类曲线上的有理点只有有限个。怎么认出最后一个？'],
  product:['The dots led Bloom and his colleagues back to an old problem. They found a counterexample too.','摆点的消息让布卢姆和同行想起一道旧题。他们也找到了反例。'],
  kinetic:['A unit needle in every direction. Wang and Zahl proved that in three dimensions the set needs all three.','每个方向都要放得下一根单位线段。王虹和扎尔证明，在三维空间里，集合的维数也得是三。'],
  names:['Group 003 · Quasi-Riemann. The paper excludes zeros to the right of 7/8. The centre line is at 1/2.','第 003 组，拟黎曼猜想。稿件只排除了 7/8 右边的零点。那条中线，在 1/2。'],
  why:['There are 25 primes up to 100. How far off will our estimate be at a hundred million? That depends on the zeros.','100 以内有 25 个素数。估一估一亿以内有多少，会差多远？得看零点落在哪儿。'],
  seven:['57 new papers. In October, five colours fell short. The authors now rule out six colours. A seven-colour tiling was already known.','新增 57 篇。十月的稿子说，五色不够。新稿称，六色也躲不开相距 1 的同色点。七色早就够了。'],
  stability:['The authors still find finite-time blowup near a particular initial velocity.','新稿称，在特定初速度附近做小扰动，仍会在有限时间爆破。'],
  'tensor-curve':['39 papers. The authors place the nontrivial zeros of a family of L-functions on the same line. Follow one citation back to Volume I.','39 篇稿件。作者称，一大族 L 函数的非平凡零点也在这条线上。沿着引文，翻回第一卷。'],
  reciprocity:['Compare the same prime on both pages. A separate project posted a formal proof for GLₙ.','翻到同一个素数。另有匿名库提交了 GLₙ 互反的形式化证明。']
}

export function reading(scene:Shot,en:boolean,long:boolean){
  const i=en?0:1, id=scene.id
  const title=questions[id]?.[i]
  if(title)return {...scene,title,body:'',note:scene.body}
  const body=((long?undefined:shortCaptions[id])??captions[id])?.[i]
  if(!body)return {...scene,note:''}
  const heading=id==='penalty'&&en?'Wrong answers cost points':scene.title
  const label=!long&&id==='kinetic'?(en?'23 Jul · Fields Medal · Hong Wang':'07.23 · 菲尔兹奖 · 王虹')
    :!long&&id==='why'?(en?'November · Counting primes':'十一月 · 数素数'):scene.label
  return {...scene,title:heading,label,body,note:scene.body}
}
