import {RoundedBoxGeometry} from '../lib/RoundedBoxGeometry.js'
import {boreAngles} from './bore.js'
import {put,T,S,pi,tau,sin,cos,abs,sq,mix,clamp,smooth,V,sample,curve,mat,paint,black,seal,tire,plastic,seam,piano,alloy,chrome,steel,rubber,glass,smoke,red,amber,ivory,yellow,blue,part,shell,box,ball,cyl,rod,tor,line,grid,belt,badge} from './kit.js'
const right=pi/2, dark=mat(0x38393c,.57,.46),iron=mat(0x707175,.67,.41), alu=mat(0xbab9b7,.64,.36),leather=mat(0x2c2e32,.06,.54),cloth=mat(0x3e4144,.06,.86),trim=mat(0x0f1014,.17,.41),heat=mat(0x8a7765,.79,.41),stitch=mat(0x9b1821,.15,.41),bottle=mat(0xd1d2bc,.12,.43),brass=mat(0xb48e4d,.7,.31)
const frame=(id,n,d='')=>part(id,n,d,'chassis'),interior=(id,n,d='')=>part(id,n,d,'cabin')
const bolts=(list,m=alloy,r=.076,axis='y')=>list.forEach(p=>cyl(m,p,r,.092,axis,6))
frame('pan','Floor and tunnel')
for(let s of S){
 // The footwell rises at the rear seat crossmember, leaving a pocket over the tank.
 box(dark,[4.26*s,2.02,-11.86],[6.35,.24,13.66],.11)
 box(dark,[s*4.26,3.326,-18.823],[6.35,2.838,.188],.081,[-.088,0,0])
 box(dark,[s*3.117,4.895,-20.98],[6.228,.164,4.624],.079)
 box(steel,[s*7.31,2.22,-13.86],[.69,.88,18.24],.2)
 box(plastic,[4.1*s,2.23,-11.875],[6.27,.17,13.62],.065)
 for(let k=1;k<=4;k++)box(steel,[s*(1.4+1.21*k),1.884,-12.14],[.32,.13,12.826],.063)
}
box(plastic,[0,2.97,-12.231],[2.34,.37,13.032],.16)
for(let s of S)box(steel,[1.14*s,2.47,-12.138],[.17,1.16,13.216],.06)
frame('cargo','Cargo floor','Rear floor above the suspension. Tire well profile is estimated.')
// One floor aperture and a separate pressed recess. Keep the panel over the
// tank, canister and spring tops. Body illustration am3zzb00000055.
const rearDeck=new T.Shape(),wellLip=new T.Path()
rearDeck.moveTo(-5.38,-7.14);rearDeck.lineTo(5.38,-7.14);rearDeck.lineTo(5.38,3.46);rearDeck.lineTo(-5.38,3.46);rearDeck.closePath()
wellLip.absarc(0,0,3.158,0,tau,false);rearDeck.holes.push(wellLip)
put(dark,new T.ExtrudeGeometry(rearDeck,{depth:.022,bevelEnabled:false,curveSegments:40}),[0,4.726,-30.27],[-pi/2,0,0])
box(plastic,[0,4.769,-28.52],[10.69,.029,10.31],.013)
// Reuse the same estimated apertures in the body-in-white dash panel.
export const firewallOpenings=[[.749,5.655,.516],[-1.747,5.706,.471],[4.832,5.46,.759],[2.102,3.986,.552]]
frame('firewall','Firewall')
// Grommet openings through both layers. Positions derived from the routed assemblies.
for(const [m,y,z,w,h,t] of [[dark,5.14,-5.407,14.47,6.34,.32],[plastic,5.71,-5.08,11.55,4.71,.26]]){
 const shape=new T.Shape()
 shape.moveTo(-w/2,-h/2);shape.lineTo(-w/2,h/2);shape.lineTo(w/2,h/2);shape.lineTo(w/2,-h/2);shape.closePath()
 for(const [x,cy,r] of firewallOpenings){
  const q=new T.Path()
  q.absarc(x,(cy-y)/cos(.15),r,0,tau,false);shape.holes.push(q)
  if(m===plastic)tor(seal,[x,cy,z-(cy-y)*Math.tan(.15)+.123],r,.043,'z',36)
 }
 const geo=new T.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false,curveSegments:14}).translate(0,0,-t/2)
 put(m,geo,[0,y,z],[-.15,0,0])
}
// 2.3 DISI Turbo wheel table id0212008001d1. Both axles share the
// 114.3 mm PCD and the same clocking as wheels.js, including the 0.4 mm
// difference between the old shaft datum and the unloaded tire radius.
function studs(s,z){
 for(let k=0;k<5;k++){
  const a=k*tau/5+pi/5
  cyl(steel,[s*(z?8.167:8.217),3.186+.5715*cos(a),z+.5715*sin(a)],.057,.429,'x',12)
 }
}
for(let z of [0,-26.4]){
 frame('sub'+(z?'R':'F'),z?'Rear subframe':'Front subframe')
 for(let s of S){
  line(dark,[[s*4.25,!z&&s<0?2.165:2.34,z+2.01],[s*4.54,2.35,z+.22],[s*4.07,2.24,z-2.07],[s*2.69,2.15,z-2.58],...(z?[[s*1.645,2.235,z-2.66],[s*.846,2.809,z-2.69],[0,2.863,z-2.68]]:[[0,2.17,z-2.68]])],.346,29)
  box(steel,[s*4.27,!z&&s<0?2.281:2.4,z-.18],[1.17,.43,4.18],.17)
 }
 // Estimated raised centre of each rear crossmember above the centre pipe.
 if(z)line(dark,[[-4.35,2.29,z+1.46],[-1.642,2.29,z+1.46],[-.788,2.737,z+1.46],[0,2.768,z+1.46],[.788,2.737,z+1.46],[1.642,2.29,z+1.46],[4.35,2.29,z+1.46]],.286,48,false,16)
 else line(dark,[[-4.237,2.221,1.46],[-1.117,2.29,1.49],[.911,2.29,2.614],[2.591,2.29,2.591],[4.237,2.29,1.46]],.231,46,false,16)
 frame('sway'+(z?'R':'F'),z?'Rear anti-roll bar':'Front anti-roll bar')
 // ESI am3uuw00005740. The front bar sits behind the rack and
 // has paired bushes and retainers on the rear of the crossmember.
 line(iron,S.flatMap(s=>{
  const pts=z?[[s*6.06,3.28,z+.15],[s*5.95,2.94,z-1.57],[s*5.41,2.61,z-1.89],[s*2.97,2.59,z-1.86],[s*1.12,3.022,z-1.91]]:
   [[s*6.06,3.28,.695],[s*5.961,2.763,.201],[s*5.822,2.734,-.211],[s*5.71,2.742,-1.07],[s*5.261,2.672,-2.207],[s*4.168,2.725,-2.37],[s*3.042,2.756,-2.496],[s*2.041,2.833,-3.018],[s*1.38,2.893,-3.132]]
  return s>0?pts.reverse():pts
 }),.117,z?41:76)
 if(!z)for(let s of S){
  cyl(rubber,[s*3.042,2.756,-2.496],.191,.364,'x',20)
  cyl(steel,[s*3.042,2.756,-2.496],.211,.236,'x',20)
  box(dark,[s*3.042,2.52,-2.561],[.268,.144,.551],.046)
  cyl(alloy,[s*3.042,2.51,-2.42],.079,.377,'y',6)
 }
 for(let s of S){
  let code=(z?'R':'F')+(s===1?'L':'R'),side=code,x=s*6.02
  frame('strut'+code,z?'Rear shock absorber · '+side:'Strut McPherson · '+side)
  let a=[s*6.31,z?2.86:3.794,z],b=[s*5.74,7.35,z-.39]
  rod(black,a,b,.209,19);rod(chrome,[s*6.03,4.61,z-.16],b,.132)
  cyl(steel,b,.731,.23);cyl(rubber,[b[0],7.5,b[2]],.42,.123);cyl(chrome,[b[0],7.6,b[2]],.149,.134,'y',6)
  bolts(sample(2,t=>[b[0]+.582*cos(t*4*pi/3),7.487,b[2]+.582*sin(t*4*pi/3)]))
  frame('spring'+code,'Suspension spring · '+side)
  let point=t=>[s*(z?5.25:6.115-.35*t),z?2.57+2.01*t:4.28+2.55*t,z+(z?.465:-.15-.221*t)]
  for(let t of [0,1])cyl(dark,point(t),.654,.154)
  line(z?steel:yellow,sample(74,t=>{let p=point(t);return [p[0]+.535*cos(12*t*pi),p[1],p[2]+.535*sin(12*t*pi)]}),.084,86)
  frame('arm'+code,z?'Rear control arms · '+side:'Lower arm · '+side)
  let joint=[6.49*s,2.419,z]
  for(let t of S){let p=[s*3.92,2.319,z+1.59*t];rod(steel,joint,p,.2);cyl(black,p,.369,.394);cyl(alloy,p,.158,.417)}
  if(z){
   rod(iron,joint,[s*6.69,3.765,z],.312)
   frame('hub'+code,'Rear wheel hub · '+code,'Five studs on 114.3 mm PCD. Bearing and carrier profile estimated.')
   cyl(iron,[s*7.303,3.186,z],.351,1.155,'x',44)
   cyl(steel,[s*7.918,3.186,z],.643,.141,'x',48)
   cyl(black,[s*7.014,3.186,z],.382,.153,'x',38)
   studs(s,z)
   frame('arm'+code)
  }
  else{
   // Upright with an annular wheel bearing, separate from the ball joint.
   const p=(w,r,t)=>[s*(6.939+w),3.19+r*cos(t*tau),r*sin(t*tau)]
   for(const dir of S)belt(iron,t=>p(dir*.207,.212,t),t=>p(dir*.207,.421,t),32)
   for(const r of [.212,.421])belt(iron,t=>p(-.207,r,t),t=>p(.207,r,t),32)
   rod(iron,[s*6.942,3.522,0],[s*6.307,3.886,0],.143)
   rod(steel,[s*6.942,2.859,0],[s*6.615,2.549,0],.124)
   frame('ballJoint'+code,'Lower arm ball joint · '+code)
   ball(iron,[s*6.555,2.525,0],[.181,.228,.181])
   cyl(seal,[s*6.585,2.617,0],.181,.104)
   cyl(chrome,[s*6.605,2.697,0],.091,.096,'y',6)
  }
  if(z){rod(dark,joint,[s*6.45,2.42,z+4.12],.223);rod(iron,[s*6.52,3.84,z],[s*3.24,3.643,z-.27],.138)}
  else{
   frame('shaft'+code,'Front drive shaft · '+side,'Transfers torque to the wheel.')
   // The differential output is behind the clutch. A separate joint
   // shaft carries the right output across the engine.
   const inner=s>0?4.66:3.06,stub=s>0?4.12:2.844
   if(s>0){
    cyl(steel,[4.18,3.015,-1.27],.152,.12,'x',40)
    // am3zzw00008761. Inboard LH shaft clip. Positive Y is up.
    frame('shaftClipFL','Front drive shaft retaining clip · LH','33.2 mm outside diameter. Opening up. Groove section estimated.')
    const lip=(a,b,r=.009)=>[4.163+r*sin(b*tau),3.015+(.157+r*cos(b*tau))*cos(a),-1.27+(.157+r*cos(b*tau))*sin(a)]
    grid(steel,70,12,(u,v)=>lip((.125+1.75*u)*pi,v))
    for(const a of [.125*pi,1.875*pi])grid(steel,12,1,(u,v)=>lip(a,u,.009*v))
    part('shaft'+code)
   }
   rod(steel,[s*(s>0?4.229:stub),3.015,-1.27],[s*inner,3.015,-1.27],.17)
   rod(steel,[s*inner,3.015,-1.27],[s*6.36,3.19,0],.17)
   rod(steel,[s*6.36,3.19,0],[s*7.72,3.19,0],.21)
   cyl(steel,[s*7.896,3.19,0],.131,.426,'x',28)
   frame('hub'+code,'Front wheel hub · '+side,'Bearing seat, splines and offsets estimated.')
   cyl(iron,[s*7.542,3.19,0],.343,.808,'x',44)
   cyl(steel,[s*7.968,3.19,0],.643,.141,'x',48)
   studs(s,0)
   part('shaft'+code)
   for(let i=0;i<6;i++){
    const t=i*.072
    for(const end of [false,true]){
     const f=end?1-t:t
     const at=q=>[s*mix(inner,6.36,q),mix(3.015,3.19,q),mix(-1.27,0,q)]
     rod(black,at(f-.023),at(f+.023),.359-.026*i,16)
    }
   }
  }
  frame('link'+code,'Sway bar link · '+code)
  rod(alloy,[s*6.06,3.28,z+(z?.15:.695)],[s*6.04,z?4.54:4.104,z-(z?.25:.029)],.063)
 }
}
frame('rack','Steering rack')
// ESI am3uuw00002291, LHD. Pinion, pressure connections and mount
// bosses are above the subframe, clear of the No. 1 mount.
cyl(iron,[0,3.182,-1.955],.168,7.949,'x',25)
for(let s of S){
 const p=[s*3.36,3.182,-1.955]
 cyl(steel,p,.185,.356,'x')
 box(dark,[s*3.36,2.705,-2.068],[.315,.624,.347],.061)
 cyl(alloy,[s*3.36,2.852,-2.115],.098,.822,'y',6)
}
rod(iron,[2.908,3.182,-1.955],[2.95,3.398,-2.21],.224,24)
for(let i of S)cyl(steel,[2.745,3.347+.092*i,-2.151-.052*i],.078,.26,'x',6)
for(let s of S){
 frame('rack','Steering rack')
 rod(steel,[s*3.91,3.182,-1.955],[s*5.503,2.97,-1.668],.118)
 rod(steel,[s*5.503,2.97,-1.668],[s*6.574,3.16,-.677],.092)
 const boot=t=>[s*(4.014+t*1.417),3.129-t*.14,-1.955+.287*t*t]
 for(let i=0;i<10;i++)rod(seal,boot(i/10),boot((i+.76)/10),.154-i*.002,18)
 frame('tieEnd'+(s>0?'FL':'FR'),'Tie-rod end · '+(s>0?'FL':'FR'))
 rod(iron,[s*6.496,3.141,-.748],[s*6.935,3.152,-.358],.093)
 cyl(seal,[s*6.899,3.159,-.409],.137,.169)
 cyl(steel,[s*6.899,3.265,-.409],.083,.2,'y',6)
}
interior('column','Steering shaft')
rod(iron,[2.95,3.398,-2.21],[3.73,7.52,-9.31],.151)
interior('wheelSteer','Steering wheel')
const wheel=[3.76,7.877,-9.39]
tor(trim,wheel,1.659,.172,[-.275,0,0],61,10)
box(black,wheel,[1.86,1.52,.62],.299,[-.275,0,0])
for(let t of [-1.43,1.43,pi]){
 let a=[wheel[0]+1.59*sin(t),wheel[1]+1.58*cos(t),wheel[2]-.44*cos(t)];rod(plastic,wheel,a,.256);rod(steel,[wheel[0],wheel[1],wheel[2]-.135],[a[0],a[1],a[2]-.132],.126)
}
badge(3.76,7.877,-9.726,.673,-1,-.18)
interior('dash','Dashboard')
// Keep the upholstered face and all rolled edges. The rectangular
// underside used to seal the BCM and both sill looms inside the facia.
// Recesses are estimated from the routes, not a drilling template.
{
 const panel=new RoundedBoxGeometry(15.35,2.03,3.15,2,.515)
 const points=panel.attributes.position,keep=[]
 for(let i=0;i<points.count;i+=3){
  if([0,1,2].every(k=>Math.abs(points.getY(i+k)+1.015)<1e-5))continue
  keep.push(i,i+1,i+2)
 }
 panel.setIndex(keep)
 put(plastic,panel,[0,7.02,-6.48])
 const lower=new T.Shape()
 lower.moveTo(-7.16,-1.06);lower.lineTo(7.16,-1.06);lower.lineTo(7.16,1.06);lower.lineTo(-7.16,1.06);lower.closePath()
 for(const [x,z,a,b] of [[-6.704,-6.66,.196,.171],[6.52,-6.654,.201,.188],
  [5.814,-6.925,.164,.139],[5.185,-6.111,.199,.163],[4.44,-6.349,.206,.152],[6.062,-6.552,.164,.201]]){
  const h=new T.Path()
  for(let i=0;i<24;i++){
   const t=tau*i/24
   h[i?'lineTo':'moveTo'](x+a*cos(t),z+6.48-b*sin(t))
  }
  h.closePath()
  lower.holes.push(h)
  grid(plastic,24,1,(t,v)=>[x+a*cos(tau*t),6.005+.036*v,z-b*sin(tau*t)])
 }
 put(plastic,new T.ShapeGeometry(lower,12),[0,6.005,-6.48],[pi/2,0,0])
}
box(leather,[0,7.961,-6.48],[15.16,.575,3.31],.251)
box(trim,[0,6.39,-7.95],[3.18,3.82,.99],.328,[.196,0,0])
box(black,[0,8.412,-6.87],[4.24,.702,1.57],.29)
for(let x of [-6.48,-1.02,1.02,6.48]){
 tor(iron,[x,7.51,-8.02],.452,.064)
 for(let i=-2;i<=2;i++)box(seal,[x,7.51+i*.159,-8.065],[.69,.074,.09])
}
interior('cluster','Instrument cluster')
ball(trim,[3.82,7.981,-7.296],[2.157,1.19,1.117])
for(let x of [2.904,4.62]){
 cyl(black,[x,8.09,-8.08],.829,.652,'z')
 tor(chrome,[x,8.09,-8.427],.79,.043)
 for(let i=0;i<23;i++){let a=i*.232-.98;rod(ivory,[x+.631*cos(a),8.09+.631*sin(a),-8.414],[x+.72*cos(a),8.09+.72*sin(a),-8.414],.019,4)}
 rod(red,[x,8.09,-8.49],[x+.422,7.732,-8.483],.032)
}
interior('console','Console and armrest')
// The shift cables depart through the hollow front of the console.
// Hollow tunnel below the armrest for the parking brake equalizer.
box(plastic,[0,3.93,-11.789],[2.56,1.64,1.874],.158)
box(plastic,[0,4.663,-14.173],[2.56,.174,2.914],.147)
for(const s of S)box(plastic,[s*1.14,3.844,-14.173],[.28,1.46,2.914],.076)
box(plastic,[0,4.686,-9.413],[2.559,.128,3.206],.085)
for(const s of S)box(plastic,[1.176*s,3.915,-9.413],[.208,1.61,3.206],.099)
box(leather,[0,5.08,-14.32],[2.16,.791,3.11],.28)
for(let z of [-11.75,-12.66])cyl(seam,[0,4.741,z],.39,.074)
interior('shifter','Gear selector 6MT','Cable-operated shifter.')
cyl(rubber,[0,4.93,-10.23],.217,.71,'y',14,.55)
rod(chrome,[0,5.22,-10.22],[0,5.698,-10.42],.106)
ball(piano,[0,5.715,-10.42],[.329,.352,.33])
tor(stitch,[0,5.75,-10.42],.327,.02,'y')
for(let s of S){
 interior(s>0?'seatL':'seatR',s>0?'Driver’s seat':'Front passenger seat')
 const x=3.87*s
 for(let a of S){
  box(steel,[x+a*1.52,2.82,-12.51],[.41,.86,4.61],.104)
  ball(leather,[x+a*1.928,4.18,-12.42],[.576,.86,2.327],[.084,0,0])
  ball(leather,[x+a*1.828,7.01,-14.41],[.567,2.772,.768],[-.228,0,0])
  line(stitch,[[x+a*1.61,4.67,-10.891],[x+a*1.687,4.941,-12.327],[x+a*1.633,4.71,-13.26],[x+a*1.561,6.654,-13.649],[x+a*1.461,8.65,-14.196],[x+a*1.32,9.62,-14.78]],.037,27)
 }
 box(leather,[x,3.872,-12.371],[4.55,1.453,4.8],.622,[.08,0,0])
 box(cloth,[x,4.376,-12.21],[3.11,.611,4.09],.28,[.078,0,0])
 box(leather,[x,7.112,-14.62],[4.16,5.918,1.45],.692,[-.223,0,0])
 box(cloth,[x,7.366,-14.079],[3.081,4.762,.547],.252,[-.224,0,0])
 for(let a of S)rod(chrome,[x+a*.589,9.417,-15.11],[x+a*.589,10.754,-15.32],.074)
 box(leather,[x,10.996,-15.253],[2.483,1.879,1.662],.612,[-.062,0,0])
 interior('rearSeats','Rear seats')
 box(leather,[3.113*s,5.49,-21.2],[6.224,1.018,4.921],.421)
 // The rear squab narrows above the wheel wells. Keep the filler and the
 // vapour connections in the cavity below and outboard of the cushion.
 const backrest=new RoundedBoxGeometry(6.224,5.12,1.775,3,.511)
 const vertices=backrest.attributes.position
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),h=vertices.getY(i)
  vertices.setX(i,x-s*1.422*smooth((s*x-1.062)/2.05)*smooth((1.064-h)/1.378))
 }
 backrest.computeVertexNormals()
 put(leather,backrest,[3.113*s,7.379,-23.655],[-.194,0,0])
 box(cloth,[4.29*s,7.224,-22.97],[3.907,4.404,.687],.257,[-.198,0,0])
 box(leather,[4.56*s,10.323,-24.13],[2.724,1.941,1.531],.538)
}
box(leather,[0,9.881,-24.24],[2.4,1.403,1.44],.428)
interior('mirrorCab','Rearview mirror')
box(black,[0,11.85,-10.522],[2.554,.831,.421],.194)
// The rear-view mirror shoe follows the centre of the windscreen.
rod(black,[0,11.942,-10.46],[0,12.551,-8.659],.076)
box(black,[0,12.551,-8.659],[.492,.126,.572],.048,[.389,0,0])
box(chrome,[0,11.856,-10.733],[2.361,.655,.05],.024)

