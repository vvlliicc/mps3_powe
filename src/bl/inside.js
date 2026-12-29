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
frame('cargo','Cargo floor and spare tire well')
box(dark,[0,3.77,-28.35],[11.61,.48,10.44],.227)
cyl(steel,[0,3.453,-30.15],3.28,.9)
box(plastic,[0,4.13,-28.55],[11.38,.46,10.36],.18)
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
for(let z of [0,-26.4]){
 frame('sub'+(z?'R':'F'),z?'Rear subframe':'Front subframe')
 for(let s of S){
  line(dark,[[s*4.25,2.34,z+2.01],[s*4.54,2.35,z+.22],[s*4.07,2.24,z-2.07],[s*2.69,2.15,z-2.58],[0,2.17,z-2.68]],.346,29)
  box(steel,[s*4.27,2.4,z-.18],[1.17,.43,4.18],.17)
 }
 box(dark,[0,2.29,z+1.46],[8.72,.44,.67],.174)
 frame('sway'+(z?'R':'F'),z?'Rear anti-roll bar':'Front anti-roll bar')
 line(iron,[-1,1].flatMap(s=>{let pts=[[s*6.06,3.28,z+.15],[s*5.95,2.94,z-1.57],[s*5.41,2.61,z-1.89],[s*2.97,2.59,z-1.86],[s*1.12,2.83,z-1.98]];return s>0?pts.reverse():pts}),.117,41)
 for(let s of S){
  let code=(z?'R':'F')+(s===1?'L':'R'),side=code,x=s*6.02
  frame('strut'+code,z?'Rear shock absorber · '+side:'Strut McPherson · '+side)
  let a=[s*6.31,2.86,z],b=[s*5.74,7.35,z-.39]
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
  rod(iron,joint,[s*6.69,3.765,z],.312)
  if(z){rod(dark,joint,[s*6.45,2.42,z+4.12],.223);rod(iron,[s*6.52,3.84,z],[s*3.24,3.643,z-.27],.138)}
  else{
   frame('shaft'+code,'Front drive shaft · '+side,'Transfers torque to the wheel.')
   rod(steel,[s*.48,3.24,0],[s*7,3.19,0],.17)
   for(let h of [6.36,s>0?4.2:2.45])for(let i=0;i<7;i++)cyl(black,[s*(h-.105*i),3.2,0],.414-.024*i,.085,'x',14)
  }
  frame('link'+code,'Sway bar link · '+code)
  rod(alloy,[s*6.06,3.28,z+.15],[s*6.04,4.54,z-.25],.063)
 }
}
frame('rack','Steering rack')
cyl(iron,[0,2.93,-1.885],.345,9.32,'x')
for(let s of S){
 rod(steel,[s*4.21,2.93,-1.885],[s*6.53,3.16,-.63],.133)
 for(let i=0;i<9;i++)cyl(seal,[s*(4.41+i*.132),2.97,-1.86+i*.048],.267,.103,'x',15)
}
interior('column','Steering shaft')
rod(iron,[3.74,3.23,-2],[3.73,7.52,-9.31],.169)
interior('wheelSteer','Steering wheel')
const wheel=[3.76,7.877,-9.39]
tor(trim,wheel,1.659,.172,[-.275,0,0],61,10)
box(black,wheel,[1.86,1.52,.62],.299,[-.275,0,0])
for(let t of [-1.43,1.43,pi]){
 let a=[wheel[0]+1.59*sin(t),wheel[1]+1.58*cos(t),wheel[2]-.44*cos(t)];rod(plastic,wheel,a,.256);rod(steel,[wheel[0],wheel[1],wheel[2]-.135],[a[0],a[1],a[2]-.132],.126)
}
badge(3.76,7.877,-9.726,.673,-1,-.18)
interior('dash','Dashboard')
box(plastic,[0,7.02,-6.48],[15.35,2.03,3.15],.515)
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
box(plastic,[0,3.93,-13.241],[2.56,1.64,4.778],.22)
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
rod(black,[0,11.942,-10.46],[0,12.942,-8.659],.076)
box(black,[0,12.942,-8.659],[.492,.126,.572],.048,[-.481,0,0])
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
cyl(alloy,[1.91,4.01,.65],1.916,.78,'x',27,1.64)
box(iron,[3.13,3.971,.281],[2.43,2.88,3.475],.692)
for(let k=0;k<7;k++)cyl(alloy,[2.37+.279*k,4.04,.39],1.534-.027*k,.086,'x',17)
for(let i=0;i<14;i++){let a=i*tau/14;cyl(steel,[2.382,4+1.715*cos(a),.65+1.715*sin(a)],.094,.163,'x',6)}
part('clutchDisc','Clutch and flywheel')
cyl(steel,[1.56,4.03,.71],1.517,.301,'x',43)
tor(iron,[1.718,4.03,.71],1.327,.115,'x')
part('belt','Accessory drive')
const pulleys=[[.91,3.417,.791],[2.741,4.16,.539],[2.22,5.908,.51],[.572,6.265,.539],[-.471,5.797,.463],[-.69,4.367,.415]]
for(let [z,y,r] of pulleys){cyl(dark,[-3.826,y,z],r,.388,'x');tor(iron,[-4.019,y,z],r*.78,.043,'x');cyl(chrome,[-4.05,y,z],.143,.154,'x',6)}
for(let t of S)line(seal,pulleys.map(([z,y,r],i)=>[-3.808+.117*t,y+r*sin(-1.5+i*tau/6),z+r*cos(-1.5+i*tau/6)]),.106,56,true)
part('alternator','Alternator')
cyl(alloy,[-3.248,4.14,2.844],.744,1.037,'x')
for(let i=0;i<16;i++)rod(steel,[-3.729,4.14+.742*sin(i*pi/8),2.844+.742*cos(i*pi/8)],[-3.102,4.14+.742*sin(i*pi/8),2.844+.742*cos(i*pi/8)],.043,6)
part('starterMotor','Starter motor')
cyl(iron,[2.05,4.98,2.568],.444,1.81,'x');cyl(black,[2.204,5.217,2.633],.236,1.081,'x')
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
for(let i=0;i<4;i++){let x=-2.561+i*1.046;line(iron,[[x,5.396,2.374],[x,5.633,3.029],[x,5.261,3.649],[x+.138,4.556,3.773],[x+.13,4.307,3.41]],.344,23,false,14)}
cyl(alu,[-.926,4.253,3.558],.597,4.32,'x',26)
part('throttle','Electronic throttle · TP')
part('manifold','Exhaust manifold')
for(let i=0;i<4;i++){
 let x=-2.56+i*1.039;line(heat,[[x,5.31,-.767],[x,5.359,-1.359],[mix(x,-.635,.4),5.1,-1.935],[-.635,4.881,-1.939]],.224,24)
}
part('turbo','Turbocharger · K04','')
part('heatshield','Turbo heat shield')
const shieldPt=(u,v)=>[-3.789+4.756*u,6.087+.231*v+.518*v**4+.081*sin(u*pi*2)+.036*sin(v*27),-1.057-1.788*v-.16*sin(pi*u)]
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
for(let s of S)line(dark,[[-5.006,4.193,3.692],[-4.598,2.977,3.02],[-4.62+s*.13,2.605,.091],[-3.793,2.653,-1.466],[-1.69,2.769,-1.941]],.076,24)
part('bmc','Brake master cylinder')
part('abs','Hydraulic unit ABS / DSC')
box(alloy,[5.96,6.41,-3.35],[1.247,1.771,1.265],.148)
cyl(black,[5.955,6.213,-2.594],.548,.674,'z')
for(let i=0;i<5;i++)line(alu,[[5.542+.19*i,7.288,-3.329],[5.525+.206*i,7.704,-3.347],[5.427+.198*i,7.774,-4.033],[5.346+.214*i,6.498,-4.405],[5.185+.224*i,3.532,-4.482]],.042,20)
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
for(let s of S)box(dark,[s*2.965,3.04,-21.405],[5.269,2.101,4.524],.721)
box(steel,[0,3.679,-21.439],[9.402,.277,3.714],.132)
part('filler','Filler neck')
line(iron,[[4.793,3.004,-22.13],[5.27,3.207,-23.31],[5.821,5.224,-23.884],[6.197,7.237,-25.26],[8.38,7.927,-26.486]],.237,21)
frame('fuelpump','In-tank pump')
cyl(bottle,[-3.449,3.625,-21.049],.83,1.866);cyl(iron,[-3.449,4.573,-21.049],.915,.163)
frame('fuelLine','Fuel feed to HPFP')
line(iron,[[-3.493,4.627,-21.027],[-3.912,4.633,-21.027],[-4.558,4.41,-21.025],[-5.541,4.302,-21.148],[-6.256,3.988,-21.108],[-6.329,3.267,-21.027],[-6.332,2.205,-20.934],[-6.332,1.692,-20.608],[-6.332,1.653,-19.49],[-6.332,1.654,-16.427],[-6.332,1.652,-12.218],[-6.332,1.652,-8.604],[-6.319,1.655,-6.112],[-5.984,1.666,-5.131],[-5.398,1.719,-4.621],[-5.131,1.981,-4.331],[-4.891,3.118,-4.221],[-4.663,5.832,-4.161],[-3.224,6.943,-4.361],[-1.67,6.854,-4.235],[.731,6.613,-4.114],[1.657,6.45,-3.827],[1.785,6.699,-2.682],[1.961,6.784,-1.961],[1.961,6.784,-1.746],[1.961,6.784,-1.48],[1.941,6.751,-1.011],[1.879,6.583,-.552],[1.911,6.459,.204]],.068,162,false,12)
part('downpipe','Downpipe',' Pipe and catalyst details are unknown.')
line(heat,[[-1.777,4.864,-2.533],[-1.779,4.323,-3.306],[-1.111,3.074,-3.991],[0,2.148,-4.931],[0,2.039,-7.833]],.363,35,false,17)
tor(iron,[0,2.036,-7.831],.408,.091)
frame('exhaust','Center exhaust section','Pipe routing and resonator shape are approximate.')
line(heat,[[0,2.039,-7.831],[0,2.011,-15.571],[0,2.003,-19.394],[-.008,2.002,-21.288],[.012,1.997,-22.758],[.138,2.028,-23.66],[.683,2.442,-24.5],[1.561,3.421,-25.762],[1.235,2.367,-30.287]],.331,47,false,16)
cyl(iron,[0,2.143,-13.421],.533,4.882,'z')
frame('muffler','Rear muffler and tips')
box(iron,[0,2.406,-30.881],[9.89,1.421,2.771],.689)
for(let s of S){
 line(heat,[[s*4.052,2.317,-30.825],[s*5.316,2.4,-31.004],[s*6.001,2.404,-32.467],[s*5.977,2.148,-34.782]],.321,24)
 cyl(chrome,[s*5.977,2.148,-34.756],.474,1.024,'z',32);cyl(seam,[s*5.977,2.148,-35.263],.422,.051,'z',32);tor(chrome,[s*5.977,2.148,-35.289],.448,.031)
}
