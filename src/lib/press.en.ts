import {doubts as sources} from './doubts'
import {dispatches as reports} from './dispatches'

// Translated headlines and paraphrased comments, in the same order as the sources.
const before=[
  ['Gigachops','GPT gets problems wrong|that a ten-year-old can do.'],
  ['R. J. F. Berger · MathOverflow','Your favorite wrong proof|of the Riemann hypothesis?'],
  ['fer · Hacker News','Leave out Riemann’s name.|Now it “proves” the corollary.'],
  ['Consistent-Annual268','Proof found. Too little|memory to store it.'],
  ['Different-Froyo9497','At this rate, give it|another 42 minutes.'],
  ['Bruno Alessi · Math Stack Exchange','Two pages of proof.|Almost no references.'],
  ['Viren Mantri · Grey Orbits','They gave AI Riemann.|I gave it a math joke.'],
  ['David R. MacIver · X','AI proved it? Today?|Laughable.'],
  ['Zhidx · Interview with Shing-Tung Yau','Until there’s a proof,|it’s all talk.'],
  ['InadvisablyApplied','1,400 zeros checked!|Give him the million.'],
  ['Étienne Ghys · GPT’s April Fools’ idea','Announce a proof.|Then eat the paper.'],
  ['PressureBeautiful515','You forgot to say,|“You’re a math expert.”'],
  ['ZliaYgloshlaif','An LLM proving Riemann?|What are you on?'],
  ['DominatingSubgraph','I bet he doesn’t even know|what the zeta function is.'],
  ['Manshi · Bilibili · translated title','“I proved Riemann.|AI says I’m right.”'],
]
export const doubts:typeof sources=sources.map(([year,,,url,stock,wide,tall],i)=>
  [year,before[i][0],before[i][1],url,stock,wide,tall])
const after:Record<string,[string,string]>={
  'Scott Aaronson · 博客题名 · 译':['Scott Aaronson · Blog title','The stochastic parrots have apparently proved the Riemann Hypothesis'],
  '机器之心 · 新浪科技':['Synced · Sina Tech','Anthropic mathematician claims a proof with Claude'],
  '频谱之外 · 哔哩哔哩':['Beyond the Spectrum · Bilibili','Did Claude prove the Riemann hypothesis?'],
  '财联社 · 赵昊':['Cailian Press · Zhao Hao','A breakthrough after more than a century?'],
  'IT之家 · 问舟':['IT Home · Wenzhou','Has Claude really proved it?'],
  '汐未央 · 哔哩哔哩':['Xi Weiyang · Bilibili','You asked me to prove it. Claude actually did?!'],
  '科创板日报 · 朱凌':['STAR Market Daily · Zhu Ling','What are the prediction markets saying?'],
  '北京日报 · 张佳琪':['Beijing Daily · Zhang Jiaqi','After formal checks, mathematicians still have questions'],
  '詹姆斯·梅纳德 · 澎湃新闻':['James Maynard · The Paper','I think there’s a 98% chance it’s correct.'],
  '新华网客户端 · 邓煜访谈题名':['Xinhua · Headline on Yu Deng','No verdict until the 250,000 pages are simplified.'],
  '央视 · 新闻1+1':['CCTV · News 1+1','Will humans be able to read it?'],
  '丘成桐 · 澎湃新闻':['Shing-Tung Yau · The Paper','Mathematics has entered a new era.']
}
export const dispatches:typeof reports=reports.map(([date,name,line,url,cue])=>{
  const [credit,copy]=after[name]??[name,line]
  return [date,credit,copy,url,cue]
})
