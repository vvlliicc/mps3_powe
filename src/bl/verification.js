// Drawing positions map service names to the scene. Their coordinates are estimates.
import {S,sample,parts,part,cyl,box,rod,tor,line,grid,alloy,chrome,black,plastic,steel,rubber,ivory,blue} from './kit.js'
import './service.js'
import checked from './verified.json'
import catalog from './oem.json'
import context from './review-links.json'
import {mazda} from './bodybook.js'
export {checked,catalog}
const add=(id,name,file='base')=>part(id,name,'Approximate placement. Use the linked drawing to identify the component.',file)
const bolt=(x,y,z,axis='y',r=.085)=>{
 cyl(steel,[x,y,z],r*1.45,.039,axis)
 cyl(alloy,[x,y,z],r,.135,axis,6)
}
add('fillerCap','Fuel filler cap')
cyl(black,[8.36,7.927,-26.486],.348,.195,'x')
tor(rubber,[8.44,7.927,-26.486],.327,.046,'x')
box(plastic,[8.501,7.927,-26.486],[.117,.13,.596],.034)
add('rollValve','Fuel tank rollover valve')
cyl(ivory,[3.72,4.04,-21.64],.271,.422)
cyl(black,[3.72,4.21,-21.64],.289,.096)
line(rubber,[[3.72,4.17,-21.64],[3.72,4.42,-21.86],[3.72,4.358,-22.42],[3.72,4.29,-23.48]],.069)
add('evapSnap','EVAP quick connector')
cyl(black,[3.72,4.31,-23.18],.108,.375,'z')
cyl(blue,[3.72,4.31,-23.08],.127,.067,'z')
add('canisterBL','EVAP charcoal canister','chassis')
box(black,[3.72,4.12,-24.04],[1.69,.84,1.21],.169)
for(const s of S)box(steel,[3.72+.5*s,4.12,-24.04],[.094,.868,1.24],.03)
add('evapFilter','EVAP air filter','chassis')
cyl(plastic,[2.43,4.14,-24.04],.269,.632,'x')
for(const d of [-.26,0,.26])tor(black,[2.43+d,4.14,-24.04],.27,.029,'x')
rod(rubber,[2.68,4.14,-24.04],[3.08,4.14,-24.04],.09)
add('interlock','Clutch starter interlock switch','cabin')
box(black,[4.854,4.1,-6.7],[.28,.26,.38],.042)
cyl(ivory,[4.854,4.1,-6.95],.075,.203,'z')
add('pedalNut','Clutch pedal mounting nuts','cabin')
for(const s of S)bolt(4.6+s*.203,5.15,-5.55,'z')
add('mount3','No. 3 engine mount')
// The outer bracket crosses above the accessory belt.
box(steel,[-4.521,5.927,.286],[1.366,.155,.44],.047)
rod(steel,[-3.87,5.927,.286],[-3.644,5.563,.286],.085)
cyl(steel,[-4.732,5.742,.286],.42,.572)
cyl(rubber,[-4.732,5.972,.286],.347,.325)
bolt(-4.732,6.074,.286,'y',.156)
add('timingCover','Timing chain cover')
box(alloy,[-3.572,5.071,.83],[.194,3.119,2.57],.081)
for(const s of S){
 cyl(alloy,[-3.59,6.342,.83+s*.758],.691,.244,'x')
 for(let j=0;j<5;j++)bolt(-3.71,3.68+j*.663,.83+1.16*s,'x')
 rod(steel,[-3.686,3.641,.83],[-3.686,6.19,.83+.882*s],.046)
}
add('oilSealHX','Oil cooler seal')
tor(rubber,[-1.751,3.3,2.729],.38,.044,'y')
add('radMount','Radiator mounting brackets')
for(const s of S){
 box(steel,[s*4.1,6.39,5.9],[.74,.104,.721],.04)
 cyl(rubber,[s*4.1,6.402,5.965],.242,.181)
 bolt(s*4.1,6.505,5.965)
}
const shields=[['Rear 1',-32.381,-29.475,4.824,3.397],['Rear 2',-29.447,-25.4,1.31,3.436],['Rear 3',-24.492,-19.12,.538,3.016],['Middle 1',-19.12,-13.7,1.22,3.11],['Middle 2',-13.68,-8.31,1.142,3.086],['Front',-8.29,-4.7,1.203,3.279]]
shields.forEach(([name,z0,z1,w,h],i)=>{
 add('shield'+(i+1),name+' exhaust heat shield','chassis')
 // Estimated tabs on the upper face of the subframe crossmembers.
 if(i===1)for(let s of S){
  box(steel,[.441*s,3.303,-29.047],[.172,.343,.171],.041)
  bolt(.441*s,3.465,-29.047)
 }
 if(i===2)for(let s of S){
  box(steel,[.313*s,2.943,-24.613],[.103,.119,.448],.036)
  bolt(.313*s,2.997,-24.464)
 }
 const panel=(u,v)=>[(2*u-1)*w,h-(i<2?.142:.48)*(2*u-1)**4+.03*Math.cos(v*54),z0+(z1-z0)*v]
 grid(alloy,11,56,panel)
 for(let u of [.06,.94]){
  line(steel,sample(28,v=>panel(u,v)),.022)
  for(const v of [.11,.89])bolt(...panel(u,v))
 }
})
add('slaveBolt','Clutch release cylinder mounting bolts')
for(let x of [2.89,3.48])bolt(x,4.56,2.1,'z')
add('cableRubber','Shift cable rubber bracket')
box(steel,[3.51,5.16,-1.587],[.811,.378,.157],.035)
for(let x of [3.32,3.695])tor(rubber,[x,5.16,-1.587],.132,.069)
add('loomBracket','Transmission harness bracket')
box(steel,[3.521,5.01,.117],[.608,.093,.297],.043)
bolt(3.699,5.079,.117)
tor(rubber,[3.341,5.201,.117],.128,.047)
for(const [id,title,s] of [['gearboxBoltTop','Upper',1],['gearboxBoltBase','Lower',-1]]){
 add(id,title+' transaxle mounting bolts')
 for(const q of S)bolt(1.603,3.39+s*1.548,.83+q*.839,'x',.118)
}
add('mount1','No. 1 engine mount')
rod(steel,[1.066,2.349,-.954],[1.52,2.67,-2.305],.208)
for(let [x,y,z] of [[1.066,2.349,-.954],[1.52,2.67,-2.305]]){
 cyl(steel,[x,y,z],.434,.556,'x')
 cyl(rubber,[x,y,z],.35,.64,'x')
 cyl(alloy,[x,y,z],.143,.711,'x')
}
add('subBracket','Front crossmember brackets','chassis')
for(const s of S){
 box(steel,[4.732*s,2.425,-2.718],[.807,.184,1.478],.08)
 for(const d of S)bolt(4.732*s,2.335,-2.718+d*.438)
}
add('jointShaft','Intermediate drive shaft')
cyl(steel,[-.24,3.015,-1.27],.178,4.758,'x')
cyl(steel,[-2.68,3.015,-1.27],.144,.329,'x',32)
for(const x of [-2.458,1.657])cyl(alloy,[x,3.015,-1.27],.268,x<0?.15:.222,'x')
add('batteryBracket','Battery tray support bracket')
// The two controls pass below the tray. Underside relief is estimated.
box(steel,[3.877,5.407,-1.698],[1.979,.135,.739],.053)
for(const x of [3.61,4.721])box(steel,[x,5.579,-1.684],[.336,.277,.61],.054)
for(const x of [3.037,4.717])box(steel,[x,5.226,-1.698],[.239,.29,.726],.039)
for(const s of S)bolt(3.877+.84*s,5.25,-1.698)
add('mount4','No. 4 engine mount rubber')
cyl(rubber,[4.871,4.824,.14],.487,.686)
tor(steel,[4.871,5.088,.14],.465,.058,'y')
bolt(4.871,5.207,.14,'y',.155)
add('mount4stay','No. 4 engine mount bracket')
box(alloy,[4.403,4.473,.14],[1.636,.212,.739],.067)
for(const s of S)bolt(3.733,4.605,.14+s*.209)
add('modeDoor','HVAC airflow mode linkage','cabin')
cyl(ivory,[.83,5.52,-7.19],.254,.111,'x')
rod(plastic,[.91,5.63,-7.21],[.91,5.168,-7.782],.054)
add('rearHeat','Rear footwell heater ducts','cabin')
for(const s of S){
 line(plastic,[[.57*s,4.94,-7.623],[.96*s,3.53,-8.631],[1.222*s,3.31,-11.6],[1.839*s,3.264,-15.73]],.217,19,false,8)
 box(black,[1.839*s,3.264,-15.73],[.952,.439,.553],.09)
}
add('filterCabin','Cabin air filter','cabin')
box(black,[-2.269,5.503,-7.18],[.41,1.963,1.971],.082)
for(let n=0;n<23;n++)box(ivory,[-2.471,4.654+.076*n,-7.18],[.109,.048,1.767],.015)
// Separate workshop procedures from the numbered location index.
// am3zzw00017068 locates the rear connector. The discharge lamp
// breakdown is am3zzw00017071, not the adjacent halogen drawing.
for(const id of ['tailL','tailR'])parts[id].doc=mazda+'esicont/srvc/html/id091800801000.html'
for(const id of ['lightL','lightR'])parts[id].doc=mazda+'esicont/srvc/html/id091800800700.html'
parts.roof.doc=mazda+'esicont/srvc/html/id098007739700.html'
for(const page of checked){
 page.url=mazda+'esicont/srvc/html/'+page.k+'.html'
 for(const entry of page.items)for(const id of entry.ids){
  const p=parts[id]
  ;(p.esi??=[]).push({title:page.name,fig:page.fig,n:entry.n,group:entry.group,url:page.url})
  p.search=[p.search||'',page.name,page.fig].join(' ')
 }
}
// A catalog record is only eligible for the exact, non-grouped drawing entry.
for(const sku of catalog){
 const row=checked.find(f=>f.fig===sku.fig)?.items.find(r=>r.n===sku.n)
 if(!row||row.group||row.digest!==sku.digest||!sku.ids.every(id=>row.ids.includes(id))||new Set(sku.urls.map(u=>new URL(u).hostname)).size<2)throw Error('Review catalog match '+sku.code)
 for(const id of sku.ids){
  const p=parts[id];p.oem=sku;p.search+=' '+sku.code+' '+sku.code.replaceAll('-','')
 }
}

// Provide an assembly section for groups lacking a dedicated reference.
// Never replace a part-specific source or infer a catalog number from it.
for(const [page,names] of Object.entries(context))for(const id of names.split(' ')){
 const p=parts[id]
 if(!p.doc&&!p.manual&&!p.esi?.length){
  // Two steering-column variants need vehicle equipment identification.
  if(id==='column'||id==='wheelSteer')continue
  p.manual=mazda+'esicont/srvc/html/id'+page+'.html'
  p.search=[p.search||'',page].join(' ')
 }
}
