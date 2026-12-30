// Exercise the real view controller and assembled group IDs without WebGL.
// This covers selection and vehicle isolation, not pixel or pointer testing.
const assert=require('node:assert/strict'),path=require('node:path'),es=require('esbuild')
const {parts}=require('../check.cjs')
const js=es.buildSync({entryPoints:['src/mps/controls.js'],platform:'node',bundle:true,format:'cjs',
 alias:{three:path.resolve('src/lib/three.module.min.js')},write:false}).outputFiles[0].text
const library={}
Function('module',js)(library)
class Control{
 constructor(){this.dataset={};this.children=[];this.hidden=true}
 add(item){this.children.push(item)}
 append(item){this.add(item)}
 replaceChildren(item){this.children=[item];this.value=item.value}
 addEventListener(){}
 setAttribute(name,value){this[name]=value}
 querySelector(){return this.children.find(b=>b['aria-pressed']==='true')}
}
const nodes={}
global.document={getElementById:id=>nodes[id]??=new Control(),createElement:()=>new Control()}
global.Option=class{constructor(text,value){this.value=value;this.text=text}}
global.location={hash:''}
global.history={replaceState(a,b,url){location.hash=url}}
let call,opened
const viewer={modeBL(...args){call=args},moveCrank(){}}
const app=library.exports.familyControls({parts,get:()=>viewer,set:(...a)=>app.show(...a),openPart:id=>opened=id})
for(const [car,k,count] of [['gg','wiring',14],['gg','hvac',5],['bk','hvac',5],['bk','hydraulics',6],['gg','hydraulics',5]]){
 app.show(car,k)
 assert.equal(location.hash,'#'+car+'-'+k)
 const {routeChoice,routeInspect,bayRoutes}=nodes
 assert(!bayRoutes.hidden&&routeInspect.hidden)
 assert(!call[0].includes(car+'_hood')&&call[0].every(id=>parts[id].vehicle===car&&!parts[id].sectionOnly))
 if(k==='hydraulics'){
  assert.equal(call[4],null)
  for(const id of ['brakePipe1','brakePipe2','psReturn','servoLine'])assert(routeChoice.children.some(o=>o.value===car+'_'+id))
 }else assert(call[4].length>=count)
 assert.equal(routeChoice.children.length,count+1)
 for(const {value} of routeChoice.children.slice(1)){
  assert(parts[value].connects.length===2)
  routeChoice.value=value
  routeChoice.onchange()
  assert.deepEqual(call[1],[value])
  assert.deepEqual(call[4],[value,...parts[value].connects.map(name=>car+'_'+name)])
  assert(call[4].every(id=>call[0].includes(id)))
  assert(!routeInspect.hidden)
  routeInspect.onclick()
  assert.equal(opened,value)
 }
 assert(routeChoice.children.slice(1).every(({value})=>value.startsWith(car+'_')))
}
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
app.show('gg','bay')
assert.equal(call[6],'gg')
for(const id of ['dsc','washer','expansion','fillerNeck','rhMount','batteryBar','maf','acLow','injectorSpine','throttleLead'])assert(call[0].includes('gg_'+id))
app.show('gg','core')
assert(!call[0].includes('gg_maf')&&!call[0].includes('gg_icCover'))
console.log('Gen 1 controls · GG bay wiring, 5 HVAC lines per model, hydraulics, cooling circuits and vehicle isolation')
