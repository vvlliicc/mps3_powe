// 2007 Mazdaspeed3 L3 with TC. Radiator removal 411227512 / 411233168,
// reserve tank 406110902 / 406116525, HVAC 716355930, refrigerant lines 305800303.
// The diagrams establish the interfaces. Space between them is reconstructed.
import {T,V,S,put,grid,box,cyl,rod,tor,line,mat,steel,alloy,ivory,black,plastic,seal,tau,sin,cos} from '../bl/kit.js'
const tube=mat(0x959ca1,.71,.33),zinc=mat(0x62676e,.62,.38)
const left=5.443,right=-5.443,high=5.34,low=2.864,bleed=6.174
const highR=.163,lowR=.17
export function bkRadiatorPorts(z){
 // Both moulded spigots project behind the end tanks, clear of the shroud.
 for(const [x,y,r] of [[left,high,highR],[right,low,lowR],[left,bleed,.058]]){
  cyl(black,[x,y,z-.418],r*.898,.419,'z',30)
  cyl(plastic,[x,y,z-.333],r*1.218,.084,'z',30)
  tor(plastic,[x,y,z-.575],r*.878,r*.075,'z',32)
 }
}
function branch(piece,k,label,source,row,a,b,path,r,note,hard=false){
 const category=source==='hvac'?'hvac':'cooling'
 piece(k,label,category,source,note,{drawingRows:row?[row]:[],connects:[a,b],ends:[path[0],path.at(-1)]})
 const c=new T.CatmullRomCurve3(path.map(V),false,'catmullrom',.43),len=c.getLength()
 line(hard?tube:seal,path,r,12*(path.length-1),false,20)
 for(const end of [0,1]){
  const at=t=>c.getPointAt(end+(end?-1:1)*t/len).toArray()
  if(hard){
   rod(alloy,at(.006),at(.13),r*1.28,14)
   rod(zinc,at(.085),at(.156),r*1.52,6)
  }else{
   rod(seal,at(.002),at(.197),r+.013,24)
   rod(steel,at(.073),at(.133),r+.021,28)
   const [x,y,z]=at(.102)
   const u=V(at(.124)).sub(V(at(.087))).normalize()
   const n=new T.Vector3(0,1,0)
   if(Math.abs(n.dot(u))>.85)n.set(1,0,0)
   n.addScaledVector(u,-n.dot(u)).normalize()
   const tab=d=>V([x,y,z]).addScaledVector(n,r+.041).addScaledVector(u,d).toArray()
   rod(steel,tab(-.041),tab(.043),.026,8)
   rod(steel,tab(.03),tab(.065),.025,6)
  }
 }
 return c
}
// Tank 3 in 406110902. Retain the three hose centres and the mounting tabs.
// The shell has a raised filler shoulder, a welded flange and moulded ribs.
// The two material tones describe the moulding, not a fluid measurement.
function reserveShell(x,z){
 const upper=mat(0xd2d3bb,.015,.39),lower=mat(0xa7b6a4,.015,.51)
 const rim=mat(0xdde0c7,.02,.42)
 // Sweep the rounded section across the width. The two ends taper into
 // the seam. The ribs follow the same section around the upper corners.
 const outline=[
  [0,6.535],[.734,6.535],[.77,6.56],[.77,6.907],[.751,7.013],
  [.697,7.097],[.60,7.161],[.475,7.196],[.28,7.218],
  [-.285,7.218],[-.494,7.20],[-.632,7.166],[-.715,7.091],
  [-.764,6.974],[-.78,6.831],[-.78,6.578],[-.737,6.535],[0,6.535]
 ]
 function wall(dx,i,raised=0){
  const [d,y]=outline[i],edge=Math.max(0,(Math.abs(dx)-.49)/.29)
  const lift=Math.min(1,(y-6.535)/.26)
  return [x+dx,y+lift*(raised-.206*edge**2),z+d*(1-.19*edge**2+raised*1.24)]
 }
 const last=outline.length-1
 grid(upper,40,last,(u,v)=>wall((u-.5)*1.55,Math.round(last*v)))
 for(const s of S){
  const points=[V([x+.783*s,6.765,z])],idx=[]
  for(let i=0;i<last;i++){
   points.push(V(wall(.775*s,i)))
   const a=i+1,b=(i+1)%last+1
   idx.push(0,s<0?a:b,s<0?b:a)
  }
  put(upper,new T.BufferGeometry().setFromPoints(points).setIndex(idx))
 }
 for(let j=-5;j<=5;j++){
  const dx=.124*j
  grid(rim,6,last-4,(u,v)=>wall(dx+(u-.5)*.066,2+Math.round((last-4)*v),.025*sin(Math.PI*u)-.005))
 }
 box(lower,[x,6.203,z],[1.534,.752,1.607],.19)
 box(rim,[x,6.556,z],[1.601,.097,1.693],.043)
 cyl(upper,[x,7.215,z-.079],.37,.14,'y',44,.395)
 tor(rim,[x,7.269,z-.079],.348,.025,'y',44)
}
export function bkCooling(piece,z,upper,lower){
 oilAndTurbo(piece)
 const hose=(k,name,row,a,b,path,r,note)=>branch(piece,k,name,'radiator',row,a,b,path,r,note)
 const info='End-tank spigot and hose clamps shown. Centreline and clip positions are estimates.'
 hose('upperHose','Upper radiator hose',4,'neck','rad',[upper,[1.506,6.112,3.55],[1.275,6.208,4.708],[1.654,6.204,5.548],[2.824,5.664,5.584],[3.731,5.178,5.297],[4.784,5.044,5.26],[5.372,5.117,5.523],[left,high,5.934],[left,high,z-.498]],highR,info)
 const tee=[-4.214,3.089,5.426]
 hose('lowerHose','Lower radiator hose',3,'thermostat','rad',[lower,[-2.933,3.349,3.388],[-3.241,3.231,4.29],[-3.811,3.104,5.22],tee,[-4.741,3.056,5.607],[-5.312,low,5.947],[right,low,6.229],[right,low,z-.498]],lowR,info)
 // The lower hose has a tee for the larger reservoir connection.
 cyl(plastic,tee,.191,.395,'x',24)
 cyl(plastic,[tee[0],tee[1]+.144,tee[2]],.118,.389,'y')
 piece('expansion','Coolant reservoir and pressure cap','cooling','bottle',
  'Two small hose connections on the ribbed shoulder and a larger return underneath. The shell profile and mounting points are estimates. The colour change marks the seam.',{drawingRows:[3]})
 // 2007 US workshop companion owner manual 8-17, lower drawing.
 // As seen from the front, the reservoir sits between the oil filler and
 // the washer neck, behind the small power-steering bottle.
 const x=-5.222,front=3.214
 reserveShell(x,2.416)
 const capY=7.36
 cyl(black,[x,capY,2.337],.329,.227,'y',40)
 for(let j=0;j<14;j++)cyl(black,[x+.321*cos(j*tau/14),capY,2.337+.321*sin(j*tau/14)],.047,.194)
 tor(steel,[x,capY+.119,2.337],.254,.013,'y')
 const ink=(a,b)=>[x+a,capY+.117,2.337+b]
 for(const s of S){
  for(let j=0;j<4;j++)rod(ivory,ink(.034*s+j*.038*s,-.039),ink(.034*s+j*.038*s,.048),.008,7)
  rod(ivory,ink(.034*s,-.045),ink(.154*s,-.045),.008,7)
  rod(ivory,ink(.034*s,.049),ink(.154*s,.049),.008,7)
  line(ivory,[ink(.079*s,-.076),ink(.051*s,-.124),ink(.082*s,-.171)],.01,10)
 }
 rod(ivory,ink(-.09,.123),ink(.09,.123),.009,7)
 for(const d of [-.141,.141]){
  cyl(ivory,[x+d,6.804,front+.078],.055,.306,'z')
  cyl(ivory,[x+d,6.804,front+.028],.093,.132,'z')
 }
 // 406110902: the rear foot and the forward stay for the steering
 // reservoir meet the apron. These mounting centres are illustrative.
 for(const [zFoot,forward] of [[2.047,false],[3.558,true]]){
  const xFoot=-6.247,h=6.526
  box(zinc,[-6.353,h-.099,zFoot],[.311,.138,.317],.026)
  cyl(zinc,[xFoot,h-.049,zFoot],.128,.098,'y',22)
  const tabZ=forward?3.244:zFoot
  box(ivory,[-6.043,h+.023,tabZ],[.529,.054,forward?.768:.264],.022)
  cyl(ivory,[xFoot,h+.024,zFoot],.136,.062,'y',22)
  for(const sign of S)box(ivory,[-5.949,h+.102,forward?tabZ-.205+sign*.096:zFoot+sign*.089],[.314,.144,.044],.018,[0,0,.344])
  if(!forward){
   cyl(steel,[xFoot,h+.071,zFoot],.106,.046,'y',24)
   cyl(steel,[xFoot,h+.115,zFoot],.069,.06,'y',6)
   cyl(zinc,[xFoot,h+.009,zFoot],.038,.204,'y',14)
  }
 }
 cyl(ivory,[x+.146,5.801,2.518],.116,.394)
 const run=(k,name,row,b,path,r,note)=>branch(piece,k,name,'bottle',row,'expansion',b,path,r,note)
 run('ventHose','Reservoir vent to radiator',2,'rad',[[x-.141,6.804,3.332],[x-.141,6.804,3.558],[-5.11,6.953,3.696],[-4.922,7.01,3.993],[-4.855,6.981,4.512],[-4.691,6.863,5.286],[-4.392,6.799,5.68],[-3.802,6.761,5.826],[-1.709,6.761,5.907],[1.245,6.761,5.92],[3.849,6.746,5.919],[5.145,6.682,5.916],[left,6.39,6.021],[left,bleed,6.234],[left,bleed,z-.498]],.058,'Radiator removal step 6 identifies the reservoir hose. Estimated run along the upper support.')
 run('reservoirBleed','Reservoir vent to water outlet',2,'neck',[[x+.141,6.804,3.332],[x+.141,6.804,3.519],[-4.901,6.784,3.658],[-4.676,6.79,4.046],[-4.606,6.723,4.578],[-4.407,6.547,5.311],[-4.218,6.482,5.608],[-3.81,6.469,5.761],[-1.103,6.478,5.779],[.701,6.536,5.628],[1.178,6.549,4.716],[1.064,6.419,3.701],[1.055,6.211,3.272],[1.112,6.117,3.008],[1.284,6.117,3.008]],.055,'Second small connection in the tank drawing. Outlet junction and actual routing require confirmation.')
 run('reservoirReturn','Reservoir lower hose to return tee',4,'lowerHose',[[x+.146,5.775,2.518],[x+.146,5.469,2.518],[-5.129,5.216,3.048],[-5.096,4.994,4.005],[-4.692,4.956,4.694],[-4.269,4.677,5.198],[-4.214,4.283,5.426],[-4.214,3.31,5.426]],.103,'Large bottom branch to the lower hose. Junction placement is estimated from the parts illustration.')
}

