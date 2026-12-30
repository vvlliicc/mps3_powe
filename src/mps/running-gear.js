import {S,pi,tau,cos,sin,mix,sample,grid,mat,black,seal,steel,alloy,chrome,tor,cyl,box,ball,line,rod} from '../bl/kit.js'
const casting=mat(0x75787b,.64,.424),iron=mat(0x34383c,.65,.427),spring=mat(0x171921,.48,.337)
const boot=mat(0x1a1a1b,.06,.724)
const bolt=(p,axis='y',r=.095)=>cyl(alloy,p,r,.114,axis,6)
const pivot=(p,r=.25,axis='y')=>{
 cyl(iron,p,r,.371,axis,22)
 cyl(seal,p,r*.763,.397,axis)
 cyl(chrome,p,r*.39,.455,axis,6)
}
function link(a,b,r=.15){
 rod(iron,a,b,r,8,r*.89)
 pivot(a,r*1.45)
 pivot(b,r*1.27)
}
function damper(a,b,coil){
 const at=u=>a.map((v,i)=>mix(v,b[i],u))
 rod(steel,a,at(.65),.252)
 rod(chrome,at(.61),b,.115)
 rod(boot,at(.654),at(.838),.207)
 for(let i=0;i<8;i++)rod(seal,at(.657+i*.021),at(.671+i*.021),.224)
 cyl(iron,b,.437,.152)
 cyl(seal,b,.241,.29)
 if(coil)springUnit(at(coil==='wishbone'?.669:.577),at(.949),.513)
}
function springUnit(a,b,r){
 for(const p of [a,b]){cyl(iron,p,r+.119,.098);cyl(seal,p,r+.032,.166)}
 line(spring,sample(106,t=>[mix(a[0],b[0],t)+r*cos(t*tau*5.87),mix(a[1],b[1],t),mix(a[2],b[2],t)+r*sin(t*tau*5.87)]),.074,141,false,8)
}
function beam(a,b,w,h){
 const c=a.map((v,i)=>(v+b[i])/2)
 box(iron,c,[Math.hypot(b[0]-a[0],b[2]-a[2])+.12,h,w],Math.min(h,w)*.269,[0,-Math.atan2(b[2]-a[2],b[0]-a[0]),0])
}
function suspension(g){
 const {piece,spec,bk,A}=g
 const mark=(key,label,ref,num)=>piece(key,label,'suspension',ref,'',{drawingRows:ref==='front'&&num===1?[1,2]:[num]})
 for(const front of [true,false]){
  const z=front?0:-A,ref=front?'front':'rear',pref=front?'F':'R',label=front?'Front':'Rear'
  const id=(b)=>front?(bk?[6,4,5]:[8,6,7])[b]:bk?[9,6,7][b]:[8,7,7][b]
  const cy=front?2.26:2.656
  mark('member'+pref,label+' crossmember',ref,id(0))
  const half=front?(bk?4.226:4.572):4.044
  for(const j of S){
   const offset=j*(front?1.41:1.06)
   const path=[[-half,cy,z+offset],[-2.73,cy,z+offset*.891],[0,cy,z+offset*1.147],[2.73,cy,z+offset*.891],[half,cy,z+offset]]
   if(front&&j>0){
    // Rise around the front and lateral walls of the oil pan.
    path.splice(1,3,[-3.721,cy,z+3.617],[0,cy,z+3.665],[3.313,cy,z+3.627])
    // GG filter access. The contour between mounting points is estimated.
    if(!bk)path.splice(2,0,[-2.55,cy,4.066],[-1.082,cy,4.066])
   }
   if(!front||!bk&&j<0){
    // Clearance around the differential nose and the transfer flange.
    path[2][1]=front?1.689:1.793
    if(!front){path[1][1]=path[3][1]=3.03}
   }
   for(let i=0;i<4;i++){
    if(path[i][1]===path[i+1][1])beam(path[i],path[i+1],front?.649:.584,.414)
    else rod(iron,path[i],path[i+1],.214,8)
   }
   beam([half*j,cy,z-(front?1.65:1.29)],[half*j,cy,z+(front?1.65:1.29)],.687,.485)
   for(const d of S)pivot([half*j,cy,z+d*(front?1.429:1.153)],.355)
  }
   if(!front)for(const s of S){
    const P=(x,y,d=0)=>[s*x,y,z+d]
    // Upright mounting ears and bridge to the rear member.
    for(const a of [-.788,-.299])box(iron,P(3.851,3.325,a),[.472,1.42,.159],.07)
    beam(P(3.82,2.756,-.46),P(4.236,2.767,-.46),.556,.289)
    rod(casting,P(3.831,3.857,-.869),P(3.831,3.857,-.213),.092,12)
   }
  if(!bk&&front){
   mark('brace','Transverse member',ref,9)
   const edge=[-4.57,3.069,-3.174,3.069,-2.48,3.797,-1.103,3.797,-.415,3.069,4.57,3.069]
   for(let i=2;i<edge.length;i+=2)beam([edge[i-2],2.065,edge[i-1]],[edge[i],2.065,edge[i+1]],.421,.205)
   for(const k of S)beam([k*(half+.135),1.882,1.696],[k*half,2.037,3.075],.325,.243)
  }
  mark('stabilizer'+pref,label+' anti-roll bar',ref,id(1))
  const by=front?3.212:1.904,tip=front?-1.04:-.052,mid=front?-2.593:-2.658
  const barY=front?1.842:2.947,span=front?5.416:5.725
  line(iron,[[-5.932,by,z+tip],[-(front?5.655:5.898),front?barY:1.887,z+(front?-1.848:-1.121)],[-span,front?barY:1.997,z+mid],[-3.683,barY,z+mid],[-2.32,barY,z+mid],[0,front?1.997:barY,z+mid],[2.32,!front&&bk?2.156:barY,z+mid],[3.683,!front&&bk?2.061:barY,z+mid],[span,front?barY:1.997,z+mid],[front?5.655:5.898,front?barY:1.887,z+(front?-1.848:-1.121)],[5.932,by,z+tip]],bk?.121:front?.12:.115,58)
  for(const s of S){
   const anchor=!front&&bk&&s===1?[2.471,2.127]:[3.728,barY]
   const [x,y]=anchor
   box(boot,[s*x,y,z+mid],[.495,.437,.485],.121)
   rod(iron,[s*x,y,z+mid],[s*(front?3.491:3.97),front?2.19:2.828,z+(front?-1.313:-1.16)],.113,10)
   bolt([s*x,y+.213,z+mid])
  }
  for(const s of S){
   const suffix=pref+(s>0?'L':'R'),where=label.toLowerCase()+(s>0?' left':' right')
   const P=(x,y,d=0)=>[s*x,y,z+d],hub=P(spec.track[front?0:1]/200,3.2535)
   const row=(key,name,num)=>mark(key+suffix,name+' · '+where,ref,num)
   piece('hub'+suffix,'Hub and knuckle · '+where,'axles',front?'axle':'backAxle')
   cyl(casting,hub,.634,.598,'x')
   // Flange bears on the inboard face of the rotor.
   const seat=.381-(front?.244:.114)/2
   cyl(steel,[hub[0]+s*(seat-.048),hub[1],hub[2]],.761,.0962,'x',40)
   cyl(steel,P(7.143,3.2535),.503,.765,'x')
   rod(casting,P(6.838,2.139),P(6.704,4.033),.246,10,.341)
   for(let i=0;i<5;i++)bolt(P(7.453,3.2535+.464*cos(i*tau/5),.464*sin(i*tau/5)),'x')
   if(front){
    rod(casting,P(6.736,3.852,-.059),P(6.663,3.827,-.761),.134)
   }else{
    rod(casting,P(6.838,2.139),P(6.813,2.042,.299),.155)
    rod(casting,P(6.819,2.549,.055),P(6.702,2.595,.568),.164)
    rod(casting,P(6.79,2.419,-.101),P(6.336,2.42,-1.17),.182)
   }
   row('endLink','Stabilizer link',id(2))
   link(P(5.932,by,tip),P(front?(bk?6.367:6.018):5.924,front?4.762:2.46,front?.029:-.183),.072)
   if(front){
    if(bk){
     row('lower','Lower wishbone',3)
     const d=P(6.843,2.195)
     link(P(4.046,2.298,.728),d,.226)
     link(P(4.179,2.298,-1.398),d,.185)
     beam(P(4.175,2.277,-1.229),P(4.512,2.277,.671),.446,.293)
     row('strut','MacPherson strut and coil spring',1)
     damper(P(6.587,3.884,.141),P(5.381,8.012,-.308),true)
    }else{
     row('upper','Upper wishbone',3)
     // Fork passes around the damper. Do not run a chord through it.
     const q=P(6.508,5.445,-.193)
     for(const d of [-.927,.794]){
      const root=P(5.202,5.664,d)
      const elbow=P(6.119,5.576,d*.961)
      rod(iron,root,elbow,.147,10)
      rod(iron,elbow,q,.147,10,.137)
      ball(iron,elbow,[.147,.147,.147])
      pivot(root,.213)
     }
     pivot(q,.187)
     rod(casting,P(6.71,3.766),q,.178)
     row('lowerF','Lower arm · forward',4)
     link(P(4.382,2.184,1.272),P(6.854,2.192,.261),.179)
     row('lowerR','Lower arm · aft',5)
     link(P(4.373,2.267,-1.46),P(6.81,2.195,-.257),.2)
     row('shock','Front damper and coil spring',1)
     damper(P(5.999,2.264,.514),P(5.727,7.992,-.085),'wishbone')
    }
   }else{
    row('shock','Shock absorber',1)
    damper(P(6.336,2.42,-1.17),P(6.072,bk?7.653:7.028,-1.043),false)
    row('lower','Spring seat and lower arm',bk?3:4)
    link(P(3.478,2.466,-.37),P(6.873,2.296,-.218),.228)
    beam(P(3.498,2.462,-.398),P(6.819,2.462,-.225),.793,.331)
    beam(P(5.072,2.463,-.228),P(5.072,2.463,-1.264),1.349,.331)
    row('spring','Coil spring',2)
    springUnit(P(5.281,2.686,-1.392),P(5.168,bk?5.39:5.677,-1.331),.655)
    row('upper','Upper arm',bk?4:3)
    link(P(3.831,3.857,-.41),P(6.696,4.024,-.09),.16)
    row('lateral','Lateral link',5)
    link(P(3.795,2.734,1.139),P(6.702,2.595,.568),.141)
    row('trailing','Trailing arm',bk?8:6)
    link(P(6.118,2.643,4.029),P(6.128,2.011,.667),.201)
    rod(iron,P(6.128,2.011,.667),P(6.813,2.042,.299),.179)
   }
  }
 }
 piece('rack','Steering rack and tie rods','axles','steering',bk?
  'L3 with TC. Hydraulic lines meet at the left steering input. Valve port spacing and angle are illustrative.':'')
 if(bk){
  // 270918167, lower view, item 4. Separate LHD pinion housing.
  cyl(casting,[3.162,3.911,-1.581],.212,.576,'x',28)
  box(casting,[3.151,4.122,-1.574],[.5,.346,.405],.072)
  rod(casting,[3.185,4.178,-1.615],[3.185,4.524,-1.799],.184,28,.145)
  rod(iron,[3.185,4.483,-1.778],[3.185,4.579,-1.829],.159,24)
  rod(steel,[3.185,4.533,-1.804],[3.185,4.722,-1.904],.079,20)
 }
 cyl(casting,[0,3.911,-1.581],.16,7.469,'x')
 for(const s of S){
  for(let i=0;i<10;i++)cyl(boot,[s*(3.744+i*.095),3.911,-1.581],.227-.008*i,.118,'x',16,.16-.008*i)
  link([s*4.602,3.911,-1.581],[s*6.663,3.827,-.761],.074)
 }
}
function axle(g,rear,s){
 const {piece,A,spec}=g,z=rear?-A:0
 const x0=rear?.864:s>0?3.256:2.688
 const end=spec.track[rear?1:0]/200
 const P=(x,d=.0)=>[s*x,3.2535+d,z]
 piece('cv'+(rear?'R':'F')+(s>0?'L':'R'),(rear?'Rear':'Front')+' drive shaft · '+(s>0?'left':'right'),'drive',rear?'rearShaft':'frontShaft','CV joints and shaft.',{ends:[P(x0),P(end)],connects:[rear?'rearDiff':'frontDiff','hub'+(rear?'R':'F')+(s>0?'L':'R')]})
 rod(steel,P(x0),P(end),.149)
 for(const [u,d] of [[x0,1],[end,-1]]){
  cyl(casting,P(u+.306*d),.387,.716,'x',28)
  for(let i=0;i<7;i++){
   cyl(boot,P(u+d*(.728+.111*i)),.411-.031*i,.118,'x',20,.338-.028*i)
  }
  for(const [q,r] of [[.701,.394],[1.448,.204]])cyl(alloy,P(u+d*q),r,.071,'x')
 }
}
// The location indexes identify the switch and seals. These estimated
// diameters are for illustration only. A seal is not a fitment specification.
function oilSeal(p,axis,r){
 tor(iron,p,r,.044,axis,36,8)
 tor(boot,p,r-.065,.057,axis,36,8)
 tor(alloy,p,r+.047,.018,axis,36,6)
}
function gearboxDetails({piece,bk}){
 piece('gearSeals','Differential output seals','gear','trans','',{drawingRows:[3]})
 for(const x of [1.774,3.351])oilSeal([x,3.2535,0],'x',.475)
 piece('neutral','Neutral switch and connector','gear','trans','',{drawingRows:[4]})
 cyl(steel,[3.848,4.737,-.552],.161,.291,'z',14)
 cyl(casting,[3.848,4.737,-.709],.188,.123,'z',6)
 box(boot,[3.848,4.737,-.863],[.319,.287,.281],.065)
 box(iron,[3.848,4.894,-.839],[.158,.061,.241],.013)
 if(!bk)return
 piece('shift','Shift lever, select cable and shift cable','gear','trans','Approximate linkage and cable routes.',{drawingRows:[5]})
 box(iron,[0,5.961,-13.147],[1.488,.204,1.662],.088)
 for(const s of S){
  const x=3.181+s*.251
  box(steel,[x,5.778,.171],[.323,.431,.399],.046)
  rod(casting,[x,5.89,.174],[x,5.948,-.329],.109)
  pivot([x,5.978,-.341],.123)
  line(boot,[[x,5.981,-.34],[x,5.759,-1.136],[x-.359,5.234,-2.226],[2.495+s*.227,5.174,-4.151],[.817+s*.211,4.182,-6.418],[s*.295,4.081,-9.638],[s*.348,5.857,-12.416],[s*.336,6.031,-13.153]],.082,64,false,9)
  cyl(steel,[x,5.781,-1.077],.108,.215,'z',16)
  rod(steel,[s*.336,6.046,-13.144],[0,6.307,-13.146],.086)
  for(const d of S)bolt([s*.562,6.102,-13.147+d*.678],'y',.068)
 }
 ball(boot,[0,6.146,-13.173],[.428,.336,.458])
 rod(chrome,[0,6.21,-13.163],[0,7.64,-13.424],.09)
 ball(boot,[0,7.693,-13.437],[.302,.311,.306])
 tor(alloy,[0,7.812,-13.437],.275,.023,'y')
}
function rearDetails({piece,A}){
 piece('transferSeal','Transfer oil seal','drive','transfer','',{drawingRows:[2]})
 oilSeal([0,3.057,-1.626],'z',.554)
 piece('rearSeals','Rear differential side gear seals','drive','diff','',{drawingRows:[2]})
 for(const s of S)oilSeal([s*1.177,3.254,-A],'x',.473)
 piece('pinionSeal','Companion flange oil seal','drive','diff','',{drawingRows:[3]})
 oilSeal([0,3.254,-A+1.086],'z',.695)
 piece('oilTemp','Rear differential oil temperature sensor','drive','awd','',{drawingRows:[1]})
 cyl(casting,[.91,3.439,-A-.958],.136,.351,'z',16)
 cyl(steel,[.91,3.439,-A-1.14],.181,.136,'z',6)
 box(boot,[.91,3.439,-A-1.342],[.265,.224,.337],.05)
 piece('solenoid','AWD solenoid','drive','awd','',{drawingRows:[2]})
 cyl(iron,[.753,3.298,-A+1.699],.228,.499,'x',20)
 box(boot,[1.089,3.298,-A+1.699],[.289,.333,.312],.044)
}
// GG diagram 0318 establishes circuit endpoints and its routing view
// identifies the areas of the car. No pin, wire length or clip position
// is inferred from the illustration.
function awdHarness({piece,A}){
 piece('awdControl','AWD control module · 0318-01','drive','awd','Lower instrument panel area.',{drawingRows:[3]})
 box(iron,[5.749,6.192,-6.429],[1.075,1.067,.424],.051)
 box(boot,[5.23,6.185,-6.437],[.244,.56,.368],.044)
 for(const s of S){
  box(casting,[5.725,6.192+s*.67,-6.396],[.237,.382,.116],.027)
  bolt([5.725,6.192+s*.72,-6.481],'z')
 }
 for(const s of S){
  const sensor=s===1,end=sensor?[.91,3.439,-A-1.475]:[1.207,3.298,-A+1.699]
  const start=[5.154,6.185+s*.124,-6.437]
  const shared=[start,[4.991+s*.036,6.153+s*.124,-6.476-s*.084],[5.338+s*.109,5.051+s*.111,-6.858-s*.094],[6.944+s*.118,4.096+s*.101,-7.527-s*.098],[6.968+s*.118,3.409,-11.57],[6.899+s*.118,3.587,-15.914],[6.911+s*.118,4.393,-20.244],[6.382+s*.118,4.541,-21.149-s*.064],[6.211+s*.073,4.36,-22.862-s*.083],[6.207+s*.065,3.447,-23.144-s*.083],[6.18+s*.067,3.092,-23.432-s*.107],[5.646,3.046,-23.709-s*.107],[4.683,3.428,-23.934-s*.101],[2.289,4.034,-24.284-s*.191]]
  const branch=sensor?[[1.799,4.142,-A+.386],[1.747,4.112,-A-1.348],[1.308,3.881,-A-2.193],[.91,3.439,-A-1.845],end]:[[1.877,3.792,-A+2.674],[1.632,3.674,-A+2.165],[1.512,3.298,-A+1.699],end]
  piece(sensor?'tempBranch':'clutchBranch',sensor?'Oil temperature sensor branch · 0318-04':'AWD solenoid branch · 0318-02','drive','awdCircuit',
   sensor?'Functional connection through the short cord 0318-03. The path is illustrative.':'Functional connection to the coupling. The path is illustrative.',
   {ends:[start,end],connects:['awdControl',sensor?'oilTemp':'solenoid']})
  line(boot,shared.concat(branch),.055,94,false,9)
  for(const p of [start,end])box(seal,p,[.127,.13,.163],.018)
  // Illustrative bulkhead boot at the transition from sill to underfloor.
  const through=shared[8]
  rod(boot,[through[0],through[1]-.28,through[2]+.006],[through[0],through[1]+.28,through[2]-.006],.072,16)
  if(sensor)box(casting,[.91,3.439,-A-1.778],[.173,.15,.287],.027)
 }
}
function gear(g){
 const {piece,bk,A,spec}=g
 piece('trans',spec.gear+' · six-speed transaxle','gear','trans',spec.drive+' transmission housing.',{transmission:spec.gear,drawingRows:[1]})
 const center=[2.172,4.269,.894]
 cyl(casting,center,1.875,1.018,'x',44,2.061)
 cyl(casting,[1.624,4.269,.894],2.083,.133,'x',56)
 tor(steel,[1.594,4.269,.894],1.948,.052,'x')
 for(let i=0;i<16;i++){
  const t=i*tau/16
  rod(alloy,[1.715,4.269+1.926*cos(t),.894+1.926*sin(t)],[2.749,4.269+1.65*cos(t), .894+1.65*sin(t)],.083,6)
  bolt([1.739,4.269+1.969*cos(t),.894+1.969*sin(t)],'x')
 }
 for(const [y,z,r] of [[3.323,0,.764],[4.406,1.34,1.187],[4.978,.29,.887]]){
  cyl(casting,[3.624,y,z],r,2.284,'x',29,r*.872)
  for(let j=0;j<5;j++)cyl(alloy,[2.662+.476*j,y,z],r*(.938+j*.031),.075,'x',27)
  cyl(steel,[4.801,y,z],r*.79,.1,'x')
  for(let j=0;j<6;j++)bolt([4.856,y+r*.694*cos(j*pi/3),z+r*.694*sin(j*pi/3)],'x')
 }
 piece('frontDiff','Front final drive','drive','trans')
 cyl(iron,[.284,3.2535,0],.295,6.172,'x')
 cyl(casting,[2.568,3.2535,0],1.051,1.670,'x',34)
 for(const s of S)axle(g,false,s)
 gearboxDetails(g)
 if(bk)return
 piece('transfer','Transfer unit','drive','transfer','Front power take-off for the propeller shaft.',{drawingRows:[4]})
 cyl(casting,[.811,3.2535,-.396],.676,2.079,'x',32)
 cyl(casting,[0,3.057,-.976],.628,1.352,'z',26,.624)
 for(let i=0;i<6;i++)cyl(alloy,[.001+i*.276,3.2535,-.396],.699,.071,'x')
 piece('transferCooler','Transfer oil cooler','drive','transfer','',{drawingRows:[3]})
 for(let i=0;i<6;i++)cyl(i%2?steel:alloy,[.717,3.829+i*.068,-.872],.283,.083)
 piece('prop','Propeller shaft and carrier bearings','drive','propshaft','Three shaft sections and two centre supports.',{ends:[[0,3.057,-1.523],[0,3.254,-A+2.36]],connects:['transfer','coupling']})
 const p=t=>[0,mix(3.057,3.254,t),mix(-1.523,-A+2.36,t)]
 const stations=[0,.307,.638,1]
 for(let j=0;j<3;j++)rod(steel,p(stations[j]),p(stations[j+1]),.326,28)
 for(const t of stations){
  cyl(iron,p(t),.531,.498,'z')
  tor(steel,p(t),.501,.078)
  if(t===0||t===1)for(let i=0;i<6;i++){
   const [x,y,z]=p(t)
   bolt([.444*cos(tau*i/6),y+.444*sin(tau*i/6),z+.21],'z',.073)
  }
 }
 for(const t of stations.slice(1,3)){
  const [,y,z]=p(t)
  for(const s of S){
   box(iron,[s*.684,y+.212,z],[.611,.124,.413],.042)
   bolt([s*.842,y+.138,z])
  }
  tor(boot,p(t),.486,.126)
 }
 piece('coupling','Electronically controlled AWD coupling','drive','awd','',{drawingRows:[4]})
 cyl(casting,[0,3.254,-A+1.706],.763,1.364,'z',32)
 for(let i=0;i<6;i++)tor(steel,[0,3.254,-A+1.25+.187*i],.759,.036)
 piece('rearDiff','Rear differential','drive','diff','',{drawingRows:[4]})
 ball(casting,[0,3.254,-A],[1.284,1.048,1.427])
 cyl(iron,[0,3.254,-A-1.058],.944,.227,'z')
 for(let i=0;i<8;i++){
  const t=i*pi/4
  bolt([.826*cos(t),3.254+.826*sin(t),-A-1.167],'z')
  box(casting,[(i-3.5)*.174,3.254,-A-1.162],[.085,1.38,.182],.033)
 }
 for(const s of S)axle(g,true,s)
 rearDetails(g)
 awdHarness(g)
}
export function runningGear(g){
 suspension(g)
 gear(g)
}
