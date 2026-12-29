import {paintCodes,mapColor,mapIndex,control} from './ewd.js'
import {terminals} from './contacts.js'
import {T,S,pi,tau,sin,cos,mix,V,sample,mat,black,plastic,alloy,steel,red,amber,ivory,parts,part,box,cyl,rod,tor,line} from './kit.js'
import pcm from './pcm.json'
import catalog from './catalog.json'
export const colors={Y:['yellow','#ffbf18'],B:['blue','#33bfff'],R:['red','#fa5653'],G:['green','#46d986'],P:['purple','#c183ff'],W:['white','#f0f8ff'],O:['orange','#ff8625'],M:['turquoise','#11dac3']},circuits={}
for(let [k,[n,h]] of Object.entries(paintCodes))colors['em'+k]=[k+' · '+n,h]
const wireM=Object.fromEntries(Object.entries(colors).map(([c,[n,h]])=>[c,mat(h,.16,.34,{emissive:h,emissiveIntensity:.38})]))
const connector=mat(0x24272a,.15,.53),lock=mat(0xb2aaa0,.4,.42)
const at={starter:[5.65,7.07,1.58],pumpRelay:[6.16,7.07,1.58],pumpSpeed:[6.64,7.07,1.58],ac:[5.65,7.07,2.26],mainRelay:[6.16,7.07,2.26],injectorRelay:[6.64,7.07,2.26],
clutch:[4.854,4.85,-6.314],app:[2.956,4.09,-6.35],brake:[3.917,5.013,-6.297],cruise:[4.885,7.942,-9.533],can:[4.828,5.726,-7.701],ignition:[3.149,7.482,-8.651],maf:[3.614,6.852,3.132],tank:[-2.018,4.043,-21.185],cv:[-3.018,3.418,-24.252],neutral:[3.858,5.436,-.18],fan:[2.656,6.038,5.318],alternator:[-3.186,4.568,3.159],ground:[5.235,4.086,-2.028],battery:[3.79,7.512,.011],throttle:[1.471,3.777,4.366],af:[-1.911,4.381,-3.274],o2:[.053,2.315,-7.263],hpfp:[2.319,7.384,.222],rail:[1.947,5.981,2.934],map:[.177,4.841,3.941],ocv:[-3.577,6.74,1.082],cmp:[1.52,7.134,-.378],knock:[-.776,4.555,2.659],ckp:[-3.461,3.335,.231],wastegate:[.424,5.709,-2.995],purge:[1.711,6.87,2.232],swirlSwitch:[-2.676,4.575,3.898],ect1:[1.46,6.483,1.632],egr:[1.736,5.816,-1.497],ect2:[-4.191,2.724,5.479],ectGround:[1.443,5.643,.91],swirl:[-1.753,5.472,3.632]}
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
  rod(steel,p,hop(p,-.038,-.882,-.77),.087)
  box(black,hop(p,-.038,-.991,-.818),[id==='app'?.506:.647,id==='app'?.921:.542,.214],.072,[-.39,0,0])
 }else if(['starter','ac','injectorRelay','pumpRelay','pumpSpeed','mainRelay'].includes(id)){
  box(plastic,hop(p,0,-.225,0),[.425,.642,.474],.036);box(amber,hop(p,0,.112,0),[.349,.052,.355],.023)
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
 box(socket,e,[.311,.238,.344],.036)
 box(boot,hop(e,0,.006,.131),[.327,.218,.064],.019)
 box(tab,hop(e,0,.129,-.031),[.162,.058,.167],.011)
 for(let dx of [-.058,.058])box(socket,hop(e,dx,.013,.176),[.067,.058,.029],.004)
}
function harness(id,title,a,b,paths,hues,desc){
 let w='wire_'+id
 part(w,title,desc,'electro',{colors:hues,ends:[a,b]})
 strands[w]=paths[0]
 const body=id.startsWith('sys')
 paths.forEach((p,i)=>{line(wireM[hues[i%hues.length]],p,body?.037:.025,Math.max(16,p.length*(body?7:4)),false,body?9:6)})
 if(body){finishBranch(paths[0],id);return w}
 if(id.endsWith('_2X'))return w
 for(let e of [paths[0][0],paths[0].at(-1)]){
   box(connector,e,[.272,.23,.358],.039);box(lock,hop(e,0,.116,0),[.178,.028,.13])
 }
 return w
}
export const table=pcm.source
for(const [index,n] of pcm.nodes.entries()){
 let id=n.id,p=id==='ground'?[-.641,6.777,-.69]:at[id],has=!!parts[id]
 if(!p)throw Error(id)
 if(!has){part(id,n.title,'Estimated location.','base',{area:['app','can','brake','clutch','cruise','ignition'].includes(id)?'cabin':'bay'});appear(id,at[id])}
 let label=n.pins.join(' · '),sub=parts[id],sense=n.pins[0][0]==='1',seg=sense?-.99:.093
 sub.pins=n.pins;sub.search=n.search+' '+label+' '+id;sub.manual=table
 const isRear=p[2]<-12,cab=p[2]<-5.92&&!isRear,low=p[1]<4
 const palette=Object.keys(colors).slice(0,8),hues=n.pins.map((key,j)=>control[id]&&mapColor[key]?'em'+mapColor[key]:palette[(index+j)%palette.length])
 const routes=n.pins.map((pin,j)=>{
   let v=(index%8)*.045+.054*j,k=(Math.floor(index/8)-3)*.059
   const pos=mapIndex[pin]
   let start=pos?[3.153+pos[1]*.068,7.604,(pos[0]===0?-1.829:-.541)+.055*pos[2]]:[3.253+k,7.429,(pin.startsWith('1')?-1.195:-.112)+v],mid=[2.869+k,7.092,seg+.183+v]
   let path=isRear?[[3.014+k,6.936,-2.874],[4.648+k,6.157,-4.617],[6.25+k,3.189,-7.954],[6.55+k,2.718,-14.924],[6.469+k,2.806,-18.974],[4.23+k,3.989,-20.052],[-1.204+k,4.286,-20.605]]:
    cab?[[2.755+k,6.689,-2.992],[3.356+k,6.457,-4.517],[3.765+k,6.312,-5.669],hop(p,.288,.348,.458)]:
    p[0]>3.26?[[3.277,7.043+.22*v,1.017+k],[4.149,6.983,1.085+k],hop(p,-.294,.106,.231)]:
    p[2]<-.4?[[2.051+k,6.729,-1.48],[1.244+k,6.477,-2.38-v],hop(p,.296,.638,-.317)]:
    p[2]>2.01||low?[[2.451+k,7.036,1.956+v],[2.146+k,6.972,3.293+v],[mix(p[0],1.86,.34),6.766+k,(id==='ect2'?4.471:3.918)+v],...(id==='ect2'?[[-3.932,6.419,5.017],[-4.01,5.142,5.147]]:[]),hop(p,.237,.424,.26)]:
    [[2.098+k,7.007,1.512+v],[mix(p[0],1.984,.47),7.163+k,1.894+v],hop(p,.127,.166,.278)]
   // O2 runs down the firewall, clear of the shifter cables.
   if(id==='o2')return [start,mid,[2.349+k,6.729,-2.632],[.514+k,4.883,-4.054],[.401+k,3.926,-5.878],hop(p,.166,.424,.26),hop(p,.046*j,0,0)]
   if(id==='ground')return [start,mid,[2.266+k,7.042,-1.772],[1.338+k,6.825,-2.289],[.295+k,6.705,-1.645],p]
   if(pin==='2X')return [start]
   if(id==='throttle'){
    let dx=pin==='2A'?0:pin==='2B'?1:pin==='2AL'?2:pin==='2AO'?3:pin==='2AJ'?4:5
    return [start,[start[0],7.737,start[2]],mid,[2.95+k,6.452,1.737+v],[2.97+k,5.844,3.978+v],[3.08+k,4.567,4.457+v],[2.313+k,3.716,4.576+v],[1.454+.05*dx,3.79,4.652],hop(p,.05*dx,0,0)]
   }
   return [start,[start[0],7.691,start[2]],mid,...path,hop(p,.046*j,0,0)]
 })
 // EWD 0140-7. 2X is the common screen drain. Terminate the screen on
 // the signal jacket just before the plug, never at a spare sensor pin.
 const drain=n.pins.indexOf('2X')
 if(drain>=0){
  const pair={cmp:'2S',ckp:'2W',knock:'2U',af:'2AD',throttle:'2AK'}[id]
  const signal=routes[n.pins.indexOf(pair)],start=routes[drain][0]
  routes[drain]=[start,[start[0],7.77,start[2]],...signal.slice(2,-2).map(p=>hop(p,0,.045,0)),hop(signal.at(-2),0,.022,0)]
 }
 let links=n.pins.map((pin,j)=>{
   if(!terminals[pin])throw Error(pin)
   let w=harness(id+'_'+pin,'PCM '+pin+' · '+n.title,'pcm',id==='ground'?'gndG07':id,[routes[j]],[hues[j]],terminals[pin]+'. '+warn)
   parts[w].manual=table;parts[w].search=pin+' '+terminals[pin]
   return w
 })
 let sheet= ['coil','inj','swirl','map','wastegate'].some(k=>id.startsWith(k))?3:['hpfp','rail','cmp','ckp','knock','o2','af','throttle'].includes(id)?2:['app','brake','pumpRelay','pumpSpeed','cv'].includes(id)?1:['clutch','neutral','maf','ect1','tank'].includes(id)?0:null
 circuits[id]={name:n.title,system:n.category,does:'PCM '+label+'. '+warn,look:isRear?[.65,1,.5]:[.4,1,.63],legs:[{path:[{node:'pcm',note:label},...links.map((node,j)=>({node,name:n.pins[j]+' · '+terminals[n.pins[j]]})),{node:id,note:n.search}]}],pins:n.pins,links,manual:table,sheet:sheet===null?null:catalog.sheets[sheet],search:sub.search}
}
const bodyWarn='Components of the same system. Simplified route, intermediate connectors and grounds omitted. Varies by equipment.'
const dots={fusebox:[5.95,6.416,1.71],bcm:[5.496,6.47,-7.129],cluster:[3.82,7.873,-7.748],abs:[5.786,6.571,-3.708],ps:[-4.622,4.331,3.645],pcm:[3.23,7.309,-.722],starterMotor:[2.184,5.478,2.581],fuelpump:[-3.412,4.614,-21.108],wipers:[2.898,8.83,-4.796],backWindow:[5.86,10.621,-32.69],hatch:[0,5.879,-34.181],washer:[-5.726,3.936,4.971],blower:[-4.517,5.756,-6.827],horn:[-3.035,4.861,6.952],audio:[0,6.662,-7.941],lamp:[0,13.322,-11.924],acComp:[-3.265,3.037,2.802],...at}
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
box(connector,[5.474,6.617,-3.73],[.766,.325,.116],.033)
for(let i=0;i<4;i++)box(lock,[5.197+i*.184,6.617,-3.79],[.142,.202,.032],.008)
const systems=[
 ['battery','fusebox','Main power',12],['battery','ground','Battery ground',9],['starter','starterMotor','Starting circuit',25],['pumpRelay','fuelpump','Fuel pump',7],['fusebox','fan','Engine cooling',4],['fusebox','ps','Power steering pump',6],['can','cluster','Instrument cluster',10],['can','pcm','Data link CAN',3],['can','abs','ABS / DSC',1],['fusebox','bcm','Body electronics',2],['bcm','wipers','Front wiper',26],['bcm','washer','Washer',26],['bcm','hatch','Hatch latch',27],['bcm','backWindow','Rear defroster',20],['bcm','horn','Signal',22],['bcm','lamp','Front map light',11],['bcm','audio','Audio',24],['bcm','blower','HVAC',0],['ac','acComp','Air conditioning',0]]