// HVAC Basic System Location Index (BK). The cabin is represented only by
// the interface blocks. Hose/Line HVAC uses a separate 1/2/3 numbering.
export function bkHVAC(piece){
 const base='Estimated mounting points. The cabin heater and evaporator cores are outside this model.'
 const node=(k,name,row,note)=>piece(k,name,'hvac','hvac',note,{drawingRows:[row]})
 node('heaterPorts','Heater core hose connections',1,base)
 box(black,[-2.142,6.076,-3.483],[.768,.411,.249],.086)
 for(const s of S){
  const x=-2.142+s*.181
  cyl(tube,[x,6.076,-3.327],.091,.333,'z')
  tor(seal,[x,6.076,-3.366],.126,.027)
 }
 node('acPorts','Evaporator expansion valve connections',1,base)
 box(zinc,[-3.352,6.132,-3.437],[.714,.431,.315],.052)
 for(const s of S){
  cyl(alloy,[-3.352+s*.162,6.132,-3.248],s<0?.118:.077,.192,'z')
  cyl(steel,[-3.352+s*.29,6.248,-3.267],.039,.08,'z',6)
 }
 node('acCompressor','A/C compressor and magnetic clutch',4,'Belt-side clutch and line fittings. Compressor support, supply wire and clutch clearance remain open.')
 const y=4.331,z=2.872
 cyl(alloy,[-3.625,y,z],.371,.508,'x',40)
 for(let i=0;i<5;i++)cyl(zinc,[-3.835+.098*i,y,z],.391,.032,'x',40)
 for(let i=0;i<4;i++){
  const a=tau*i/4+.713,cy=y+.349*sin(a),cz=z+.349*cos(a)
  cyl(steel,[-3.628,cy,cz],.055,.562,'x',14)
  cyl(zinc,[-3.337,cy,cz],.063,.051,'x',6)
 }
 box(alloy,[-3.609,4.419,3.228],[.457,.345,.227],.052)
 for(const x of [-3.758,-3.479])cyl(zinc,[x,4.441,3.351],.104,.178,'z',20)
 node('condenser','Condenser and receiver-drier',5,'In front of the engine radiator. The two refrigerant fittings are separate from the coolant end tanks.')
 const cz=7.562
 box(zinc,[0,4.414,cz],[8.109,3.878,.198],.053)
 for(let j=0;j<58;j++)box(tube,[0,2.579+.064*j,cz+.107],[8.066,.019,.031])
 for(const s of S){
  cyl(alloy,[s*4.082,4.42,cz],.128,3.962,'y',22)
  for(const h of [3.294,5.765])box(steel,[s*4.286,h,cz],[.415,.207,.162],.03)
 }
 cyl(zinc,[-3.831,4.693,7.849],.14,2.537,'y')
 for(const h of [3.643,5.619]){
  tor(alloy,[-3.831,h,7.849],.142,.021,'y')
  box(steel,[-3.831,h,7.726],[.203,.128,.219],.02)
 }
 for(const h of [4.263,5.712]){
  box(alloy,[-4.202,h,7.761],[.279,.221,.272],.045)
  cyl(zinc,[-4.323,h,7.885],.095,.248,'x',18)
 }
 const heater=(k,name,other,pts)=>branch(piece,k,name,'hvac',6,'heaterPorts',other,pts,.082,'Heater core tube pair per HVAC index. Engine takeoffs and bends remain provisional.')
 heater('heaterFeed','Heater hose at cylinder head','head',[
  [-2.323,6.076,-3.251],[-2.323,6.076,-2.957],[-2.586,6.159,-2.408],[-3.352,6.127,-1.711],[-3.396,6.124,-.913],[-3.354,6.125,-.562],[-3.287,6.125,-.262]
 ])
 heater('heaterReturn','Heater hose at block return','block',[
  [-1.961,6.076,-3.251],[-1.961,6.076,-2.934],[-2.147,6.214,-2.422],[-2.604,6.061,-1.955],[-2.783,5.338,-1.419],[-2.783,5.083,-.66],[-2.783,5.083,-.067]
 ])
 const ac=(k,name,a,b,pts,r,item)=>branch(piece,k,name,'hvac',7,a,b,pts,r,'Refrigerant lines removal, item '+item+'. Route and unions are approximate.',true)
 const suction=ac('acLow','A/C low-pressure hose','acPorts','acCompressor',[
  [-3.514,6.132,-3.236],[-3.514,6.132,-2.835],[-3.628,6.621,-2.114],[-3.711,7.047,-1.278],[-3.901,7.052,-.366],[-3.941,7.068,1.346],[-4.242,7.067,2.62],[-4.171,6.86,3.656],[-3.967,6.315,4.119],[-3.797,5.323,4.177],[-3.758,4.49,3.847],[-3.758,4.441,3.378]
 ],.081,2)
 // Insulated flexible section and ferrules. The two ends stay rigid.
 const sleeve=(c,l,h,r)=>{
  line(seal,Array.from({length:36},(_,i)=>c.getPointAt(l+(h-l)*i/35).toArray()),r,50,false,18)
  for(const t of [l,h])rod(steel,c.getPointAt(t-.009).toArray(),c.getPointAt(t+.009).toArray(),r+.009,18)
 }
 sleeve(suction,.391,.723,.102)
 const highLine=ac('acHigh','A/C high-pressure hose','acCompressor','condenser',[
  [-3.479,4.441,3.378],[-3.479,4.441,3.752],[-3.667,4.298,4.373],[-4.437,4.215,4.738],[-5.621,4.583,5.56],[-5.876,4.956,6.238],[-5.922,5.246,7.207],[-5.608,5.589,7.789],[-5.134,5.712,7.901],[-4.389,5.712,7.885]
 ],.06,1)
 sleeve(highLine,.147,.427,.078)
 ac('acLiquid','A/C liquid pipe','condenser','acPorts',[
  [-4.389,4.263,7.885],[-5.157,4.263,7.886],[-5.629,4.489,7.68],[-5.767,4.578,7.015],[-5.728,4.99,6.058],[-5.679,5.261,4.949],[-5.558,5.422,3.821],[-5.417,5.681,2.265],[-5.214,5.832,1.421],[-4.137,6.703,.966],[-3.781,6.692,.141],[-3.473,6.845,-1.17],[-3.273,6.287,-2.181],[-3.19,6.132,-2.774],[-3.19,6.132,-3.236]
 ],.043,3)
}

