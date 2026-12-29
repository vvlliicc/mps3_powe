// Optional online check of the public US references. No manual pages are stored.
const assert=require('node:assert/strict')
const {base,pages,figures}=require('./src/mps/workshop.json')
const todo=Object.keys(pages).flatMap(c=>Object.keys(pages[c]).map(key=>[c,key]))
const total=todo.length
let count=0
async function worker(){
 while(todo.length){
  const [c,key]=todo.shift()
  const url=base[c]+pages[c][key]
  let html
  for(let n=0;n<3;n++){
   try{
    const res=await fetch(url,{signal:AbortSignal.timeout(18000),redirect:'error'})
    if(res.status!==200)throw Error(url+' HTTP '+res.status)
    html=await res.text()
    break
   }catch(e){
    if(n===2)throw Error('Failed to read '+url,{cause:e})
    await new Promise(w=>setTimeout(w,700*(n+1)))
   }
  }
  const variant=c==='bk'?'2007 Mazda Mazdaspeed3':'2006 Mazda Mazdaspeed6'
  assert(html.match(/<title>(.*?)<\/title>/s)?.[1].includes(variant+' L4-2.3L Turbo'),url)
  const ids=[...html.matchAll(/src=['"]\/images\/[^'"]*?\/(\d+)\/['"]/g)].map(m=>m[1])
  assert.deepEqual(ids,figures[c][key],url)
  if(key==='wiring')assert(/00G-a/i.test(html)&&/00G-b/i.test(html))
  count+=ids.length
 }
}
Promise.all([worker(),worker(),worker()]).then(()=>console.log('Checked '+total+' workshop pages and '+count+' illustration references. This checks page identity and order only.')).catch(e=>{console.error(e);process.exitCode=1})
