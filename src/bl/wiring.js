import {washerPins} from './washer.js'
import {rearSocket,lampConnector} from './rear-loom.js'
import {mazda} from './bodybook.js'
import {sillToGate} from './hatch-route.js'
import {headlampFeed,headlampBends,headlampPlug} from './headlamp.js'
import {paintCodes,mapColor,pcmFace,pcmVariant} from './ewd.js'
import {pcmSeat,pcmExit} from './pcm-exit.js'
import {terminals} from './contacts.js'
import {T,S,pi,tau,sin,cos,mix,V,sample,mat,black,plastic,alloy,steel,red,amber,ivory,parts,part,box,cyl,rod,tor,line} from './kit.js'
import pcm from './pcm.json'
import {throttleLeg} from './throttle-loom.js'
import catalog from './catalog.json'
export const colors={Y:['yellow','#ffbf18'],B:['blue','#33bfff'],R:['red','#fa5653'],G:['green','#46d986'],P:['purple','#c183ff'],W:['white','#f0f8ff'],O:['orange','#ff8625'],M:['turquoise','#11dac3']},circuits={}
for(let [k,[n,h]] of Object.entries(paintCodes))colors['em'+k]=[k+' · '+n,h]
const wireM=Object.fromEntries(Object.entries(colors).map(([c,[n,h]])=>[c,mat(h,.16,.34,{emissive:h,emissiveIntensity:.38})]))
const connector=mat(0x24272a,.15,.53),lock=mat(0xb2aaa0,.4,.42)
const at={starter:[5.65,7.07,1.58],pumpRelay:[6.16,7.07,1.58],pumpSpeed:[6.64,7.07,1.58],ac:[5.65,7.07,2.26],mainRelay:[6.16,7.07,2.26],injectorRelay:[6.64,7.07,2.26],
clutch:[4.854,4.85,-6.314],app:[2.956,4.09,-6.35],brake:[3.917,5.013,-6.297],cruise:[4.885,7.942,-9.533],can:[4.828,5.726,-7.701],ignition:[3.149,7.482,-8.651],maf:[3.614,6.852,3.132],tank:[-2.018,4.043,-21.185],cv:[-3.018,3.418,-24.252],neutral:[3.858,5.436,-.18],fan:[2.656,6.038,5.318],alternator:[-3.094,4.148,-1.209],ground:[5.235,4.086,-2.028],battery:[3.79,7.512,.011],throttle:[1.471,3.777,4.366],af:[-1.911,4.381,-3.274],o2:[.053,2.315,-7.263],hpfp:[2.319,7.384,.222],rail:[1.947,5.981,2.934],map:[.177,4.841,3.941],ocv:[-3.577,6.74,1.082],cmp:[1.52,7.134,-.378],knock:[-.776,4.555,2.659],ckp:[-3.747,2.998,-.257],wastegate:[.424,5.709,-2.995],purge:[1.711,6.87,2.232],swirlSwitch:[-2.676,4.575,3.898],ect1:[1.46,6.483,1.632],egr:[1.736,5.816,-1.497],ect2:[-4.191,2.724,5.479],ectGround:[1.443,5.643,.91],swirl:[-1.753,5.472,3.632]}
for(let i=1;i<5;i++){at['coil'+i]=[-2.54+(i-1)*1.041,7.284,1.488];at['inj'+i]=[-2.54+(i-1)*1.041,6.275,2.881]}
const hop=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z]
const warn='Harness color and routing in 3D are approximate. Numbers refer to PCM. Check the connector against the factory diagram.'
const appear=(id,p)=>{
 if(['app','brake','clutch'].includes(id)){
  if(id==='clutch'){
   cyl(steel,hop(p,0,.109,-.131),.069,.239,'y',6)
   box(black,hop(p,0,.243,-.131),[.191,.209,.191],.031)
   part('clutchPlug','Clutch pedal position switch connector','LHD. Housing and keying estimated.','cabin')
   box(connector,hop(p,0,.377,-.131),[.207,.144,.187],.021)
   box(lock,hop(p,-.114,.364,-.131),[.044,.094,.122],.011)
   part('clutchPedal','Clutch pedal assembly','Pedal, pivot and master cylinder pushrod joint.','cabin')
   cyl(steel,p,.125,.346,'x')
  }
  if(id==='brake'){
   // The switch is above the pedal. Keep its plug off the clevis pin.
   cyl(steel,hop(p,0,.062,0),.063,.19,'y',6)
   box(plastic,hop(p,0,.204,0),[.181,.173,.206],.025)
  }
  rod(steel,p,hop(p,-.038,-.882,-.77),.087)
  box(black,hop(p,-.038,-.991,-.818),[id==='app'?.506:.647,id==='app'?.921:.542,.214],.072,[-.39,0,0])
 }else if(['starter','ac','injectorRelay','pumpRelay','pumpSpeed','mainRelay'].includes(id)){
  box(plastic,hop(p,0,-.225,0),[.425,.642,.474],.036);box(amber,hop(p,0,.112,0),[.349,.052,.355],.023)
 }else if(id==='ckp'){
   // am3zzw00011801 / 11803. The tip faces the pulse wheel. The
   // twin mounting lugs sit behind the pulley on the engine side.
   parts[id].doc=mazda+'esicont/srvc/html/id0140e5800600.html'
   const polar=(d,a=1.917,x=-3.747)=>[x,3.39+d*cos(a),.83-d*sin(a)]
   rod(steel,polar(.719),polar(.859),.049)
   rod(black,polar(.838),polar(1.142),.093)
   box(plastic,p,[.133,.172,.16],.02,[-.346,0,0])
   for(const k of S){
    const a=1.917+.212*k
    rod(alloy,polar(.911),polar(1.044,a),.046)
    cyl(alloy,polar(1.044,a),.087,.064,'x')
    cyl(steel,polar(1.044,a,-3.626),.037,.34,'x')
    cyl(steel,polar(1.044,a,-3.793),.058,.049,'x',6)
    cyl(alloy,polar(1.044,a,-3.535),.063,.245,'x')
    rod(alloy,polar(1.044,a,-3.54),[-3.541,3.565,-.14],.058)
   }
 }else if(id==='wastegate'){
   box(black,p,[.326,.225,.364],.043)
   cyl(steel,hop(p,0,-.247,.019),.17,.318)
   cyl(plastic,hop(p,0,-.426,.019),.195,.119)
   tor(alloy,hop(p,0,-.179,.019),.171,.022,'y')
   for(let s of S)rod(steel,hop(p,.098,-.39,.018),hop(p,.37,-.39,.153*s),.06)
 }else if(id==='can'){box(connector,p,[.832,.496,.385],.088);for(let i=0;i<8;i++)for(let j of S)box(alloy,hop(p,-.308+i*.088,j*.082,-.197),[.036,.049,.052])}
 else{cyl(steel,hop(p,0,-.223,0),.151,.303,'y',6);box(black,p,[.363,.356,.376],.052);box(alloy,hop(p,0,.159,0),[.221,.051,.235],.021)}
}
export const strands={}
const socket=mat(0xdbd9c8,.155,.401),boot=mat(0x18191d,.058,.499),tab=mat(0x8d9192,.479,.373)
const lampPlug=mat(0x55585b,.15,.46,{name:'Headlamp harness plug'})
function finishBranch(pts,id){
 let path=new T.CatmullRomCurve3(pts.map(V),false,'catmullrom',.43)
 const size=path.getLength()
 function collar(t,r,width,m){
  let p=path.getPointAt(t),d=path.getTangentAt(t)
  rod(m,p.clone().addScaledVector(d,-width/2).toArray(),p.clone().addScaledVector(d,width/2).toArray(),r,12)
 }
 for(let f of [.19,.267,.343])collar(1-f/size,.082,.059,boot)
 collar(1-.484/size,.063,.192,boot)
 if(size>4){
   for(const k of [0.19,.616,.872])collar(k,.067,k===.616?.211:.127,boot)
   collar(.621,.074,.057,tab)
 }
 const e=pts.at(-1)
 if(id==='sys19'||id==='sys27'){
  // EWD 0918-1 is a circuit reference, not a terminal-face drawing.
  box(lampPlug,hop(e,0,0,-.014),[.234,.176,.231],.018)
  box(boot,hop(e,0,0,-.131),[.202,.149,.057],.015)
  box(tab,hop(e,0,.097,-.031),[.103,.036,.102],.009)
  return
 }
 if(id==='sys5'){
  // Combined jacket at the inboard face. The two EHPAS connectors
  // require a separate circuit review.
  box(boot,e,[.119,.16,.175],.024)
  box(tab,hop(e,.021,.076,0),[.072,.044,.11],.011)
  return
 }
 if(id==='sys7'){
  cyl(boot,e,.055,.086,'x',12)
  return
 }
 if(id==='sys2'){
  // 0119-201B is a single S terminal on the magnetic switch.
  box(socket,e,[.14,.095,.126],.018)
  box(boot,hop(e,0,.023,.061),[.126,.092,.053],.015)
  box(tab,hop(e,0,.051,-.012),[.069,.027,.058],.007)
  return
 }
 if(id==='sys12'){
  // Short vertical plug in the narrow gap behind the closed liftgate.
  box(connector,e,[.255,.213,.163],.026)
  box(boot,hop(e,0,.146,.013),[.212,.134,.113],.022)
  box(tab,hop(e,0,.053,.083),[.125,.067,.019],.008)
  return
 }
 box(socket,e,[.311,.238,.344],.036)
 box(boot,hop(e,0,.006,.131),[.327,.218,.064],.019)
 box(tab,hop(e,0,.129,-.031),[.162,.058,.167],.011)
 for(let dx of [-.058,.058])box(socket,hop(e,dx,.013,.176),[.067,.058,.029],.004)
}
// Both grey PCM housings already exist in the BL mesh. Populate one
// ferrule and one seal for each drawn circuit position. Shared paths
// such as 2X branch out of the same termination.
part('pcm')
const passages={front:0,rear:0,dash:0}
// A section of each bundle passes around the side of the controller.
// The forward run goes through the loop of bracket #10, not its rim.
function passThrough(bank){
 const n=passages[bank]++
 const u=(n%7-3)*.0207,v=(Math.floor(n/7)-3.5)*.0207
 const x=2.89+u,y=7.09+v
 if(bank==='front')return [[2.916+u*.73,7.434+v,-.132],[x,7.24+v,-.101],[x,y+.026,-.017],[x,y,.151],[x-.01,y,.383],[x,y,.53]]
 if(bank==='dash')return [[2.921+u,7.367+v,-1.437],[x,7.025+v,-1.728]]
 return [[2.921+u,7.411+v,-.316],[x,7.222+v,-.58],[x,7.06+v,-.921]]
}
const assigned=new Set(pcm.nodes.flatMap(node=>node.pins))
for(const [pin,index] of Object.entries(pcmFace)){
 const point=pcmSeat(index)
 const filled=assigned.has(pin)
 cyl(boot,hop(point,0,.043,0),.014,.041,'y',10)
 if(filled)cyl(pcmVariant(pin)?amber:tab,hop(point,0,.061,0),.011,.016,'y',10)
}
function harness(id,title,a,b,paths,hues,desc){
 let w='wire_'+id
 part(w,title,desc,'electro',{colors:hues,ends:[a,b==='alternator'?'genBLRegulator':b]})
 strands[w]=paths[0]
 const body=id.startsWith('sys')
 if(b==='washPlug'||b==='tailL'||b==='tailR'){
  line(wireM[hues[0]],paths[0],.015,paths[0].length*8,false,9)
  return w
 }
 if(b==='throttle'){
  const leg=paths[0],end=leg.at(-1)
  line(wireM[hues[0]],leg,.0095,leg.length*9,false,8)
  // The throttle body already carries a single keyed six-place receptacle.
  // Model individual contacts and seals instead of six overlapping housings.
  if(!id.endsWith('_2X')){
   cyl(alloy,hop(end,0,0,.019),.014,.057,'z',12)
   cyl(boot,hop(end,0,0,.066),.02,.061,'z',12)
   tor(socket,hop(end,0,0,.085),.016,.005,'z',12)
  }
  return w
 }
 paths.forEach((p,i)=>{line(wireM[hues[i%hues.length]],p,body?.037:b==='alternator'?.015:.0095,Math.max(16,p.length*(body?7:9)),false,body?9:8)})
 if(body){finishBranch(paths[0],id);return w}
 if(id.endsWith('_2X'))return w
 if(b==='alternator'){
  // 0117-101B has three cavities with an unused position, R and W.
  const e=paths[0].at(-1)
  if(id.endsWith('_1AW')){
   box(black,hop(e,.035,0,0),[.107,.097,.189],.016)
   cyl(boot,hop(e,.089,0,-.061),.023,.012,'x',12)
   box(lock,hop(e,.039,.053,.032),[.069,.023,.061],.007)
  }
  cyl(boot,hop(e,.082,0,0),.031,.065,'x',12)
  return w
 }
 // Keep the latch on the pedal side of the firewall.
 if(id==='brake_1AB'){
  const e=paths[0].at(-1)
  box(connector,hop(e,.024,.027,0),[.183,.113,.159],.016)
  box(lock,hop(e,.024,.04,-.087),[.089,.056,.027])
  return w
 }
 if(id==='ckp_2W'){
  const e=paths[0].at(-1)
  box(connector,e,[.193,.187,.185],.026,[-.346,0,0])
  box(lock,hop(e,0,.089,-.044),[.121,.031,.084],.011,[-.346,0,0])
  return w
 }
 const e=paths[0].at(-1)
 box(connector,e,[.272,.23,.358],.039);box(lock,hop(e,0,.116,0),[.178,.028,.13])
 return w
}
export const table=pcm.source
for(const [index,n] of pcm.nodes.entries()){
 let id=n.id,p=id==='ground'?[-.641,6.777,-.69]:at[id],has=!!parts[id]
 if(!p)throw Error(id)
 if(!has){part(id,n.title,'Estimated location.','base',{area:['app','can','brake','clutch','cruise','ignition'].includes(id)?'cabin':'bay'});appear(id,at[id])}
 let label=n.pins.join(' · '),sub=parts[id]
 sub.pins=n.pins;sub.search=n.search+' '+label+' '+id;sub.manual=table
 const isRear=p[2]<-12,cab=p[2]<-5.92&&!isRear,low=p[1]<4
 const palette=Object.keys(colors).slice(0,8),hues=n.pins.map((key,j)=>mapColor[key]?'em'+mapColor[key]:palette[(index+j)%palette.length])
 const routes=n.pins.map((pin,j)=>{
   let v=(index%8)*.045+.054*j,k=(Math.floor(index/8)-3)*.059
   const pos=pcmFace[pin]
   const exit=pcmExit(pos)
   let path=isRear?[[3.014+k,6.936,-2.874],[4.648+k,6.157,-4.617],[6.25+k,3.189,-7.954],[6.55+k,2.718,-14.924],[6.469+k,2.806,-18.974],[4.23+k,3.989,-20.052],[-1.204+k,4.286,-20.605]]:
    cab?[[2.755+k,6.689,-2.992],[3.356+k,6.457,-4.517],[3.765+k,6.312,-5.669],hop(p,.288,.348,.458)]:
    p[0]>3.26?[[3.277,7.043+.22*v,1.017+k],[4.149,6.983,1.085+k],hop(p,-.294,.106,.231)]:
    p[2]<-.4?[[2.051+k,6.729,-1.48],[1.244+k,6.477,-2.38-v],hop(p,.296,.638,-.317)]:
    p[2]>2.01||low?[[2.451+k,7.036,1.956+v],[2.146+k,6.972,3.293+v],[mix(p[0],1.86,.34),6.766+k,(id==='ect2'?4.471:3.918)+v],...(id==='ect2'?[[-3.932,6.419,5.017],[-4.01,5.142,5.147]]:[]),hop(p,.237,.424,.26)]:
    [[2.098+k,7.007,1.512+v],[mix(p[0],1.984,.47),7.163+k,1.894+v],hop(p,.127,.166,.278)]
   // EWD 0117-1, 2.3 DISI. The control pair returns to the regulator
   // along the engine loom. The control points are schematic.
   if(id==='alternator'){
    const q=.054*j
    return [...exit,[2.972,7.469,-1.603+q],[2.966,7.342,-1.38+q],
     [2.879+q,7.112,-1.154+q],[2.873+q,6.904,-.857+q],[2.837+q,7.102,-.474+q],[2.702+q,7.02,-.074+q],
     [2.647+q,6.893,.454+q],[2.577,6.807,.705+q],[2.417,6.616,.793+q],
     [2.398,6.127,.834+q],[2.298,5.897,.566+q],[2.151,5.698,.292+q],[1.928,5.702,.014+q],
     [1.774,5.43,-.376+q],[1.664,5.06,-.824+q],[1.279,5.142,-.953+q],[1.007,4.679,-1.119+q],
     [.429,4.344+q,-1.114],[-.63,4.371+q,-1.141],[-1.419,4.34+q,-1.142],[-2.373,4.235+q,-1.141],
     [-2.791,4.103+q,-1.162],[-2.938,4.147,-1.208+q],hop(p,0,0,.064*j)]
   }
   if(id==='throttle')return throttleLeg(pin,pos,p)
   if(pin==='2X')return exit
   const bank=isRear||cab?'dash':p[2]<-.4||id==='o2'||id==='ground'?'rear':'front'
   const channel=passThrough(bank)
   // O2 runs down the firewall, clear of the shifter cables.
   if(id==='o2')return [...exit,...channel,[2.349+k,6.729,-2.632],[.514+k,4.883,-4.054],[.401+k,3.926,-5.878],hop(p,.166,.424,.26),hop(p,.046*j,0,0)]
   if(id==='ground')return [...exit,...channel,[2.266+k,7.042,-1.772],[1.338+k,6.825,-2.289],[.295+k,6.705,-1.645],p]
   if(id==='rail')return [...exit,...channel,[2.594+j*.042,7.018,1.827],[2.48+j*.042,6.93,3.19],[2.32+j*.042,6.72,3.926],[2.241+j*.04,6.519,3.734],[2.189+j*.034,6.375,3.351],hop(p,.046*j,0,0)]
   if(id==='brake')return [...exit,...channel,
    [2.89,6.753,-2.132],[2.953,6.315,-2.526],[3.324,5.967,-2.655],[3.875,5.697,-2.714],
    [4.283,5.662,-2.888],[4.418,5.838,-3.396],[4.713,5.706,-4.364],[5.009,5.593,-5.062],
    [5.229,5.607,-5.674],[4.363,5.746,-6.102],[4.206,5.886,-6.181],[3.927,5.562,-6.204],hop(p,0,.271,0)]
   // Cross the rail above the end injector before dropping to the crank sensor.
   if(id==='ckp')return [...exit,...channel,[2.931,7.092,1.412],[3.142,7.367,3.068],[2.643,7.465,4.219],[.112,7.213,4.66],[-1.81,6.878,4.64],[-2.961,6.431,3.794],[-3.388,5.972,3.424],[-3.993,5.186,3.244],[-4.197,4.499,2.842],[-4.358,4.074,1.786],[-4.376,3.986,1.529],[-4.513,3.832,1.425],[-4.55,3.511,.421],[-4.444,3.069,-.385],hop(p,-.396,-.103,-.229),hop(p,0,-.037,-.074)]
   return [...exit,...channel,...path,hop(p,.046*j,0,0)]
 })
 // EWD 0140-7. 2X is the common screen drain. Terminate the screen on
 // the signal jacket just before the plug, never at a spare sensor pin.
 const drain=n.pins.indexOf('2X')
 if(drain>=0&&id!=='throttle'){
  const pair={cmp:'2S',ckp:'2W',knock:'2U',af:'2AD'}[id]
  // The common drain must seat on the connector itself. Its previous
  // x coordinate touched only the removable PCM guard.
  const signal=routes[n.pins.indexOf(pair)],exit=pcmExit(pcmFace['2X'])
  routes[drain]=[...exit,...signal.slice(exit.length,-2).map(p=>hop(p,0,.028,0)),hop(signal.at(-2),0,.011,0)]
 }
 let links=n.pins.map((pin,j)=>{
   if(!terminals[pin])throw Error(pin)
   let w=harness(id+'_'+pin,'PCM '+pin+' · '+n.title,'pcm',id==='ground'?'gndG07':id,[routes[j]],[hues[j]],terminals[pin]+'. '+warn)
   parts[w].manual=table;parts[w].search=pin+' '+terminals[pin]
   return w
 })
 let sheet= ['coil','inj','swirl','map','wastegate'].some(k=>id.startsWith(k))?3:['hpfp','rail','cmp','ckp','knock','o2','af','throttle'].includes(id)?2:['app','brake','pumpRelay','pumpSpeed','cv'].includes(id)?1:['clutch','neutral','maf','ect1','tank'].includes(id)?0:null
 circuits[id]={name:n.title,system:n.category,does:'PCM '+label+'. '+warn,look:isRear?[.65,1,.5]:[.4,1,.63],legs:[{path:[{node:'pcm',note:label},...links.map((node,j)=>({node,name:n.pins[j]+' · '+terminals[n.pins[j]]})),{node:id==='alternator'?'genBLRegulator':id,note:n.search}]}],pins:n.pins,links,manual:table,sheet:sheet===null?null:catalog.sheets[sheet],search:sub.search}
}
const bodyWarn='Components of the same system. Simplified route, intermediate connectors and grounds omitted. Varies by equipment.'
const dots={fusebox:[5.95,6.416,1.71],bcm:[5.496,6.47,-7.129],cluster:[3.82,7.873,-7.748],abs:[4.962,6.571,-3.551],ps:[-4.622,4.331,3.645],pcm:[3.23,7.309,-.722],starterMotor:[2.221,5.603,2.636],fuelpump:[-3.412,4.614,-21.108],wipers:[2.898,8.83,-4.796],backWindow:[5.534,10.621,-32.448],hatch:[0,5.879,-34.181],washer:washerPins[1],blower:[-4.517,5.756,-6.827],horn:[-3.035,4.861,6.952],audio:[0,6.662,-7.941],lamp:[0,13.322,-11.924],acComp:[-3.265,3.037,2.802],...at}
for(let [id,n] of Object.entries({bcm:'Body control module · BCM',blower:'Blower motor',horn:'Horn',audio:'Head unit',lamp:'Front map light'})){
 let p=dots[id];part(id,n,bodyWarn,id==='lamp'?'body':id==='horn'?'base':'cabin')
 if(id==='horn'||id==='blower')cyl(black,p,id==='horn'?.511:1.013,.62,'z');else box(id==='lamp'?ivory:plastic,p,id==='lamp'?[1.272,.132,.48]:[1.78,1.003,.852],.064)
}
// Draw the harness connectors on the outside of the module cases.
dots.blower=[-4.517,5.756,-6.511]
dots.audio=[0,6.662,-7.519]
dots.bcm=[5.496,6.47,-6.631]
part('bcm')
box(connector,[5.496,6.47,-6.691],[1.409,.502,.134],.033)
part('abs')
// The LHD DSC loom plugs into the inboard edge of the controller.
// Its former rear-facing socket intersected the strut tower.
box(connector,[5.046,6.445,-3.548],[.186,.898,.284],.041)
for(let i=0;i<4;i++)box(lock,[4.952,6.161+i*.184,-3.548],[.035,.142,.202],.008)
const systems=[
 ['battery','fusebox','Main power',12],['battery','ground','Battery ground',9],['starter','starterMotor','Starting circuit',25],['pumpRelay','fuelpump','Fuel pump',7],['fusebox','fan','Engine cooling',4],['fusebox','ps','Power steering pump',6],['can','cluster','Instrument cluster',10],['can','pcm','Data link CAN',3],['can','abs','ABS / DSC',1],['fusebox','bcm','Body electronics',2],['bcm','wipers','Front wiper',26],['bcm','washer','Washer',26],['bcm','hatch','Hatch latch',27],['bcm','backWindow','Rear defroster',20],['bcm','horn','Signal',22],['bcm','lamp','Front map light',11],['bcm','audio','Audio',24],['bcm','blower','HVAC',0],['ac','acComp','Air conditioning',0]]
