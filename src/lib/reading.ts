import type { Shot } from './edition'

// Play uses one question per leaf. The full reading stays with its citations,
// including in the short edition, and is reachable without playback or script.
type Pair = [string,string]
const questions:Record<string,Pair>={
  'last-d':['How many colours for the edges?','给边涂色，几支笔够？'],
  'last-e':['Can squares of sizes 1 to n tile a rectangle?','从 1 到 n 的正方形，能拼成矩形吗？'],
  'last-f':['Another Einstein metric on the four-sphere?','四维球面，还有别的爱因斯坦度量吗？'],
  'last-g':['How far can the edge labels keep rising?','边上的数越走越大，能走多远？'],
  'last-h':['Can a tile force a pattern never to repeat?','只许平移，能让每种铺法都不重复吗？']
}
const short:Record<string,Pair>={
  'first-pages':['GPT-5.2 Pro helped solve problem 728. Aristotle checked the proof. No earlier solution turned up.','GPT-5.2 Pro 帮忙解题，Aristotle 逐步检查。这次，没查到旧解。'],
  kinetic:['A unit needle in every direction. Wang and Zahl proved that in three dimensions the set needs all three.','每个方向都要放得下一根单位线段。王虹和扎尔证明，在三维空间里，集合的维数也得是三。'],
  names:['Group 003 · Quasi-Riemann. The paper excludes zeros to the right of 7/8. The centre line is at 1/2.','第 003 组，拟黎曼猜想。稿件只排除了 7/8 右边的零点。那条中线，在 1/2。'],
  why:['There are 25 primes up to 100. How far off will our estimate be at a hundred million? That depends on the zeros.','100 以内有 25 个素数。估一估一亿以内有多少，会差多远？得看零点落在哪儿。'],
  seven:['57 new papers. In October, five colours fell short. The authors now rule out six colours. A seven-colour tiling was already known.','新增 57 篇。十月的稿子说，五色不够。新稿称，六色也躲不开相距 1 的同色点。七色早就够了。'],
  stability:['The authors still find finite-time blowup near a particular initial velocity.','新稿称，在特定初速度附近做小扰动，仍会在有限时间爆破。'],
  'tensor-curve':['39 papers. The authors place the nontrivial zeros of a family of L-functions on the same line. Follow one citation back to Volume I.','39 篇稿件。作者称，一大族 L 函数的非平凡零点也在这条线上。沿着引文，翻回第一卷。'],
  reciprocity:['Equations on one side, symmetries on the other. At the same prime, do the entries agree? A separate project posted a formal proof.','一边是方程，一边是对称性。同一个素数，两边的数能对上吗？匿名库也交了一份形式化证明。']
}
export function reading(scene:Shot,en:boolean,long:boolean){
  const i=en?0:1, title=questions[scene.id]?.[i]
  if(title)return {...scene,title,body:'',note:scene.body}
  const body=!long&&short[scene.id]?.[i]
  if(!body)return {...scene,note:''}
  const label=scene.id==='kinetic'?(en?'23 Jul · Fields Medal · Hong Wang':'07.23 · 菲尔兹奖 · 王虹')
    :scene.id==='why'?(en?'November · Counting primes':'十一月 · 数素数'):scene.label
  return {...scene,label,body,note:scene.body}
}
