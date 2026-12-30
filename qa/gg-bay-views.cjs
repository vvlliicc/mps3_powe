// Exercise the real view controller and assembled group IDs without WebGL.
// This covers selection and vehicle isolation, not pixel or pointer testing.
const assert=require('node:assert/strict'),path=require('node:path'),es=require('esbuild')
const {parts}=require('../check.cjs')
// Reconcile the search index, the article sample and the actual viewer IDs.
const review={}
Function('module',es.buildSync({entryPoints:['src/mps/workshop-review.js'],bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text)(review)
const {reviewData,matchingRows}=review.exports
const registers=JSON.parse(require('node:child_process').execFileSync('python3',['qa/registers.py','--bundle'],{encoding:'utf8',maxBuffer:4*1024*1024}))
const lists=reviewData({...registers,parts,mazda:'https://example.invalid/'})
for(const car of ['bk','bl','gg']){
 const expected=Object.keys(parts).filter(k=>(parts[k].vehicle||'bl')===car).sort()
 assert.deepEqual(lists[car].flatMap(r=>r.ids).sort(),expected)
 assert.equal(matchingRows(lists[car],'','caliperFR').length,1)
}
const sections={}
Function('module',es.buildSync({entryPoints:['src/bl/service-view.js'],bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text)(sections)
for(const hash of ['#assembly-pumpSender','#part-ckp']){
 for(const initial of [undefined,'car'])assert.equal(sections.exports.leftInspection(initial,'car',hash),false)
 assert.equal(sections.exports.leftInspection('record','assembly',hash),false)
 assert.equal(sections.exports.leftInspection('assembly','car',hash),true)
}
assert.equal(sections.exports.leftInspection('assembly','car','#review-new'),false)
for(const [id,p] of Object.entries(parts)){
 if(!p.serviceDetail&&!['ckp','alternator','starterMotor'].includes(id))continue
 const set=sections.exports.assemblyFor(id,parts)
 assert(set?.ids.includes(id)&&set.ids.length>1,'no assembly for '+id)
 assert(set.ids.every(k=>k===id||!parts[k].alternative),'option leakage in '+id)
}
for(const r of lists.fig.filter(r=>r.added&&r.status==='group')){
 assert(r.ids.every(id=>sections.exports.assemblyFor('alternator',parts).ids.includes(id)),r.ref+' missing in generator view')
}
const pcmView=sections.exports.assemblyFor('pcm',parts)
assert.deepEqual(pcmView.fit,['pcm'])
assert.equal(pcmView.ids.filter(id=>id.startsWith('wire_')).length,101)
assert(pcmView.ids.every(id=>!parts[id].vehicle&&(!id.startsWith('wire_')||parts[id].ends.includes('pcm'))))
assert(!pcmView.ids.includes('pcmBLGuard1')&&!pcmView.ids.includes('pcmBLGuard2'))
assert.deepEqual(pcmView.trace,pcmView.ids)
const tp=sections.exports.assemblyFor('throttle',parts)
assert.deepEqual(tp.fit,['throttle'])
assert.deepEqual(new Set(tp.trace),new Set(['throttle','tpSensor','pcm','tbWaterA','tbWaterB',...['2A','2B','2AJ','2AL','2AO','2AK','2X'].map(pin=>'wire_throttle_'+pin)]))
assert(tp.look[2]>0&&tp.trace.every(k=>tp.ids.includes(k))&&['waterRail','waterNeck'].every(k=>tp.ids.includes(k)),'show all six leads from harness side')
assert(parts.ckp.does.includes('0.5–1.5 mm'))
assert(['caliperRL','caliperRR'].every(k=>parts[k].does.includes('parking brake cable branch')))
for(const id of ['ps','psPressure','psReturn','washer','washPump','washFA','washRA','washJetR','washJetL','washJetRear']){
 const a=sections.exports.assemblyFor(id,parts)
 assert(a.ids.includes(id)&&a.fit.length&&a.fit.every(n=>a.ids.includes(n)))
 assert(a.ids.every(n=>parts[n]&&!parts[n].vehicle))
 if(id.startsWith('wash')){
  for(const key of ['washPump','washPlug','wire_sys11','wire_sysWashB'])assert(a.ids.includes(key))
  if(id==='washer')assert(['washJetRear','washJetL','washJetR'].every(n=>a.fit.includes(n)))
  if(id==='washPump')assert(['washRA','washFA'].every(n=>a.ids.includes(n)))
 }
}
const tank=sections.exports.assemblyFor('washer',parts,'tank')
assert.deepEqual(tank.fit,['washer','washStay','washSeal','washPump','washPlug'])
for(const id of ['ps','washFA','washRA','wire_sys11','wire_sysWashB'])assert(tank.ids.includes(id)&&!tank.fit.includes(id))
assert.equal(sections.exports.washerBranch('washPump','tank'),'')
for(const branch of ['front','rear','all','constructor',undefined]){
 const a=sections.exports.assemblyFor('washer',parts,branch)
 const front=branch!=='rear',rear=branch!=='front'
 for(const key of ['washFA','washFB','washFV','washFC','washFD','washJetL','washJetR'])assert.equal(a.fit.includes(key),front)
 for(const key of ['washRA','washRB','washRC','washRV','washRD','washJetRear'])assert.equal(a.fit.includes(key),rear)
 assert(a.ids.includes('washPump')&&a.ids.includes('washPlug'))
 assert.equal(sections.exports.washerBranch('ps',branch),'')
}
const missing=matchingRows(lists.fig,'open','')
assert.equal(missing.length,0)
const added=matchingRows(lists.fig,'added','')
assert.equal(lists.fig.length,477)
assert.equal(added.length,124)
assert.equal(added.filter(row=>row.status==='direct').length,122)
assert.equal(added.filter(row=>row.status==='group').length,2)
assert.equal(added.filter(r=>r.ids.includes('parkCable')).length,3)
assert.equal(matchingRows(lists.fig,'added','parking brake cable').filter(r=>r.source.includes('supplement')&&r.ids.includes('parkCable')).length,2)
assert.equal(matchingRows(lists.fig,'option','').length,4)
assert(matchingRows(lists.fig,'direct','am3zzw00007511').some(r=>r.ids.includes('brakeHoseRR')))
assert(matchingRows(lists.gg,'discrepancy','').every(r=>r.status==='discrepancy'))
console.log('Workshop review',Object.keys(registers.groups).length,'model groups,',lists.fig.length,'BL callouts,',missing.length,'unlinked drawing rows')
const js=es.buildSync({entryPoints:['src/mps/controls.js'],platform:'node',bundle:true,format:'cjs',
 alias:{three:path.resolve('src/lib/three.module.min.js')},write:false}).outputFiles[0].text
const library={}
Function('module',js)(library)
class Control{
 constructor(){this.style={setProperty(){}};this.dataset={};this.children=[];this.hidden=true}
 add(item){this.children.push(item)}
 append(item){this.add(item)}
 replaceChildren(...items){this.children=items;this.value=items[0]?.value??''}
 addEventListener(){}
 setAttribute(name,value){this[name]=value}
 querySelector(){return this.children.find(b=>b['aria-pressed']==='true')}
 querySelectorAll(){return []}
}
let resizeViews
global.ResizeObserver=class{constructor(fn){resizeViews=fn}observe(){}}
const nodes={}
global.document={getElementById:id=>nodes[id]??=new Control(),createElement:()=>new Control()}
global.Option=class{constructor(text,value){this.value=value;this.text=text}}
global.location={hash:''}
global.history={replaceState(a,b,url){location.hash=url}}
let call,opened
const viewer={modeBL(...args){call=args},moveCrank(){}}
const brakeLib={}
Function('module',es.buildSync({entryPoints:['src/mps/brake-view.js'],platform:'node',bundle:true,format:'cjs',write:false}).outputFiles[0].text)(brakeLib)
const {brakeUI,brakeColour}=brakeLib.exports
const ui={parts,get:()=>viewer,set:(...a)=>app.show(...a),openPart:id=>opened=id,closePart:()=>opened=null}
const zoom=document.getElementById('brakeZoom')
for(const key of ['route','dsc','wheel']){
 const control=document.getElementById(key==='wheel'?'atWheel':key)
 control.dataset.focus=key
 zoom.append(control)
}
const brakes=brakeUI(ui)
const app=library.exports.familyControls({...ui,brakes})
for(const car of ['bk','gg','bk']){
 app.show(car,'overview')
 const jump=nodes.vehicleView
 const choices=jump.children.flatMap(g=>g.children.map(o=>o.value))
 assert.deepEqual(choices.slice().sort(),nodes.familyViews.children.filter(b=>!b.hidden).map(b=>b.dataset.angle).sort())
 for(const key of ['wiring','fuel','pump','rearwire','cabin'])assert.equal(choices.includes(key),car==='gg')
 assert(choices.includes('boost')&&choices.includes('oil'))
 assert.equal(jump.value,'overview')
 jump.value='brakes'
 jump.onchange()
 assert.equal(location.hash,'#'+car+'-brakes')
 assert.equal(nodes.familyViews.querySelector().dataset.angle,'brakes')
 const strip=nodes.familyViews,active=strip.querySelector()
 Object.assign(active,{offsetWidth:60,offsetLeft:800})
 Object.assign(strip,{clientWidth:260,scrollWidth:1250,scrollLeft:0})
 resizeViews()
 assert.equal(strip.scrollLeft,700)
 assert.equal(strip.dataset.start,'false')
 assert.equal(strip.dataset.end,'false')
 strip.clientWidth=0
 app.show(car,'bay')
 assert.equal(jump.value,'bay')
}
for(const code of ['bk','gg','bl']){
 const p=code==='bl'?'':code+'_',unit=p?p+'dsc':'abs'
 if(p){
  app.show(code,'brakes')
  assert.equal(location.hash,'#'+code+'-brakes')
 }else brakes.start(code)
 const keys=nodes.brakeLines.children
 const verify=()=>{
  const [ids,fit,look,margin,trace]=call
  for(const id of ids)assert(parts[id]&&(parts[id].vehicle||'bl')===code,id)
  assert(fit.length&&trace.length&&[...fit,...trace].every(k=>ids.includes(k)))
  assert(look.every(Number.isFinite)&&margin>0&&margin<1)
 }
 verify()
 assert(!nodes.brakeView.hidden&&nodes.bayRoutes.hidden&&nodes.atWheel.disabled)
 assert.equal(new Set(call[4].map(brakeColour).filter(Boolean)).size,4)
 for(const [i,corner] of ['FL','FR','RL','RR'].entries()){
  keys[i+1].onclick()
  const pipe=p?p+'brakeLine'+corner:'brakePipe'+corner
  assert(!nodes.atWheel.disabled)
  verify()
  assert(call[4].includes(unit)&&call[4].includes(pipe)&&call[4].includes(p+'caliper'+corner))
  if(!p)assert(call[4].includes('brakeHose'+corner)&&call[4].includes('brakeClip'+corner))
  assert.deepEqual([...new Set(call[4].map(brakeColour).filter(Boolean))],[brakeColour(pipe)])
  nodes.brakeInspect.onclick()
  assert.equal(opened,pipe)
  nodes.dsc.onclick()
  verify()
  assert.deepEqual(call[1],[unit])
  nodes.brakeInspect.onclick()
  assert.equal(opened,unit)
  nodes.atWheel.onclick()
  verify()
  assert(call[0].every(k=>k.endsWith(corner)))
  nodes.brakeInspect.onclick()
  assert.equal(opened,p+'caliper'+corner)
  keys[0].onclick()
  verify()
  assert(nodes.atWheel.disabled&&nodes.route['aria-pressed']==='true')
 }
 if(p)app.leave()
 else brakes.stop()
 assert(nodes.brakeView.hidden)
}
console.log('Brake controls · 3 cars × 4 wheels, isolated pipe, DSC and caliper views')
let routeChecks=0
for(const [car,k,count] of [['bk','boost',3],['gg','boost',3],['gg','oil',2],['bk','oil',2],['gg','fuel',16],['gg','rearwire',10],['gg','wiring',23],['gg','hvac',11],['bk','hvac',5],['bk','hydraulics',10],['gg','hydraulics',11]]){
 app.show(car,k)
 assert.equal(location.hash,'#'+car+'-'+k)
 const {routeChoice,routeInspect,bayRoutes}=nodes
 assert(!bayRoutes.hidden&&routeInspect.hidden)
 assert(!call[0].includes(car+'_hood')&&call[0].every(id=>parts[id].vehicle===car&&!parts[id].sectionOnly))
 if(k==='wiring')assert(!call[0].includes('gg_relayLid'))
 if(k==='fuel'){
  assert.equal(call[4],null)
  for(const key of ['tank','canister','bcm','subSender','relay','pumpHP'])assert(call[0].includes('gg_'+key))
 }else if(k==='hydraulics'){
  assert.equal(call[4],null)
  for(const id of ['brakePipe1','brakePipe2','brakeLineFL','brakeLineFR','brakeLineRL','brakeLineRR','psReturn','servoLine'])assert(routeChoice.children.some(o=>o.value===car+'_'+id))
 }else assert(call[4].length>=count)
 assert.equal(routeChoice.children.length,count+1)
 for(const {value} of routeChoice.children.slice(1)){
  assert(parts[value].connects.length===2)
  routeChoice.value=value
  routeChoice.onchange()
  const route=parts[value].key
  assert.equal(location.hash,'#'+car+'-'+k+'-'+route)
  const fromPicker=call
  app.show(car,k,route)
  assert.equal(routeChoice.value,value)
  assert.deepEqual(call,fromPicker,'Restoring a route must restore both endpoints and camera')
  routeChecks++
  if(k==='oil'){
   assert(call[2][2]>0,'Both oil lines must be viewed from the block side')
   assert(value.endsWith('Feed')?call[2][1]>0:call[2][1]<0,'Approach the selected flange from its visible side')
  }
  assert.deepEqual(call[1],[value])
  const hosts=parts[value].connects.map(name=>car+'_'+name)
  assert(hosts.every(host=>call[0].includes(host)))
  const visibleHosts=k==='oil'?hosts.filter(host=>host!==car+'_block'):hosts
  assert.deepEqual(call[4],[value,...visibleHosts])
  if(k==='oil'){
   assert(!call[4].includes(car+'_block')&&call[4].includes(car+'_snail'),'The block masks the turbo oil ports')
   assert(nodes.routeNote.textContent.includes('cylinder block'),'Missing block end label')
  }
  assert(call[4].every(id=>call[0].includes(id)))
  assert(!routeInspect.hidden)
  routeInspect.onclick()
  assert.equal(opened,value)
 }
 assert(routeChoice.children.slice(1).every(({value})=>value.startsWith(car+'_')))
 routeChoice.value=''
 routeChoice.onchange()
 assert.equal(location.hash,'#'+car+'-'+k)
 app.show(car,k,'constructor')
 assert.equal(routeChoice.value,'')
 assert(routeInspect.hidden)
 assert.equal(location.hash,'#'+car+'-'+k)
}
app.show('bk','hydraulics','wgSource')
assert.equal(nodes.routeChoice.value,'')
assert.equal(location.hash,'#bk-hydraulics')
console.log('Route links',routeChecks,'dropdown and direct views match, invalid branches reset')
for(const car of ['bk','gg']){
 app.show(car,'washer')
 const keys=car==='bk'?['bk_washer','bk_washerFront','bk_washerRear']:['gg_washer']
 assert.deepEqual(call[0],keys)
 assert(keys.every(key=>parts[key].vehicle===car&&library.exports.inspectionView(parts[key])==='washer'))
 assert.equal(location.hash,'#'+car+'-washer')
}
app.show('gg','pump')
assert.deepEqual(call[0].sort(),['gg_mainSender','gg_pumpCap','gg_pumpModule','gg_pumpMotor','gg_pumpRegulator'])
app.show('gg','cabin')
for(const k of ['seatFrameL','seatCushion','seatCatchR','blower','heaterCore','acValve'])assert(call[0].includes('gg_'+k))
assert(!call[0].includes('gg_roof'))
app.show('bk','wiring')
assert(nodes.bayRoutes.hidden&&call[0].includes('bk_hood')&&!call[4])
assert(call[0].every(id=>parts[id].vehicle==='bk'))
app.show('gg','cooling')
for(const id of ['transferCooler','snail','transferPipe','transferTurbo','transferWater','oilFilter','oilCooler','oilThermo','oilWater','egr','egrWater'])assert(call[0].includes('gg_'+id))
app.show('bk','cooling')
for(const id of ['reservoirBleed','reservoirReturn','rad','oilAdapter','oilFilter','oilCooler','oilCoolerWater','oilCoolerPipe','egr','turboEgr','turboWater','turboPipe'])assert(call[0].includes('bk_'+id))
const egr=parts.gg_egrLead
assert.equal(egr.connector,'0140-316')
assert.deepEqual(egr.cavityRows,[['R/G','W','P'],['Y','W','GY']])
assert.deepEqual(egr.controlRows,[['4D','supply','4G'],['4M','supply','4J']])
for(const code of ['bk','gg']){
 app.show(code,'bay')
 const [assembled,,look]=call
 assert(assembled.includes(code+'_icCover')&&!assembled.includes(code+'_hood'))
 app.show(code,'shroud')
 assert.equal(call[6],code)
 assert.deepEqual(call[2],look)
 assert.deepEqual(call[0],assembled.filter(k=>k!==code+'_icCover'))
 assert(call[1].includes(code+'_cooler'))
 for(const key of ['cooler','cold','boost','dipstick','filler','airbox'])assert(call[0].includes(code+'_'+key))
}
app.show('gg','bay')
assert.equal(call[6],'gg')
for(const id of ['dsc','washer','expansion','fillerNeck','rhMount','batteryBar','maf','acLow','injectorSpine','throttleLead'])assert(call[0].includes('gg_'+id))
app.show('gg','core')
assert(!call[0].includes('gg_maf')&&!call[0].includes('gg_icCover'))
console.log('Gen 1 controls · GG bay wiring, 11 GG and 5 BK HVAC lines, fuel, boost, oil and cabin, hydraulics, cooling circuits and vehicle isolation')

// A hash change goes through the BL home screen. If the new preset is
// applied too late, the camera reads a hidden dock as zero height. The dock
// can end the frame at the same size and never fire a resize notification.
const panel={}
Function('module',es.buildSync({
 stdin:{contents:"import './src/js/car.js';export {initBL} from './src/bl/panel.js'",resolveDir:process.cwd()},
 platform:'node',bundle:true,format:'cjs',
 alias:{three:path.resolve('src/lib/three.module.min.js')},write:false}).outputFiles[0].text)(panel)
global.document.body=new Control()
Object.assign(viewer,{
 isHidden:()=>false,showAll(){},stripBody(){},raiseHood(){},overview(){},
 modeBL(...args){
  if(!args[6])return
  assert.equal(document.body.dataset.preset,args[6],'dock hidden during '+args[6]+' camera fit')
  call=args
 }
})
const garage=panel.exports.initBL({...ui,bodyButtons(){}})
for(const car of ['bk','gg','bk']){
 garage.clear()
 assert.equal(document.body.dataset.preset,'car')
 garage.set(car,'bay')
 assert.equal(call[6],car)
 assert(call[0].includes(car+'_icCover'))
 garage.set(car,'shroud')
 assert(!call[0].includes(car+'_icCover'))
 assert.equal(location.hash,'#'+car+'-shroud')
}
console.log('Gen 1 deep links · dock visible before camera fit')
