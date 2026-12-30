import {parts,circuits} from '../js/car.js'
import {mazda,eu,doc,datum,markPt,wpA,wpB,backPts,bareIds,mirror,pdf} from './bodybook.js'
import {control,plug,wirelabel} from './ewd.js'
import {booklet} from './tasks.js'
export const plates={}
const split=k=>k.split(' ').filter(Boolean)
const front=[.2,.707,1],top=[.017,1,.174],low=[.001,-1,.027],behind=[.04,.25,-1]
const bf=split('bl2 bl12 bl13 bl24 bl31 bl65 bl32 strutTower firewall frontBeam')
const rear=split('bl44 bl45 bl50 bl51 bl52 bl53 bl70 bl83 bl86 rearBody spare')
const underFit=split('bl2 bl13 bl41 bl72 bl83 bl86')
const measure=(n,name,value,a,b,more='')=>({n,name,value,pts:[a,b],detail:more})
const cross=(n,name,value,p,more)=>measure(n+'–'+n+'′',name,value,mirror(p),p,more)
const measurement=(title,ref,fig,rows,fit,look,info)=>({title,ref,fig,rows,fit,look,info,ids:bareIds,dim:true})
const steelBook={title:'Body structure · 86 items',ref:4532,fig:'am3uub00000068',rows:eu,fit:bareIds,look:[.91,.63,1],info:'Europe · 5HB. Select a table row, to locate the part.',ids:bareIds,body:true}
export const floorRows=datum.map((m,i)=>cross(m.key,m.name,m.width,m.pt,'Height '+m.height+' mm from datum'+(i?' · pitch from '+datum[i-1].key+' – '+m.pitch+' mm':' · origin')))
const nose=[
 cross('A','Roof panel joints',1124,wpA),cross('B','A-pillar projections',1418,wpB),
 measure('A–B','Along the A-pillar',731,mirror(wpA),mirror(wpB)),
 measure('B–A′','Windshield opening diagonal',1459,mirror(wpB),wpA),
 cross('C','Hood hinges · Ø10',1502,[7.51,8.211,-4.938])
]
const back=['Hatch hinges · Ø14','Gas strut mounts · Ø10','Rear quarter joints','Body datum holes','Corner plates · Ø7','Rear panel trim','Bumper mounts · M6','Rear panel holes','Impact beam · M8']
const rearRows=[700,1119,1268,1191,1450,694,570,1190,1075].map((v,i)=>cross('ABCDEGIJK'[i],back[i],v,backPts[i<7?i:i+1]))
// 5HB only. Nominals taken from the dimension lines, never inferred from pixels.
const F=[7.7508,2.8980,-7.8671],G=[6.0773,13.8339,-14.2849],J=[6.2243,12.8946,-15.8001],L=[7.7195,3.2548,-18.0892],C=[7.6069,8.1392,-4.3743],N=[7.1476,8.2530,-28.8484],E=[7.7856,3.1761,-3.6826],K=[7.5796,8.6012,-22.9543],D=[7.6467,6.6782,-3.6468],H=[7.7597,8.2100,-14.8318],I=[7.6884,4.8742,-14.7070]
const sideRows=[
 ['C–F','Fender → front sill mark',630,C,F],['F–G','Front door opening',1279,F,G],['J–L','Rear door opening',1002,J,L],['G–E','Roof → lower hinge',1513,G,E],['F–I','Sill → rear door hinge',712,F,I],['I–L','Hinge → rear sill mark',375,I,L],['L–K','Sill → striker',723,L,K],['J–N','Strut → bumper mount',1388,J,N],['H–N','Hinge → bumper mount',1403,H,N],['D–H','Upper door hinges',1129,D,H]
].map(r=>measure(...r))
// Use the drawing length along a visual direction. No absolute shop coordinates are implied.
const cabin=(from,n,rows)=>rows.map(([k,l,value,end])=>{
 const v=end.map((q,i)=>q-from[i]),scale=value/100/Math.hypot(...v)
 return measure(n+'–'+k,l,value,from,from.map((q,i)=>q+v[i]*scale))
})
const room1=cabin([5.587,2.507,-9.473],'F',[['A','Upper trim hole A',1081,[6.05,12.923,-10.756]],['B','Lower trim hole A',1099,[6.52,11.664,-8.271]],['C','Inner pillar A',1165,[7.118,9.971,-6.822]],['G','Belt anchor',1168,[6.62,12.164,-14.225]],['H','Pillar datum hole B',935,[7.44,8.346,-14.114]],['I','Belt reel',747,[7.217,3.171,-14.094]]])
const deck=[5.068,4.09,-21.581]
const room2=cabin(deck,'D',[['A','Belt anchor',1047,[6.62,12.164,-14.225]],['B','Inner pillar B',889,[7.44,8.346,-14.114]],['C','Belt reel',841,[7.217,3.171,-14.094]],['E','Upper trim mount C',1080,[6.048,12.566,-24.47]],['F','Pillar trim mount C',1028,[6.58,10.829,-25.272]]])
const room3=cabin(deck,'A',[['B','Pillar trim mount C',1186,[6.138,11.533,-25.002]],['C','Pillar trim mount C',1281,[6.568,10.799,-26.614]],['E','Trunk trim slot',1373,[6.357,8.411,-31.808]],['F','Liftgate striker',1389,[.34,4.787,-33.711]]])
plates.body=[steelBook,
 measurement('Underbody · points A–L',4583,'am3uub00000048',floorRows,underFit,low,'Underbody projection. Width, height and pitch from the diagram.'),
 measurement('Front and windshield opening',4586,'am3uub00000050',nose,bf,front,'Straight-line measurements. Labels refer to this diagram only.'),
 measurement('Body side · 5HB',4588,'am3zzb00000074',sideRows,bareIds,[1,.059,.008],'Hatchback door openings. Approximate points on the model.'),
 measurement('Rear opening · 5HB',4592,'am3uub00000024',rearRows,rear,behind,'Straight lines between point pairs.'),
 ...[room1,room2,room3].map((rows,i)=>measurement(['Cabin · front section','Cabin · center section','Cargo area · 5HB'][i],4589+i,['am3uub00000058','am3uub00000062','am3uub00000022'][i],rows,[split('bl31 bl32 bl37 bl74'),split('bl37 bl45 bl78'),rear][i],[1,.24,.19],'Straight-line measurements. 3D shows the measurement area, values from the original drawing.'))]
