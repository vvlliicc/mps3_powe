import {bkSteeringReturn} from './bk-cooling.js'
import {ggDSC} from './gg-bay.js'
import {parts,S,rod,tau,sin,cos,box,cyl,line,tor,mat,alloy,steel,chrome,seal,plastic,black,ivory,yellow} from '../bl/kit.js'
const zinc=mat(0x8d9293,.65,.327),lineMetal=mat(0x686963,.624,.344),poly=mat(0xddd8b1,.01,.398)
function lid(x,y,z,r,oil=false){
 cyl(black,[x,y,z],r,.122,'y',34)
 for(let j=0;j<24;j++)cyl(seal,[x+r*cos(tau*j/24),y,z+r*sin(tau*j/24)],.017,.104,'y',6)
 tor(oil?zinc:yellow,[x,y+.062,z],r*.584,.01,'y',24)
 if(oil){
  cyl(zinc,[x,y+.064,z],.039,.018)
  for(const a of [.26,2.88,4.71])rod(zinc,[x,y+.065,z],[x+.157*cos(a),y+.065,z-.157*sin(a)],.011,9)
 }else box(yellow,[x,y+.067,z],[.118,.016,.018])
}
function bolt(p,r=.057){
 cyl(steel,p,r*1.371,.047)
 cyl(chrome,p,r,.083,'y',6)
}
export function hydraulics({piece,bk,code},duct){
 const rear=bk?-3.624:-3.83,sz=rear+.306,sx=2.073,sy=6.626
 const part=(name,label,page,rows,description='')=>piece(name,label,'hydraulics',page,description,{drawingRows:rows})
 const hose=(name,label,page,points,r,from,to,rows=[],material=seal)=>{
  duct(piece,name,label,page,points,r,from,to,material,'hydraulics')
  if(rows.length)parts[code+'_'+name].drawingRows=rows
 }
 part('servo','Brake booster','boostServo',[bk?5:6],'Front of the bulkhead behind the brake master cylinder.')
 cyl(black,[sx,sy,sz],.864,.474,'z',54)
 tor(seal,[sx,sy,sz],.841,.057,'z',52)
 cyl(seal,[sx,sy,sz+.261],.611,.131,'z',44,.787)
 cyl(steel,[sx,sy,sz+.325],.368,.058,'z')
 const tap=[sx-.406,sy+.506,sz+.254]
 cyl(black,tap,.127,.202,'z')
 part('master','Brake master cylinder and reservoir','master',bk?[7,8]:[5])
 cyl(alloy,[sx,sy,sz+.768],.177,.887,'z')
 box(zinc,[sx,sy,sz+.388],[.784,.374,.107],.05)
 for(const s of S){
  cyl(steel,[sx+s*.29,sy,sz+.477],.073,.144,'z',6)
  cyl(poly,[sx,sy+.252,sz+.818+s*.195],.098,.429)
 }
 box(poly,[sx+.062,sy+.608,sz+.876],[.664,.574,.84],.139)
 box(ivory,[sx+.062,sy+.633,sz+.876],[.685,.06,.844],.029)
 cyl(ivory,[sx+.062,sy+.909,sz+.912],.221,.155)
 lid(sx+.062,sy+1.009,sz+.912,.261)
 if(bk)box(black,[sx+.427,sy+.561,sz+.897],[.141,.211,.295],.027)
 if(!bk)ggDSC({piece})
 else{
  part('dsc','DSC hydraulic unit and control module','absHydraulic',[1,3,4,5,6],'BK drawing 629776309. Both master feeds and the two front outlets face up. The rear outlets face the pump end. Select each wheel line to trace its path. Electrical terminals remain unverified.')
  const dx=-4.576,dz=-2.574,dy=6.445
  box(zinc,[dx,dy,dz],[1.144,.806,.74],.069)
  box(black,[dx,dy,dz-.464],[1.243,.976,.305],.069)
  cyl(steel,[dx,dy,dz+.543],.365,.467,'z',32)
  cyl(black,[dx,dy,dz+.767],.311,.048,'z',32)
  for(const s of S){
   box(steel,[dx+s*.558,dy-.531,dz],[.186,.298,.866],.037)
   bolt([dx+s*.558,dy-.367,dz+.352])
  }
  // The rear legs return to the bulkhead below the brake pipes.
  for(const s of S){
   const x=dx+s*.558,h=dy-.558
   box(zinc,[x,h,(dz+rear)/2+.108],[.182,.095,dz-rear+.027],.039)
   box(steel,[x,h+.071,rear+.145],[.266,.373,.131],.046)
   cyl(alloy,[x,h+.14,rear+.207],.083,.089,'z',6)
  }
  // HU/CM 629769873 and 629776309, viewed with the pump towards +Z.
  // The connector shell and lock are included. No inferred wire colours.
  const cx=dx-.749
  box(black,[cx,dy,dz-.417],[.36,.954,.397],.055)
  box(seal,[cx,dy,dz-.157],[.321,.842,.196],.047)
  box(plastic,[cx,dy,dz-.051],[.257,.745,.047],.022)
  for(const s of S){
   box(steel,[cx+s*.162,dy+.047,dz-.128],[.038,.737,.205],.017)
   cyl(zinc,[cx+s*.174,dy-.234,dz-.129],.055,.055,'x')
   cyl(steel,[dx+s*.384,dy+.27,dz+.421],.067,.118,'z',6)
   cyl(black,[dx+s*.384,dy+.27,dz+.485],.033,.014,'z')
  }
  box(steel,[cx,dy+.407,dz-.153],[.356,.062,.222],.019)
  for(let i=0;i<4;i++)box(seal,[cx,dy+.016+.074*i,dz-.021],[.177,.027,.016],.007)
  // Two front-wheel ports on the controller side of the top face.
  for(const s of S){
   const x=dx+s*.163
   cyl(steel,[x,dy+.433,dz-.182],.072,.092,'y',6)
   cyl(black,[x,dy+.481,dz-.182],.036,.01)
   tor(zinc,[x,dy+.479,dz-.182],.046,.009,'y',18)
   cyl(zinc,[dx+s*.409,dy+.448,dz+.185],.083,.127,'y',6)
  }
  const flare=.1/Math.sqrt(3) // 10 mm across flats in 629757814
  for(let j=0;j<2;j++){
   const x=dx+(j?-.409:.409),y=6.779+j*.127,z=sz+.719+j*.28,d=rear+.429+j*.112
   const h=7.211+j*.142
   const path=[[sx-.143,sy,z],[sx-.354,sy,z],[1.188,sy-.073,z],[.835,y,d],[.188,y,d],[-2.845,y,d],[-3.332,h,d],
     [x+.484,h,d],[x+.091,h,d+.092],[x,h,d+.305],[x,h,dz+.033],[x,h-.072,dz+.185],[x,dy+.471,dz+.185]]
   piece('brakePipe'+(j+1),'Master cylinder to DSC · '+(j+1),'hydraulics','absHydraulic',
    'DSC end at the '+(j?'secondary':'primary')+' inlet on drawing 629776309. Master-end port identity and pipe bends are illustrative.',
    {drawingRows:[2],connects:['master','dsc'],ends:[path[0],path.at(-1)]})
   line(lineMetal,path,.024,152,false,12)
   cyl(zinc,[path[0][0]-.051,sy,z],flare,.112,'x',6)
   cyl(steel,[x,dy+.524,dz+.185],flare,.082,'y',6)
  }
 }
 const mz=(bk?1.238:1.061)+2.52
 hose('servoLine','Brake booster vacuum hose',bk?'vacuumHose':'boostServo',
  [tap,[tap[0],tap[1],tap[2]+.307],[1.69,7.631,sz+.541],[2.701,7.873,sz+.671],[2.866,7.832,-1.673],[3.085,7.855,-.455],[3.228,7.824,1.582],[3.371,7.49,2.632],[3.373,6.872,3.781],[3.327,6.588,4.62],[2.566,6.437,5.243],[1.526,5.624,5.162],[.916,4.941,mz+.891],[.931,4.605,mz+.511]],.055,'servo','manifold',bk?[]:[1])
 part('psPump','Hydraulic power steering pump','powerSteering',[bk?5:1],'Belt driven. GG carries its reservoir on the pump.')
 cyl(alloy,[-3.722,6.029,2.552],.469,.415,'x',36)
 box(zinc,[-3.746,6.279,2.958],[.487,.472,.777],.105)
 for(const s of S)bolt([-3.746+s*.126,6.529,bk?2.886:3.078],.055)
 if(bk){
  cyl(zinc,[-3.741,6.517,3.183],.118,.066)
  cyl(zinc,[-4.009,6.379,3.207],.079,.232,'x',24)
  cyl(steel,[-4.053,6.379,3.207],.103,.049,'x',24)
 }
 const psX=bk?-5.761:-3.861,psZ=bk?4.297:3.393,psY=bk?6.655:6.958
 part('psBottle','Power steering reservoir','powerSteering',bk?[6]:[8,7,9],bk?'Separate reservoir and suction hose.':'Pump-mounted tank, sealed at the case.')
 box(poly,[psX,psY,psZ],bk?[1.232,.974,.976]:[.87,.98,.791],.171)
 box(ivory,[psX,psY+.061,psZ],bk?[1.266,.104,1.015]:[.89,.085,.816],.04)
 cyl(poly,[psX,psY+.5,psZ],.241,.156)
 lid(psX,psY+.612,psZ,.279,true)
 if(bk){
  // One screw through the steering reservoir lug, above the coolant
  // tank foot. Workshop views 681712452 and 406110902, item 1.
  box(poly,[-6.123,6.624,3.809],[.472,.091,.556],.04)
  cyl(poly,[-6.247,6.625,3.558],.137,.092,'y',22)
  cyl(zinc,[-6.247,6.601,3.558],.038,.263,'y',14)
  bolt([-6.247,6.706,3.558],.068)
  box(zinc,[-6.346,6.583,psZ],[.303,.119,.284],.033)
  box(steel,[-6.392,6.497,psZ],[.182,.304,.285],.027)
  // 681712452 items 3 and 4. Raised moulded elbow and a spring
  // band on each end of the suction hose. Clocking is estimated.
  const feed=[-5.183,7.317,4.297],pump=[-4.042,6.379,3.207]
  line(poly,[[-5.342,7.101,psZ],[-5.342,7.212,psZ],[-5.296,7.291,psZ],feed,[-5.097,feed[1],psZ]],.082,32,false,24)
  cyl(poly,[-5.342,7.136,psZ],.101,.075)
  cyl(ivory,[-5.182,feed[1],psZ],.107,.038,'x',26)
  piece('psFeed','Power steering suction hose','hydraulics','powerSteering',
   'Suction hose 4 at the upper elbow and pump, with both bands 3. The bend and clip positions are illustrative.',
   {drawingRows:[3,4],connects:['psBottle','psPump'],ends:[feed,pump]})
  line(seal,[feed,[-4.909,7.317,psZ],[-4.628,7.172,4.153],[-4.476,6.847,3.805],
   [-4.393,6.526,3.401],[-4.282,6.379,3.207],pump],.096,92,false,20)
  for(const [x,y,z] of [feed,pump]){
   const sign=x===feed[0]?1:-1,k=x+sign*.113
   cyl(seal,[x+sign*.094,y,z],.104,.172,'x',24)
   cyl(steel,[k,y,z],.117,.074,'x',28)
   for(const side of S)box(steel,[k+side*.017,y+.121,z+side*.024],[.032,.061,.018],.006,[side*.24,0,0])
  }
 }else{
  // 573170842, pump-side clips 7, reservoir 8, seal 9.
  cyl(poly,[-3.771,6.417,3.451],.106,.29,'z',28)
  cyl(poly,[-3.771,6.487,3.505],.116,.199)
  tor(seal,[-3.771,6.413,3.356],.111,.023,'z',26)
  for(const s of S)box(steel,[-3.753+s*.238,6.516,3.244],[.05,.241,.167],.014)
 }
 if(!bk)return ggSteeringPipes(piece)
 // 681712452 item 2. Two replaceable sealing washers sit above
 // and below the pump eye. 270918167 (L3 WITH TC) shows the line
 // continuing across the steering gear to the input side.
 const pump=[-3.741,6.551,3.183],rack=[2.921,4.165,-1.463]
 piece('psPressure','Steering pump to rack','hydraulics','powerSteering',
  'Pressure pipe 2 with pump eye, two sealing washers and bolt. Valve end at the left input of the rack. Port order, bends and dimensions are estimates.',
  {drawingRows:[2],connects:['psPump','rack'],ends:[pump,rack]})
 const copper=mat(0xb57951,.73,.328)
 const [x,y,z]=pump
 cyl(zinc,[x,y+.075,z],.111,.115,'y',32)
 for(const h of [.01,.141])cyl(copper,[x,y+h,z],.097,.024,'y',32)
 cyl(steel,[x,y+.06,z],.062,.235,'y',24)
 cyl(steel,[x,y+.164,z],.093,.034)
 cyl(chrome,[x,y+.206,z],.091,.067,'y',6)
 const joint=[-4.279,4.739,-1.289]
 line(lineMetal,[[x,y+.075,z+.079],[x,y+.075,3.486],[-3.886,6.521,3.713],[-4.137,6.074,3.812]],.046,48,false,18)
 rod(zinc,[-4.101,6.14,3.8],[-4.184,5.988,3.826],.068,20)
 line(seal,[[-4.137,6.074,3.812],[-4.269,5.572,3.59],[-4.431,5.252,2.336],[-4.434,5.072,.549],joint],.057,88,false,18)
 rod(steel,joint,[-4.304,4.773,-1.107],.07,18)
 line(lineMetal,[joint,[-3.591,4.418,-1.416],[-3.066,4.078,-1.354],[-2.427,3.893,-1.274],
  [-1.896,3.838,-1.271],[1.542,3.839,-1.271],[2.246,3.897,-1.277],[2.66,4.132,-1.337],rack],.046,168,false,16)
 cyl(steel,[2.857,4.165,-1.463],.075,.117,'x',6)
 bkSteeringReturn(piece)
}