part('block','Cylinder block L3 Turbo','Four nominal 87.50 mm bores. The castings, port locations and deck height are estimates.')
const boreFinish=mat(0x9b9b97,.781,.29)
const deck=5.721,bottom=4.237,blockZ=.83
// Draw the casting around the moving assembly. There is no solid box or
// capped cylinder in the swept volume. All four axes match the crank throw.
for(const s of S){
 box(iron,[-.925,4.21,.85+s*1.382],[4.84,3.11,.356],.153)
 box(iron,[-.925+s*2.32,4.95,.85],[.198,1.542,2.78],.091)
 for(const j of S)box(iron,[-.925+s*2.32,3.42,.85+j*1.062],[.198,1.48,.867],.093)
}
for(let i=0;i<4;i++){
 const x=-2.54+i*1.041
 // Machined bore, outer wall, then the annular bottom of the casting.
 const P=(u,y,r)=>[x+r*cos(tau*u),y,blockZ+r*sin(tau*u)]
 const walls=boreAngles.length-1
 const station=u=>boreAngles[Math.round(u*walls)]/tau
 grid(boreFinish,walls,1,(u,v)=>P(station(u),mix(bottom,deck,v),.4375))
 grid(steel,96,1,(u,v)=>P(u,mix(bottom,deck,v),.496))
 grid(iron,walls,1,(u,v)=>P(station(u),bottom,mix(.4375,.496,v)))
 const face=(u,v,y)=>{
  const a=tau*u,edge=Math.min(.5205/Math.max(1e-6,abs(cos(a))),1.395/Math.max(1e-6,abs(sin(a))))
  return P(u,y,mix(.4375,edge,v))
 }
 grid(alu,walls,1,(u,v)=>face(station(u),v,deck))
 for(let s of S)box(iron,[x,4.16,.86+1.512*s],[.71,2.563,.366],.177)
}
part('sump','Oil pan')
box(dark,[-.92,1.878,.79],[4.51,.326,2.9],.154)
for(const s of S){
 box(dark,[-.92,2.363,.79+s*1.334],[4.51,1.017,.232],.101)
 box(dark,[-.92+s*2.156,2.363,.79],[.198,1.017,2.826],.091)
 box(iron,[-.92,2.861,.79+s*1.389],[4.85,.187,.372],.072)
 box(iron,[-.92+s*2.231,2.861,.79],[.388,.187,2.668],.071)
}
cyl(alloy,[-2.49,1.73,.476],.126,.083,'y',6)
part('head','Cylinder head · DOHC','Twin camshafts, four valves per cylinder.')
for(const s of S){
 box(alu,[-.946,5.78,.95+s*1.416],[5.07,1.465,.708],.175)
 box(alu,[-.946+s*2.336,5.78,.95],[.398,1.465,2.371],.173)
}
for(let i=0;i<5;i++)box(alu,[-3.0605+1.041*i,6.01,.83],[.145,.521,2.394],.061)
for(let s of S){box(alloy,[-.954,6.07,.963+s*1.71],[5.04,.664,.401],.176);bolts(sample(6,t=>[-3.21+t*4.62,6.435,.969+s*1.77]))}
part('cover','Valve cover','Coils and plug wells sit under the intercooler.')
box(iron,[-.907,6.734,.895],[5.26,.684,3.476],.248)
for(let s of S)box(alu,[-.942,7.012,.871+s*1.095],[5.081,.59,.764],.235)
bolts(S.flatMap(s=>sample(6,t=>[-3.24+t*4.64,7.096,.868+s*1.625])))
part('oilCap','Oil filler cap')
part('dip','Oil dipstick')
part('gearbox','Six-speed manual · 6MT','Front-wheel drive. Transaxle and differential shown together.')
// Hollow bellhousing. The forward slot clears the fork and its boot.
const bell=(a,x,r)=>[x,3.39+r*cos(a),.83+r*sin(a)]
for(const [lo,hi,a,b] of [[1.489,2.493,1.092,tau+.618],[1.489,1.805,.618,1.092],[2.457,2.493,.618,1.092]]){
 for(const r of [1.59,1.655])grid(alloy,72,2,(u,v)=>bell(mix(a,b,u),mix(lo,hi,v),r))
 for(const x of [lo,hi])grid(alloy,72,1,(u,v)=>bell(mix(a,b,u),x,mix(1.59,1.655,v)))
}
box(iron,[3.393,3.971,.281],[1.904,2.88,3.475],.572)
for(let k=0;k<7;k++)cyl(alloy,[2.491+.258*k,4.04,.39],1.534-.027*k,.086,'x',17)
for(let i=0;i<14;i++){let a=i*tau/14;if(a<.618||a>1.092)cyl(steel,bell(a,2.382,1.648),.094,.163,'x',6)}
// The release mechanism and clutch stack are drawn with the separate
// A26M-R parts in service.js.
cyl(iron,[3.083,3.015,-1.27],.484,2.457,'x',32)
part('clutchDisc','Clutch disc')
// 01-10 am3zzw00008594 and am3zzw00021083. The shop views identify
// the wheels. EWD 0117-1 puts the generator on the exhaust side.
// Pitch diameters, offsets and belt wrap are estimates.
const drive=[
 ['crankPulley','Crankshaft pulley',.83,3.39,.666],
 ['acComp','A/C compressor',2.557,3.042,.514],
 ['pumpPulley','Water pump pulley',2.195,4.236,-.401],
 ['beltIdler2','Drive belt idler · bracket type',1.796,5.626,.324],
 ['beltIdler1','Drive belt idler · plain',.959,4.445,-.241],
 ['alternator','Alternator',-1.221,3.879,.268],
 ['beltAuto','Drive belt auto tensioner',-.138,3.792,-.255]
]
const driveX=-3.94
for(const [id,title,z,y,signed] of drive){
 const r=abs(signed)
 part(id,title)
 cyl(dark,[driveX,y,z],r,.245,'x',64)
 for(const s of S)tor(iron,[driveX+s*.12,y,z],r-.019,.019,'x',64)
 cyl(iron,[driveX-.122,y,z],.77*r,.037,'x',40)
 tor(steel,[driveX-.144,y,z],.65*r,.023,'x',46)
 if(id==='alternator')cyl(steel,[driveX+.14,y,z],.115,.043,'x')
 else cyl(steel,[driveX+.171,y,z],id==='pumpPulley'?.072:.138,id==='crankPulley'||id==='pumpPulley'?.17:.293,'x')
 if(id!=='crankPulley')cyl(chrome,[driveX-.16,y,z],.088,.082,'x',6)
 else {
  for(let k=0;k<6;k++)cyl(black,[driveX-.146,y+.317*cos(k*pi/3),z+.317*sin(k*pi/3)],.077,.015,'x')
  // ESI am3zzw00011803. Illustrate the index gap and the twentieth
  // tooth in the reference pose. Pitch, phase and air gap are estimates.
  cyl(iron,[-3.79,y,z],.681,.073,'x',120)
  for(let i=1;i<=58;i++){
   const a=(i-20)*pi/30+1.917
   box(steel,[-3.771,y+.692*cos(a),z-.692*sin(a)],[.049,.034,.032],0,[-a,0,0])
  }
 }
 if(id==='beltAuto'){
  rod(alu,[-3.754,y,z],[-3.754,4.024,-.057],.161)
  cyl(dark,[-3.728,4.024,-.057],.135,.178,'x')
 }
 if(id==='beltIdler2'){
  rod(alu,[-3.731,y,z],[-3.731,5.964,1.576],.122)
  cyl(chrome,[-3.731,5.964,1.576],.077,.193,'x',6)
 }
}
part('crankLock','Crankshaft pulley lock bolt')
cyl(steel,[-4.087,3.39,.83],.173,.037,'x',40)
cyl(chrome,[-4.131,3.39,.83],.122,.097,'x',6)
cyl(iron,[-4.182,3.39,.83],.075,.008,'x')
part('belt','Accessory drive belt')
// Common tangents on the ribbed and smooth faces. Negative radius
// places a pulley against the back of the belt.
const outgoing=drive.map(([,,z,y,r],i)=>{
 const [,,nz,ny,nr]=drive[(i+1)%drive.length]
 return Math.atan2(ny-y,nz-z)-Math.acos((r-nr)/Math.hypot(ny-y,nz-z))
})
const wrap=drive.flatMap(([,,z,y,r],i)=>{
 const a=outgoing.at(i-1),sign=Math.sign(r),sweep=sign*((sign*(outgoing[i]-a)+tau)%tau)
 return sample(Math.ceil(abs(sweep)*15),t=>[z,y,r,a+sweep*t])
})
const edge=(x,h)=>t=>{
 const [z,y,r,a]=wrap[Math.round(t*wrap.length)%wrap.length]
 return [driveX+x,y+(r+h)*sin(a),z+(r+h)*cos(a)]
}
for(const h of [0,.04])belt(seal,edge(-.094,h),edge(.094,h),wrap.length,1)
for(const s of S)belt(rubber,edge(.094*s,0),edge(.094*s,.04),wrap.length,1)
part('starterMotor','Starter motor')
// Magnetic switch and starter mechanism in esi-electric.js.
part('acComp','A/C compressor')
cyl(alu,[-3.123,3.042,2.557],.706,1.194,'x')
part('fuelrail','High-pressure fuel rail','The rail has a pressure sensor, connected to the PCM.')
rod(alu,[-3.052,5.941,2.925],[1.382,5.941,2.925],.151)
for(let i=0;i<4;i++){
 let x=-2.54+1.041*i
 part('coil'+(i+1),'Ignition coil '+(i+1))
 cyl(black,[x,6.849,.83],.224,.768)
 box(trim,[x,7.218,.835],[.657,.247,.873],.091);box(black,[x,7.209,1.434],[.415,.265,.467],.065);bolts([[x,7.387,.54]])
 part('plug'+(i+1),'Spark plug '+(i+1))
 // See mechanism.js for the full threaded plug.
 part('inj'+(i+1),'Injector '+(i+1),'Direct gasoline injector.')
 rod(iron,[x,5.491,2.326],[x,5.968,2.955],.129)
 cyl(brass,[x,5.973,2.934],.186,.186);box(trim,[x,6.121,2.889],[.34,.243,.336],.042)
}
part('rail','Rail pressure sensor · FRP','Terminals on the PCM are listed in Wiring.')
cyl(brass,[1.429,5.936,2.927],.203,.379,'x',6)
box(black,[1.789,5.943,2.927],[.481,.392,.4],.079)
part('hpfp','HPFP · HPFP','Mechanically driven high-pressure pump. ')
cyl(alu,[1.928,6.534,.267],.406,1.319);cyl(iron,[1.954,6.624,.267],.522,.271)
cyl(black,[1.936,7.162,.267],.309,.404);box(black,[2.229,7.23,.267],[.485,.29,.273],.057)
line(alu,[[1.93,6.437,.534],[2.259,6.239,.869],[2.369,6.347,2.159],[2.308,6.293,2.979],[2.163,5.821,3.295],[1.185,5.733,3.076],[.974,5.927,2.917]],.061,26)
part('inlet','Intake manifold')
for(let i=0;i<4;i++){let x=-2.561+i*1.046;line(iron,[[x,5.149,2.374],[x,5.31,3.029],[x,5.227,3.649],[x+.138,4.556,3.773],[x+.13,4.307,3.41]],.234,29,false,14)}
cyl(alu,[-.926,4.253,3.558],.597,4.32,'x',26)
// Purge vacuum take-off on the fourth intake runner.
rod(alu,[.584,5.288,3.464],[.597,5.746,3.55],.082,22,.066)
part('throttle','Electronic throttle · TP')
part('manifold','Exhaust manifold')
for(let i=0;i<4;i++){
 let x=-2.56+i*1.039;line(heat,[[x,5.31,-.767],[x,5.359,-1.359],[mix(x,-.635,.4),5.1,-1.935],[-.635,4.881,-1.939]],.224,24)
}
part('turbo','Turbocharger · K04','')
part('heatshield','Turbo heat shield')
// Rolled edge relief under the compressor outlet. Profile is inferred.
const shieldPt=(u,v)=>[-3.789+4.756*u,6.087+.231*v+.518*v**4+.081*sin(u*pi*2)+.036*sin(v*27),-1.057-1.788*v-.16*sin(pi*u)+.596*v*v*smooth((u-.244)/.28)]
grid(iron,46,42,shieldPt)
for(let a of [0,1])line(alu,sample(29,t=>shieldPt(t,a)),.045,37)
for(let u of [.106,.669,.88]){let [x,y,z]=shieldPt(u,.745);cyl(steel,[x,y,z],.182,.109);cyl(alu,[x,y+.096,z],.118,.125,'y',6)}
part('tmic','Top-mount intercooler · TMIC','Factory intercooler above the engine. The scoop directs air through the core.')
part('shroud','Intercooler cover','Shroud and grille guide outside air TMIC.')
part('boostPipe','Charge hoses')
part('coldPipe','Intercooler to throttle hose')
part('airPipe','Turbo inlet')
part('airPipe','Intake tract')
// Route behind the pump, then into the inlet elbow ahead of the battery.
line(black,[[.628,4.81,-2.46],[1.219,5.126,-2.426],[1.784,5.469,-2.292],[2.146,5.786,-2.026],[2.368,6.092,-1.529],[2.594,6.392,-1.037],[2.748,6.483,-.451],[2.848,6.437,.261],[2.94,6.41,.932],[3.069,6.371,1.59],[3.101,6.326,2.259]],.328,69,false,22)
for(let i=0;i<9;i++)tor(steel,[3.014,6.368,.991+i*.145],.376,.035,'z',21)
part('maf','MAF / IAT · Mass airflow sensor','Integrated airflow and temperature sensor.')
cyl(piano,[3.656,6.24,3.071],.423,.819,'x')
box(black,[3.621,6.694,3.065],[.658,.39,.447],.064)
bolts([[3.369,6.903,3.066],[3.876,6.903,3.066]])
part('filter','Cone filter · high-flow filter',' The actual housing diameter MAF requires measurement.')
// Pleated fabric and end caps. The outside of the cone clears the fuse box.
const coneAt=(u,v,r=0)=>[3.939+1.323*u,6.323+.169*u+(.487+.231*u+r)*cos(tau*v),3.062+.142*u+(.487+.231*u+r)*sin(tau*v)]
for(let i=0;i<54;i++){
 for(let j=0;j<2;j++)grid(stitch,4,1,(u,t)=>coneAt(u,(i+(j+t)*.5)/54,j===t?-.051:.041))
 line(trim,[coneAt(0,(i+.5)/54,.043),coneAt(1,(i+.5)/54,.043)],.007,3,false,4)
}
for(let u of [0,1]){
 const [x,y,z]=coneAt(u,0,-.487-.231*u),r=u?.789:.561
 cyl(black,[x,y,z],r,.123,'x',69);tor(trim,[x+.044,y,z],r-.041,.051,'x',64)
 if(u)cyl(trim,[x+.062,y,z],r*.76,.023,'x',40)
}
tor(chrome,[3.919,6.309,3.061],.519,.034,'x')
box(steel,[3.919,6.827,3.12],[.167,.125,.216],.048)
part('airbox','Stock air filter','Enclosed airbox option.','base',{spare:'intake/stock',replaces:['filter']})
part('boxLid','Airbox lid','','base',{spare:'intake/stock'})
part('battery','Battery · Battery','')
part('fusebox','Engine bay fuse box','The lid covers the relay bank. Layout is approximate.')
part('pcm','PCM · Powertrain control module','Terminals from the reference table PCM for MZR 2.3 DISI Turbo. Connector geometry is approximate.')
box(alloy,[3.269,6.417,-1.053],[.143,1.803,1.957],.122)
for(let i=0;i<9;i++)box(iron,[3.178,6.474,-1.865+i*.201],[.06,1.563,.071])
for(let i of S)box(black,[3.224,7.367,-.842+i*.618],[.2,.477,.965],.09)
part('coolant','Coolant reservoir','Cooling system tank.')
part('coolCap','Coolant pressure cap')
part('coolant','Coolant reservoir')
part('washer','Washer tank')
part('ps','Electrohydraulic steering · EHPAS','Pump and fluid reservoir.')

