import {wingMark,relief} from './relief.js'
import {T,S,pi,tau,sin,cos,mix,clamp,V,sample,curve,mat,paint,black,seal,tire,plastic,seam,piano,alloy,chrome,steel,rubber,glass,smoke,red,amber,ivory,yellow,blue,part,shell,box,ball,cyl,rod,tor,line,grid,belt,badge,put} from './kit.js'
const wheelMetal=mat(0x676973,.67,.273),rimFace=mat(0x959aa5,.7,.211),rub=mat(0x191a1d,.025,.72),rotor=mat(0x999896,.85,.32),caliper=mat(0x9e1319,.45,.33),y=3.186
const tireSection=[[-.93,2.26],[-1.027,2.39],[-1.105,2.57],[-1.125,2.76],[-1.08,2.94],[-1.015,3.055],[-.906,3.13],[-.714,3.172],[-.23,3.186],[.23,3.186],[.714,3.172],[.906,3.13],[1.015,3.055],[1.08,2.94],[1.125,2.76],[1.105,2.57],[1.027,2.39],[.93,2.26]]
for(let s of S)for(let z of [0,-26.4]){
 let x=s*(z?7.625:7.675),code=(z?'R':'F')+(s>0?'L':'R'),name=(z?'rear':'front')+' '+(s>0?'left':'right'),r=z?1.4:1.6
 const P=(a,d,angle)=>[x+s*a,y+d*cos(angle),z+d*sin(angle)]
 part('tyre'+code,'Tire · '+name,'Factory size 225/40 R18. Nominal outside diameter 637.2 mm unloaded.','chassis',{number:'225/40 R18'})
 grid(tire,88,tireSection.length-1,(u,v)=>P(...tireSection[Math.round(v*(tireSection.length-1))],tau*u))
 for(let i of [-.64,-.19,.19,.64])tor(seam,[x+i,y,z],3.173-.033*i*i,.027,'x',86,5)
 for(let i of [2.51,2.57,2.88,2.94])tor(rub,[x+s*(i>2.8?1.156-(i-2.7)*.34:1.10),y,z],i,.018,'x',74,5)
 for(let i=0;i<62;i++){
  let a=i*tau/62
  for(let h of S)grid(rub,6,1,(u,v)=>P(h*mix(.38,1.066,u),3.19-.024*u-.169*u**6,a+.014*v+.071*u*u))
  for(let h of S)grid(seam,6,1,(u,v)=>P(h*mix(.667,1.044,u),3.185-.022*u-.137*u**3,a+.016*v+.032*u))
  grid(seam,7,1,(u,v)=>P(mix(-.145,.145,u),3.189,a+.011*v+.017*Math.abs(u-.5)))
 }
 relief(rubber,'225/40 R18',P(1.133,2.716,0),.169,1.742,s>0?'x':'-x',.039,.065,2.716)
 // BL MPS homologation, page 6, g4/g5, and ESI 04-11.
 // Plate spacing is nominal. Vane count and caliper profile are estimates.
 const half=z?.055:.125
 part('brake'+code,'Brake rotor · '+name,(z?'280 × 11 mm solid':'320 × 25 mm ventilated')+' disc. Nominal new dimensions.','chassis')
 if(z)cyl(rotor,P(.47,0,0),r,2*half,'x',76)
 else{
  for(const k of S)cyl(rotor,P(.47+k*.089,0,0),r,.072,'x',76)
  cyl(steel,P(.47,0,0),.865,.106,'x',54)
  for(let j=0;j<40;j++){
   const a=j*tau/40
   box(steel,P(.47,1.23,a),[.106,.705,.043],0,[a,0,0])
  }
 }
 cyl(steel,[x+s*.61,y,z],.82,.26,'x',56)
 for(let i of [.84,.88,r-.03,r-.084])tor(steel,P(.47+half,0,0),i,.009,'x',76,4)
 part('caliper'+code,'Brake caliper · '+name,'Pad faces straddle the rotor. Caliper section and port position are approximate.','chassis')
 const anchor=z?-27.62:-1.434,angle=.166
 const mount=(d,h,lift=0)=>[x+s*d,3.431+h*cos(angle)-lift*sin(angle),anchor+h*sin(angle)+lift*cos(angle)]
 for(const k of S){
  const d=.47+k*(half+.15)
  box(seal,mount(.47+k*(half+.05),0,.032),[.083,1.113,.322],.025,[angle,0,0])
  box(k>0?caliper:steel,mount(d,0),[.153,1.277,.565],.071,[angle,0,0])
  for(const h of [-.406,.406]){
   cyl(k>0?caliper:steel,mount(d,h),.263,.153,'x',24)
   cyl(k>0?wheelMetal:steel,mount(d+k*.076,h),.067,.039,'x',6)
  }
 }
 for(const h of [-.37,.37])box(caliper,mount(.47,h,-.282),[2*half+.414,.271,.137],.038,[angle,0,0])
 const d=z?.225:.163
 cyl(steel,mount(d+.009,0),.119,.137,'x',16)
 cyl(wheelMetal,mount(d-.036,0),.089,.079,'x',6)
 part('wheel'+code,'Wheel · '+name,'Alloy wheel 18 × 7,5 inches. Spoke profile estimated from photographs.','chassis',{number:'18 × 7.5J'})
 // The inner lip is annular. A solid end plate would close the
 // caliper cavity and block the hose from the strut.
 belt(black,t=>P(-.876,2.236,t*tau),t=>P(-.786,2.209,t*tau),76,1)
 tor(wheelMetal,[x-s*.831,y,z],2.214,.034,'x',76)
 grid(wheelMetal,76,5,(u,v)=>P(mix(-.953,1.003,v),2.206+.065*sq2(v),u*tau))
 function sq2(v){return (v-.55)**2*4}
 for(let t of [-.966,1.034])tor(wheelMetal,[x+s*t,y,z],2.281,.102,'x',80)
 tor(rimFace,[x+s*1.092,y,z],2.285,.051,'x',87)
 cyl(wheelMetal,[x+s*.812,y,z],.794,.328,'x',42)
 cyl(piano,[x+s*.994,y,z],.323,.135,'x',33);tor(alloy,[x+s*1.055,y,z],.301,.026,'x')
 for(let i=0;i<5;i++){
  let a=i*tau/5
  for(let d of S){
   // Broad Y root, a milled face and two bevels. Use an actual cross-section for
   // the painted wheel rather than a cylinder with a reflected stripe.
   const spoke=(u,v)=>{
    const rad=mix(.493,2.287,u),w=.157+.135*(1-u)**4+.092*u**9
    const t=a+d*(.3-.172*(1-u)**2+.018*u*u)
    const shoulder=.954+.217*sin((u-.16)*2.996)-.079*u*u
    const lateral=w*v[0],p=P(shoulder+v[1],rad,t)
    p[1]-=lateral*sin(t);p[2]+=lateral*cos(t);return p
   }
   const shape=[[-.697,-.277],[-1,-.11],[-.97,-.044],[-.771,-.007],[.244,.009],[.774,-.012],[1,-.083],[.784,-.277],[-.697,-.277]]
   for(let j=0;j<shape.length-1;j++){
    const m=j===3||j===4?rimFace:j===2?alloy:wheelMetal
    grid(m,17,1,(u,v)=>spoke(u,shape[j+v]))
   }
  }
  const bolt=(l,r)=>P(l,.5715,a+pi/5)
  cyl(seam,bolt(.97),.145,.084,'x',15);cyl(chrome,bolt(1.021),.093,.076,'x',6)
 }
 rod(black,P(.938,2.248,pi/5),P(1.133,2.065,pi/5),.041,12)
 rod(steel,P(1.059,2.138,pi/5),P(1.148,2.052,pi/5),.055,12)
 wingMark(chrome,[x+s*1.073,y,z],.475,s===1?'x':'-x')
}