// The 2007 L3 TC cartridge mount has the cooler above its adapter.
// Lower assembly 10–13 and oil cooler removal 369644712 / 369648125.
function oilAndTurbo(piece){
 const x=-1.386,z=3.337
 piece('oilAdapter','Oil filter adapter','engine','lower','Adapter between the front block face, cartridge cup and cooler.',{drawingRows:[10]})
 cyl(alloy,[x,3.109,z],.369,.178,'y',42)
 box(alloy,[x,3.178,2.896],[.559,.245,.851],.082)
 for(const s of S){
  cyl(steel,[x+s*.256,3.181,2.583],.099,.424,'z',22)
  cyl(zinc,[x+s*.256,3.181,2.799],.069,.073,'z',6)
 }
 tor(seal,[x,3.198,z],.259,.02,'y')
 piece('oilFilter','Cartridge filter cup and drain plug','engine','lower','Removable cup below the adapter. The paper element is a separate group.',{drawingRows:[13]})
 for(const r of [.331,.362])grid(black,40,1,(u,v)=>[x+r*cos(tau*u),2.606+.437*v,z+r*sin(tau*u)],r<.35)
 cyl(black,[x,2.613,z],.365,.062,'y',16)
 tor(black,[x,3.008,z],.359,.035,'y')
 tor(seal,[x,2.949,z],.361,.012,'y')
 for(let j=0;j<12;j++){
  const a=tau*j/12
  rod(plastic,[x+.091*cos(a),2.583,z+.091*sin(a)],[x+.328*cos(a),2.583,z+.328*sin(a)],.026,6)
 }
 cyl(steel,[x,2.573,z],.102,.078,'y',6)
 piece('oilCartridge','Oil filter element','engine','lower','Separate paper cartridge and end seals.',{drawingRows:[12]})
 const paper=mat(0xc7a66c,.03,.83)
 for(let j=0;j<72;j++){
  const a=tau*j/72
  box(paper,[x+.222*cos(a),2.837,z+.222*sin(a)],[.144,.324,.014],0,[0,-a,0])
 }
 for(const h of [2.649,3.011]){
  cyl(zinc,[x,h,z],.308,.033,'y',44)
  tor(seal,[x,h,z],.132,.024,'y')
 }
 piece('oilCooler','Engine oil heat exchanger','cooling','oilCooler','Water-cooled exchanger on top of the filter adapter.',{drawingRows:[2]})
 cyl(alloy,[x,3.344,z],.347,.303,'y',42)
 for(let i=0;i<6;i++)tor(zinc,[x,3.232+.042*i,z],.344,.011,'y',42)
 cyl(steel,[x,3.518,z],.096,.068,'y',6)
 cyl(tube,[x-.382,3.375,z],.081,.228,'x',22)
 cyl(tube,[x+.376,3.375,z],.081,.228,'x',22)
 const note='One of two water hoses at the cooler. The distant connection is based on the parts catalog. Exact bends are unmeasured.'
 branch(piece,'oilCoolerWater','Oil cooler hose to thermostat','oilCooler',1,'oilCooler','thermostat',[
  [x-.443,3.375,z],[-2.073,3.375,z],[-2.265,3.521,3.127],[-2.421,3.539,2.792],[-2.744,3.465,2.758]
 ],.073,note)
 branch(piece,'oilCoolerPipe','Oil cooler hose to water pipe','oilCooler',1,'oilCooler','tbBypass',[
  [x+.443,3.375,z],[-.688,3.375,z],[-.53,3.349,3.504],[-.517,3.233,3.786],[-.517,3.211,4.042]
 ],.073,note)
 // The EGR removal drawing shows a coolant connection (1) and valve (2).
 // No claim is made for the gas passages or wiring to this assembly.
 piece('egr','Water-cooled EGR valve','cooling','egr','External valve on the exhaust side of the cylinder head. Gas passages and control circuit are omitted.',{drawingRows:[2]})
 const ex=1.289,ez=-.694
 cyl(alloy,[ex,5.389,ez],.188,.316,'y',28)
 cyl(black,[ex,5.627,ez],.152,.231,'y',26)
 cyl(zinc,[ex,5.52,ez],.205,.05,'y',24)
 box(alloy,[ex,5.439,-.461],[.315,.241,.327],.056)
 box(black,[ex,5.682,-.857],[.188,.112,.214],.031)
 cyl(steel,[ex,5.293,ez-.161],.078,.264,'z',16)
 const routing='Water connection inferred from the removal drawing and parts catalog. Housing passages, banjo angles and tube dimensions remain open.'
 branch(piece,'turboEgr','Turbocharger to EGR water hose','egr',1,'snail','egr',[
  [-.361,4.864,-1.368],[-.361,4.737,-1.024],[-.129,4.502,-.773],[.521,4.462,-.79],[.992,4.763,-.957],[ex,5.067,-1.198],[ex,5.293,-.948]
 ],.063,routing)
 // Turbo installation 375026126. The rigid line has an eye at the
 // turbo and a stop at the hose. Two sealing washers flank the eye.
 // The drawing does not establish the remote engine port or flow.
 bkTurboOil(piece)
 // The water eye belongs on a lateral boss. Keep the underside free
 // for the gasket, two bolts and corrugated return in 375011056.
 const port=[-.362,5.035,-1.992],joint=[-.813,4.105,-.631]
 const path=[[-.362,4.982,-2.092],[-.362,4.66,-2.092],[-.398,4.299,-2.013],[-.548,4.224,-1.86],[-.577,4.205,-1.537],[-.665,4.188,-1.22],[-.696,4.113,-.949],joint]
 piece('snail')
 cyl(zinc,[-.362,5.035,-1.964],.109,.126,'z',16)
 cyl(zinc,[-.361,4.872,-1.349],.1,.128,'z',16)
 piece('turboPipe','Turbocharger water pipe and banjo','cooling','turboMount',
  'Rigid pipe at the side of the turbo. The two sealing washers and hose stop follow 375026126. Bends and clocking are estimates.',
  {connects:['snail','turboWater'],ends:[port,joint]})
 const copper=mat(0xaa6945,.8,.37)
 const eye=(m,z,h,r)=>{
  const pt=(u,v,d)=>[port[0]+d*cos(tau*u),port[1]+d*sin(tau*u),z+(v-.5)*h]
  for(const d of [.055,r])grid(m,32,1,(u,v)=>pt(u,v,d))
  for(const v of [0,1])grid(m,32,1,(u,t)=>pt(u,v,.055+t*(r-.055)))
 }
 eye(tube,-2.092,.188,.118)
 for(const s of S)eye(copper,-2.092+s*.102,.019,.111)
 cyl(zinc,[-.362,5.035,-2.079],.056,.287,'z',24)
 cyl(steel,[-.362,5.035,-2.233],.104,.083,'z',6)
 line(tube,path,.056,48,false,20)
 const axis=V(joint).sub(V(path.at(-2))).normalize()
 const at=d=>V(joint).addScaledVector(axis,d).toArray()
 rod(tube,at(-.073),at(.104),.059,24)
 rod(zinc,at(-.048),at(.014),.084,24)
 branch(piece,'turboWater','Turbocharger coolant hose · engine side','turboMount',null,'turboPipe','block',[
  joint,[-1.075,4.126,-.466],[-1.941,4.167,-.446],[-2.36,4.277,-.386],[-2.36,4.352,-.08]
 ],.067,'Hose seated at the pipe stop. The engine connection is provisional.')
}