for(let s of S){
 let k=s>0?'L':'R',suffix=s>0?' · left':' · right'
 for(let [id,p,n,idx,from] of [
  ['light',[6.78*s,6.816,6.41],'Headlight',21,'fusebox'],['fog',[6.418*s,2.659,8.126],'Fog light',8,'fusebox'],['tail',[7.921*s,8.107,-32.279],'Tail lamp',8,'bcm'],['mirror',[7.74*s,9.29,-7.1],'Mirror',14,'bcm'],['frontDoor',[7.937*s,6.114,-10.271],'Front power window',17,'bcm'],['rearDoor',[7.883*s,6.316,-19.698],'Rear power window',17,'bcm']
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
function bodyRoute(i,a,b,p,q){
 const sign=q[0]<0?-1:1,k=(i%5)*.081,side=sign*(6.44+k),h=2.78+.061*(i%4)
 const dash=[[5.943,6.787+k,-6.744],[5.733,6.925+k,-6.133]]
 const cross=sign===1?[]:[[4.771,6.692+k,-6.285],[1.544,6.563+k,-6.301],[-1.411,6.904+k,-6.235],[-4.421,6.955+k,-6.181]]
 const foot=[...cross,[side,6.762,-6.523],[side+.172*sign,5.257,-6.834],[side,3.22,-7.307]]
 const scuff=[...foot,[side,h,-8.895],[side,h,-13.087],[side,h,-16.338]]
 const wheel=[[side,h+.261,-19.033],[side,3.88,-22.22],[side*.942,5.975,-24.499],[side*.923,6.505,-26.399],[side*.97,5.974,-28.126]]
 const front=[[5.83,6.61+k,2.672],[5.984,6.34+k,4.381],[5.729,6.187+k,5.759]]
 const feed=a==='bcm'?[...dash,[5.18,6.31,-4.331],[5.656,6.114,-1.208],[5.642,6.202,1.169]]:[]
 const support=sign<0?[[4.049,6.409+k,6.431],[1.093,6.475+k,6.614],[-2.781,6.522+k,6.617],[-5.462,6.358+k,6.159]]:[]
 let u
 if(/^(light|fog)/.test(b)){
   u=[...front,...support,[sign*6.281,6.14+k,5.652],...(b.startsWith('fog')?[[sign*6.529,5.485,6.253],[sign*6.34,4.162,6.94],[sign*6.308,2.966,7.383]]:[])]
 }else if(b==='ps'||b==='washer'||b==='horn'){
   u=[...feed,...front,...(b==='horn'?[...support.slice(0,3),[-3.239,6.198,6.704]]:[...support,[-5.824,5.783,5.274],[-5.676,4.778,4.918]])]
 }else if(b==='fan')u=[...front,[4.767,6.038,5.498],[3.74,6.095,5.249]]
 else if(b==='lamp')u=[...dash,[7.034,7.412,-6.157],[7.255,8.992,-6.932],[6.533,11.374,-9.323],[5.814,12.703,-11.295],[4.341,13.074,-11.952],[1.215,13.257,-11.955]]
 else if(b==='blower'||b==='audio')u=[...cross.slice(0,b==='blower'?4:0),...(b==='audio'?[[4.386,6.674,-6.622],[1.416,6.413,-6.725],[.554,6.314,-7.032]]:[[-4.969,6.745,-6.446]])]
 else if(b==='hatch'||b==='backWindow'){
   u=[...scuff,...wheel.slice(0,3),[6.334,h+4.087,-26.316],[6.193,8.827,-27.528],[5.971,10.989,-28.758],[5.68,12.22,-29.975],[4.515,12.415,-30.277],[4.488,12.189,-30.913],[5.397,11.866,-31.349],...(b==='hatch'?[[5.891,9.141,-32.69],[6.099,6.938,-33.425],[5.119,5.94,-33.829],[1.418,5.744,-34.18]]:[])]
 }else if(b.startsWith('tail'))u=[...scuff,...wheel,[side*1.073,5.66,-29.64],[side*1.11,6.09,-31.221],[side*1.163,7.387,-31.754]]
 else if(b.startsWith('speedR'))u=[[5.257,6.063,-4.79],...scuff,...wheel.slice(0,2),[side*.797,3.983,-23.554],[side*.786,3.211,-25.578],[side*.883,3.207,-26.198]]
 else if(b.startsWith('speedF'))u=[...(sign<0?[[4.231,6.566,-4.421],[.24,6.519,-4.728],[-4.766,6.73,-4.312],[-6.308,6.211,-3.426]]:[]),[side,5.293,-2.489],[side*.844,4.782,-1.463],[side*.872,3.685,-.561]]
 else if(b==='fuelpump')u=[[5.627,6.724,.067],[5.201,6.489,-3.376],[5.403,6.581,-5.445],...scuff.slice(4),[side,h,-18.478],[-4.913,3.749,-20.01],[-3.654,4.479,-20.369]]
 else if(b.startsWith('rearDoor'))u=[...scuff.slice(0,-1),[side,3.217,-14.11],[sign*7.141,5.691,-14.387],[sign*7.531,6.025,-14.532],[sign*7.94,5.934,-15.112],[sign*7.879,5.608,-18.515]]
 else if(/^(mirror|frontDoor)/.test(b))u=[...cross,[side,6.415,-6.739],[sign*7.122,6.272,-6.817],[sign*7.624,6.185,-7.332],...(b.startsWith('mirror')?[[sign*7.772,8.48,-7.538]]:[[sign*7.981,5.702,-8.293],[sign*7.885,5.612,-9.789]])]
 else if(b==='bcm'||b==='pcm'||b==='abs'||b==='wipers')u=b==='bcm'?[[5.687,6.274,-.687],[5.245,6.262,-3.714],[5.414,6.335,-5.674]]:[...dash,...(b==='pcm'?[[4.693,6.723,-4.417],[3.734,6.567,-3.418],[2.806,6.794,-1.858]]:b==='wipers'?[[5.324,7.845,-4.902],[4.062,8.393,-4.882]]:[[5.377,6.297,-4.58]])]
 else if(b==='starterMotor'||b==='acComp')u=[[5.753,6.472,2.335],[4.525,6.371,2.686],[3.339,6.328,2.694],[2.465,6.082,2.941],hop(q,-.222*sign,-.37,.28)]
 else u=[hop(p,-.391,-.316,.147),[mix(p[0],q[0],.5),Math.min(6.249,(p[1]+q[1])/2),mix(p[2],q[2],.57)],hop(q,-.222*sign,-.37,.28)]
 return [p,...u,q]
}
for(let [i,[a,b,name,idx]] of systems.entries()){
 let id='sys'+i,p=dots[a],q=dots[b]
 // Split the schematic breakout over the connector face. These
 // offsets have no correlation to a vehicle's terminal numbering.
 if(a==='bcm')p=hop(p,(i%7-3)*.167,((i/7|0)%3-1)*.132,0)
 if(a==='abs')p=[5.197+.184*[25,26,33,34].indexOf(i),6.617,-3.795]
 let pts=bodyRoute(i,a,b,p,q)
 let code=i===18?'emP':Object.keys(colors)[i%8],w=harness(id,'Harness · '+name,a,b,[pts],[code],bodyWarn)
 let doc=catalog.items.filter(m=>m.category==='Wiring diagrams')[idx]
 circuits[id]={name,system:idx===1||idx===6?'Chassis and ABS':idx===21||idx===8||idx===11?'Lighting':idx===17||idx===14||idx===27?'Doors and mirrors':'Electrical system',does:bodyWarn,manual:doc.url,legs:[{path:[a,w,b]}],look:[.85,.92,.5]}
 parts[w].manual=doc.url
}
