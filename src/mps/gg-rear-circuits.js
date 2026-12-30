// 2006 US Mazdaspeed6, L3 with TC, Sport Sedan. Read the harness
// drawings from the wire side. Circuit links are documented. No clip
// stations, orientations, hole positions or wire gauges are surveyed.
import {T,V,S,grid,box,cyl,tor,rod,line,mat,plastic,steel,ivory,black,seal} from '../bl/kit.js'
const copper=mat(0xb56d43,.71,.32),tin=mat(0xbab5a8,.71,.32)
const pvc=Object.fromEntries(Object.entries({V:0x8561a8,W:0xe6e1d8,G:0x348859,R:0xb32b31,Y:0xe4b428,B:0x202126}).map(([k,c])=>[k,mat(c,.03,.53)]))
function wire(g,key,label,section,pair,path,code,pins,note){
 const screen=section==='rearScreen'
 g.piece(key,label,screen?'electrics':'fuel',section,note+' Illustrative route. No current or resistance test.',
  {ends:[path[0],path.at(-1)],connects:pair,conductors:[code],pinLinks:pins,rearBranch:true})
 const [base,stripe]=code.split('/'),r=.019,c=new T.CatmullRomCurve3(path.map(V),false,'catmullrom',.43)
 const length=c.getLength(),n=Math.max(path.length*9,Math.ceil(length*17))
 line(pvc[base],path,r,n,false,12)
 if(stripe){
  const frame=c.computeFrenetFrames(n,false)
  // Keep the tracer seated on the same sweep, including tight turns.
  grid(pvc[stripe],n,7,(u,v)=>{
   const i=Math.round(u*n),a=2*Math.PI*v
   return c.getPointAt(u).addScaledVector(frame.normals[i],.017+.004*Math.cos(a)).addScaledVector(frame.binormals[i],.004*Math.sin(a)).toArray()
  })
 }
}
export function rearCircuits(g,left,right,z0){
 const {piece,roof,tail,hinge}=g
 const a=[left-.122,4.154,z0+.11],b=[right,4.048,z0]
 piece('bcm','BCM · fuel gauge connections','fuel','bcmLoc','667106024 and 0114-2. Sender wires end at 0940-01, 2B below 2A. Instrument cluster continuation omitted.')
 box(plastic,[7.028,5.593,-6.613],[.491,1.283,1.192],.092)
 for(const y of [5.248,5.645,6.023])box(ivory,[6.769,y,-6.613],[.144,.275,.891],.041)
 for(let i=0;i<6;i++)box(steel,[7.268,5.264+i*.135,-6.613],[.041,.059,.882],.014)
 const main=(dx,dz)=>[a[0]+dx,a[1],a[2]+dz]
 const aux=dx=>[b[0]+dx,b[1],b[2]-.039]
 for(const [k,pt] of [['pumpModule',a],['subSender',b]]){
  piece(k)
  for(const x of S)for(const z of S){
   const p=[pt[0]+x*.052,pt[1]-.009,pt[2]+z*.039]
   if(k==='subSender'&&z>0)box(black,[p[0],p[1]+.012,p[2]],[.064,.016,.053],.006)
   else cyl(copper,p,.023,.055,'y',8)
  }
 }
 piece('bcm')
 for(const y of [5.18,5.319])cyl(copper,[6.698,y,-6.649],.024,.064,'x',12)
 // C-06. 00C-2 shows the outer column at the right of the R half
 // and at the left of the F half. Model just those two joined contacts.
 piece('frontRear','C-06 · front and rear harness coupling','fuel','frontRear',
  '00C-2. B/Y above G/R. The remaining columns are outside these two circuits.',{connector:'C-06',rearBranch:true})
 for(const s of S){
  box(black,[6.605,5.871,-6.613+s*.111],[.18,.183,.218],.016)
  box(seal,[6.605,5.871,-6.613+s*.024],[.196,.194,.049],.006)
 }
 box(plastic,[6.733,5.865,-6.613],[.123,.074,.151],.013)
 for(const y of [5.83,5.912])cyl(tin,[6.57,y,-6.613],.023,.47,'z',12)
 const fuel=(key,label,pair,path,code,pins,note)=>wire(g,key,label,'senderCircuit',pair,path,code,pins,note)
 fuel('levelLink','Level senders · 0114-203 to 204',['pumpModule','subSender'],
  [main(.052,-.039),[3.261,4.223,-20.156],[2.17,4.25,-20.279],[-2.973,4.248,-20.263],[-3.992,4.156,-20.269],aux(-.052)],'V/W',
  ['0114-203','0114-204'],'0114-2. Violet with a white tracer links the two fuel level senders in series.')
 const body=d=>[[3.35+d,4.358,z0],[3.35+d,4.628,z0],[3.661,4.726,-19.883-d],[4.307,4.681,-19.511-d],[5.635,4.673,-19.183-d],[6.497+d,4.625,-18.074],[6.435+d,3.768,-16.68],[6.472+d,3.564,-12.321],[6.443+d,3.948,-8.235]]
 fuel('mainLevel','Pump sender to BCM · Y/G',['pumpModule','bcm'],
  [main(-.052,-.039),[3.204,4.237,-20.003],...body(-.068),[6.194,4.557,-7.453],[6.209,4.921,-6.934],[6.691,5.18,-6.649]],
  'Y/G',['0114-203','0940-01 2B'],'0114-2. Main sender to BCM 2B. The diagram continues via 5A.')
 fuel('subLevel','Auxiliary sender to BCM · R/Y',['subSender','bcm'],
  [aux(.052),[-3.808,4.179,-19.792],[-3.721,4.261,-19.287],[-2.102,4.267,-19.177],[2.388,4.267,-19.172],[3.083,4.245,-19.471],[3.391,4.241,-19.862],...body(.068),[6.593,4.721,-7.195],[6.604,5.261,-6.722],[6.691,5.319,-6.649]],
  'R/Y',['0114-204','0940-01 2A'],'0114-2. Sub sender to BCM 2A. The diagram continues via 5B.')
 fuel('pumpFeed','Pump feed · rear harness G/R',['pumpModule','frontRear'],
  [main(.052,.039),...body(0),[6.449,4.845,-7.353],[6.544,5.698,-7.186],[6.57,5.83,-7.013],[6.57,5.83,-6.83]],
  'G/R',['0114-203','C-06 R'],'0114-2. Green with a red tracer from C-06 to the pump motor.')
 const front=d=>[[6.57,5.83+d,-6.391],[6.57,5.83+d,-6.155],[6.323,5.224+d,-4.291],[5.869,4.956+d,-3.254],[5.079,5.616+d,-2.788],[4.891,6.15+d,-1.716],[4.963,6.484+d,.68]]
 fuel('pumpOutput','Pump relay output · front harness G/R',['frontRear','pumpRelay'],
  [...front(0),[5.048,6.566,1.521],[5.123,6.647,2.045],[5.123,6.9,2.045]],
  'G/R',['C-06 F','0114-201'],'0114-2. Circuit relay output in F-01, separate from speed control relay 0114-202.')
 // 00G-c, Sport Sedan. Only one black lead leaves 0114-203.
 // Ground point 13 branches off it specifically on L3 with TC.
 for(const [key,n,z] of [['pumpEarth',12,-19.714],['pumpEarth13',13,-19.296]]){
  piece(key,'Fuel pump ground · '+n,'fuel','wiring','00G-c. Rear harness lug under the rear seat. Stud centre estimated.',{ground:n,rearBranch:true})
  cyl(steel,[2.477,4.369,z],.064,.142,'y',6)
  tor(copper,[2.477,4.325,z],.079,.024,'y')
  rod(tin,[2.529,4.325,z],[2.624,4.325,z],.028,12)
 }
 const branch=[2.874,4.255,-19.73]
 fuel('pumpGround','Fuel pump return · B to ground 12',['pumpModule','pumpEarth'],
  [main(-.052,.039),[3.005,4.213,-19.771],branch,[2.741,4.315,-19.714],[2.603,4.325,-19.714]],
  'B',['0114-203','12'],'0114-2 and 00G-c. Black return with a shared branch to ground 13.')
 fuel('pumpGround13','Fuel pump return · B to ground 13',['pumpGround','pumpEarth13'],
  [branch,[2.862,4.258,-19.594],[2.729,4.318,-19.314],[2.603,4.325,-19.296]],
  'B',['B splice','13'],'00G-c. Additional branch for L3 with TC. The splice location is provisional.')
 const def=(key,label,pair,path,code,pins,note)=>wire(g,key,label,'rearScreen',pair,path,code,pins,note)
 def('screenSupply','Defroster relay output · front harness B/Y',['frontRear','screenRelay'],
  [...front(.082),[5.213,6.651,1.523],[5.214,6.678,1.856],[5.214,6.9,1.856]],
  'B/Y',['C-06 F','0912-101'],'0912-1. DEFOG RELAY load output. Mirror heating is a separate branch.')
 // Bond the two collectors to all twelve illustrative filament rows.
 piece('glassRear')
 const at=(s,t,h)=>roof(s,tail+(hinge-tail)*t,.892,h)
 for(const s of S){
  line(copper,Array.from({length:51},(_,i)=>at(s,(.9+11.2*i/50)/13,-.003)),.019,115,false,10)
  const p=at(s,.31,-.026)
  box(tin,p,[.101,.089,.18],.015)
  cyl(copper,at(s,.31,-.106),.028,.128)
 }
 piece('screenEarth','Rear defroster ground · 24','electrics','wiring','00G-c. Short black cord to the right rear shelf area. Bracket geometry is provisional.',{ground:24,rearBranch:true})
 cyl(steel,[-6.192,9.026,-25.488],.068,.187,'y',6)
 tor(copper,[-6.192,9.045,-25.488],.078,.024,'y')
 def('screenGround','Rear screen short cord · B',['glassRear','screenEarth'],
  [at(-1,.31,-.147),at(-1,.31,-.312),[-6.324,10.056,-27.833],[-6.443,9.677,-26.66],[-6.388,9.26,-25.749],[-6.233,9.047,-25.544]],
  'B',['0912-102','24'],'0912-1, Sport Sedan. Separate short cord to ground point 24.')
 def('screenFeed','Rear screen supply · rear harness B/Y',['frontRear','glassRear'],
  [[6.57,5.912,-6.83],[6.57,5.912,-7.03],[6.719,5.749,-7.299],[6.712,4.036,-8.272],[6.711,3.526,-12.388],[6.704,3.946,-16.621],[6.722,4.696,-18.165],[6.574,5.279,-20.528],[6.625,6.569,-22.042],[6.739,8.664,-24.655],[6.583,9.682,-26.525],[6.383,10.026,-27.92],at(1,.31,-.296),at(1,.31,-.147)],
  'B/Y',['C-06 R','0912-102'],'0912-1, Sport Sedan. Direct B/Y wire to the filament. No hatch or wagon jumper.')
}