// GG LHD, 576909530 and 576934327. Both connections sit by the steering
// input on the left. Only the station and joint types come from the plates.
function ggSteeringPipes(piece){
 const pump=[-3.773,6.154,3.293],inlet=[2.839,4.04,-1.586]
 piece('psPressure','Steering pump to rack','hydraulics','steeringGear',
  'Pressure pipe 5 and its bolted eye. The line crosses to the left end of the steering gear. Fitting dimensions and clocking are estimates.',
  {drawingRows:[5],connects:['psPump','rack'],ends:[pump,inlet]})
 const union=[-4.279,4.739,-1.289]
 line(seal,[pump,[-3.812,6.063,3.559],[-4.269,5.572,3.59],[-4.431,5.252,2.336],[-4.434,5.072,.549],union],.057,96,false,16)
 rod(zinc,pump,[-3.806,6.092,3.492],.074,16)
 rod(steel,union,[-4.324,4.788,-1.035],.069,16)
 line(lineMetal,[union,[-3.583,4.463,-1.579],[-3.219,4.203,-1.629],[-2.542,4.173,-1.584],[-1.739,4.125,-1.344],
  [-1.331,3.713,-1.282],[-1.093,3.548,-1.611],[-.877,3.64,-1.949],[-.448,3.734,-2.022],[.553,3.743,-2.023],
  [1.568,3.995,-1.987],[2.53,4.169,-1.785],[2.839,4.165,-1.587]],.046,180,false,16)
 cyl(zinc,[2.839,4.165,-1.586],.116,.104,'y',24)
 cyl(steel,[2.839,4.13,-1.586],.081,.198,'y',18)
 for(const y of [4.098,4.232])cyl(alloy,[2.839,y,-1.586],.109,.036,'y',24)
 cyl(chrome,[2.839,4.285,-1.586],.094,.089,'y',6)

 // 578738395. The return takes the long path across the front to
 // the pump-mounted tank. Tube bends and unions are approximate.
 const rack=[3.227,4.025,-1.566],tank=[-4.071,6.49,3.549]
 piece('psReturn','Steering rack return · routing study','hydraulics','steeringGear',
  'Rack to the pump-mounted reservoir via the front return pipe. Bends and clamp stations are estimates.',
  {drawingRows:[6],connects:['rack','psBottle'],ends:[rack,tank]})
 const a=[4.078,4.537,-1.338],b=[-4.669,5.05,4.262]
 const end=(path,r)=>{
  line(seal,path,r,18*path.length,false,16)
  for(const [p,q] of [[path[0],path[1]],[path.at(-1),path.at(-2)]]){
   const step=d=>p.map((v,i)=>v+d*(q[i]-v)/Math.hypot(...p.map((w,j)=>w-q[j])))
   rod(seal,p,step(.182),r+.008,16)
   rod(steel,step(.065),step(.129),r+.018,16)
  }
 }
 end([rack,[3.238,4.323,-1.57],[3.655,4.569,-1.511],a],.052)
 end([tank,[-4.071,6.197,3.549],[-4.12,6.008,3.984],[-4.454,5.907,4.268],[-4.711,5.424,4.146],b],.066)
 const z=8.35,y=2.156
 const pipe=[a,[4.592,4.898,-1.325],[5.114,5.014,-1.21],[5.277,5.046,-.826],[5.268,5.037,.452],[5.402,5.017,1.873],
  [5.012,4.847,2.515],[4.792,4.317,2.822],[4.743,4.143,3.298],[4.492,4.127,3.886],[4.198,4.127,4.545],[4.157,4.146,5.024],
  [3.972,2.83,5.886],[3.784,1.785,6.395],[3.784,1.732,7.115],[3.684,1.814,7.971],[3.452,y,z],[3.1,y,z],[-3.1,y,z],[-3.417,y,z],
  [-3.767,1.711,8.016],[-3.854,1.601,7.023],[-3.894,1.776,6.226],[-4.17,2.686,5.611],[-4.573,4.197,4.923],b]
 line(lineMetal,pipe,.047,384,false,14)
 for(const [p,i] of [[a,1],[b,pipe.length-2]])rod(zinc,p,p.map((v,j)=>v+.18*(pipe[i][j]-v)),.059,16)
}
