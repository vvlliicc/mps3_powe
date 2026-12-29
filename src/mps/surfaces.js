import {T,part,curve,sin,cos,pi,smooth,mix,clamp,abs} from '../bl/kit.js'
import {vehicles,source,titles} from './vehicles.js'

export function geometry(profile){
 const {code,W,F,R,A,cowl,tail,arch,belt,width,relief}=profile,bk=code==='bk'
 const spec=vehicles[code]
 const color=new T.MeshPhysicalMaterial({color:profile.color,metalness:profile.metal,roughness:.264,clearcoat:1,clearcoatRoughness:.106,side:T.DoubleSide})
 function piece(key,label,category='skin',ref='spec',description='',extra={}){
  const note=ref==='spec'?'Manufacturer specifications and photo reference.':(spec.notes[ref]||titles[ref])+'.'
  const id=code+(key==='MPS'?'MPS':'_'+key)
  return part(id,key==='MPS'?spec.title:label+' · '+code.toUpperCase(),[description,note,'Shape and location are estimates.'].filter(Boolean).join(' '),'body',{
   spare:true,study:true,vehicle:code,key,hotSide:['hotManifold','dump','precatalyst','catalyst','preSensor','postSensor','heat','manifoldGasket'].includes(key),system:category,section:ref,manual:source(code,ref),...extra
  })
 }
 const wheelDist=z=>Math.min(abs(z),abs(z+A))
 const cheek=curve([-1.2,-.026],[-.8,.03],[-.46,.084],[-.25,.039],[0,-.178],[.3,-.35])
 function flank(z,y){
  const d=wheelDist(z)
  const r=Math.hypot(d,Math.max(0,y-3.28))-arch
  const lip=.172*Math.exp(-((r/.727)**2))+.126*(1-smooth((r-.11)/.136))
  const waist=y-belt(z)
  return Math.min(W,width(z)+lip+(bk?.026:.081)-.282*((y-5.19)/3.85)**2+cheek(waist)
   +relief(z,y)*smooth((r-.31)/.85)*smooth((z-R-4.2)/3)*smooth((5-z)/3.1))
 }
 const side=(s,z,y,d=0)=>[s*(flank(z,y)+d),y,z]
 const axFront=F-profile.frontDepth,axRear=R+profile.rearDepth
 const depth=(front,u)=>{
  const r=front?profile.frontDepth:profile.rearDepth
  const bow=front?.167:.139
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
  return mix(middle,belt(ez),u**4.6)+.069*sin(u*pi)**2+(f?profile.bonnet(z,u):0)
 }
 function cap(s,z,u,d=0){
  const f=z>cowl-.001,dir=f?1:-1,tip=f?F:R
  const k=clamp((z-(f?cowl:tail))/(tip-(f?cowl:tail)))
  const ez=mix(deckEnd(f,1),f?axFront:axRear,k)
  const x=flank(ez,mix(belt(ez),capHeight(tip,u),k**5))*u
  const p=end(dir,s*u,capHeight(tip,u))
  const realZ=mix(deckEnd(f,u),p[2],k)
  return [s*x,capHeight(z,u)+d,realZ]
 }
 const tilt=z=>bk?.312+.021*smooth((-z-21)/7):.324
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
 return {...profile,bk,spec,color,piece,axFront,axRear,end,cap,capHeight,side,flank,greenhouse,roof,roofEdge,sillZ}
}
