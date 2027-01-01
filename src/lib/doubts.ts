// One voice per thread. Dates on forum comments refer to the original posts.
// The text after each name distinguishes translations from Chinese title excerpts.
type Doubt=[year:number, by:string, line:string, href:string, stock:string,
  landscape:[number,number,number,number], portrait:[number,number,number]]
const bili='https://www.bilibili.com/video/'
const forum=(path:string)=>'https://www.reddit.com/r/'+path+'/'
export const doubts:Doubt[]=[
  [2023,'Gigachops · 意译','十岁小孩会的题，|GPT 都经常做不对。',
    forum('ChatGPT/comments/12lgd7w/comment/jg6hkfi'),'paper',[25,24,3.85,-5],[40,17,6.6]],
  [2018,'R. J. F. Berger · MathOverflow · 译','你最喜欢哪一份|黎曼猜想的错误证明？',
    'https://mathoverflow.net/questions/297157/what-is-your-favourite-wrong-proof-of-rh','cobalt',[75,73,3.25,6],[59,74,6.3]],
  [2023,'fer · Hacker News · 意译','问它推论，不提黎曼，|它就敢往下证了。',
    'https://news.ycombinator.com/item?id=36244875','ink',[73,24,3.84,5],[61,28,6.6]],
  [2025,'Consistent-Annual268 · 意译','他证出来了。可惜电脑|内存太小，装不下。',
    forum('mathmemes/comments/1nqi7zs/comment/ng9z1bl'),'pale',[24,76,3.32,5],[39,84,6.1]],
  [2024,'Different-Froyo9497 · 意译','照这指数曲线，AI 再过|42 分钟就能证出来。',
    forum('singularity/comments/1aqxpwu/comment/kqfusf5'),'paper',[50,13,3.12,2],[44,8,5.6]],
  [2014,'Bruno Alessi · Math Stack Exchange · 意译','一两页纸就证完了，|引文都没几条。',
    'https://math.stackexchange.com/questions/659849/baloney-detection-kit-for-math','ink',[21,46,3.62,-7],[40,35,6.55]],
  [2026,'Viren Mantri · Grey Orbits · 意译','他们让 AI 攻黎曼，|我让 AI 看个数学笑话。',
    'https://greyorbits.com/ai-riemann-math-joke/','pale',[78,53,3.1,7],[61,55,5.65]],
  [2024,'David R. MacIver · X · 意译','现在说 AI 证了黎曼？|只配一笑。',
    'https://x.com/DRMacIver/status/1858134177167630604','urgent',[76,40,3.72,-4],[64,59,6.6]],
  [2025,'智东西 · 丘成桐访谈题名','没被证明前，|所有谈论都是空谈。',
    bili+'BV1daKBziEXa/','paper',[80,16,3.45,7],[61,89,6.65]],
  [2025,'InadvisablyApplied · 意译','都验了 1400 个零点了，|赶紧给他一百万吧。',
    forum('badmathematics/comments/1hrbezv/comment/m4xrwkh'),'ink',[76,82,3.09,-5],[57,67,6.25]],
  [2023,'Étienne Ghys · GPT 的愚人节提议 · 意译','宣布证出来了，|然后吞掉那张纸。',
    'https://perso.ens-lyon.fr/ghys/2023/06/11/chatgpt-an-imaginary-colleague-for-mathematicians/','cobalt',[24,87,3.34,-4],[38,92,5.8]],
  [2026,'PressureBeautiful515 · 意译','你忘了先说一句|「你是数学专家」。',
    forum('Showerthoughts/comments/1st537v/comment/ohs5ojn'),'pale',[20,62,3.36,4],[37,63,6.5]],
  [2024,'ZliaYgloshlaif · 意译','靠大模型证黎曼猜想？|你们都嗑了什么？',
    forum('singularity/comments/1ecrpjd/comment/lf5hily'),'paper',[53,67,3.62,3],[53,76,7.3]],
  [2026,'DominatingSubgraph · 意译','我打赌他连 ζ 函数|是什么都不知道。',
    forum('badmathematics/comments/1q7jr5a/comment/nygyub6'),'lime',[29,22,3.86,-6],[43,21,7.25]],
  [2026,'漫士沉思录 · 哔哩哔哩 · 题名节选','“我证明了黎曼猜想，|AI说是对的”',
    bili+'BV1WKZcBHE2r/','urgent',[52,47,4.36,-2],[50,47,7.3]]
]