// BK drawings 375011056 and 375026126 show the lower oil line, its
// gasket and two bolts. The upper feed is supported by the 2007 parts
// catalogue only. Engine ports and line bends remain approximations.
function bkTurboOil(piece){
 const x=-.362,z=-1.623
 const gasket=mat(0x33383a,.48,.48),copper=mat(0xb66d44,.77,.37)
 piece('snail')
 cyl(zinc,[x,5.409,z],.111,.123,'y',24)
 box(zinc,[x,4.711,z],[.232,.14,.46],.035)
 for(const s of S)tor(steel,[x+s*.156,5.052,z],.36,.015,'x',34)
 const inlet=[-1.41,4.818,-.102],supply=[x,5.452,z]
 piece('turboFeed','Turbo oil supply and banjo bolts','engine','turboMount',
  'Upper supply tube in the 2007 parts catalogue. Exact union locations, clamp and installed bends are provisional.',
  {connects:['block','snail'],ends:[inlet,supply]})
 const feed=[[-1.41,4.818,-.237],[-1.236,4.824,-.278],[-1.037,4.845,-.31],[-.658,4.966,-.415],[-.51,5.014,-.669],[-.498,5.085,-.949],[-.342,5.315,-1.149],[x,5.491,-1.314],[x,5.551,z]]
 line(tube,feed,.034,70,false,16)
 const c=new T.CatmullRomCurve3(feed.map(V),false,'catmullrom',.43)
 for(const p of [.126,.304])rod(steel,c.getPointAt(p).toArray(),c.getPointAt(p+.037).toArray(),.046,20)
 cyl(tube,feed[0],.099,.161,'z',28)
 cyl(steel,[-1.41,4.818,-.222],.057,.27,'z')
 for(const seat of [-.329,-.144])cyl(copper,[-1.41,4.818,seat],.09,.029,'z')
 cyl(zinc,[-1.41,4.818,-.375],.09,.063,'z',6)
 cyl(tube,feed.at(-1),.097,.137,'y',28)
 for(const y of [5.473,5.629])cyl(copper,[x,y,z],.096,.025)
 cyl(steel,[x,5.553,z],.059,.234)
 cyl(zinc,[x,5.671,z],.086,.061,'y',6)
 const upper=[x,4.656,z],lower=[-.376,4.212,-.094]
 piece('turboReturn','Turbo oil drain, bellows and gasket','engine','turboMount',
  '375011056 and 375026126. Two-bolt flange below the turbo with a separate gasket and corrugated section. The block end is estimated.',
  {connects:['snail','block'],ends:[upper,lower]})
 box(gasket,[x,4.64,z],[.221,.026,.436],.012)
 box(tube,[x,4.609,z],[.219,.052,.423],.025)
 for(const s of S){
  cyl(steel,[x,4.566,z+s*.153],.054,.045,'y',6)
  cyl(zinc,[x,4.606,z+s*.153],.035,.102)
 }
 const path=[upper,[x,4.359,z],[x,4.297,-1.55],[-.354,4.261,-1.308],[-.364,4.242,-.771],[-.376,4.212,-.347],lower]
 line(tube,path,.078,52,false,20)
 for(let i=0;i<6;i++)tor(steel,[x,4.36+.034*i,z],.078,.013,'y',28)
 cyl(zinc,[-.376,4.212,-.152],.113,.123,'z',28)
 tor(gasket,[-.376,4.212,-.124],.111,.012,'z',26)
}

