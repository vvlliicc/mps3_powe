import {S,abs,clamp,smooth,curve,mix,pi,tau,sin,cos,sample,grid,box,ball,line,tor,rod,mat,black,chrome,piano,plastic,seal,seam,steel,alloy} from '../bl/kit.js'
const smoke=mat(0x1a2b35,.31,.114,{transparent:true,opacity:.69,depthWrite:false})
const windscreen=mat(0x293945,.28,.084,{transparent:true,opacity:.49,depthWrite:false})
const mirror=mat(0xcfd8df,.956,.063),charcoal=mat(0x25262a,.07,.73),piping=mat(0x393d42,.08,.74)
const seamPath=(fn,r=.021,m=seam,n=42)=>line(m,sample(n,fn),r,n*2)
const flankName=s=>s===1?'left':'right'

export function bodywork(g){
 const {W,code,F,R,cowl,tail,header,hinge,axRear,axFront,A,H,bk,sill,belt,arch,color,spec,side,cap,roof,piece,greenhouse,windows:w}=g
 const at=(s,z,v,d)=>greenhouse(s,z,v,d)
 const topGlass=curve([w.far,0],[w.far+1.05,bk?.35:.265],[w.apex,.86],[w.apex+1.72,.935],[w.b,.95],[header,.92],[header+2.6,.86],[w.front-1.31,.56],[w.front,0])
 const lowGlass=z=>.045+(bk?.507*smooth((w.split-.5-z)/5.41):.085*smooth((w.split-z)/3.8))
 const endWindow=bk?w.far+1.35:w.far+.44
 const split=bk?w.split:w.split+1.14
 piece('MPS',spec.title+' · Body','skin','spec',spec.type+' · '+spec.drive+' · '+spec.dimensions.slice(0,3).join(' × ')+' mm. Wheelbase '+spec.dimensions[3]+' mm.',{dimensions:spec.dimensions})
 for(const s of S){
  const outer=(z,y,d)=>side(s,z,y,d)
  const stations=[axRear,-A-arch,-A+arch,-arch,arch,axFront]
  for(let i=0;i<5;i++){
   const a=stations[i],b=stations[i+1],arc=i%2
   const zAt=t=>mix(a,b,arc?.5-.5*cos(pi*t):t)
   const edge=t=>arc?3.28+arch*sin(t*pi):sill
   grid(color,arc?84:Math.ceil((b-a)*7),39,(u,v)=>{
    const z=zAt(u)
    return outer(z,mix(edge(u),belt(z),1-(1-v)**1.47))
   })
   if(!arc)grid(color,28,4,(u,v)=>outer(zAt(u),sill-.087*sin(pi*v),-.51*v))
  }
  for(const z of [0,-A]){
   const lip=(u,v)=>outer(z-arch*cos(u*pi),3.28+arch*sin(u*pi),-v)
   grid(color,80,3,(u,v)=>lip(u,.125*v))
   grid(seam,72,2,(u,v)=>lip(u,.122+2.3*v))
   for(const t of [1,-1]){
    const q=z+t*arch
    grid(black,3,6,(u,v)=>outer(q,mix(sill,3.28,v),-2.3*u))
    grid(color,3,6,(u,v)=>outer(q,mix(sill,3.28,v),-.104*u))
   }
   // Sharp stamped ridge with a flat return into the wheel housing.
   seamPath(u=>lip(u,.033),.035,color,60)
  }
  const skirt=(u,v)=>{
   const z=mix(-A+arch+.04,-arch-.04,u)
   return outer(z,sill+v*.62-.129*sin(pi*u),.065+.102*sin(pi*v)+.091*(1-v))
  }
  grid(color,56,8,skirt)
  seamPath(t=>skirt(t,.08),.04,black)
  seamPath(t=>skirt(t,.91),.02,steel)
  // Body-side repeater in the wing, ahead of the door cut.
  const sideLamp=outer(bk?-4.34:-4.64,bk?6.98:6.85,.007)
  ball(seal,sideLamp,[.057,.157,.306])
  ball(mirror,[sideLamp[0]+s*.029,sideLamp[1],sideLamp[2]],[.067,.126,.274])
  for(let k=-3;k<=3;k++){
   const [x,y,z]=sideLamp
   line(steel,[[x+s*.082,y-.081,z+.061*k],[x+s*.092,y+.075,z+.061*k]],.009,2)
  }
  const seamStops=[[g.door[0],g.door[0]+.471,sill+.501],[g.door[1],g.door[1]+.099,sill+.48],[g.door[2],-A+arch-.48,3.28+Math.sqrt(arch**2-(arch-.48)**2)]]
  for(const [j,[z,base,low]] of seamStops.entries()){
   seamPath(t=>outer(mix(z,base,j===2?t**1.46:t)+(.198-j*.17)*sin(pi*t),mix(belt(z),low,t),.014),.019)
  }
  for(const z of g.handles){
   const y=belt(z)-.76
   ball(piano,outer(z,y,-.029),[.075,.218,.658],[.045,0,0])
   ball(color,outer(z,y,.015),[.075,.188,.635],[.045,0,0])
   const pull=t=>outer(z+1.554*(t-.5),y-.046*(t-.5),.036+.144*sin(pi*t)**.49)
   seamPath(pull,.088,bk?color:chrome,26)
   for(const k of [0,1])ball(color,pull(k),[.114,.12,.166])
   ball(black,pull(.088),[.09,.024,.033])
  }
  seamPath(t=>{const z=mix(-A+arch+.22,-arch-.24,t);return outer(z,(bk?4.64:3.05)-z*.018,.014)},bk?.047:.026,color)
  if(s===1)seamPath(t=>outer(-A-1.43+.76*cos(t*tau),7.65+.745*sin(t*tau),.025),.018)
  for(const [start,stop,dir] of [[axFront,3.55,-1],[axRear,-A-3.59,1]]){
   seamPath(u=>{const z=mix(start,stop,u);return outer(z,(dir<0?5.68:5.81)-.458*u,.021)},.018)
  }
 }
 // The fender crown remains attached to the wing when removing the bonnet.
 // Both skins sample the same rolled surface and share the same longitudinal stations.
 const crownEdge=u=>g.hoodJoint(1-u)
 const wingZ=u=>mix(cowl+.125,F,u)
 const joint=(s,u,d=0)=>cap(s,wingZ(u),crownEdge(u),d)
 for(const s of S){
  grid(color,65,22,(u,v)=>cap(s,wingZ(u),mix(crownEdge(u),1,sin(v*pi/2))))
  seamPath(u=>joint(s,u,.009),.018,seam,78)
  grid(color,65,5,(u,v)=>joint(s,u,-.079*v*sin(pi*u)))
  seamPath(u=>cap(s,wingZ(0),mix(crownEdge(0),1,u),.012),.029)
 }
 piece('hood','Bonnet','skin','spec',bk?'Smooth upper skin between the flared fender shoulders.':'Raised central panel over the top-mounted intercooler.')
 for(const s of S){
  grid(color,65,44,(u,v)=>cap(s,mix(cowl,F,u),crownEdge(u)*v))
  seamPath(t=>cap(s,cowl,t*crownEdge(0),.012),.029)
 }
 piece('boot',bk?'Liftgate':'Boot lid','skin','spec')
 for(const s of S)grid(color,31,44,(u,v)=>cap(s,mix(tail,R,u),sin(v*pi/2)))
 piece('roof','Roof and pillars')
 piece('aerial','Roof antenna and base','skin','spec')
 // Flexible mast is outside the nominal body envelope.
 const base=roof(1,hinge+(bk?1.476:1.888),0,.028)
 const aerial=t=>[base[0],base[1]+.066+t*(bk?1.774:2.409),base[2]-.048-t*(bk?1.199:1.938)-.18*t*t]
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
  seamPath(u=>roof(s,mix(hinge,header,u),.953,.008),.026,seal)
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
   const width=[.357,bk?.226:.109,1.012][j]
   const bar=(u,v,d=0)=>{
    const z=Math.min(w.front,z0+(u*2-1)*width+(j===1?(bk?-.437:.04):j===2?-.216:-.193)*v)
    return at(s,z,mix(edge(z),topGlass(z),v),d)
   }
   grid(piano,9,18,(u,v)=>bar(u,v,.043))
   for(const u of [0,1])seamPath(v=>bar(u,v,.052),.033,seal)
   if(!j)seamPath(v=>bar(.5,v,.056),.017,seam)
  }
 }
 piece('screen','Windshield and wipers')
 for(const s of S){
  grid(windscreen,50,32,(u,v)=>roof(s,mix(header,cowl,u),.921*v))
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
 if(bk)seamPath(t=>roof(-1,tail+.39+.147*sin(pi*t),.68*t,.089),.066,seal)
 for(const s of S){
  piece('glass'+flankName(s),'Side glazing · '+flankName(s))
  grid(smoke,90,15,(u,v)=>{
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
   const r=Math.sqrt(Math.max(0,1-v*v))
   return [s*(9.46+.985*cos(t*tau)*r+.076*v),y+.202+.498*r*sin(t*tau)+.108*r*cos(t*tau),z-.464+.866*v-.204*r*cos(t*tau)+d]
  }
  grid(color,48,20,housing)
  grid(black,48,3,(u,v)=>housing(u,v*.119,.002))
  grid(mirror,44,6,(u,v)=>housing(u,v,-.029-v*1.006))
  seamPath(t=>housing(t,0),.054,seal)
 }
 piece('spoiler',bk?'Hatch spoiler and high stop lamp':'Boot lip and high stop lamp')
 const blade=(u,v)=>{
  const q=u*2-1
  return bk?[q*6.868,H-.28-.42*q*q-.127*v+.066*sin(pi*v),hinge+.411-v*2.08+.659*q*q]:
    [q*7.09,10.106-.147*q*q-.115*v+.081*sin(pi*v),R+2.41-1.229*v+1.235*q**4]
 }
 grid(color,54,10,blade)
 grid(color,54,8,(u,v)=>{const p=blade(u,v);p[1]-=bk?.199:.266;return p})
 const stop=mat(0xb30913,.37,.141)
 for(const v of [0,1]){
  grid(color,53,3,(u,h)=>{const p=blade(u,v);p[1]-=(bk?.2:.267)*h;return p})
  grid(color,12,4,(u,h)=>{const p=blade(v,u);p[1]-=(bk?.2:.267)*h;return p})
 }
 seamPath(t=>{const p=blade(.358+.284*t,1);p[1]-=.103;p[2]-=.011;return p},.067,stop)
 if(bk){
  for(const s of S){
   // The support follows the outside metal return, beyond the glass seal.
   for(const d of [0,1])grid(color,12,6,(u,v)=>{
    const q=roof(s,hinge+.17+u*.88,.958+.042*d,.021)
    const p=blade(.5+s*(.451+.042*d),u*.428)
    return q.map((a,i)=>mix(a,p[i],v))
   })
   for(const u of [0,1])grid(color,6,6,(d,v)=>{
    const q=roof(s,hinge+.17+u*.88,.958+.042*d,.021)
    const p=blade(.5+s*(.451+.042*d),u*.428)
    return q.map((a,i)=>mix(a,p[i],v))
   })
  }
  grid(color,37,6,(u,v)=>{const t=u*2-1,p=blade(u,0),q=roof(Math.sign(t),hinge+.5,Math.abs(t)*.957)
   return p.map((k,i)=>mix(k,q[i],v))})
 }
 piece('interior','Cabin · seats and instrument panel','cabin')
 const dashZ=cowl-(bk?2.129:1.047)
 box(black,[0,7.628,dashZ],[bk?15.203:15.887,2.109,3.324],.644)
 box(black,[0,5.24,-16.922],[2.16,1.338,10.1],.36)
 box(black,[0,8.766,tail+(bk?4.73:2.81)],[13.58,1.124,4.51],.481)
 for(const s of S){
  for(const [z,high] of [[-14.23,11.31],[-23.513,11.02]]){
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
