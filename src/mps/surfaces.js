import {T,part,curve,sin,cos,pi,smooth,mix,clamp,abs} from '../bl/kit.js'
import {vehicles,source,titles} from './vehicles.js'

export function geometry(profile){
 const {code,W,F,R,A,cowl,tail,arch,belt,width,relief}=profile,bk=code==='bk'
 const spec=vehicles[code]
 const color=new T.MeshPhysicalMaterial({color:profile.color,metalness:profile.metal,roughness:bk?.29:.242,clearcoat:bk?.98:.88,clearcoatRoughness:bk?.103:.151,side:T.DoubleSide})
 const handleShadow=color.clone()
 handleShadow.color.multiplyScalar(.38)
 handleShadow.roughness=.48
 function piece(key,label,category='skin',ref='spec',description='',extra={}){
  const note=ref==='spec'?'Manufacturer specifications and photo reference.':(spec.notes[ref]||titles[ref])+'.'
  const id=code+(key==='MPS'?'MPS':'_'+key)
  return part(id,key==='MPS'?spec.title:label+' · '+code.toUpperCase(),[description,note,'Shape and location are estimates.'].filter(Boolean).join(' '),'body',{
   spare:true,study:true,vehicle:code,key,hotSide:['hotManifold','dump','precatalyst','catalyst','preSensor','postSensor','heat','manifoldGasket'].includes(key),system:category,section:ref,manual:source(code,ref),...extra
  })
 }
 const sillLevel=profile.sill
 const wheelDist=z=>Math.min(abs(z),abs(z+A))
 const cheek=curve([-3.5,0],[-2.22,-.018],[-1.213,-.04],[-.62,-.066],[-.395,-.139],[-.152,-.265],[0,-.393],[.3,-.65])
 const shoulder=curve([-3.8,0],[-1.74,-.028],[-.73,-.071],[-.42,-.107],[-.21,-.222],[0,-.43],[.5,-.946])
 // Keep the bumper corners on the same cross section as the fenders.
 const corner=(z,y)=>width(z)+.033-.23*((y-5.38)/3.74)**2+shoulder(y-belt(z))
 // The front arch swells into the wing, then dies out *above* the lamp
 // return. Keep the door, rolled lip and bumper on a common outer sheet.
 const frontHigh=(z,y)=>{
  const y0=belt(z)-.43
  const dx=(y-y0)/(bk?.232:.337)
  return (bk?.082:.045)*Math.exp(-dx*dx)*smooth((z+4.32)/2.64)*smooth((axFront-z)/1.15)
 }
 function flank(z,y){
  const d=wheelDist(z)
  const r=Math.hypot(d,Math.max(0,y-3.28))-arch
  if(bk){
   const extension=smooth((z+4.58)/1.01)
   const flare=(.259+.005*extension)*Math.exp(-((r/(.742+.299*extension))**2))+
    (.089+.003*extension)*(1-smooth((r-.146-.109*extension)/(.241-.097*extension)))
   const mid=smooth((z+A-arch)/1.54)*smooth((-z-arch)/1.135)
   // Uninterrupted shoulder line and folded rocker. Fade the flare out
   // across the last section before the corner instead of chopping it off.
   const fade=smooth((z-axRear)/.61)*smooth((axFront-z)/.648)
   return Math.min(W,corner(z,y)+flare*fade+mid*relief(z,y)+frontHigh(z,y))
  }
  const lip=(.205*Math.exp(-((r/(.868+.252*smooth((z+4.65)/1.02)))**2))+.103*(1-smooth((r-.146)/.185)))*smooth((z-axRear)/.98)*smooth((axFront-z)/.769)
  const waist=y-belt(z)
  const rear=smooth((-z-A-arch)/(-A-arch-axRear))
  // GG quarter tapers below the valance and wraps over the lamp tip.
  const roll=.112*rear*smooth((y-7)/2.63)
  const chin=.384*rear*(1-smooth((y-sillLevel)/2.35))
  const section=width(z)+lip+.071-.262*((y-5.19)/3.85)**2+cheek(waist)-roll-chin
  return Math.min(W,section+frontHigh(z,y)
   +relief(z,y)*smooth((r-.31)/.85)*smooth((z-R-4.2)/3)*smooth((5-z)/3.1))
 }
 // Bring the GG valance up behind the tyre, then carry the turn into
 // the bumper. Both surfaces use the same height at their common edge.
 const hem=(z,y)=>bk?y:y+.918*smooth((-z-A-arch)/6.272)*(1-smooth((y-sillLevel)/2.163))
 const side=(s,z,y,d=0)=>[s*(flank(z,y)+d),hem(z,y),z]
 const axFront=F-profile.frontDepth,axRear=R+profile.rearDepth
 const depth=(front,u)=>{
  const r=front?profile.frontDepth:profile.rearDepth
  if(front){
   const bow=bk?.147:.124,corner=bk?.246:.213
   return r*(bow*u*u+corner*u**4+(1-bow-corner)*(1-Math.sqrt(Math.max(0,1-u**6))))
  }
  if(bk){
   const bow=front?.173:.16
   return r*(bow*u*u+.234*u**4+(.766-bow)*(1-Math.sqrt(Math.max(0,1-u**5))))
  }
  const bow=front?.142:.115
  return r*(bow*u*u+.197*u**4+(.803-bow)*(1-Math.sqrt(Math.max(0,1-u**5))))
 }
 function end(dir,t,y,d=0){
  const u=abs(t),dirX=Math.sign(t),front=dir===1
  const dz=depth(front,u),set=(front?profile.frontSet:profile.rearSet)(y)
  let z=(front?F:R)-dir*(dz+set*(1-u**8))
  if(bk&&front){
   // Pressed pockets for the fog lamps and the two diagonals between
   // the grille and the headlamps. The insert and skin share this map.
   const pocket=smooth((u-.568)/.09)*smooth((.978-u)/.08)*smooth((y-2.19)/.4)*smooth((4.136-y)/.411)
   const fold=u-.397-.099*(y-4.9)
   const V=smooth((y-4.85)/.72)*smooth((7.11-y)/.55)*smooth((u-.174)/.127)
   z+=.088*V*Math.exp(-((fold/.037)**2))-.263*pocket
   z+=.084*smooth((u-.51)/.123)*smooth((1-u)/.081)*Math.exp(-(((y-4.022)/.155)**2))
   z+=.093*smooth((u-.532)/.063)*smooth((1-u)/.071)*smooth((4.86-y)/.73)
    *smooth((y-1.62)/.68)
  }
  if(!bk){
   if(front){
    const scoop=smooth((u-.473)/.122)*smooth((.978-u)/.095)
    z-=.236*scoop*smooth((y-2.34)/.392)*smooth((4.377-y)/.462)
    z+=.068*scoop*Math.exp(-(((y-2.206)/.196)**2))
    const diagonal=u-.34-.132*(y-4.858)
    z+=.121*Math.exp(-((diagonal/.064)**2))*smooth((y-4.71)/.59)*smooth((6.731-y)/.521)
    z+=.081*scoop*Math.exp(-(((y-4.401-.11*u)/.26)**2))
   }else{
    const returnLip=smooth((u-.15)/.107)*smooth((.985-u)/.107)
    z+=.091*returnLip*smooth((3.914-y)/.537)
    // Keep the two recesses behind the silencer cans at their outer ends.
    z-=.641*smooth((u-.468)/.304)*smooth((1-u)/.174)*smooth((5.878-y)/2.211)
   }
  }
  const x=flank(front?axFront:axRear,y)
  const lift=front||bk?0:smooth((u-.753)/.157)*(hem(z,y)-y)
  return [dirX*(x*u+d*u**5),y+lift,z+dir*d*Math.sqrt(Math.max(0,1-u**10))]
 }
 const rearSweep=bk?2.94:1.58
 const deckEnd=(front,u)=>front?cowl:tail+rearSweep*u**(bk?4:2)
 function capHeight(z,u){
  const f=z>cowl-.001, tip=f?F:R
  const k=clamp((z-(f?cowl:tail))/(tip-(f?cowl:tail)))
  const ez=mix(deckEnd(f,1),f?axFront:axRear,k)
  const middle=profile.deck(z)
  if(!f)return mix(middle,belt(ez),u**(bk?2.86:3.91))+
    (bk?.04:.043+.061*sin(pi*k)**2)*sin(u*pi)**2
  // Keep the trailing and leading sections exact. Resolve the lamp brow
  // against the same front edge as the fascia, including its outer corner.
  const power=bk?3.64:3.32
  const section=(centre,edge)=>mix(centre,edge,u**power)+(bk?.055:.043)*sin(u*pi)**2
  const roll=profile.bonnet(z,u)*(1-smooth((u-.86)/.14))
  const brow=profile.noseTop(u)-section(profile.deck(F),belt(axFront))
  return section(middle,belt(ez))+roll+brow*smooth((k-.47)/.53)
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
  const follow=f||bk?0:(belt(realZ)-belt(ez))*u**5*(1-k**6)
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
  // The lip curls rearwards over the headlamp. Measure width at fixed
  // vehicle Z, accounting for both X and Z changing along the panel edge.
  const left=cap(1,z,u-.0001),right=cap(1,z,u+.0001)
  let jacobian=(right[0]-left[0])/.0002
  if(f){
   const point=k=>cap(1,mix(cowl,F,k),shutLine(true,k))
   const a=point(clamp(t-.0001)),b=point(clamp(t+.0001))
   jacobian-=(right[2]-left[2])/.0002*(b[0]-a[0])/(b[2]-a[2])
  }
  return u+edge*(bk?.019:.0175)/jacobian
 }
 const tilt=z=>bk?.272+.038*smooth((-z-21)/7):.307
 const top=z=>profile.crown(z)
 const sillZ=z=>z+rearSweep*smooth((cowl-z)/(cowl-tail))**5
 const rise=z=>Math.max(0,top(z)-belt(sillZ(z)))
 const roofEdge=z=>belt(sillZ(z))+(bk?
  Math.max(0,rise(z)-.538+.113*smooth((cowl-z)/6)-.159*smooth((-z-25)/5))*smooth(Math.min(cowl-z,z-tail)/.76):
  Math.max(0,rise(z)-.514+.139*smooth((cowl-z)/7)-.173*smooth((-z-23)/7))*smooth(Math.min(cowl-z,z-tail)/.926))
 const upperX=z=>flank(sillZ(z),belt(sillZ(z)))-tilt(z)*Math.max(0,roofEdge(z)-belt(sillZ(z)))
 function greenhouse(s,z,v,d=0){
  const b=sillZ(z),h=roofEdge(z)-belt(b)
  return [s*(upperX(z)+tilt(z)*(1-v)*h+.036*h*sin(pi*v)+d),belt(b)+h*v,b]
 }
 function roof(s,z,u,d=0){
  const b=sillZ(z),dz=b-z
  const blend=smooth(Math.min(cowl-z,z-tail)/1.57)
  const last=capHeight(z>cowl-2?cowl:tail,u)
  const h=top(z)-(top(z)-roofEdge(z))*(bk?.607*u*u+.393*u**5:.61*u*u+.39*u**6)
  const start=z>cowl-2?cowl:tail
  const y=mix(last+(top(z)-profile.deck(start))*(1-u*u)+(belt(b)-belt(sillZ(start)))*u*u,h,blend)
  return [s*upperX(z)*u,y+(h-y)*u**14*blend+d,z+dz*u**(bk?4:2)]
 }
 return {...profile,bk,spec,color,handleShadow,piece,axFront,axRear,end,cap,capHeight,seamU,side,flank,greenhouse,roof,roofEdge,sillZ}
}