const core=split('block sump head cover oilCap dip gearbox belt alternator starterMotor acComp fuelrail hpfp rail inlet throttle manifold turbo actuator tmic coldPipe boostPipe airPipe maf airbox downpipe bpv')
const engineFocus=split('block manifold airbox tmic inlet turbo throttle')
const intake='maf breather boxLid mafHose element airbox fresh1 fresh2 fresh3 shroud tmic tmicStay bpvHose bpv airPipe coldPipe throttle chamber vacHose+vacSwirl swirl inlet wgReturn wastegate boostPipe heatshield oilReturn waterBack turboStay waterBolt oilFeed waterFeed wgHose turbo'
const air='tmic app airbox bpv fresh1+fresh2+fresh3 inlet wastegate actuator turbo swirl vAct throttle'
const exhaust='muffler underTie exhaust gasketB mainCat gasketA o2 af manUpper catShield manLower catStay outerShield preCat turbo manifold manSeal'
const coolant='coolCap coolant fan radiator coolPump thermo'
const oils='dip oilHX oilP oilF sump oilS oilPump'
const fuelSide='inj1+inj2+inj3+inj4 fuelQuick hpfp fuelR fuelrail pumpSpeed pumpRelay'
const fuelRear='fuelCouple fuelpump refuel ventFuel filler joinFuel fuelTank'
import {bayLayout,bayFit,bayLook,coolingParts} from './underhood.js'
const clean=a=>[...new Set(a.filter(n=>!['downpipe','filter'].includes(n)))]
const overview=clean(bayLayout)
const textNames={'brakePipeFL+brakePipeFR':'Front brake pipes','brakeClipFL+brakeClipFR':'Front hose clips','brakeHoseFL+brakeHoseFR':'Front brake hoses','diffSealL+diffSealR':'Differential oil seals','vacHose+vacSwirl':'Vacuum hoses · variable swirl system','fresh1+fresh2+fresh3':'Intake duct · three sections','inj1+inj2+inj3+inj4':'Injectors 1–4',app:'Accelerator pedal',throttle:'Throttle body',turbo:'Turbocharger',actuator:'Wastegate actuator',wastegate:'Wastegate solenoid',tmic:'Top-mount intercooler',bpv:'Bypass valve · BPV',vAct:'Swirl flap actuator',airbox:'Air filter housing',bmc:'Brake and clutch reservoir',ps:'Power steering and reservoir',swirl:'Swirl valve solenoid'}
const facts={turbo:'Behind the cylinder head, by the firewall. The manifold feeds the turbine. The compressor feeds the intercooler.',throttle:'Between the intercooler outlet and intake manifold. Connector 0140-712.',wastegate:'Boost control solenoid. Signal from PCM 2AA, pneumatic connection to the actuator.',actuator:'The diaphragm and rod operate the wastegate.',bpv:'Recirculates air to the intake.',tmic:'Charge air enters from the compressor. The outlet feeds the throttle body.',app:'Electrical signal to the controller PCM. No mechanical throttle cable.',preCat:'First catalyst near the turbo.',mainCat:'Second catalyst under the body.',shroud:'Directs air from the scoop.'}
function group(title,ref,fig,list,fit=engineFocus,look=top,context=core,extra={}){
 const rows=split(list).map((k,i)=>{
  let ids=k.split('+'),id=ids[0]
  if(!parts[id])throw Error(id)
  return {n:i+1,ids,name:textNames[k]||parts[id].name,detail:facts[id]||'',id}
 })
 return {title,ref,fig,rows,fit,look,info:'Factory configuration. Numbers refer to the selected factory illustration Mazda.',ids:clean([...context,...rows.flatMap(r=>r.ids)]),...extra}
}
plates.engine=[
 group('Intake and boost · 12 components',1831,'am3zzw00008691',air,engineFocus,[.51,.82,1],clean([...core,...split(intake).flatMap(k=>k.split('+'))]),{flow:true}),
 group('Engine bay · Mazda USA',booklet+'#page=484','8-20','coolant oilCap bmc battery fusebox washer ps dip',bayFit,bayLook,overview,{plain:true,info:'Approximate layout. Labels from page 8-20.'}),
 group('Intake · assembly drawing',1835,'am3zzw00012023',intake,engineFocus,[.521,.769,1],[...core,'actuator','vAct']),
 group('Exhaust · 17 items',2000,'am3zzw00012216',exhaust,split('muffler manifold'),[.224,-1,-.023],['sump','block','subF','subR']),
 group('Cooling',1740,'am3zzw00008613',coolant,split('radiator coolant head'),[-.66,.755,1],[...core,...coolingParts]),
 group('Engine lubrication',1655,'am3zzw00010858',oils,split('head sump oilF'),[-.523,-.413,1],['block','head','cover','belt']),
 group('Fuel · engine',1935,'am3zzw00012069',fuelSide,split('head fusebox fuelR'),[.465,.857,1],split('head block battery fusebox inlet rail')),
 group('Fuel · tank',1935,'am3zzw00012070',fuelRear,split('filler fuelTank'),[.753,.816,1],['tank']),
 group('Ventilation and EGR',2066,'am3zzw00008552','checkV purge egr pcv',engineFocus,front,[...core,'vacSwirl','vacHose','vAct','breather','swirl'])
]
// Positions match the checked tables. No workshop image is bundled here.
for(const [title,key,fig,list,fit,look,context] of [
 ['Clutch unit','0510008003c4','am3zzw00008404','clutchBoot releaseBearing clutchFork pressurePlate clutchDisc pilotBearing flywheel','flywheel clutchFork',[1,.511,.742],'slave'],
 ['Transaxle · A26M-R','0515l1800500','am3zzw00005931','gearbox diffSealL+diffSealR reverse neutral gearOil','gearbox',[.845,.374,-1],'shaftFL jointShaft'],
 ['Front brake hoses','0411001903p3','am3uuw00005749','brakePipeFL+brakePipeFR brakeClipFL+brakeClipFR brakeHoseFL+brakeHoseFR','caliperFL caliperFR',[.264,.677,-1],'abs strutFL strutFR caliperFL caliperFR brakeFL brakeFR'],
 ['Fuel tank · installation','0114d9801600','am3zzw00012203','tankFeedSnap tankVapourSnap evapSnap tankStraps joinFuel ventFuel fuelLine pumpRing fuelpump pumpSeal fuelTank fillerCap neckProtector neckDust fillerShield filler','fuelTank filler',[.873,.75,1],'rollValve canisterBL']
])plates.engine.push(group(title,mazda+'esicont/srvc/html/id'+key+'.html',fig,list,split(fit),look,split(context),{info:'Position numbers follow the workshop drawing. Shapes and routing are approximate.'}))
export const wiredRows=Object.keys(control).map(id=>{
 const c=circuits[id];if(!c)return null
 const key=control[id]
 return {n:plug[id]||key.ref.slice(-2),id,ids:['pcm',...c.links,id,...(id==='alternator'?['genBLRegulator']:[])],name:parts[id].name,detail:key.ref+' · '+c.pins.map(k=>wirelabel(k)).join('   /   '),ref:key.url}
}).filter(Boolean)
plates.electric=[{title:'Engine management · 0140-7',ref:pdf(141),fig:'5866-1A-11H',rows:wiredRows,look:[.621,.875,1],fit:engineFocus,ids:overview,wire:true,info:'Wire color codes at PCM from wiring diagram MPS. Harness routes are approximate.'}]