// L3 with TC, lower view of the steering location index. The rack return
// descends to a double-pass cooler at the nose before reaching the tank.
// Positions under the lower crossmember are reconstructed, in 100 mm units.
export function bkSteeringReturn(piece){
 const rack=[2.921,4.068,-1.671],tank=[-5.456,6.228,4.357]
 piece('psReturn','Power steering return and front cooler','hydraulics','steering',
  'The L3 turbo return crosses from the left valve to the front cooling loop. Port order, clamp stations and bends are estimates.',
  {connects:['rack','psBottle'],ends:[rack,tank]})
 const lo=2.032,hi=2.352,z=7.805
 const first=[-4.549,4.577,4.812],second=[-4.036,4.693,4.789]
 const rubber=(path,r)=>{
  line(seal,path,r,16*path.length,false,16)
  const c=new T.CatmullRomCurve3(path.map(V),false,'catmullrom',.43)
  for(const end of [0,1]){
   const at=t=>c.getPointAt(end+(end?-1:1)*t/c.getLength()).toArray()
   rod(seal,at(.001),at(.169),r+.007,20)
   rod(steel,at(.067),at(.121),r+.016,18)
  }
 }
 // 270918167, lower view. Return from the input side of the LHD
 // rack. The short metal leg and hose joint are illustrative.
 const union=[-3.373,4.346,-1.749]
 line(zinc,[rack,[2.704,4.107,-1.778],[2.446,3.878,-1.877],[1.953,3.645,-1.744],
  [1.373,3.628,-1.515],[-1.842,3.628,-1.515],[-2.506,3.639,-1.641],[-2.813,3.882,-1.863],[-3.039,4.188,-1.831],union],.043,168,false,16)
 cyl(steel,[2.857,4.068,-1.671],.075,.117,'x',6)
 rubber([union,[-3.878,4.587,-1.734],[-4.151,4.627,-1.753],[-4.617,5.216,-1.408],[-4.661,5.565,.671],[-4.743,5.371,2.543],[-4.59,5.155,3.82],[-4.633,4.665,4.476],first],.049)
 rubber([tank,[-5.456,5.889,4.357],[-5.29,5.798,4.655],[-4.982,5.589,4.979],[-4.534,5.36,5.161],[-4.27,5.04,4.985],second],.062)
 const reach=3.748
 const pass=(end,y,x,x0,entry)=>{
  const pts=[end,entry,[x,3.267,5.965],[x,2.478,5.933],[x,1.911,6.183],
   [x,1.657,6.596],[x,1.657,7.326],[x,1.721,7.624],[x0,y,y===lo?z+.203:z],
   [x0+.303,y,y===lo?z+.186:z],[x0+.775,y,z]]
  line(zinc,pts,.043,168,false,16)
  rod(zinc,pts.at(-1),[reach,y,z],.043,16)
  rod(alloy,end,V(end).lerp(V(entry),.19).toArray(),.055,16)
 }
 pass(first,lo,-4.141,-3.915,[-4.426,4.119,5.387])
 pass(second,hi,-3.667,-3.421,[-3.887,3.941,5.432])
 // Semicircular return bend and two paired isolators at the front.
 const radius=(hi-lo)/2
 line(zinc,Array.from({length:17},(_,i)=>[reach+radius*sin(i*tau/32),lo+radius*(1-cos(i*tau/32)),z]),.043,36,false,16)
 for(const x of [-2.572,2.724]){
  for(const y of [lo,hi]){
   cyl(seal,[x,y,z],.072,.181,'x',18)
   cyl(steel,[x,y,z],.085,.113,'x',18)
  }
  box(steel,[x,(hi+lo)/2,z-.058],[.112,hi-lo,.038],.018)
 }
}

