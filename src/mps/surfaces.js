import {T,part,curve,sin,cos,pi,smooth,mix,clamp,abs} from '../bl/kit.js'
import {vehicles,source,titles} from './vehicles.js'

export function geometry(profile){
 const {code,W,F,R,A,cowl,tail,arch,belt,width,relief}=profile,bk=code==='bk'
 const spec=vehicles[code]
 const color=new T.MeshPhysicalMaterial({color:profile.color,metalness:profile.metal,roughness:.242,clearcoat:.88,clearcoatRoughness:.151,side:T.DoubleSide})
 function piece(key,label,category='skin',ref='spec',description='',extra={}){
  const note=ref==='spec'?'Manufacturer specifications and photo reference.':(spec.notes[ref]||titles[ref])+'.'
  const id=code+(key==='MPS'?'MPS':'_'+key)
  return part(id,key==='MPS'?spec.title:label+' · '+code.toUpperCase(),[description,note,'Shape and location are estimates.'].filter(Boolean).join(' '),'body',{
   spare:true,study:true,vehicle:code,key,hotSide:['hotManifold','dump','precatalyst','catalyst','preSensor','postSensor','heat','manifoldGasket'].includes(key),system:category,section:ref,manual:source(code,ref),...extra
  })
 }
 const sillLevel=profile.sill
 const wheelDist=z=>Math.min(abs(z),abs(z+A))
 const cheek=curve([-2.4,.007],[-1.7,-.022],[-1,-.008],[-.65,.032],[-.418,.045],[-.194,-.015],[0,-.159],[.3,-.406])
 function flank(z,y){
  const d=wheelDist(z)
  const r=Math.hypot(d,Math.max(0,y-3.28))-arch
  const lip=.172*Math.exp(-((r/.727)**2))+.126*(1-smooth((r-.11)/.136))
  const waist=y-belt(z)
  const rear=smooth((-z-A-arch)/(-A-arch-axRear))
  // The GG shoulder flows down into the lamp tip, the BK has a higher shoulder.
  const roll=(bk?.19:.35)*rear*smooth((y-7)/2.63)
  const chin=(bk?.14:.285)*rear*(1-smooth((y-sillLevel)/2.35))
  const section=width(z)+lip+(bk?.026:.081)-.282*((y-5.19)/3.85)**2+cheek(waist)-roll-chin
  return Math.min(W,section
   +relief(z,y)*smooth((r-.31)/.85)*smooth((z-R-4.2)/3)*smooth((5-z)/3.1))
 }
 const side=(s,z,y,d=0)=>[s*(flank(z,y)+d),y,z]
 const axFront=F-profile.frontDepth,axRear=R+profile.rearDepth
 const depth=(front,u)=>{
  const r=front?profile.frontDepth:profile.rearDepth
  const bow=front?.158:bk?.128:.167
  return r*(bow*u*u+.158*u**4+(.842-bow)*(1-Math.sqrt(Math.max(0,1-u**6))))
 }
 function end(dir,t,y,d=0){
  const u=abs(t),dirX=Math.sign(t),front=dir===1
  const dz=depth(front,u),set=(front?profile.frontSet:profile.rearSet)(y)
  const z=(front?F:R)-dir*(dz+set*(1-u**8))
  const x=flank(front?axFront:axRear,y)
  return [dirX*(x*u+d*u**5),y,z+dir*d*Math.sqrt(Math.max(0,1-u**10))]
 }
 const deckEnd=(front,u)=>front?cowl:tail+(bk?2.94:.91)*u*u
 function capHeight(z,u){
  const f=z>cowl-.001, tip=f?F:R
  const k=clamp((z-(f?cowl:tail))/(tip-(f?cowl:tail)))
  const ez=mix(deckEnd(f,1),f?axFront:axRear,k)
  const middle=profile.deck(z)
  // Rolled upper edge with a separate crease above each headlamp.
  const ridge=f?profile.bonnet(z,u)*(1-smooth((u-.79)/.21)):0
  const swell=(bk?.13:.165)*sin(pi*k)**2*sin(pi*u)**2
  return mix(middle,belt(ez),u**(f?3.32:3.91))+.043*sin(u*pi)**2+ridge+swell
 }
 function cap(s,z,u,d=0){
  const f=z>cowl-.001,dir=f?1:-1,tip=f?F:R
  const k=clamp((z-(f?cowl:tail))/(tip-(f?cowl:tail)))
  const ez=mix(deckEnd(f,1),f?axFront:axRear,k)
  // Interpolate the end correction without shifting the outside edge.
  // At u=1 this exactly matches the fender. At k=1 it matches the fascia.
  const ax=f?axFront:axRear
  const base=flank(ez,belt(ez))
  const p=end(dir,s*u,capHeight(tip,u))
  const x=base*u+(abs(p[0])-flank(ax,belt(ax))*u)*smooth(k)**2
  const realZ=mix(deckEnd(f,u),p[2],k)
  const follow=(belt(realZ)-belt(ez))*u**5*(1-k**6)
  return [s*x,capHeight(z,u)+follow+d,realZ]
 }
 // The seams run through the curved panel itself. A–A measures transverse
 // separation in the upper wing and boot, not a strip drawn over a solid shell.
 const shutLine=(f,t)=>f?profile.hoodJoint(1-t):bk?
   mix(.939,.705,t)-.037*sin(pi*t):mix(.926,.739,t)-.021*sin(pi*t)
 function seamU(f,t,edge=0){
  const u=shutLine(f,t)
  if(!edge)return u
  const z=f?mix(cowl,F,t):mix(tail,R,t)
  const jacobian=(cap(1,z,u+.001)[0]-cap(1,z,u-.001)[0])/.002
  return u+edge*(bk?.019:.0175)/jacobian
 }
 const tilt=z=>bk?.278+.055*smooth((-z-21)/7):.307
 const top=z=>profile.crown(z)
 const sillZ=z=>z+(bk?2.94:.91)*smooth((cowl-z)/(cowl-tail))**5
 const rise=z=>Math.max(0,top(z)-belt(sillZ(z)))
 const roofEdge=z=>belt(sillZ(z))+Math.max(0,rise(z)*.974-.38)*smooth(Math.min(cowl-z,z-tail)/1.57)
 const upperX=z=>flank(sillZ(z),belt(sillZ(z)))-tilt(z)*Math.max(0,roofEdge(z)-belt(sillZ(z)))
 function greenhouse(s,z,v,d=0){
  const b=sillZ(z),h=roofEdge(z)-belt(b)
  return [s*(upperX(z)+tilt(z)*(1-v)*h+.036*h*sin(pi*v)+d),belt(b)+h*v,b]
 }
 function roof(s,z,u,d=0){
  const b=sillZ(z),dz=b-z
  const blend=smooth(Math.min(cowl-z,z-tail)/1.57)
  const last=capHeight(z>cowl-2?cowl:tail,u)
  const h=top(z)-(top(z)-roofEdge(z))*(.61*u*u+.39*u**6)
  const start=z>cowl-2?cowl:tail
  const y=mix(last+(top(z)-profile.deck(start))*(1-u*u)+(belt(b)-belt(sillZ(start)))*u*u,h,blend)
  return [s*upperX(z)*u,y+(h-y)*u**14*blend+d,z+dz*u**2]
 }
 return {...profile,bk,spec,color,piece,axFront,axRear,end,cap,capHeight,seamU,side,flank,greenhouse,roof,roofEdge,sillZ}
}