part('bmc','Brake master cylinder')
part('abs','Hydraulic unit ABS / DSC')
box(alloy,[5.534,6.42,-3.31],[.98,1.261,.792],.091)
cyl(black,[5.534,6.352,-2.722],.388,.514,'z')
// Pump and face hardware, ESI am3uuw00002730. The six complete
// rigid lines including their hydraulic unions belong to service.js.
tor(steel,[5.534,6.352,-2.488],.373,.022)
cyl(steel,[5.534,6.352,-2.457],.124,.04,'z',30)
cyl(black,[5.534,6.352,-2.432],.081,.032,'z',26)
for(const i of S)for(const j of S)cyl(steel,[5.534+i*.169,6.352+j*.169,-2.459],.027,.032,'z',10)
part('radiator','Radiator')
box(black,[0,4.308,5.946],[10.53,4.346,.698],.249)
box(steel,[0,4.227,6.275],[9.75,3.751,.112])
for(let i=0;i<57;i++)box(iron,[-4.718+i*.168,4.193,6.386],[.039,3.608,.078])
part('upperTie','Upper radiator support')
box(trim,[0,6.343,6.101],[11.225,.377,1.218],.142)
bolts(sample(8,t=>[-5.302+t*10.61,6.55,6.164]),iron,.111)
box(steel,[0,6.365,6.601],[1.39,.172,.881],.084)
part('hoses','Radiator hoses')
part('fan','Radiator fans and shroud')
for(let s of [1]){let x=2.197*s;tor(black,[x,4.252,5.415],1.925,.127);cyl(plastic,[x,4.252,5.392],.523,.694,'z')
 for(let i=0;i<8;i++){let a=i*pi/4;box(seal,[x+1.092*cos(a),4.252+1.092*sin(a),5.329],[1.55,.421,.139],.065,[.121,.096,a+.239])}}
