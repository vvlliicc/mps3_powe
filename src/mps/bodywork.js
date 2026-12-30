import {doorSkins} from './door-skins.js'
import {S,abs,clamp,smooth,curve,mix,pi,tau,sin,cos,sample,grid,box,ball,line,tor,rod,mat,black,chrome,piano,plastic,seal,seam,steel,alloy} from '../bl/kit.js'
const smoke=mat(0x16232c,.19,.129,{envMapIntensity:.623,transparent:true,opacity:.82,depthWrite:false})
const windscreen=mat(0x14222c,.13,.12,{envMapIntensity:.41,transparent:true,opacity:.734,depthWrite:false})
const tinted=mat(0x263640,.11,.116,{envMapIntensity:.61,transparent:true,opacity:.659,depthWrite:false})
const pocket=mat(0x59060b,.21,.316)
const mirror=mat(0xcfd8df,.956,.063),charcoal=mat(0x25262a,.07,.73),piping=mat(0x393d42,.08,.74)
const seamPath=(fn,r=.021,m=seam,n=42)=>line(m,sample(n,fn),r,n*2)
const flankName=s=>s===1?'left':'right'

export function bodywork(g){
 const {W,code,F,R,cowl,tail,header,hinge,axRear,axFront,A,H,bk,sill,belt,arch,color,spec,side,cap,roof,piece,greenhouse,windows:w}=g
 const at=(s,z,v,d)=>greenhouse(s,z,v,d)
 const topGlass=bk?
  curve([w.far,.802],[-29.92,.846],[-29.2,.875],[w.split,.938],[-20.6,.957],[w.b,.962],[header,.944],[-10.45,.897],[-7.06,.737],[w.front,.081]):
  curve([w.far,.031],[-25.9,.271],[-24.16,.683],[-22.91,.86],[w.apex,.927],[-19.2,.968],[w.b,.962],[header,.951],[header+2.6,.925],[w.front-1.31,.76],[w.front,.052])
 // The aft quarter light ends on an oblique cut. Interpolate in the
 // side elevation since both belt height and pillar rake change here.
 const cornerZ=w.split-.504
 const foot=at(1,cornerZ,.061),point=at(1,w.far,.802)
 const quarterEdge=z=>{
  if(z>=w.split)return .037
  if(z>=cornerZ)return mix(.061,.037,(z-cornerZ)/(w.split-cornerZ))
  const [,base,q]=at(1,z,0)
  const t=(q-foot[2])/(point[2]-foot[2])
  return (mix(foot[1],point[1],t)-base-.079*sin(pi*t))/(at(1,z,1)[1]-base)
 }
 const lowGlass=bk?
  quarterEdge:
  z=>.037+.102*smooth((w.split-z)/4.2)
 const endWindow=bk?w.far:w.far+.119
 const split=w.split
 piece('MPS',spec.title+' · Body','skin','spec',spec.type+' · '+spec.drive+' · '+spec.dimensions.slice(0,3).join(' × ')+' mm. Wheelbase '+spec.dimensions[3]+' mm.',{dimensions:spec.dimensions})
 for(const s of S){
  const outer=(z,y,d)=>side(s,z,y,d)
  const panels=doorSkins(g,s)
  const stations=[axRear,-A-arch,-A+arch,-arch,arch,axFront]
  for(let i=0;i<5;i++){
   const a=stations[i],b=stations[i+1],arc=i%2
   const zAt=t=>mix(a,b,arc?.5-.5*cos(pi*t):t)
   const edge=t=>arc?3.28+arch*sin(t*pi):3.28
   // Share all 49 height stations across each wheel-arch tangent.
   // The straight skirt continues below the spring line on its own grid.
   const steps=arc?112:Math.ceil((b-a)*7)
   if(!arc)panels.patch(steps,14,(u,v)=>outer(zAt(u),mix(sill,3.28,v)))
   panels.patch(steps,48,(u,v)=>{
    const z=zAt(u)
    // Concentrate the first rows on the flare under each bumper joint.
    // The door side and both shared tangents keep their original stations.
    const flare=arc?Math.max(0,(i===1?1:-1)*sin(tau*u))**2:0
    const row=v*(1-.69*flare*(1-v)**4)
    return outer(z,mix(edge(u),belt(z),1-(1-row)**1.47))
   })
   if(!arc)grid(color,28,4,(u,v)=>outer(zAt(u),sill-.087*sin(pi*v),-.51*v))
  }
  for(const z of [0,-A]){
   const lip=(u,v)=>outer(z-arch*cos(u*pi),3.28+arch*sin(u*pi),-v)
   grid(color,80,3,(u,v)=>lip(u,.125*v))
   const returnDepth=.122+(bk&&z<0?2.141:2.3)
   grid(seam,72,2,(u,v)=>lip(u,mix(.122,returnDepth,v)))
   if(z<0){
    // Wrap the inboard edge down behind the tyre shoulder. Keep a pocket
    // at the damper tower and taper to the existing returns at the sill.
    grid(seam,96,12,(u,v)=>{
     const a=u*pi,depth=.856*smooth(sin(a)/.421),r=arch-depth*v
     const atZ=z-r*cos(a),x=abs(lip(u,returnDepth)[0])
     // The GG filler cuff passes behind the left, forward return.
     const cuff=!bk&&s>0?.094*smooth((atZ-z-1.89)/.747):0
     const wall=6.406+.072*Math.exp(-(((atZ-z+1.036)/.574)**2))+cuff
     return [s*mix(x,wall,smooth(v/.329)),3.28+r*sin(a),atZ]
    })
   }
   for(const t of [1,-1]){
    const q=z+t*arch
    grid(black,3,6,(u,v)=>outer(q,mix(sill,3.28,v),-2.3*u))
    grid(color,3,6,(u,v)=>outer(q,mix(sill,3.28,v),-.104*u))
   }
   // Sharp stamped ridge with a flat return into the wheel housing.
   seamPath(u=>lip(u,.033),.031,color,60)
  }
  // Roll the add-on sill into the arch flare within the body width.
  // Fade the last 7 mm of the projection as it approaches the outer plane.
  const sillPoint=(z,y,d)=>{
   const p=outer(z,y,d),r=W-s*p[0]
   if(r<.07)p[0]=s*(W-.07*Math.exp(r/.07-1))
   return p
  }
  const skirt=(u,v)=>{
   const z=mix(-A+arch+.04,-arch-.04,u)
   if(bk){
    const kick=.638*(1-smooth(u/.136))
    const y=sill-.048+v*(.684+kick)
    const depth=.105+.216*sin(pi*v)**.63+.045*(1-v)+.092*kick
    return sillPoint(z,y,depth*smooth((1-v)*6)*smooth(54*u)*smooth(54*(1-u)))
   }
   return sillPoint(z,sill+v*(.517+.947*(2*u-1)**18),.081+.092*sin(pi*v)+.088*(1-v)-.046*(2*u-1)**8)
  }
  grid(color,118,bk?19:12,skirt)
  seamPath(t=>skirt(t,.08),.04,black)
  seamPath(t=>skirt(t,.98),.016,seal)
  // Body-side repeater in the wing, ahead of the door cut.
  const sideLamp=outer(bk?-4.34:-4.64,bk?6.98:6.85,.007)
  ball(seal,sideLamp,[.057,.157,.306])
  ball(mirror,[sideLamp[0]+s*.029,sideLamp[1],sideLamp[2]],[.067,.126,.274])
  for(let k=-3;k<=3;k++){
   const [x,y,z]=sideLamp
   line(steel,[[x+s*.082,y-.081,z+.061*k],[x+s*.092,y+.075,z+.061*k]],.009,2)
  }
  for(const [n,z] of g.handles.entries()){
   panels.choose(n+1)
   const y=belt(z)-(bk?.76:1.057)
   if(bk){
    // Recess with a pitched back and a separate pull, split at the
    // lock cap. The cap stays with its own door on separation.
    const recess=(t,r)=>{
     const q=.553*r*cos(t*tau)
     return outer(z+q,y+.333*r*sin(t*tau)-.054*q,.012+.025*r**3)
    }
    grid(pocket,40,8,recess)
    seamPath(t=>recess(t,1),.041,color)
    const bar=(t,v)=>{
     const q=(t-.5)*1.729,swell=1-.086*cos(pi*t)
     return outer(z+q,y+.125*swell*sin(tau*v)-.054*q,
      .041+.155*sin(pi*t)**.54+.107*swell*cos(tau*v))
    }
    for(const [a,b] of [[0,.164],[.178,1]])grid(color,28,16,(t,v)=>bar(mix(a,b,t),v))
    seamPath(t=>bar(.17,t),.014,seal)
    for(const t of [0,1])ball(color,outer(z+(t-.5)*1.729,y-.094*(t-.5),.035),[.109,.132,.127])
    if(s===1&&!n)ball(steel,outer(z-.733,y+.052,.257),[.024,.063,.063])
    continue
   }
   const bowl=(u,v)=>outer(z+.587*cos(tau*u)*v,y+.365*sin(tau*u)*v,.012+.02*v**3)
   grid(g.handleShadow,44,9,bowl)
   seamPath(t=>bowl(t,1),.025,color)
   const pull=t=>outer(z+1.831*(t-.5),y-.046*(t-.5),.036+.144*sin(pi*t)**.49)
   grid(color,36,16,(t,v)=>{
    const [x,h,q]=pull(t),swell=.73+.27*sin(pi*t)
    return [x+s*.102*swell*cos(v*tau),h+.131*swell*sin(v*tau),q]
   })
   for(const k of [0,1])ball(color,pull(k),[.114,.12,.166])
   ball(black,pull(.088),[.09,.024,.033])
  }
  // End the two rub strips at the door cuts.
  const railY=z=>bk?4.468-.032*z:3.05-z*.018
  const cuts=panels.edges.map(zAt=>{
   let z=zAt(4)
   for(let k=0;k<4;k++)z=zAt(railY(z))
   return z
  })
  for(const n of [1,2]){
   panels.choose(n)
   const z0=n===1?cuts[1]+.048:cuts[2]+(bk?.245:.062),z1=cuts[n-1]-.048
   if(bk){
    const moulding=(t,v)=>{
     const z=mix(z0+(n===2?.36:0),z1-(n===1?.75:0),t)
     const taper=Math.min(1,(n===2?t:1-t)*19)
     const w=Math.sqrt(1-(1-taper)**2)
     return outer(z,railY(z)+.10*w*cos(pi*v),.006+w*(.094*sin(pi*v)**.55))
    }
    grid(color,62,12,moulding)
    seamPath(t=>moulding(t,.91),.012,seal)
   }else{
    const cover=(u,v)=>{
     const z=mix(z0+(n===2?.307:.013),z1-.022,u)
     const rise=.159*(1-u)**12+.115*u**12
     const y=mix(sill+.519+rise,railY(z)-.147,v)
     return outer(z,y,.028+.043*v+.036*sin(pi*v))
    }
    grid(color,54,12,cover)
    seamPath(t=>cover(t,0),.024,seal)
    seamPath(t=>cover(t,1),.019,color)
   }
  }
  panels.choose(0)
  if(s===1)grid(seam,84,2,(t,u)=>outer(-A-1.43+(.76+.034*(u-.5))*cos(t*tau),7.65+(.745+.034*(u-.5))*sin(t*tau),.004))
  for(const dir of S){
   const front=dir===1, start=front?axFront:axRear
   const bottom=t=>outer(mix(start,front?arch:-A-arch,t),sill+.11,.022)
   seamPath(bottom,front?.063:.049,front?seal:color)
  }
 }
 // Cut the bonnet and boot panels away from their fixed shoulders.
 // Seat the dark weatherstrip below the gap between the folded edges.
 for(const f of [true,false]){
  const [start,end]=f?[cowl,F]:[tail,R]
  const startWing=f?.125/(end-start):0
  const title=f?'Bonnet':bk?'Liftgate':'Boot lid'
  const note=f?(bk?'Smooth upper skin between the flared fender shoulders.':'Raised central panel over the top-mounted intercooler.'):''
  for(const s of S){
   const edge=(t,k,h=0)=>cap(s,mix(start,end,t),g.seamU(f,t,k),h)
   const station=t=>mix(startWing,1,t)
   piece('MPS')
   grid(color,108,40,(t,u)=>{
    const a=station(t)
    return cap(s,mix(start,end,a),mix(g.seamU(f,a,1),1,sin(u*pi/2)))
   })
   grid(color,80,3,(t,v)=>edge(station(t),1,-v*.081))
   grid(seam,80,2,(t,v)=>edge(station(t),v*2-1,-.078))
   seamPath(t=>edge(station(t),0,-.005),bk?.022:.02,seam,68)
   if(f)seamPath(u=>cap(s,cowl+.125,mix(g.seamU(f,startWing,1),1,u),.012),.029)
   piece(f?'hood':'boot',title,'skin',f?'hoodGap':'lidGap',note)
   // Leave a channel under the GG rear hem, with the original fixed
   // wing stations at either end. The centre setback is reconstructed.
   const skin=(t,u,h=0)=>{
    const a=f&&!bk?t+.56/(end-start)*(1-smooth((u-.56)/.43))*(1-smooth(t/.24)):t
    return cap(s,mix(start,end,a),g.seamU(f,a,-1)*u,h)
   }
   grid(color,80,49,(t,u)=>skin(t,u))
   grid(color,80,3,(t,v)=>edge(t,-1,-v*.081))
   if(f){
    seamPath(u=>skin(0,u,.012),.029)
    if(!bk)grid(color,49,2,(u,v)=>skin(0,u,-v*.034))
   }
  }
 }
 piece('roof','Roof and pillars')
 piece('aerial','Roof antenna and base','skin','spec')
 // Flexible mast is outside the nominal body envelope.
 const base=roof(1,hinge+(bk?1.476:.506),0,.028)
 const aerial=t=>[base[0],base[1]+.066+t*(bk?1.774:1.985),base[2]-.048-t*(bk?1.199:2.147)-.18*t*t]
 ball(black,base,[.247,.16,.461],[bk?-.088:-.164,0,0])
 grid(seal,14,9,(u,v)=>{
  const [x,y,z]=aerial(v)
  const r=.022+.035*(1-v)**2+.049*(1-v)**13
  return [x+r*cos(tau*u),y+r*.578*sin(tau*u),z+r*.816*sin(tau*u)]
 })
 ball(black,aerial(1),[.034,.045,.034])
 piece('roof','Roof and pillars')
 for(const s of S){
  grid(color,60,24,(u,v)=>roof(s,mix(hinge,header,u),v))
  seamPath(u=>roof(s,mix(hinge,header,u),.953,.008),.019,seal)
  for(const [a,b] of [[tail,hinge],[header,cowl]]){
   grid(color,48,7,(u,v)=>roof(s,mix(a,b,u),mix(.921,1,v)))
   seamPath(u=>roof(s,mix(a,b,u),.922,.015),.043,seal)
   for(const z of [a,b])seamPath(u=>roof(s,z,u*.923,.015),.047,seal)
  }
  for(const [a,b] of [[tail,endWindow],[w.front,cowl]])grid(color,30,13,(u,v)=>at(s,mix(a,b,u),v))
  const edge=z=>Math.min(lowGlass(z),topGlass(z))
  for(const [lo,hi] of [[()=>0,edge],[topGlass,()=>1]]){
   grid(color,95,4,(u,v)=>{let z=mix(endWindow,w.front,u);return at(s,z,mix(lo(z),hi(z),v))})
  }
  for(const srf of [edge,topGlass]){
   seamPath(t=>{let z=mix(endWindow,w.front,t);return at(s,z,srf(z),.019)},.056,seal,75)
   if(!bk||srf===edge)seamPath(t=>{let z=mix(endWindow,w.front,t);return at(s,z,srf(z),.069)},.022,bk?black:chrome,75)
  }
  for(const z of [endWindow,w.front])seamPath(v=>at(s,z,mix(edge(z),topGlass(z),v),.028),.042,seal)
  for(const [j,z0] of [w.b,split,w.front-1.008].entries()){
   const width=[bk?.416:.357,bk?.199:.109,1.012][j]
   const bar=(u,v,d=0)=>{
    const z=Math.min(w.front,z0+(u*2-1)*width+(j===1?(bk?-.522:-.574):j===2?-.216:bk?-.193:-1.083)*v)
    return at(s,z,mix(edge(z),topGlass(z),v),d)
   }
   grid(piano,9,18,(u,v)=>bar(u,v,.043))
   for(const u of [0,1])seamPath(v=>bar(u,v,.052),.033,seal)
   if(!j)seamPath(v=>bar(.5,v,.056),.017,seam)
  }
 }
 piece('screen','Windshield and wipers')
 for(const s of S){
  grid(bk?tinted:windscreen,50,32,(u,v)=>roof(s,mix(header,cowl,u),.921*v))
  if(bk){
   grid(piano,36,8,(u,v)=>roof(s,mix(header,cowl,u),.921-v*(.015+.041*(2*u-1)**12),.009))
   grid(black,28,5,(u,v)=>roof(s,header+v*(.139+.371*u**9),.922*u,.011))
   grid(black,28,5,(u,v)=>roof(s,cowl-v*(.289+.071*u**8),.922*u,.011))
  }
  if(!bk){
   // Black trim slopes down from the glass into the recessed scuttle.
   grid(black,52,9,(u,v)=>{
    const [x,y,z]=roof(s,cowl,.921*u)
    const span=(1-smooth((u-.56)/.44))*.79
    return [x,y-.006-v*(.14+span*.49),z+span*v]
   })
  }
  seamPath(u=>roof(s,cowl-.486+.342*sin(pi*u),.895*u,.031),.031)
  const wiper=t=>roof(s,cowl-.644-.397*t,.85*t,.085)
  seamPath(wiper,.042,black)
  line(seal,[roof(s,cowl,.86),wiper(.612),wiper(.437)],.046)
 }
 piece('glassRear',bk?'Tailgate glass and rear wiper':'Heated rear screen')
 for(const s of S){
  grid(smoke,42,34,(u,v)=>roof(s,mix(tail,hinge,u),v*.922))
  for(let i=1;i<13;i++)seamPath(t=>roof(s,mix(tail,hinge,i/13),t*.893,.011),.006,steel,15)
 }
 if(bk){
  // The hatch wiper parks to the right. Follow the compound curvature of
  // the glass for both the wiping edge and the moulded bridge above it.
  const sweep=(u,h)=>roof(-1,tail+.225+.21*u+.068*sin(pi*u),.69*u,h)
  rod(seal,sweep(0,-.021),sweep(0,.165),.149,24,.124)
  ball(black,sweep(0,.184),[.152,.131,.146])
  seamPath(t=>sweep(.216+.784*t,.039),.041,black)
  seamPath(t=>sweep(.216+.784*t,.103),.056,seal)
  const arm=t=>sweep(t,.147+.113*(1-t)+.08*sin(pi*t))
  grid(black,48,18,(u,v)=>{
   const [x,y,z]=arm(u), r=.055+.069*(1-u)+.029*(1-u)**8
   return [x,y+r*cos(v*tau),z+1.18*r*sin(v*tau)]
  })
  for(const t of [.356,.791])rod(black,sweep(t,.117),arm(t),.047)
  ball(black,arm(1),[.057,.057,.064])
 }
 for(const s of S){
  piece('glass'+flankName(s),'Side glazing · '+flankName(s))
  grid(tinted,90,15,(u,v)=>{
   let z=mix(endWindow,w.front-1.961-.21*v,u)
   return at(s,z,mix(Math.min(topGlass(z),lowGlass(z)),topGlass(z),v))
  })
  piece('mirror'+flankName(s),'Door mirror · '+flankName(s))
  const z=g.mirror,y=belt(z)+.64
  // The mirror is carried on the triangular sail panel, clear of the moving glass.
  const foot=at(s,z+.38,.204,.049)
  const a=foot[0]*s
  grid(black,18,8,(u,v)=>[s*(mix(a,8.947,u)+.122*cos(tau*v)),foot[1]-.059*u+.132*cos(tau*v),foot[2]-.532*u+(.387-.181*u)*sin(tau*v)])
  line(piano,[[s*(a+.083),foot[1],foot[2]],[s*8.811,y-.261,z-.074],[s*9.094,y+.076,z-.153]],.125)
  const housing=(t,v,d=0)=>{
   const r=Math.sqrt(Math.max(0,1-v**(bk?2.67:2)))
   const round=n=>Math.sign(n)*Math.pow(Math.abs(n),bk?.553:.502)
   const a=round(cos(t*tau))*r,b=round(sin(t*tau))*r
   if(bk)return [s*(9.419+1.021*a+.085*v-.147*b-.058*a*b),y+.13+.564*b+.022*a,z-.341+.777*v-.303*a+d]
   return [s*(9.483+1.011*a+.083*v-.086*b),y+.183+.563*b-.018*a-.033*a*b,z-.344+.823*v-.236*a+d]
  }
  grid(color,48,20,housing)
  if(bk)grid(black,28,14,(u,v)=>{
   const p=housing(.562+.381*u,v*.911,.016)
   p[1]-=.016
   return p
  })
  grid(black,48,4,(u,v)=>housing(u,v*.148,.0025))
  grid(mirror,44,10,(u,v)=>housing(u,v,-.03-v*.957))
  seamPath(t=>housing(t,0),.051,seal)
 }
 piece('spoiler',bk?'Hatch spoiler and high stop lamp':'Boot lip and high stop lamp')
 const stop=mat(0xb30913,.37,.141)
 if(bk){
  // Loft the lip from the actual roof section. At v=0 every point on
  // the leading edge shares a seat with the painted hatch header.
  const wing=(u,v,h=0)=>{
   const q=2*u-1,r=abs(q)
   const [x,y,z]=roof(q<0?-1:1,hinge+.713,r)
   const overhang=1.976-.355*r**6
   const lift=.038+.129*sin(pi*v*.89)-.242*v-.132*r**8*v
   const wall=.149+.021*v+.038*r**8
   return [x*(1+.019*v),y+lift-wall*h,z-overhang*v+.056*h]
  }
  grid(color,72,24,wing)
  grid(black,72,22,(u,v)=>wing(u,v,1))
  grid(color,72,7,(u,h)=>wing(u,1,h))
  grid(color,72,5,(u,h)=>wing(u,0,h))
  // Tapered end cheeks and a black return under the trailing edge.
  for(const s of S){
   const mount=(d,t)=>roof(s,hinge+.713-1.475*t,1-.035*d,.012)
   const cheek=(d,t,h)=>wing(.5+s*(.5-.0175*d),t,1).map((a,i)=>mix(a,mount(d,t)[i],h))
   for(const d of [0,1]){
    grid(color,24,6,(t,h)=>wing(d,t,h))
    grid(color,24,12,(t,h)=>cheek(d,t,h))
    grid(color,6,12,(q,h)=>cheek(q,d,h))
   }
  }
  seamPath(t=>wing(t,.005,.14),.018,seal)
  seamPath(t=>wing(.381+.238*t,1,.579),.094,black)
  seamPath(t=>{const p=wing(.385+.23*t,1,.56);p[2]-=.043;return p},.069,stop)
 }else{
  // Close the lip down to the boot at each station. A constant
  // underside thickness buried the leading edge in the deck.
  const blade=(u,v,h=0)=>{
   const q=u*2-1
   const p=cap(q<0?-1:1,mix(R+1.47,R+.285,v)-.161*v*v*h,.709*abs(q))
   p[1]+=mix(.039+.247*v+.084*sin(pi*v)-.03*q**10,-.018,h)
   p[2]-=.161*v*v*(1-h)
   return p
  }
  grid(color,54,10,blade)
  grid(color,54,10,(u,v)=>blade(u,v,1))
  for(const v of [0,1]){
   grid(color,54,3,(u,h)=>blade(u,v,h))
   grid(color,10,4,(u,h)=>blade(v,u,h))
  }
  seamPath(t=>{const p=blade(.334+.332*t,1);p[1]-=.103;p[2]-=.011;return p},.067,stop)
 }
 piece('interior','Cabin · seats and instrument panel','cabin')
 const dashZ=cowl-(bk?2.129:1.459)
 if(bk){
  // Dark door cards and the headlining mask the backs of the painted
  // sections when looking through both side windows.
  for(const s of S){
   grid(charcoal,60,9,(u,v)=>roof(s,mix(hinge+.93,header-.229,u),v*.926,-.271))
   grid(black,80,16,(u,v)=>{
    const z=mix(-30.41,-4.12,u)
    return side(s,z,belt(z)-.053-2.39*v,-.241)
   })
   grid(charcoal,48,8,(u,v)=>roof(s,mix(tail+.352,hinge-.475,u),.84+.081*v,-.303))
   // BK 5HB service covers, 1088189134 and 1088192449. Recess the
   // inner trim over the two bays so it clears the turn-lock sockets.
   const liner=(x,y,d=0)=>{
    const ledge=smooth((x-.372)/.094)*smooth((y-6.47)/.65)*smooth((9.28-y)/.45)
    return g.end(-1,s*x,y,-.31-.68*ledge-d)
   }
   grid(black,76,32,(u,v)=>liner(.955*u,mix(6.37,9.28,v)))
   for(const x of [.536,.803]){
    const door=(u,v)=>liner(x+(u-.5)*.186,7.32+1.444*v,.023)
    grid(charcoal,14,12,door)
    for(const k of [0,1]){
     seamPath(t=>door(k,t),.016,black,12)
     seamPath(t=>door(t,k),.016,black,14)
    }
    box(black,door(.5,.86),[.387,.081,.042],.014)
   }
   grid(black,64,7,(u,v)=>{const z=mix(endWindow,w.front,u);return at(s,z,lowGlass(z)*v,-.247)})
   for(const [a,b] of [[tail,endWindow],[w.front,cowl]])grid(charcoal,18,8,(u,v)=>at(s,mix(a,b,u),v*.726,-.368))
   grid(black,68,5,(u,v)=>{const z=mix(endWindow,w.front,u);return at(s,z,mix(topGlass(z),1,v),-.28)})
   grid(charcoal,34,5,(u,v)=>roof(s,mix(header,cowl-1.26,u),.832+.076*v,-.241))
  }
  box(black,[0,12.817,header-.047],[2.165,.574,.248],.112)
  rod(seal,[0,12.83,header-.06],[0,13.488,header+.433],.092)
 }
 box(black,[0,7.628,dashZ],[bk?15.203:14.72,2.109,3.324],.644)
 box(black,[0,5.24,bk?-16.922:-15.561],[2.16,1.338,bk?10.1:7.378],.36)
 // Keep the forward edge of the GG shelf on the rear-seat partition
 // as the backlight moves. The BK parcel cover lifts with the hatch.
 const forward=bk?tail+6.985:-25.605,back=tail+(bk?2.475:.555)
 box(black,[0,8.766,(forward+back)/2],[13.58,1.124,forward-back],.481)
 for(const s of S){
  for(const [z,high] of [[-14.23,11.31],[-23.513,11.02]]){
   if(!bk&&z<-22)continue // GG uses the sedan split seats and partition in gg-cabin-detail.js
   const x=(z<-22?3.158:3.76)*s
   box(charcoal,[x,z<-22?5.814:5.282,z+1.74],[5.97,1.15,4.667],.527)
   box(charcoal,[x,z<-22?8.106:7.868,z],[5.27,z<-22?5.134:5.623,1.287],.589,[-.196,0,0])
   for(const k of S){
    rod(steel,[x+k*.638,10.267,z-.44],[x+k*.638,high,z-.616],.071)
    box(charcoal,[x+k*2.21,7.986,z+.277],[.935,4.411,1.3],.389,[-.224,0,0])
   }
   box(piping,[x,high,z-.603],[2.986,1.896,1.37],.557,[-.09,0,0])
  }
  box(black,[s*7.75,6.467,-14.27],[.65,4.25,16.147],.306)
 }
 tor(black,[3.67,8.163,dashZ-2.371],1.761,.166,[.421,0,0])
 ball(plastic,[3.67,8.163,dashZ-2.371],[.849,.68,.39])
 // No flat sheet across the centre tunnel. The formed steel floor is in platform.js.
}
