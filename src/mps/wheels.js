import {S,sample,pi,tau,cos,sin,mix,grid,mat,tire,seam,rubber,steel,chrome,black,alloy,seal,tor,cyl,box,rod,line} from '../bl/kit.js'
import {relief,wingMark} from '../bl/relief.js'
const rim=mat(0xdde0e2,.64,.26),satin=mat(0x8b919b,.63,.31),iron=mat(0x7d7c79,.72,.383)
const cast=mat(0xe2e4e6,.384,.292),bevel=mat(0xb9bcc1,.65,.247)
const tyreProfile=[[-.927,2.26],[-1.014,2.443],[-1.064,2.632],[-1.075,2.8],[-1.04,2.981],[-.967,3.137],[-.862,3.205],[-.604,3.24],[-.217,3.2535],[.217,3.2535],[.604,3.24],[.862,3.205],[.967,3.137],[1.04,2.981],[1.075,2.8],[1.064,2.632],[1.014,2.443],[.927,2.26]]
export function wheels({bk,piece,A,spec,spokes}){
 for(const s of S)for(const z of [0,-A]){
  const x=spec.track[z?1:0]*s/200,y=3.2535,post=(z?'R':'F')+(s>0?'L':'R'),corner=(z?'rear ':'front ')+(s>0?'left':'right')
  const at=(d,r,a)=>[x+s*d,y+r*cos(a),z+r*sin(a)]
  piece('tyre'+post,'Tyre · '+corner,'wheel','wheels',spec.tyre+'. Nominal unloaded radius 325.35 mm.')
  grid(tire,96,tyreProfile.length-1,(u,v)=>at(...tyreProfile[Math.round(v*(tyreProfile.length-1))],u*tau))
  for(const d of [-.592,-.198,.198,.592])tor(seam,[x+d,y,z],3.228-.038*d*d,.025,'x',86,5)
  for(const r of [2.493,2.61,2.937,3.014])tor(rubber,[x+s*(1.075-.791*(r-2.78)**2),y,z],r,.012,'x',74,4)
  for(let j=0;j<52;j++){
   for(const k of S)grid(seam,6,1,(u,v)=>at(k*mix(.528,.946,u),3.244-.046*u-.049*u**4,tau*j/52+.044*u+.019*v))
  }
  relief(rubber,spec.tyre,at(1.081,2.76,0),.145,1.573,s>0?'x':'-x',.024,.047,2.76)
  const dia=spec.brakes[z?1:0],r=dia/200
  piece('disc'+post,'Brake disc · '+corner,'brakes','brakes',dia+' mm nominal outside diameter. '+(z?'Solid rear disc.':'Ventilated front disc. Vane count and thickness are illustrative.'))
  if(z)cyl(iron,at(.381,0,0),r,.114,'x',64)
  else{
   // Separate friction faces and internal vanes. Preserve the pad surfaces.
   for(const side of S)cyl(iron,at(.381+side*.086,0,0),r,.072,'x',80)
   cyl(satin,at(.381,0,0),.82,.1,'x',48)
   for(let k=0;k<40;k++){
    const a=tau*k/40
    box(iron,at(.381,(r+.847)/2,a),[.1,r-.867,.044],0,[a,0,0])
   }
  }
  cyl(steel,at(.538,0,0),.819,.231,'x',44)
  for(const d of [.892,r-.084,r-.044])tor(steel,at(z?.438:.502,0,0),d,.009,'x',60,4)
  // Inboard swept face and machined lip around the hub.
  const inboard=z?.324:.259
  for(const d of [.803,.851,r-.033])tor(satin,at(inboard+.004,0,0),d,.007,'x',80,6)
  piece('caliper'+post,'Caliper · '+corner,'brakes','brakes','Sliding caliper with carrier, guide pins, boots and bleed screw. Casting, pad shape and operating clearances are estimates.')
  // Leave a slot for the rotor and its raised lip. Keep the bridge outside the entire swept disc.
  const angle=bk&&z?-1.42:1.42,pose=[angle+pi/2,0,0],half=z?.057:.122
  for(const side of S){
   const pad=.381+side*(half+.054),cheek=.381+side*(half+.159)
   box(seal,at(pad,r-.203,angle),[.077,.954,.346],.036,pose)
   box(side>0?alloy:steel,at(cheek,r-.087,angle),[.176,1.192,.616],.081,pose)
   if(side<0)cyl(steel,at(cheek-.093,r-.174,angle),.241,.21,'x',24)
  }
  for(const d of [-.35,.35]){
   const p=at(.381,r+.111,angle)
   p[1]+=d*cos(pose[0]);p[2]+=d*sin(pose[0])
   box(steel,p,[2*half+.423,.27,.152],.043,pose)
  }
  // The carrier bears on the upright, clear of the rotating drive shaft.
  // Front and rear pad, pin and cap profiles are illustrative. The hose
  // seat remains centred on the inboard piston boss.
  const hand=angle>0?1:-1
  const q=(d,h,u)=>[x+s*d,y+u*cos(angle)+hand*h*sin(angle),z+u*sin(angle)-hand*h*cos(angle)]
  const axis=(m,d,h,u,radius,length,n=22)=>cyl(m,q(d,h,u),radius,length,'x',n)
  const cheek=.381-half-.159,outer=.381+half+.159
  const slide=bk?.487:.515
  for(const k of S){
   const h=k*slide,u=r-.121
   // Guide sleeve, hex head and concentric folds in the rubber boot.
   axis(satin,cheek-.029,h,u,.139,.218)
   axis(steel,cheek-.182,h,u,.074,.178)
   axis(rubber,cheek-.18,h,u,.089,.122)
   for(let j=0;j<4;j++)tor(seal,q(cheek-.145-.024*j,h,u),.09,.012,'x',22,6)
   axis(alloy,cheek-.252,h,u,.081,.052,6)
   axis(black,cheek-.294,h,u,.087,.051)
   axis(satin,outer+.037,h,u,.106,.096)
   // The two fork arms run inboard to the fixed upright. Do not
   // attach them to the disc or occupy the CV joint's swept envelope.
   const fixed=bk&&z&&k>0?[s*7.016,3.648,z-.252]:[s*6.86,3.2535+k*.527,z+.145*hand]
   const lug=q(cheek-.079,k*.428,r-.405)
   rod(iron,fixed,lug,.081,14,.104)
   rod(satin,lug,q(cheek-.029,h,u),.098,14,.111)
   axis(steel,cheek-.114,k*.428,r-.405,.107,.14)
   axis(alloy,cheek-.2,k*.428,r-.405,.075,.065,6)
   axis(steel,cheek-.229,k*.428,r-.405,.034,.021,6)
   // C-shaped ribs at the outer pad.
   rod(satin,q(outer+.045,k*.371,r+.097),q(outer+.056,k*.369,r-.266),.065,12)
  }
  tor(satin,q(cheek-.164,0,r-.174),.241,.019,'x',40,7)
  tor(iron,q(cheek-.196,0,r-.174),.169,.018,'x',40,7)
  axis(satin,cheek-.122,.239,r-.05,.093,.153)
  axis(alloy,cheek-.195,.239,r-.05,.065,.087,6)
  axis(steel,cheek-.252,.239,r-.05,.036,.069)
  axis(black,cheek-.293,.239,r-.05,.054,.075)
  tor(seal,q(cheek-.269,.239,r-.05),.055,.008,'x',18,6)
  if(!z||bk){
   const flank=[[.061,slide,r-.135],[.121,.409,r-.201],[.128,.243,r-.185],[.124,.181,r-.06]]
   const walk=(a,k)=>a.map(([d,h,t])=>q(outer+d,k*h,t))
   line(alloy,[...walk(flank,-1),q(outer+.12,0,r-.071),...walk(flank,1).reverse()],.014,46,false,9)
  }else{
   for(const k of S)line(alloy,[q(outer+.057,k*slide,r-.139),q(outer+.131,k*.335,r-.111),q(outer+.12,0,r-.275)],.016,21,false,8)
  }
  piece('wheel'+post,'Alloy wheel · '+corner,'wheel','wheels','18 × 7J · 5 × 114.3 mm · '+spokes+' spokes. Offset and spoke shape estimated.')
  grid(satin,78,6,(u,v)=>at(mix(-.945,.971,v),2.208+.06*(2*v-1)**2,tau*u))
  for(const d of [-.909,.962])tor(satin,at(d,0,0),2.27,.086,'x',74)
  tor(rim,at(1.029,0,0),2.275,.049,'x',80)
  cyl(satin,at(.762,0,0),.769,.312,'x',42)
  cyl(rim,at(.914,0,0),.662,.097,'x',46)
  cyl(satin,at(.975,0,0),.324,.064,'x',28)
  tor(chrome,at(1.003,0,0),.31,.016,'x',32)
  wingMark(chrome,at(1.013,0,0),.512,s>0?'x':'-x')
  const section=[[-1,-.18],[-1,-.04],[-.764,.004],[0,.02],[.71,.0],[1,-.047],[.84,-.2],[-1,-.18]]
  for(let i=0;i<spokes;i++){
   const a=tau*i/spokes
   if(bk){
    // Broad cast face sweeping from the centre pad into the barrel.
    // Round over both edges before returning to the back of the spoke.
    const blade=(u,t,d)=>{
     const r=mix(.587,2.269,u)
     const width=.186+.082*(1-u)**3+.101*u+.104*u**11
     const offset=.928+.074*u+.079*sin(pi*u)-.011*u**8
     const p=at(offset+d,r,a)
     p[1]-=t*width*sin(a)
     p[2]+=t*width*cos(a)
     return p
    }
    const edge=[[-1,-.162],[-.984,-.046],[-.798,-.001],[-.705,.011],[0,.024],[.705,.011],[.798,-.001],[.984,-.046],[1,-.162],[-1,-.162]]
    for(let k=0;k<edge.length-1;k++){
     const [t,d]=edge[k],[t1,d1]=edge[k+1]
     grid([satin,bevel,chrome,cast,cast,chrome,bevel,satin,satin][k],14,1,(u,v)=>blade(u,mix(t,t1,v),mix(d,d1,v)))
    }
    continue
   }
   const blade=(u,[t,d])=>{
    const radius=mix(.555,2.259,u),w=.129+.032*(1-u)**4+.054*u**6
    const base=.947+.074*sin(u*pi*.951)+.066*u-.035*u**8
    const pt=at(base+d,radius,a)
    pt[1]-=t*w*sin(a);pt[2]+=t*w*cos(a);return pt
   }
   for(let j=0;j<7;j++)grid(j===2||j===3?rim:j===1?chrome:satin,10,1,(u,v)=>blade(u,section[j+v]))
  }
  for(let i=0;i<5;i++){
   const a=tau*i/5+pi/spokes
   if(bk)tor(bevel,at(.984,.5715,a),.141,.022,'x',26,6)
   cyl(seam,at(.961,.5715,a),.128,.061,'x',12)
   cyl(chrome,at(1.012,.5715,a),.091,.092,'x',6)
  }
  if(bk){
   tor(cast,at(1.009,0,0),2.213,.053,'x',96)
   tor(bevel,at(1.022,0,0),2.317,.023,'x',96)
   cyl(rubber,at(.936,2.046,pi/10),.046,.184,'x',10)
  }
 }
}
