import {bkSteeringReturn} from './bk-cooling.js'
import {ggDSC} from './gg-bay.js'
import {parts,S,tau,sin,cos,box,cyl,line,tor,mat,alloy,steel,chrome,seal,plastic,black,ivory,yellow} from '../bl/kit.js'
const zinc=mat(0x8d9293,.65,.327),lineMetal=mat(0x686963,.624,.344),poly=mat(0xddd8b1,.01,.398)
function lid(x,y,z,r,oil=false){
 cyl(black,[x,y,z],r,.122,'y',34)
 for(let j=0;j<24;j++)cyl(seal,[x+r*cos(tau*j/24),y,z+r*sin(tau*j/24)],.017,.104,'y',6)
 tor(oil?zinc:yellow,[x,y+.062,z],r*.584,.01,'y',24)
 box(oil?plastic:yellow,[x,y+.067,z],[.118,.016,.018])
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
 for(const s of S)bolt([-3.746+s*.126,6.529,3.078],.055)
 const psX=bk?-5.429:-3.861,psZ=bk?2.428:3.393,psY=bk?6.796:6.958
 part('psBottle','Power steering reservoir','powerSteering',[bk?6:8],bk?'Separate reservoir and suction hose.':'Pump-mounted tank, sealed at the case.')
 box(poly,[psX,psY,psZ],bk?[1.232,.974,.976]:[.87,.98,.791],.171)
 box(ivory,[psX,psY+.061,psZ],bk?[1.266,.104,1.015]:[.89,.085,.816],.04)
 cyl(poly,[psX,psY+.5,psZ],.241,.156)
 lid(psX,psY+.612,psZ,.279,true)
 if(bk){
  box(zinc,[-6.193,6.613,psZ],[.567,.105,.708],.042)
  box(steel,[-6.391,6.561,psZ],[.182,.317,.779],.041)
  for(const s of S)bolt([-6.214,6.684,psZ+s*.233],.065)
  hose('psFeed','Power steering suction hose','powerSteering',
   [[psX+.518,psY-.241,psZ],[psX+.779,psY-.25,psZ],[-4.456,6.583,3.172],[-4.261,6.5,3.213],[-3.948,6.41,3.172]],.096,'psBottle','psPump',[3,4])
 }else{
  tor(seal,[-3.738,6.533,3.238],.125,.043,'y',26)
  for(const s of S)box(steel,[-3.753+s*.238,6.516,3.244],[.05,.241,.167],.014)
 }
 hose('psPressure','Steering pump to rack','powerSteering',
  [[-3.773,6.154,3.293],[-3.812,6.063,3.559],[-4.269,5.572,3.59],[-4.431,5.252,2.336],[-4.434,5.072,.549],[-4.279,4.739,-1.289],[-3.583,4.463,-1.579],[-3.227,4.019,-1.58]],.046,'psPump','rack',bk?[2]:[])
 if(bk)return bkSteeringReturn(piece)
 hose('psReturn','Steering rack return · routing study','powerSteering',
  [[-2.839,4.025,-1.566],[-2.992,4.387,-1.587],[-4.151,4.627,-1.753],[-4.617,5.216,-1.408],[-4.588,5.862,.619],[-4.573,6.077,1.565],bk?[-4.734,6.449,1.763]:[-4.403,6.944,2.626],bk?[-4.979,6.54,2.008]:[-4.131,6.923,3.216]],.049,'rack','psBottle')
}