for(let i=0;i<8;i++)box(black,[-2.071,2.62+.43*i,5.55],[4.257,.213,.18],.053)
box(steel,[-4.362,4.275,5.556],[.163,4.041,.117])
frame('fuelTank','Fuel tank','Nominal volume 60 L.')
for(let s of S)box(dark,[s*3.125,3.04,-21.405],[4.949,2.101,4.524],.721)
// Raised bridge between the two tank lobes. Leave the pump well clear.
box(steel,[0,3.679,-21.439],[1.922,.277,3.714],.132)
// The tank outlets and pipe stubs are open. The joint and breather
// sleeves are separate groups in systems.js. The arch contour is estimated.
line(dark,[[5.49,3.55,-20.77],[5.6,3.55,-20.77],[5.875,3.55,-20.77]],.205,10,false,28)
tor(steel,[5.62,3.55,-20.77],.225,.026,'x')
line(dark,[[3.16,4.02,-20.48],[3.16,4.29,-20.48],[3.28,4.37,-20.48],[3.67,4.37,-20.48]],.078,21,false,18)
tor(steel,[3.268,4.37,-20.48],.096,.022,'x')
part('filler','Fuel-filler pipe','Main pipe and integral vent pipe. The arch route and mounting tabs are approximate.')
const fillerRun=[[5.997,3.55,-20.77],[6.236,3.55,-20.77],[6.509,3.773,-20.877],[6.636,4.525,-21.208],[6.694,5.53,-21.988],[6.751,6.584,-22.791],[6.861,7.286,-23.926],[7.126,7.596,-25.198],[7.539,7.828,-26.178],[8.038,7.927,-26.486],[8.362,7.927,-26.486]]
line(iron,fillerRun,.211,72,false,28)
tor(iron,[6.218,3.55,-20.77],.221,.026,'x')
tor(iron,[8.297,7.927,-26.486],.237,.033,'x')
line(iron,[[5.602,4.37,-20.48],[6.079,4.37,-20.48],[6.32,4.516,-20.752],[6.365,5.53,-21.915],[6.45,6.654,-22.724],[6.551,7.345,-23.885],[6.856,7.696,-25.179],[7.331,7.92,-26.308],[7.749,7.938,-26.458]],.073,58,false,18)
tor(iron,[5.872,4.37,-20.48],.083,.016,'x')
for(const [x,y,z] of [fillerRun[4],fillerRun[6]]){
 box(steel,[x-.154,y,z],[.58,.103,.114],.037)
 cyl(alu,[x-.381,y+.045,z],.068,.079,'y',6)
}
frame('fuelpump','In-tank pump')
// The pump insert and strainer live inside the module, see esi-service.js.
cyl(iron,[-3.449,4.573,-21.049],.688,.134)
cyl(steel,[-3.449,4.604,-21.049],.193,.085)
frame('fuelLine','Fuel feed to HPFP')
line(iron,[[-3.493,4.627,-21.027],[-3.912,4.676,-21.027],[-4.461,4.684,-21.025],[-4.717,4.383,-21.043],[-5.541,4.302,-21.148],[-6.256,3.988,-21.108],[-6.329,3.267,-21.027],[-6.332,2.205,-20.934],[-6.332,1.692,-20.608],[-6.332,1.653,-19.49],[-6.332,1.654,-16.427],[-6.332,1.652,-12.218],[-6.332,1.652,-8.604],[-6.319,1.655,-6.112],[-5.984,1.666,-5.131],[-5.398,1.719,-4.621],[-5.131,1.981,-4.331],[-4.891,3.118,-4.221],[-4.663,5.832,-4.161],[-3.224,6.943,-4.361],[-1.67,6.854,-4.235],[.731,6.613,-4.114],[1.657,6.45,-3.827],[1.785,6.699,-2.682],[1.961,6.784,-1.961],[1.961,6.784,-1.746],[1.961,6.784,-1.48],[1.941,6.751,-1.011],[1.879,6.583,-.552],[1.911,6.459,.204]],.068,162,false,12)
part('downpipe','Downpipe',' Pipe and catalyst details are unknown.')
line(heat,[[-1.777,4.864,-2.533],[-1.779,4.323,-3.306],[-1.111,3.074,-3.991],[0,2.148,-4.931],[0,2.039,-7.833]],.363,35,false,17)
tor(iron,[0,2.036,-7.831],.408,.091)
frame('exhaust','Center exhaust section','Pipe routing and resonator shape are approximate.')
line(heat,[[0,2.039,-7.831],[0,2.011,-15.571],[0,2.003,-19.394],[0,2.002,-21.288],[0,1.997,-22.758],[0,2.028,-23.66],[0,2.033,-24.94],[.064,2.139,-26.162],[.051,2.021,-27.637],[0,2.018,-29.032],[0,2.105,-29.482],[0,2.307,-30.287]],.331,94,false,16)
cyl(iron,[0,2.143,-13.421],.533,4.882,'z')
frame('muffler','Rear muffler and tips')
box(iron,[0,2.406,-30.881],[9.89,1.421,2.771],.689)
for(let s of S){
 line(heat,[[s*4.052,2.317,-30.825],[s*5.316,2.4,-31.004],[s*6.001,2.404,-32.467],[s*5.977,2.148,-34.782]],.321,24)
 cyl(chrome,[s*5.977,2.148,-34.756],.474,1.024,'z',32);cyl(seam,[s*5.977,2.148,-35.263],.422,.051,'z',32);tor(chrome,[s*5.977,2.148,-35.289],.448,.031)
}
