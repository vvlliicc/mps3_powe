const fs=require('node:fs')
const {createHash}=require('node:crypto')
const assert=require('node:assert/strict')
const es=require('esbuild')
const {version}=require('./package.json')
const notes=require('./src/bl/releases.json')
const file=process.env.GARAGE_HTML||'index.html'
const html=fs.readFileSync(file,'utf8')
const manifest=JSON.parse(fs.readFileSync(require('node:path').join(require('node:path').dirname(file),'version.json')))
const out=es.buildSync({entryPoints:['src/bl/releases.js'],bundle:true,write:false,platform:'node',format:'cjs'}).outputFiles[0].text
const mod={};Function('module',out)(mod)
const {isNewer}=mod.exports
assert(isNewer('1.10.0','1.9.11')&&isNewer('0.1.2','0.1.1')&&isNewer('1.0.0','0.9.9'))
for(const val of [version,'0.0.0',null,'v1.4','0.04.5','malformed','9.1.1-alpha'])assert(!isNewer(val))
assert.equal(notes[0].version,version)
assert.equal(manifest.date,notes[0].date)
assert.equal(manifest.version,version)
assert.equal(manifest.manualSignOff,notes[0].manualSignOff||'open')
assert.equal(manifest.manualSignOff,require('./qa/coverage.json').manualSignOff,'Release review state must agree with the coverage report')
assert.equal(manifest.tag,'v'+version)
if(process.env.GITHUB_REF_TYPE==='tag')assert.equal(manifest.tag,process.env.GITHUB_REF_NAME)
for(const [i,entry] of notes.entries()){
 assert.equal(new Date(entry.date).toISOString().slice(0,10),entry.date)
 assert(entry.changes.length&&entry.title)
 if(i>0)assert(isNewer(notes[i-1].version,entry.version)&&notes[i-1].date>=entry.date)
}
const digest=b=>createHash('sha256').update(b).digest('hex')
assert.equal(manifest.sha256,digest(html))
assert(html.includes('<meta name="garage-version" content="'+version+'">'))
assert(html.includes('<html lang="en"'))
assert(!/[\u0400-\u04FF]/.test(html),'Untranslated content')
assert(!/(?:\bJM[1Z][A-HJ-NPR-Z\d]{14}\b|BEGIN (?:OPENSSH|RSA) PRIVATE KEY|\/Users\/|libfile_|\bAGM\b)/.test(html),'Check public content')
const pickerSource=es.buildSync({entryPoints:['src/bl/model-picker.js'],bundle:true,write:false,platform:'node',format:'cjs'}).outputFiles[0].text
const picker={};Function('module',pickerSource)(picker)
const {currentModel,modelChoices,modelPreset}=picker.exports
assert.deepEqual(modelChoices.map(c=>c.code),['bl','bk','gg'])
assert.deepEqual(modelChoices.map(c=>modelPreset(c.code)),['car','bk','gg'])
for(const c of modelChoices)assert.equal(currentModel(modelPreset(c.code)),c.code)
for(const mode of ['mechanism','bay','cooling','wiring','study'])assert.equal(currentModel(mode),'bl')
assert.throws(()=>modelPreset('unknown'))
assert(html.includes('aria-controls="modelPicker">Model</button>')&&html.includes('id="configureBL"'))
const moduleBody=html.split('<script type="module">')[1].split('</script>')[0]
// Exercise the actual browser import order up to the release button initialization.
const vm=require('node:vm')
const halt=Error('UI ready')
const context={matchMedia:()=>({matches:false,addEventListener(){}}),URL,URLSearchParams,location:new URL('https://api.mps.powe.pro/garage/'),TextDecoder,TextEncoder,atob,btoa,console,AbortController,performance,document:{getElementById(id){if(id==='release')throw halt;throw Error('Unexpected element '+id)}}}
const test=vm.runInNewContext('(async()=>{'+moduleBody+'})()',context,{timeout:85000})
assert.rejects(test,e=>e===halt).then(()=>console.log('Browser model initialization passed')).catch(e=>{console.error('Initialization failed',e.cause?.message||e.actual?.message||e.message.slice(0,160));process.exitCode=1})
es.transformSync(html.split('<script type="module">')[1].split('</script>')[0],{format:'esm',target:'es2022'})
console.log(manifest.tag,manifest.date,manifest.sha256)
if(process.argv.includes('--live'))(async()=>{
 const root='https://api.mps.powe.pro/garage/'
 const get=async path=>{const r=await fetch(root+path,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(40000)});assert.equal(r.status,200);return Buffer.from(await r.arrayBuffer())}
 const remote=JSON.parse(await get('version.json'))
 assert.deepEqual(remote,manifest)
 assert.equal(digest(await get('')),manifest.sha256)
 console.log('Public site matches '+manifest.tag)
})().catch(e=>{console.error(e);process.exitCode=1})
