// Independent exterior studies. Length, width, height and wheelbase come from
// the market brochures. All other surfaces are visual approximations.
import {S,pi,tau,cos,sin,mix,clamp,sample,curve,mat,black,seal,tire,plastic,piano,alloy,chrome,steel,red,amber,part,box,ball,cyl,rod,tor,line,grid,badge} from './kit.js'
const wine=mat(0xaf0819,.36,.251),silver=mat(0x828e9b,.61,.274),windowTint=mat(0x12202b,.32,.131),reflector=mat(0xbcc6d1,.69,.179),brake=mat(0xc60617,.28,.151)
const glass=mat(0x86949b,.41,.092,{opacity:.32,transparent:true,depthWrite:false})
const cars=[
 ['bkMPS','Mazda 3 MPS · BK',4435,1765,1465,2640,'https://autocatalogarchive.com/wp-content/uploads/2023/01/Mazda-3-MPS-2007-UK.pdf#page=11'],
 ['ggMPS','Mazda 6 MPS · GG',4765,1780,1430,2675,'https://cdn2.vol.at/2006/08/Mazda6MPS.pdf#page=2']
]
for(const [id,name,length,width,height,wb,manual] of cars){
 const sedan=id==='ggMPS',color=sedan?silver:wine,L=length/100,W=width/200,H=height/100,A=wb/100
 part(id,name,name+' · '+(sedan?'sedan':'hatchback')+'. Exterior study. Overall dimensions '+length+' × '+width+' × '+height+' mm. Wheelbase '+wb+' mm. The BL service diagrams apply only to the BL model.','body',{spare:true,study:true,manual,dimensions:[length,width,height,wb]})
 const F=sedan?9.54:9.27,R=F-L
 const widthAt=curve([R,W-.91],[R+3.5,W-.22],[-A,W-.139],[-18,W-.39],[-8,W-.31],[0,W-.141],[5,W-.295],[F,W-1.17])
 const shoulder=curve([R,sedan?8.93:8.554],[R+4,9.278],[-26,9.452],[-13,9.02],[-3,8.341],[1,8.11],[5,7.57],[F,6.678])
 const end=(z,t)=>z-2.08*t**3*clamp((z-3)/(F-3))**2+1.49*t**3*clamp((R+4-z)/4)**2
 const arch=z=>Math.min(Math.abs(z),Math.abs(z+A)),low=z=>arch(z)<3.498?3.18+3.5*Math.sqrt(1-(arch(z)/3.5)**2):1.61
 const side=(s,z,y,d=.0)=>[s*(widthAt(z)+d-.149*((y-5.2)/3.9)**2+.166*Math.exp(-(((y-low(z))/.434)**2))+.058*Math.exp(-(((y-shoulder(z)+1.167)/.395)**2))),y,end(z,1)]
 const rail=(z,t)=>[widthAt(z)*t,shoulder(z)+.46*(1-t**3),end(z,t)]
 const deck=(z,t)=>{const p=rail(z,t);if(sedan&&z>-5)p[1]+=.323*Math.exp(-((t/.527)**6))*sin(pi*clamp((z+5)/14));return p}
 const glassRear=sedan?-30.163:-33.56,glassFront=-4.589,roofRear=sedan?-22.05:-29.45,roofFront=sedan?-13.31:-12.069
 const crown=curve([glassRear,shoulder(glassRear)+.46],[roofRear,H-.559],[-17.61,H],[roofFront,H-.274],[glassFront,shoulder(glassFront)+.46])
 const shoulderWidth=z=>widthAt(z)-.347
 function cabin(s,z,v,d=0){
  const h=crown(z)-shoulder(z)-.46
  const x=mix(shoulderWidth(z),widthAt(z)-.387-.274*h,v)+.142*sin(v*pi)
  return [s*(x+d),shoulder(z)+.315+v*(h-.247),z]
 }
 const roof=(s,z,t,d=0)=>{
  const [x,y]=cabin(s,z,1)
  return [x*t,crown(z)+(y-crown(z))*t**3+d,z]
 }
 for(const s of S){
  const wall=(z,y,r)=>side(s,z,y,r)
  const zList=[R,-A-3.498,-A+3.498,-3.498,3.498,F]
  for(let i=0;i<5;i++){
   const a=zList[i],b=zList[i+1],arc=i%2===1
   const ax=t=>mix(a,b,arc?.5-.5*cos(pi*t):t)
   grid(color,arc?66:52,19,(u,v)=>{const z=ax(u);return wall(z,mix(arc?low(z):1.61,shoulder(z),v))})
   if(!arc)line(color,sample(26,u=>wall(ax(u),1.698,.004)),.115)
  }
  for(const z of [0,-A]){
   const edging=(u,d=0)=>wall(z-3.498*cos(u*pi),3.18+3.5*sin(u*pi),d)
   line(color,sample(59,t=>edging(t,.035)),.095,76)
   grid(black,48,3,(u,v)=>edging(u,-2.271*v))
   for(const dir of S){
    const z0=z+3.498*dir
    grid(color,8,3,(u,v)=>wall(z0+dir*.134*u,mix(1.61,3.19,v)))
   }
  }
  grid(color,104,24,(u,t)=>{const p=deck(mix(R,F,u),t);p[0]*=s;return p})
  grid(color,78,18,(u,v)=>cabin(s,mix(glassRear,glassFront,u),v))
  grid(color,110,22,(u,v)=>roof(s,mix(glassRear,glassFront,u),v))
  for(const [a,b] of [[glassRear+.14,roofRear-.115],[roofFront+.23,glassFront-.14]]){
   const screen=(u,t,h)=>roof(s,mix(a,b,u),t*.931,h)
   grid(windowTint,33,22,(u,v)=>screen(u,v,.031))
   line(black,sample(35,t=>screen(t,1,.038)),.049)
   for(let v of [0,1])line(seal,sample(23,t=>screen(v,t,.037)),.048)
  }
  const endWindow=sedan?-27.76:-30.28
  const panes=[[endWindow,sedan?-23.26:-25.366,-17.622,-17.631],[-17.242,-17.194,-6.266,roofFront-.401]]
  for(const [a,b,c,d] of panes){
   const windowAt=(u,v,offset=.052)=>cabin(s,mix(mix(a,b,v),mix(c,d,v),u),mix(.035,.921,v),offset)
   grid(windowTint,27,12,(u,v)=>windowAt(u,v))
   for(const k of [0,1]){
    line(seal,sample(19,t=>windowAt(t,k,.07)),.076)
    line(black,sample(16,t=>windowAt(k,t,.074)),.105)
   }
   line(sedan?chrome:seal,sample(22,t=>windowAt(t,0,.093)),.039)
  }
  for(const [a,b,offset] of [[-6.024,-5.145,0],[-17.409,-16.938,0],[-25.849,-22.713,1]]){
   line(seal,sample(32,t=>{const z=mix(a,b,t)+.21*sin(pi*t);return wall(z,mix(shoulder(z),offset?low(z)+.13:1.666,t),.027)}),.024)
  }
  for(const z of [-15.552,-23.202]){
   const y=shoulder(z)-.861
   ball(seal,wall(z,y,.031),[.048,.23,.626])
   ball(sedan?chrome:color,wall(z,y,.142),[.106,.115,.778])
  }
  line(color,sample(48,t=>wall(mix(-22.7,-3.682,t),sedan?3.05:3.84,.031)),.079)
  box(color,[7.993*s,1.59,-A/2],[1.424,.42,A-7.172],.135)
  line(seal,sample(38,t=>{const p=deck(mix(glassFront,F,t),.753-.097*t);p[0]*=s;p[1]+=.028;return p}),.031)
  rod(black,cabin(s,-7.842,.127),[s*9.18,9.472,-7.714],.129)
  ball(color,[9.561*s,9.677,-7.715],[.992,.492,.644])
  ball(steel,[9.591*s,9.665,-8.165],[.797,.359,.212])
  for(const z of [-A,0]){
   const x=s*(W-1.238),y=3.187
   const pt=(a,r,d)=>[x+s*d,y+cos(a)*r,z+sin(a)*r]
   cyl(tire,[x,y,z],3.012,2.101,'x',64)
   grid(tire,73,18,(u,v)=>pt(tau*u,3.187-.451*(2*v-1)**8,2.218*v-1.109))
   for(const d of [.24,.69,.946])for(const side of S)tor(black,[x+s*d*side,y,z],3.176-.451*(d/1.109)**8,.021,'x',64)
   tor(tire,[x+s*1.025,y,z],2.737,.188,'x',68)
   cyl(piano,[x+s*1.094,y,z],2.252,.095,'x',64)
   cyl(steel,[x+s*1.15,y,z],1.644,.054,'x',48)
   tor(chrome,[x+s*1.197,y,z],2.232,.091,'x',61)
   box(red,pt(1.651,1.446,1.19),[.212,.873,.426],.089)
   for(let i=0;i<(sedan?6:5);i++){
    const a=i*tau/(sedan?6:5)
    for(const side of S)rod(alloy,pt(a,.457,1.274),pt(a+.148*side,2.211,1.208),.131,6,.088)
    cyl(chrome,pt(a,.35,1.384),.075,.095,'x',6)
   }
   cyl(alloy,[x+s*1.244,y,z],.589,.232,'x')
   cyl(steel,[x+s*1.387,y,z],.247,.069,'x')
  }
 }
 box(black,[0,2.11,-A/2],[14.89,.58,27],.215)
 for(let dir of S){
  const front=dir===1,z=front?F:R
  const face=(u,y,d=0)=>{
   const t=Math.abs(u),p=deck(z,t),v=clamp((y-1.684)/(p[1]-1.684))
   return [Math.sign(u)*t*(widthAt(z)+.1*sin(pi*v)),y,p[2]+dir*(d-.221*(1-v)**2)]
  }
  grid(color,92,33,(u,v)=>face(2*u-1,mix(1.684,deck(z,Math.abs(2*u-1))[1],v)))
  line(piano,sample(61,t=>face(t*1.98-.99,1.707,.029)),.092)
  const lamp=(s,u,v,lift=0)=>{
   const stretch=front?.478:.488,x=(front?.477:.49)+u*stretch
   const top=front?6.39+.331*u:8.791+.061*u
   const bottom=front?5.119+.567*u:7.342-.499*u
   return face(s*x,mix(bottom,top,v)+.083*sin(pi*u),.108+lift)
  }
  for(let s of S){
   const at=(u,v,d)=>lamp(s,u,v,d)
   grid(piano,29,9,(u,v)=>at(u,v))
   for(const b of [0,1]){
    line(seal,sample(18,u=>at(u,b,.046)),.049)
    line(seal,sample(9,v=>at(b,v,.046)),.061)
   }
   for(const a of [.232,.591,.863]){
    let p=at(a,.472,.136),r=a===.863?.179:a===.591?.431:.392
    const rot=[0,s*dir*(.21+a*.261),0]
    ball(chrome,p,[r*1.213,r,.166],rot)
    p[2]+=dir*.122
    ball(front?(a>.8?amber:reflector):brake,p,[r*1.082,r*.921,.13],rot)
    if(!front){p[2]+=dir*.058;tor(red,p,r*.987,.063,rot,31)}
   }
   grid(front?glass:mat(0xb70417,.19,.158,{opacity:sedan?.59:.318,transparent:true,depthWrite:false}),30,10,(u,v)=>at(u,v,.122+.157*sin(pi*v)))
  }
  if(front){
   const grille=(u,v,h=.112)=>face(u*(.341+.133*v),mix(4.847+.227*u*u,6.391-.047*u*u,v),h)
   grid(piano,45,8,(u,v)=>grille(2*u-1,v))
   for(const s of S)line(sedan?chrome:color,[grille(s,1,.176),grille(.99*s,.611,.176),grille(s,0,.176),grille(0,0,.176)],.085)
   for(let i=1;i<6;i++)line(steel,sample(22,t=>grille(2*t-1,i/6,.136)),.032)
   const lower=(u,v,d=.101)=>face(u*(.526-.089*v),mix(2.167,4.175-.108*u*u,v),d)
   grid(black,46,11,(u,v)=>lower(2*u-1,v))
   for(let j=0;j<8;j++)line(plastic,sample(27,t=>lower(2*t-1,(j+.35)/8,.151)),.055)
   for(let s of S){
    let p=face(.726*s,3.061,.127)
    ball(piano,p,[1.162,.743,.322],[0,.41*s,0])
    p[2]+=.308;ball(reflector,p,[.409,.39,.105]);tor(chrome,p,.408,.041)
   }
   badge(0,5.686,F+.203,1.422)
  }else{
   box(piano,[0,5.12,R-.057],[5.135,1.239,.113],.048)
   badge(0,7.63,R-.081,1.079,-1)
   for(const s of S)if(sedan||s>0){
    const x=5.673*s
    cyl(steel,[x,1.843,R+.478],.536,1.312,'z')
    cyl(black,[x,1.843,R-.192],.434,.038,'z')
    tor(chrome,[x,1.843,R-.212],.494,.063)
   }
  }
 }
 if(sedan){
  line(color,sample(42,t=>[13.9*(t-.5),9.637-.233*(2*t-1)**2,R+.156+1.115*Math.abs(2*t-1)**3]),.187)
 }else{
  box(color,[0,H-.491,-30.103],[13.97,.296,2.216],.126)
  box(brake,[0,H-.558,-31.223],[4.378,.125,.061],.025)
 }
}