for(let s of S){
 let k=s>0?'L':'R',suffix=s>0?' · left':' · right'
 for(let [id,p,n,idx,from] of [
  ['light',headlampPlug(s),'Headlight',21,'fusebox'],['fog',[6.995*s,3.058,7.006],'Fog light',8,'fusebox'],['tail',[7.921*s,8.107,-32.279],'Tail lamp',8,'bcm'],['mirror',[7.74*s,9.29,-7.1],'Mirror',14,'bcm'],['frontDoor',[7.937*s,6.114,-10.271],'Front power window',17,'bcm'],['rearDoor',[7.883*s,6.316,-19.698],'Rear power window',17,'bcm']
 ]){dots[id+k]=p;systems.push([from,id+k,n+suffix,idx])}
 for(let z of [0,-26.4]){
  let q='speed'+(z?'R':'F')+k,p=z?[6.35*s,3.52,z-.09]:[6.814*s,3.844,-.184]
  dots[q]=p;part(q,'Sensor ABS '+(z?'rear':'front')+suffix,bodyWarn,'chassis');appear(q,p);systems.push(['abs',q,parts[q].name,1])
 }
}
// Receivers are grouped with their parent assemblies. Housing shapes,
// offsets and pivots are illustrative. +X is vehicle left.
part('wipers') // LHD motor and two links, ESI am3zzw00009752
const motor=dots.wipers
box(connector,hop(motor,.128,0,0),[.288,.239,.297],.036)
cyl(alloy,hop(motor,.449,0,0),.335,.31,'z',24)
cyl(steel,hop(motor,1.052,.092,0),.243,.949,'x',24)
cyl(boot,hop(motor,1.506,.092,0),.25,.089,'x')
for(let s of S){
 const toe=s===1?[6.069,9.428,-4.66]:[-.662,9.428,-4.66]
 const tip=s===1?[6.069,10.123,-4.38]:[-.662,10.062,-3.428]
 const arm=hop(toe,-.321,0,.227)
 rod(steel,hop(motor,.449,0,.128),arm,.047)
 rod(alloy,arm,toe,.07)
 rod(boot,toe,tip,.097)
 cyl(alloy,arm,.102,.137)
}
part('hatch') // liftgate latch and lock actuator, am3uuw00002984
const latch=dots.hatch
box(connector,hop(latch,0,.023,-.129),[.651,.389,.236],.041)
box(steel,hop(latch,0,-.145,-.119),[.858,.092,.255],.015)
for(let s of S)cyl(alloy,hop(latch,s*.37,-.112,-.119),.053,.052,'y',6)
for(let s of S){
 const side=s>0?'L':'R'
 part('tail'+side)
 const q=dots['tail'+side]
 rod(boot,hop(q,-s*.036,.078,.028),hop(q,-s*.12,.269,.117),.144,16)
 cyl(connector,hop(q,-s*.12,.269,.117),.204,.14,'z',24)
 cyl(connector,hop(q,0,0,.041),.132,.102,'z',22)
 lampConnector(s,'stop')
 lampConnector(s,'turn')
 for(const prefix of ['frontDoor','rearDoor']){
  // Vertical drive and round regulator case, am3uuw00005136 / 5137.
  const id=prefix+side,p=dots[id],r=hop(p,.301*s,-.074,-.289)
  part(id)
  box(connector,hop(p,.163*s,.016,0),[.233,.221,.288],.033)
  cyl(boot,r,.394,.253,'x',28)
  cyl(steel,hop(r,.138*s,0,0),.281,.061,'x',26)
  cyl(alloy,hop(r,0,.431,.264),.151,.535,'y',18)
  cyl(boot,hop(r,0,.702,.264),.153,.062)
  for(let i=0;i<3;i++){
   const a=i*tau/3,t=hop(r,0,.325*cos(a),.325*sin(a))
   rod(plastic,hop(t,.088*s,0,0),hop(t,.18*s,0,0),.079)
   cyl(alloy,hop(t,-.131*s,0,0),.065,.047,'x',6)
  }
 }
}
// The service diagrams identify components and zones. These control points
// describe a visual loom along the body, not an as-built harness drawing.
function washerRoute(n){
 const d=(n-.5)*.064
 return [[5.356+d,6.47,-6.664],[5.31+d,6.178,-6.206],[5.242+d,5.633,-5.701],
 [5.044+d,5.598,-5.109],[4.777+d,5.703,-4.441],[4.39+d,5.797,-3.364],
 [4.034+d,5.742,-2.772],[3.722+d,6.338,-2.64],[3.712+d,7.817,-2.826],
 [3.382,8.782+d,-3.207],[1.44,8.986+d,-3.374],[-1.672,8.977+d,-3.407],
 [-4.544,8.997+d,-3.557],[-6.418,8.54+d,-3.281],[-7.097,8.392+d,-2.392],
 [-7.924,8.316+d,-1.031],[-8.209,7.721+d,1.586],[-8.013,6.843+d,3.148],
 [-7.882,5.862+d,4.274],[-7.454,4.986,4.628+d],[-7.246,4.464,4.693+d],
 [-7.246,4.083,washerPins[n][2]],washerPins[n]]
}
function bodyRoute(i,a,b,p,q){
 const sign=q[0]<0?-1:1,k=(i%5)*.081,side=sign*(6.44+k),h=2.78+.061*(i%4)
 const dash=[[5.943,6.787+k,-6.744],[5.733,6.925+k,-6.133]]
 const cross=sign===1?[]:[[4.771,6.692+k,-6.285],[1.544,6.563+k,-6.301],[-1.411,6.904+k,-6.235],[-4.421,6.955+k,-6.181]]
 const foot=[...cross,[side,6.762,-6.523],[side+.172*sign,5.257,-6.834],[side,3.22,-7.307]]
 const scuff=[...foot,[side,h,-8.895],[side,h,-13.087],[side,h,-16.338]]
 const wheel=[[side,h+.261,-19.033],[side,3.88,-22.22],[side*.942,5.975,-24.499],[side*.923,6.505,-26.399],[side*.97,5.974,-28.126]]
 // Keep the right fog feed outboard of the compressor branch as
 // both leave the fuse box. The path follows the visible trunk.
 const front=[[b==='fogR'?5.883:5.83,6.61+k,2.672],[5.984,6.34+k,4.381],[5.729,6.187+k,5.759]]
 const feed=a==='bcm'?[...dash,[5.18,6.31,-4.331],[5.656,6.114,-1.208],[5.642,6.202,1.169]]:[]
 const support=sign<0?[[4.049,6.409+k,6.431],[1.093,6.475+k,6.614],[-2.781,6.522+k,6.617],[-5.462,6.358+k,6.159]]:[]
 let u
 if(b==='lightL'||b==='lightR'){
   return [headlampFeed(sign),...headlampBends(sign),q]
 }else if(b.startsWith('fog')){
   u=[...front,...support,[sign*6.281,6.14+k,5.652],[sign*6.529,5.485,6.253],[sign*6.935,4.162,6.406],[sign*7.022,3.318,6.414],[sign*6.995,3.058,6.643]]
 }else if(b==='ps'){
   return [[5.83,7.12,3.955],[5.88,7.229,4.193],[5.879,7.342,4.714],[5.639,7.322,5.693],[5.205,7.124,6.715],
    [4.833,7.022,7.28],[4.245,6.918,7.672],[2.107,6.824,7.739],[0,6.839,7.761],[-2.107,6.824,7.739],[-4.416,6.795,7.614],[-5.072,6.675,7.586],[-5.745,5.472,7.452],[-5.683,4.336,6.941],[-5.483,3.962,5.648],[-5.483,4.115,4.981],[-5.396,4.282,4.521],[-5.342,4.294,4.268]]
 }else if(b==='horn'){
   u=[...feed,...front,...support.slice(0,3),[-3.239,6.198,6.704]]
 }else if(b==='fan')u=[...front,[4.767,6.038,5.498],[3.74,6.095,5.249]]
 else if(b==='lamp')u=[...dash,[7.034,7.412,-6.157],[7.255,8.992,-6.932],[6.533,11.374,-9.323],[5.814,12.703,-11.295],[4.341,13.074,-11.952],[1.215,13.257,-11.955]]
 else if(b==='blower'||b==='audio')u=[...cross.slice(0,b==='blower'?4:0),...(b==='audio'?[[4.386,6.674,-6.622],[1.416,6.413,-6.725],[.554,6.314,-7.032]]:[[-4.969,6.745,-6.446]])]
 else if(b==='hatch'||b==='backWindow'){
   const lock=b==='hatch'
   u=[[6.019,6.168,-6.469],[6.073,5.673,-6.614],[6.121,4.739,-7.023],
    ...sillToGate(lock?2:3),[4.957,12.317,-30.346],[5.217,11.873,-30.888],
    ...(lock?[[5.427,10.214,-31.905],[5.493,8.882,-32.597],[5.005,7.137,-33.294],[2.853,6.61,-33.642],[.647,6.458,-33.88],[.355,6.395,-34.215],[.011,6.166,-34.325]]:[[5.602,11.397,-31.576],[5.569,10.871,-32.012],[5.533,10.676,-32.229]])]
 }else if(b.startsWith('tail')){
   // Use the sill and wheelhouse run before the branch to the fixed
   // quarter. Keep it below the liftgate gaiter and inside each damper.
   const overArch=sillToGate(5).slice(0,13).map(([x,y,z])=>[x*sign,y,z])
   u=[...cross,[side,6.762,-6.523],sign>0?[6.276,5.377,-6.838]:[side-.172,5.257,-6.834],
    ...overArch,[sign*5.47,7.922,-28.78],[sign*5.794,7.988,-30.61],[sign*6.947,8.057,-31.417]]
 } else if(b.startsWith('speedR'))u=[[5.257,6.063,-4.79],...scuff,...wheel.slice(0,2),[side*.797,3.983,-23.554],[side*.786,3.211,-25.578],[side*.883,3.207,-26.198]]
 else if(b.startsWith('speedF'))u=[...(sign<0?[[3.992,6.081,-4.53],[3.601,5.828,-4.537],[3.186,5.692,-4.564],[2.676,5.841,-4.526],[2.267,6.132,-4.522],[.24,6.166,-4.478],[-1.872,6.273,-4.56],[-3.672,6.179,-4.374],[-4.332,5.933,-3.938],[-4.731,5.46,-3.418]]:[]),[sign*4.747,4.929,-2.925],[sign*4.828,4.485,-2.627],[sign*5.24,4.317,-2.478],[sign*5.574,3.985,-2.135],[sign*5.677,3.791,-1.822],[sign*6.258,3.751,-1.395],[sign*6.469,3.897,-.823]]
 else if(b==='fuelpump')u=[[5.627,6.724,.067],[5.201,6.489,-3.376],[5.403,6.581,-5.445],...scuff.slice(4),[side,h,-18.478],[-5.281,4.43,-19.601],[-4.879,4.684,-19.985],[-4.264,4.81,-20.369],[-3.802,4.811,-20.727]]
 else if(b.startsWith('rearDoor'))u=[...scuff.slice(0,-1),[side,3.217,-14.11],[sign*7.141,5.691,-14.387],[sign*7.531,6.025,-14.532],[sign*7.94,5.934,-15.112],[sign*7.879,5.608,-18.515]]
 else if(/^(mirror|frontDoor)/.test(b))u=[...cross,[side,6.415,-6.739],[sign*7.122,6.272,-6.817],[sign*7.624,6.185,-7.332],...(b.startsWith('mirror')?[[sign*7.772,8.48,-7.538]]:[[sign*7.981,5.702,-8.293],[sign*7.885,5.612,-9.789]])]
 else if(b==='bcm'||b==='pcm'||b==='abs'||b==='wipers')u=b==='bcm'?[[5.687,6.274,-.687],[5.245,6.262,-3.714],[5.414,6.335,-5.674]]:[...dash,...(b==='pcm'?[[4.693,6.723,-4.417],[3.734,6.567,-3.418],[2.794,6.98,-1.858],[2.84,7.309,-1.594],[2.939,7.411,-1.337]]:b==='wipers'?[[5.324,7.845,-4.902],[4.062,8.393,-4.882]]:[[5.074,6.772,-4.898],[5.031,6.757,-4.231],[4.796,6.647,-3.868]])]
 else if(b==='starterMotor')u=[[5.272,6.88,1.647],[5.083,6.867,1.701],[4.451,6.249,1.701],[4.053,6.455,1.701],
  [3.744,6.661,1.701],[3.538,6.764,1.907],[3.435,6.764,2.216],[3.023,6.764,2.319],[2.714,6.661,2.525],
  [2.508,6.455,2.525],[2.508,6.249,2.628],[2.405,6.043,2.834],[2.302,5.837,2.834],[2.228,5.652,2.737]]
 else if(b==='acComp')u=[[5.753,6.472,2.335],[4.525,6.371,2.686],[3.339,6.328,2.694],[2.465,6.082,2.941],hop(q,-.222*sign,-.37,.28)]
 else u=[hop(p,-.391,-.316,.147),[mix(p[0],q[0],.5),Math.min(6.249,(p[1]+q[1])/2),mix(p[2],q[2],.57)],hop(q,-.222*sign,-.37,.28)]
 return [p,...u,q]
}
for(let [i,[a,b,name,idx]] of systems.entries()){
 let id='sys'+i,p=dots[a],q=dots[b]
 // Split the schematic breakout over the connector face. These
 // offsets have no correlation to a vehicle's terminal numbering.
 if(b==='pcm')q=[3.14,7.4,-1.278]
 if(b==='hatch')q=hop(q,0,.036,-.17)
 if(a==='bcm')p=hop(p,(i%7-3)*.167,((i/7|0)%3-1)*.132,0)
 if(a==='abs')p=[4.954,6.161+.184*[25,26,33,34].indexOf(i),-3.548]
 if(b==='washer'){
  // EWD 0919-2b. The polarity changes inside the BCM. These are the two
  // sides of one reversible motor, not a permanent chassis return.
  const name='Washer motor · 0919-203',manual=mazda+'esicont/srvc/pdf/elwiring.pdf#page=329'
  const does='BCM 0940-01C 3C (white) and 3A (orange) to the five-door reversible motor. Estimated path. Check the US wiring option.'
  const legs=[]
  for(const [n,lead,col,feed] of [[1,'sys11','emW','3C → A'],[0,'sysWashB','emO','3A → B']]){
   const paths=washerRoute(n)
   const w=harness(lead,'Washer · '+feed,'bcm','washPlug',[paths],[col],does)
   parts[w].manual=manual
   legs.push({path:['bcm',w,'washPlug']})
  }
  circuits[id]={name,system:'Electrical system',does,manual,legs,look:[-.87,.62,.78]}
  continue
 }
 let pts=bodyRoute(i,a,b,p,q)
 if(a==='abs'){
  const bends = b==='speedFR'?[[4.674,5.991,-3.815],[4.69,5.839,-4.28],[4.354,5.84,-4.559],[4.017,6.17,-4.605]]:
   b==='speedRL'?[[4.733,6.804,-3.976],[5.005,6.593,-4.168],[5.073,6.36,-4.48]]:
   b==='speedFL'?[[4.744,6.158,-3.458],[4.783,5.555,-3.259]]:[hop(p,-.296,.019,-.334)]
  pts.splice(1,0,hop(p,-.226,0,0),...bends)
 }
 if(b==='tailL'||b==='tailR'){
  const socket=rearSocket(b==='tailL'?1:-1,'turn').pin(2)
  pts.splice(-1,1,hop(socket,0,b==='tailL'?.053:0,.149),socket)
 }
 let code=b==='tailL'?'emGY':b==='tailR'?'emY':i===18?'emP':b==='starterMotor'?'emW':Object.keys(colors)[i%8],w=harness(id,'Harness · '+name,a,b,[pts],[code],bodyWarn)
 let doc=catalog.items.filter(m=>m.category==='Wiring diagrams')[idx]
 circuits[id]={name,system:idx===1||idx===6?'Chassis and ABS':idx===21||idx===8||idx===11?'Lighting':idx===17||idx===14||idx===27?'Doors and mirrors':'Electrical system',does:bodyWarn,manual:doc.url,legs:[{path:[a,w,b]}],look:[.85,.92,.5]}
 parts[w].manual=doc.url
}