// Cylinder head (I), item 1. The replaceable gasket sits between the head
// and a flanged housing. Hose centres and the internal passages are unmeasured.
export function bkOutlet(upper){
 const y=upper[1]+.065,z=2.398,face=1.6475
 box(seal,[face+.009,y,z],[.022,.413,.513],.01)
 box(zinc,[face+.063,y,z],[.094,.429,.522],.046)
 box(alloy,[face+.237,y,z],[.412,.374,.458],.152)
 cyl(zinc,[face+.431,y,z-.076],.177,.135,'x',32)
 cyl(alloy,[face+.51,y,z-.076],.126,.047,'x',24)
 for(const [h,d] of [[-.129,-.161],[.134,-.188],[-.146,.179]]){
  cyl(alloy,[face+.15,y+h,z+d],.069,.279,'x')
  cyl(steel,[face+.31,y+h,z+d],.063,.05,'x',20)
  cyl(tube,[face+.352,y+h,z+d],.052,.068,'x',6)
 }
 // Outlet elbow and bead, followed by the small connections for the
 // reservoir vent and the throttle water hose.
 line(alloy,[[1.92,y,2.391],[1.943,y,2.641],[1.886,6.151,2.817],[1.701,6.118,2.963],[1.512,6.112,3.04]],.186,56,false,28)
 cyl(alloy,[1.506,6.112,3.074],.17,.318,'z',32)
 tor(zinc,[1.506,6.112,3.037],.174,.025)
 tor(steel,[1.506,6.112,3.163],.164,.018)
 cyl(zinc,[1.411,6.117,3.008],.053,.328,'x',18)
 cyl(zinc,[1.675,6.112,2.914],.055,.254,'x',18)
}
