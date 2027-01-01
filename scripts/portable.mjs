import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const [site = 'dist', output = '.renders'] = process.argv.slice(2)
mkdirSync(output,{recursive:true})
const filename=(en,long)=>'math-2026-'+(long?'reader':'short')+(en?'-en':'')+'.html'
for(const en of [false,true])for(const long of [true,false]){
  const route=(en?'en/':'')+(long?'':'short/')
  const path=site+'/math-2026/'+route+'index.html'
  const sibling=filename(en,!long)
  const nested=long?'./short/index.html':'../index.html'
  const alternate='href="/math-2026/'+(en?'en/':'')+(long?'short/':'')+'"'
  const language='href="/math-2026/'+(en?'':'en/')+(long?'':'short/')+'"'
  const other=(en?(long?'../':'../../short/'):(long?'en/':'../en/short/'))+'index.html'
  const html=readFileSync(path,'utf8').replace(/<script type="module" src="(\/_astro\/[\w.-]+\.js)"><\/script>/g,(_,src)=>{
    const js=readFileSync(site+src,'utf8')
    return '<script type="module">'+js.replace(/<\/script/ig,'<\\/script')+'</script>'
  })
  if(!html.includes('<script type="module">') || /<(script|img|video|iframe)\b[^>]*\bsrc=|rel="(modulepreload|stylesheet)"/i.test(html))
    throw Error('Unexpected asset layout in '+path)
  if(!html.includes('src="data:audio/mpeg;base64,')||/<audio\b[^>]*src="(?!data:)/i.test(html))throw Error('Missing embedded score')
  if(!html.includes(alternate))throw Error('Missing alternate edition in '+path)
  if(!html.includes(language))throw Error('Missing translation in '+path)
  const link=(target,translated)=>html.replace(alternate,'href="'+target+'"').replace(language,'href="'+translated+'"')
  writeFileSync(path,link(nested,other))
  const file=output+'/'+filename(en,long)
  writeFileSync(file,link(sibling,filename(!en,long)))
  console.log(file)
}
