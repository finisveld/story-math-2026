// Short Chinese paraphrases. Link to the particular comment or printed page.
// The question on the facing page is editorial, not a quotation.
type Voice = [name:string, text:string, url:string]
const remarks='https://arxiv.org/pdf/2605.20695v1#page='
const may='https://www.reddit.com/r/math/comments/1tj534d/comment/'
const sep='https://www.reddit.com/r/mathematics/comments/1wauync/comment/'
const nov='https://www.reddit.com/r/singularity/comments/1y14vcd/comment/'
export const voices:Record<string, Voice[]>={
  'unit-reveal':[
    ['W. T. Gowers · 核读稿 p. 9','读解答前我想过，试得够多，会不会就撞上了？',remarks+'9'],
    ['Haniro · r/math','这句话可以直接拿来当我的论文题目。',may+'on10qx6/'],
    ['Jacob Tsimerman · 核读稿 p. 16','我也试过找反例，没能推进。换我审稿，我会毫不犹豫地收下。',remarks+'16']
  ],
  current:[
    ['Free-Camel-4468 · r/mathematics','五年前还像科幻。如今只是个普通的星期二。',sep+'p8lw8vu/'],
    ['zeci21 · r/mathematics','这可能是二十年来最重要的数学进展之一。',sep+'p8lpded/'],
    ['Admirable_Zombie5245 · r/mathematics','要是再过四年，最便宜的模型都能秒答千禧年难题，谁还会去学数学？',sep+'p8l2yi6/']
  ],
  riemann:[
    ['llelouchh · r/singularity','等等，连广义黎曼猜想也在里面？！',nov+'19sxdq2jgj4gw/'],
    ['SameAd8209 · r/mathematics','先刷到黎曼猜想，现在又是纳维–斯托克斯。谁还能拦得住他们？','https://www.reddit.com/r/mathematics/comments/1y17dum/comment/19sxge4nf95d0/'],
    ['陶哲轩 · What’s new','这份证明只有 Lean 代码。光是消化它，恐怕就得花些时间。','https://terrytao.wordpress.com/2026/11/20/unforced-euler-singularity-unforced-navier-stokes-singularity-and-the-generalized-riemann-hypothesis/']
  ]
}
