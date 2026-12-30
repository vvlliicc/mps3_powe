import {washerAssembly,washerBottle} from './washer.js'
import {relief,wingMark} from './relief.js'
// BL LHD 2.3 DISI. Service positions: Mazda 2013 p.8-20, intake 01-13
// am3zzw00008691 / am3zzw00012023. Camera faces the car from its nose.
// All shapes, clearances and cable runs here are visual reconstructions.
import {T,S,pi,tau,sin,cos,abs,mix,V,sample,mat,paint,black,seal,plastic,seam,piano,alloy,chrome,steel,rubber,red,amber,ivory,yellow,part,box,ball,cyl,rod,tor,line,grid,belt,put} from './kit.js'
const resin=mat(0x24262a,.035,.521), trim=mat(0x181a1e,.046,.476), anth=mat(0x34363a,.07,.485),grain=mat(0x33353a,.035,.485),dark=mat(0x09090a,.048,.65)
const al=mat(0xbabbb8,.59,.385),cast=mat(0x95948e,.52,.476),milky=mat(0xc4cece,.016,.385),jug=mat(0x799491,.015,.39),pale=mat(0xf9db51,.1,.43),label=mat(0xe2e0db,.01,.51),copper=mat(0xb1855a,.72,.296)
function bolt(x,y,z,r=.084,m=al){
 cyl(steel,[x,y,z],r*1.37,.027,'y',20);cyl(m,[x,y+.039,z],r,.069,'y',6)
 cyl(m===trim?dark:steel,[x,y+.075,z],r*.44,.011,'y',6)
}
function hose(m,P,r,bands=[],n=26){
 const c=new T.CatmullRomCurve3(P.map(V),false,'catmullrom',.39)
 put(m,new T.TubeGeometry(c,n,r,12,false))
 for(let t of bands){
  let v=c.getPointAt(t),d=c.getTangentAt(t),len=Math.min(.088,r*.68)
  rod(al,v.clone().addScaledVector(d,-len).toArray(),v.clone().addScaledVector(d,len).toArray(),r*1.092,18)
  box(steel,[v.x,v.y+r,v.z],[r*.58,.056,.115],.02)
 }
}
function cap(x,y,z,r,base=trim,n=21){
 cyl(base,[x,y,z],r,.195,'y',36)
 cyl(base,[x,y+.089,z],r*.914,.049,'y',36,r)
 for(let j=0;j<n;j++){
  let a=tau*j/n
  cyl(base,[x+r*.972*sin(a),y,z+r*.972*cos(a)],.033,.167,'y',7)
 }
 tor(base,[x,y+.117,z],r*.82,.009,'y',35,5)
}
// Rounded rectangle with corresponding fillets for each step of the injection-moulded surround.
const ring=(x,z,w,h,r,y)=>u=>{
 let k=(u===1?0:u*4),j=Math.min(3,Math.floor(k)),a=pi*.5*(j+Math.min(1,(k-j)*10/9))
 return [x+(j===0||j===3?1:-1)*(w/2-r)+r*cos(a),y,z+(j<2?1:-1)*(h/2-r)+r*sin(a)]
}
function frame(x,profiles){
 let last
 for(let [m,z,w,d,r,y] of profiles){
  // The skirts return above the two hose collars. Smooth the lower edge
  // locally to leave the cooler's inlet and outlet accessible.
  const edge=ring(x,z,w,d,r,y)
  const next=t=>{
   const [X,Y,Z]=edge(t)
   const rise=Math.max(Math.min(1,(Z-1.45)*3,(X-.728)*4),Math.min(1,(-Z-.985)*3,(-X-1.36)*3))
   return [X,Y+Math.max(0,rise)*Math.max(0,8.062-Y),Z]
  }
  if(last)belt(m,last,next,40,1)
  last=next
 }
}
function sticker(x,y,z,w,h,bg=label,ink=trim){
 box(bg,[x,y,z],[w,.017,h])
 for(let j=0;j<6;j++)for(let k=0;k<3;k++){
  let w1=w*(.137+.127*Math.abs(sin(3*j-k)))
  box(ink,[x+w*(k*.297-.303)+.018,y+.012,z+h*(j*.129-.351)],[w1,.006,h*(j?.026:.076)])
 }
}
part('tmic')
box(steel,[-.927,7.575,.41],[3.948,.485,4.414],.077)
for(let s of S){
 let x=-.927+s*1.965
 box(cast,[x,7.621,.488],[.482,.659,4.551],.193)
 for(let i=0;i<9;i++)box(al,[x,7.692,-1.391+.461*i],[.482,.547,.054],.026)
 for(let j of S)bolt(x,7.944,.514+j*1.934,.077)
}
// Longitudinal charge tubes and concertina fins. The guard casts its
// own shadow on these, it comes away with the shroud.
const fin=mat(0xd5d5d5,.39,.468,{emissive:0x65686b,emissiveIntensity:.68})
for(let i=0;i<18;i++){
 let x=-2.784+i*.214
 box(al,[x,7.893,.429],[.059,.099,4.341])
 grid(fin,1,238,(u,v)=>[x+.021+.173*u,7.896+.017*cos(pi*238*v),-1.711+v*4.276])
}
box(cast,[-.945,7.591,2.792],[4.047,.602,.644],.193)
hose(cast,[[.692,7.618,2.73],[1.338,7.544,2.577],[1.873,7.515,2.565]],.372,[.91])
hose(cast,[[-2.5,7.584,.228],[-2.441,7.752,-1.137],[-2.44,7.626,-1.721]],.337,[.885])
for(let x of [-2.707,.506]){
 box(cast,[x,7.213,3.233],[.384,.312,.684],.083);bolt(x,7.385,3.449,.116)
}
// A dedicated cast boss places the valve on the outlet tank (#11 → #14).
hose(cast,[[.462,7.601,2.682],[.443,7.286,2.868],[.45,6.785,3.093],[.45,6.706,3.327]],.293)
cyl(cast,[.45,6.706,3.301],.414,.129,'z',36)
part('shroud')
frame(-.938,[
 [null,.87,4.825,5.974,.32,7.399],[trim,.88,4.93,6.111,.331,7.459],
 [resin,.88,4.935,6.113,.329,7.86],[grain,.88,4.917,6.095,.31,7.903],
 [anth,.88,4.72,5.901,.234,8.001],[resin,.88,4.663,5.844,.213,8.016],
 [trim,.614,4.209,5.029,.16,8.016],[resin,.614,4.159,4.979,.148,8.048],
 [resin,.614,4.145,4.967,.145,8.157],[grain,.614,4.022,4.844,.13,8.273],
 [grain,.614,3.947,4.769,.096,8.282],[grain,.382,3.675,4.056,.061,8.282],
 [anth,.382,3.588,3.997,.053,8.249],[dark,.382,3.581,3.976,.052,8.154],
 [black,.382,3.581,3.976,.05,7.93],[dark,.87,4.825,5.974,.32,7.399]
])
// Offset hexagons. The upper faces are flat webs with bevelled recesses,
// with a separate shadow return below the surface of each opening.
const guard=mat(0x292b2f,.085,.451), border=mat(0x15161a,.039,.523)
const cellStep=.240,cellRise=.1668
const hex=[[0,-.637],[.5,-.363],[.5,.363],[0,.637],[-.5,.363],[-.5,-.363]]
for(let j=0;j<=24;j++){
 const z=-1.619+j*cellRise
 for(let i=0;i<=(j%2?15:14);i++){
  const x=-2.746+cellStep*(i+.5-.5*(j%2))
  const xy=(k,r,y)=>[Math.min(.884,Math.max(-2.744,x+hex[k%6][0]*r*cellStep)),y,Math.min(2.415,Math.max(-1.643,z+hex[k%6][1]*r*cellRise))]
  for(let h=0;h<6;h++){
    const edge=(r,y)=>u=>xy(h+u,r,y)
    belt(guard,edge(1,8.093),edge(.849,8.093),1,1)
    belt(anth,edge(.849,8.093),edge(.819,8.084),1,1)
    belt(border,edge(.819,8.084),edge(.816,8.057),1,1)
  }
 }
}
for(let x of [-2.688,.805]){
 for(let z of [3.254,-1.943]){
  cyl(dark,[x,8.019,z],.151,.019)
  tor(trim,[x,8.026,z],.146,.012,'y',24)
  cyl(steel,[x,8.027,z],.109,.009,'y',22)
  cyl(resin,[x,8.029,z],.074,.018,'y',6)
  cyl(black,[x,8.039,z],.041,.004,'y',6)
 }
}
// Stepped side snorkel, no floating trim rings in front of the BPV.
for(let x of [-2.862,-1.142,.82]){
 box(resin,[x,7.319,3.687],[.441,.225,.146],.052)
 box(trim,[x,7.294,3.759],[.234,.134,.063],.026)
}
frame(2.085,[[null,1.305,1.432,4.49,.154,7.211],[trim,1.305,1.493,4.606,.169,7.32],[resin,1.305,1.521,4.626,.189,7.926],[grain,1.305,1.473,4.567,.162,7.988],[anth,1.305,1.272,4.342,.104,8.098],[grain,1.305,1.234,4.311,.086,8.114]])
box(grain,[2.085,8.064,1.305],[1.243,.105,4.32],.101)
box(trim,[2.081,7.349,.502],[1.448,.276,2.48],.123)
ball(piano,[2.078,8.118,2.488],[.406,.023,.345])
wingMark(chrome,[2.078,8.153,2.488],.823)
relief(al,'MZR 2.3 DISI TURBO',[-.94,8.308,2.668],.183,2.974,'y',.033,.068)
for(let j=0;j<12;j++){
 let x=-2.85+j*.348
 box(trim,[x,7.391,3.733],[.051,.128,.065],.015)
}
part('cover')
box(cast,[-3.531,6.876,.838],[.913,.79,3.534],.254)
box(al,[-3.542,7.156,.78],[.747,.347,3.094],.159)
for(let z of [-.838,.589,2.352]){cyl(cast,[-3.918,7.169,z],.162,.157);bolt(-3.918,7.256,z,.073)}
part('oilCap')
cyl(cast,[-3.645,7.394,-.32],.323,.438)
cyl(black,[-3.645,7.641,-.32],.366,.159,'y',38)
box(trim,[-3.645,7.753,-.373],[.761,.149,.213],.067)
for(let i=0;i<30;i++){
 const a=tau*i/30
 cyl(trim,[-3.645+.361*cos(a),7.645,-.32+.361*sin(a)],.021,.127,'y',7)
}
const oilGlyph=(x,z)=>[-3.649+x,7.731,-.164+z]
for(let q of [
 [[-.18,-.05],[-.065,-.05],[.059,-.016],[.151,-.046],[.178,-.03]],
 [[-.161,-.047],[-.136,.068],[.055,.068],[.11,-.018]],
 [[-.12,-.046],[-.112,-.081],[-.055,-.081],[-.053,-.051]]
])line(pale,q.map(a=>oilGlyph(...a)),.011,12)
ball(pale,oilGlyph(.167,.014),[.015,.01,.024])

part('dip')
hose(steel,[[-2.428,2.81,2.43],[-2.39,4.05,3.257],[-1.86,5.671,4.041],[-1.787,6.517,4.216]],.061)
cyl(yellow,[-1.787,6.512,4.216],.086,.252)
tor(yellow,[-1.787,6.768,4.216],.178,.055,[.48,0,0])
part('coolant')
box(jug,[-5.579,6.348,1.97],[2.059,1.075,2.394],.416)
box(milky,[-5.579,6.747,1.97],[2.118,.074,2.438],.036)
box(milky,[-5.579,6.922,1.97],[2.031,.426,2.332],.21)
for(let j of [-1,0,1])for(let k of S){
 let x=-5.578+j*.645,z=1.948+k*.559
 box(milky,[x,7.052,z],[.722,.46,1.166],.193)
 cyl(jug,[x,7.284,z+.218],.041,.004,'y',13)
 tor(milky,[x,7.286,z+.218],.041,.007,'y',12,4)
}
box(milky,[-5.652,7.141,1.123],[.937,.425,.869],.161)
for(let i of S){
 let x=-5.578+i*.323
 line(milky,[[x,6.451,3.127],[x,6.744,3.172],[x,7.053,3.071],[x,7.175,2.934]],.026,10)
}
relief(milky,'MAX',[-5.84,6.497,3.179],.091,.416,'z',.012,0)
box(milky,[-5.84,6.416,3.181],[.445,.024,.016])
cyl(milky,[-5.656,7.381,1.084],.337,.343)
part('coolCap')
cap(-5.656,7.596,1.084,.343,trim,17)
cyl(pale,[-5.656,7.713,1.084],.278,.018,'y',34)
cyl(label,[-5.656,7.723,1.084],.256,.003,'y',34)
for(let n=0;n<8;n++)box(trim,[-5.781+.036*n,7.73,1.204],[.02,.007,.029])
for(let x of [-5.767,-5.551]){
 line(trim,[[x,7.728,.969],[x-.078,7.728,1.145],[x+.078,7.728,1.145],[x,7.728,.969]],.012,7)
 rod(trim,[x,7.73,1.027],[x,7.73,1.112],.014,5)
}
part('washer')
washerBottle(jug,milky)
cyl(yellow,[-5.862,7.446,3.891],.331,.13)
box(yellow,[-5.862,7.447,4.190],[.337,.112,.195],.054)
line(pale,[[-6.081,7.518,3.925],[-5.862,7.518,3.858],[-5.641,7.518,3.925],[-5.698,7.518,4.051],[-5.862,7.518,4.019],[-6.025,7.518,4.051],[-6.081,7.518,3.925]],.014,19)
for(let i of [-1,0,1])rod(pale,[-5.862,7.518,3.861],[-5.862+i*.111,7.518,3.733],.012)
washerAssembly()
part('ps')
// am3uuw00006911, pump assembly with the separate sub-tank.
cyl(steel,[-5.041,3.553,3.817],.493,1.196,'y',32)
cyl(cast,[-5.041,3.925,3.817],.539,.241,'y',32)
cyl(trim,[-5.041,4.42,3.817],.461,.77,'y',32)
cyl(resin,[-5.041,4.811,3.817],.449,.093,'y',32)
for(let i of S)bolt(-5.041+i*.449,4.048,3.817,.059)
box(trim,[-5.342,4.294,4.172],[.286,.257,.221],.035)
// ESI am3uuw00006911 No. 6. The suction hose rises from the upper
// pump port to the sub-tank, behind the apron. Positions estimated.
hose(trim,[[-5.371,4.782,3.847],[-5.415,5.026,3.847],[-5.415,5.198,3.842],
 [-5.26,5.382,3.868],[-5.234,5.513,3.895],[-5.234,5.746,3.895]],.108)
for(const [x,y,z] of [[-5.403,4.949,3.847],[-5.234,5.523,3.895]]){
 for(const d of S)tor(al,[x,y+.027*d,z],.109,.011,'y',28,7)
 box(steel,[x-.111,y,z],[.036,.089,.063],.009)
}
box(jug,[-5.235,6.265,4.114],[.777,1.298,.93],.232)
box(milky,[-5.235,6.558,4.109],[.791,.083,.936],.04)
cyl(milky,[-5.235,6.953,4.112],.274,.39)
cap(-5.235,7.131,4.112,.295)
for(let i=-2;i<=2;i++)box(resin,[-5.235+i*.065,7.246,4.118],[.03,.034,.302])
part('bmc')
cyl(trim,[3.212,6.331,-4.118],1.249,.644,'z')
tor(resin,[3.212,6.331,-3.838],1.144,.106,'z')
cyl(cast,[3.223,6.347,-3.336],.341,1.257,'z')
box(milky,[2.528,7.381,-2.833],[1.428,.721,1.18],.229)
// ESI am3uuw00005754 (LHD). Pair of reservoir seats and rubber
// grommets. The short offset necks follow the lower tank moulding.
for(const z of [-3.26,-2.91]){
 cyl(cast,[3.147,6.688,z],.134,.188,'y',28)
 cyl(black,[3.147,6.792,z],.119,.061,'y',28)
 tor(seal,[3.147,6.799,z],.112,.018,'y',24)
 rod(milky,[3.147,6.808,z],[3.063,7.128,z],.083,24,.115)
}
// Bracket against the servo flange with two fastening studs. The
// shield attaches with three smaller studs on the engine side.
box(al,[3.223,6.347,-3.741],[1.211,.637,.135],.065)
for(const k of S){
 const x=3.223+k*.449
 cyl(steel,[x,6.347,-3.671],.101,.117,'z',18)
 cyl(alloy,[x,6.347,-3.576],.092,.113,'z',6)
 cyl(steel,[x,6.347,-3.528],.05,.089,'z',14)
}
box(steel,[2.623,6.347,-3.508],[.061,.456,.528],.027)
box(steel,[2.627,6.347,-3.05],[.063,.386,.488],.028)
box(al,[2.58,6.369,-3.165],[.042,.899,1.037],.019)
for(const k of S)box(steel,[2.621,6.369+k*.433,-3.165],[.118,.036,1.037],.014)
for(const [y,z] of [[6.343,-2.926],[6.481,-3.44],[6.211,-3.44]]){
 cyl(steel,[2.597,y,z],.043,.283,'x',14)
 cyl(alloy,[2.521,y,z],.067,.077,'x',6)
}
// Moulded two-piece fluid level plug. Circuit and pinout are open.
box(milky,[2.878,7.375,-2.222],[.354,.213,.169],.042)
box(trim,[2.878,7.375,-2.091],[.29,.183,.181],.031)
box(resin,[2.878,7.483,-2.132],[.125,.053,.164],.012)
for(const k of S)cyl(seal,[2.878+.066*k,7.375,-2.002],.041,.056,'z',12)
box(jug,[2.528,7.339,-2.833],[1.469,.073,1.211],.032)
hose(milky,[[2.78,7.439,-2.751],[2.302,7.527,-2.49],[1.975,7.756,-2.132]],.305)
cyl(milky,[1.982,7.765,-2.134],.289,.265)
cap(1.982,7.935,-2.134,.298,trim,14)
tor(pale,[1.98,8.06,-2.137],.098,.014,'y',27,5)
for(let s of S)line(pale,sample(9,t=>[1.98+s*.153*cos(t*1.78-.89),8.06,-2.137+.155*sin(t*1.78-.89)]),.012)
part('battery')
box(trim,[4.16,5.745,-1.106],[1.657,.149,3.121],.105)
box(label,[4.16,6.487,-1.106],[1.551,1.447,2.904],.098)
for(let s of S)box(resin,[4.16+s*.798,6.508,-1.106],[.068,1.521,2.927],.033)
box(dark,[4.16,7.282,-1.106],[1.642,.249,2.951],.092)
box(trim,[4.16,7.395,-1.106],[1.623,.067,2.918],.031)
box(black,[4.16,7.479,-1.353],[1.709,.143,.226],.059)
for(let s of S){
 bolt(4.16+s*.783,7.561,-1.354)
 let z=-1.218+1.218*s
 cyl(steel,[3.79,7.47,z],.158,.163)
 cyl(al,[3.79,7.56,z],.124,.177)
 tor(cast,[3.79,7.597,z],.148,.034,'y',23)
 box(alloy,[3.962,7.562,z],[.305,.129,.189],.051);bolt(4.047,7.627,z,.055)
}
box(trim,[4.057,7.027,.384],[.661,.851,.242],.076)
box(red,[3.951,7.402,.355],[.455,.169,.245],.051)
for(let x of [3.923,4.202]){box(cast,[x,6.889,.508],[.104,.437,.057]);cyl(alloy,[x,7.055,.556],.087,.076,'z',6)}
sticker(4.541,7.443,-2.032,.53,.899)
sticker(4.647,7.443,-.436,.625,1.023,pale)
for(let j=0;j<6;j++){let z=-2.368+.477*j;cyl(black,[4.104,7.441,z],.171,.018);box(resin,[4.104,7.454,z],[.226,.016,.032])}
hose(dark,[[3.975,7.597,-2.459],[4.735,7.602,-2.711],[5.181,7.612,-2.577],[5.383,7.321,-1.672]],.065,[.084])
hose(trim,[[4.024,7.413,.304],[4.715,6.881,.818],[5.261,6.9,.763],[6.179,6.58,1.382]],.101,[.163,.855])
// The moulded cover is its own removable piece in the stock view. The
// customised view deliberately exposes the battery posts for inspection.
part('batteryLid','Battery cover','Factory photos show a cover. Press «Hide», to see the terminals. ','base',{spare:true,on:['battery'],search:'battery cover battery cover'})
frame(4.136,[[null,-1.105,1.689,3.151,.133,7.082],[trim,-1.105,1.695,3.192,.124,7.174],[resin,-1.105,1.695,3.192,.124,7.723],[anth,-1.105,1.673,3.108,.105,7.791],[grain,-1.105,1.635,3.067,.082,7.807]])
box(grain,[4.136,7.766,-1.105],[1.636,.089,3.072],.044)
box(trim,[4.15,7.223,.499],[1.587,.579,.096],.038)
box(resin,[4.15,7.243,.549],[1.411,.45,.042],.018)
for(let i of [-1,1]){
 let z=-1.22+1.284*i
 box(anth,[4.771,7.825,z],[.374,.041,.345],.019)
 box(resin,[4.771,7.847,z],[.304,.018,.277])
 box(steel,[4.771,7.864,z],[.172,.015,.027])
 if(i>0)box(steel,[4.771,7.864,z],[.027,.015,.172])
}
// PCM covers and bracket are separate service parts in esi-electric.js.
part('fusebox')
box(trim,[6.214,6.41,2.513],[1.529,1.746,3.056],.178)
box(black,[6.214,7.251,2.513],[1.639,.141,3.126],.064)
box(resin,[6.214,7.402,2.513],[1.582,.238,3.055],.102)
box(grain,[6.214,7.516,2.513],[1.479,.044,2.887],.022)
for(let z of [1.497,3.509])for(let s of S)box(black,[6.214+s*.804,7.25,z],[.141,.368,.343],.067)
relief(anth,'FUSE',[6.12,7.558,1.524],.112,.563,'y',.022,0)
box(anth,[6.12,7.551,1.683],[.541,.018,.019])

// Mazda's filter lid is wedge shaped. A pressed perimeter and gussets run along its forward edge.
function shellRings(m,lower,upper){
 for(let i=0;i<lower.length;i++){
  let j=(i+1)%lower.length
  grid(m,1,1,(a,b)=>(b?upper:lower)[a?j:i])
 }
}
function capTop(m,r){
 let center=r.reduce((a,b)=>a.map((x,i)=>x+b[i]/r.length),[0,0,0])
 const pos=[]
 r.forEach((p,i)=>pos.push(...p,...center,...r[(i+1)%r.length]))
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();put(m,g)
}
const mouth=[[3.736,2.26],[3.851,2.056],[5.122,1.918],[5.288,2.096],[5.367,3.936],[5.941,4.586],[5.92,4.775],[3.938,5.118],[3.717,4.957]]
const flange=(y,k=1)=>mouth.map(([x,z])=>[4.591+(x-4.591)*k,y,3.514+(z-3.514)*k])
part('airbox')
let pan=flange(5.343,.795),rim=flange(6.562)
capTop(resin,pan)
shellRings(trim,pan,rim);shellRings(resin,flange(6.532,1.042),flange(6.661,1.042))
for(let i=0;i<9;i++){
 const a=pan[7],b=pan[6],t=.05+.109*i
 line(resin,[[mix(a[0],b[0],t),5.417,mix(a[2],b[2],t)],[3.941+1.979*t,6.467,5.132-.341*t]],.032,6)
}
part('boxLid')
const lower=flange(6.706,1.021)
const lid=[[3.757,7.277,3.981],[4.333,7.519,2.041],[4.994,7.519,1.984],[5.192,7.448,2.312],[5.348,7.281,3.997],[5.759,7.251,4.388],[5.692,7.245,4.471],[3.914,7.216,4.343],[3.781,7.213,4.231]]
shellRings(trim,flange(6.651,1.041),lower)
shellRings(trim,lower,lid)
const inner=lid.map(([x,y,z])=>[4.65+(x-4.65)*.962,7.514-(z-2)*.109,3.3+(z-3.3)*.963])
shellRings(anth,lid,inner)
capTop(grain,inner)
const inset=inner.map(([x,y,z])=>[4.62+(x-4.62)*.957,7.375-(3.26+(z-3.26)*.961-3.3)*.113,3.26+(z-3.26)*.961])
for(let k of [0,1,2,3,4,5,6,7,8]){
 const a=inset[k],b=inset[(k+1)%9]
 rod(anth,a,b,.018,9)
}
for(let i of [0,1,2]){
 const x=4.27+.23*i,z=3.884,y=7.514-(z-2)*.109
 box(resin,[x,y+.006,z],[.167,.015,.032],.006,[.109,0,0])
}

for(let s of S) {
 let a=s<0?1:3
 let [x,y,z]=lid[a]
 box(trim,[x,y-.12,z+.114],[.117,.183,.387],.051,[0,-.083,0])
 cyl(black,[x,y+.024,z+.208],.066,.028)
}
for(let i=0;i<8;i++){
 let a=.035+i*.126
 const lo=[mix(lower[7][0],lower[6][0],a),6.71,mix(lower[7][2],lower[6][2],a)]
 const hi=[mix(lid[7][0],lid[6][0],a),7.226,mix(lid[7][2],lid[6][2],a)]
 const knee=[mix(lo[0],hi[0],.639),6.757,lo[2]-.033]
 capTop(resin,[lo,hi,knee]);rod(resin,lo,hi,.025,5)
}
for(let x of [4.121,5.536]){
 let z=5.123-(x-3.917)*.16
 line(al,[[x,6.388,z-.079],[x,6.679,z+.062],[x,6.779,z-.017],[x,6.84,z-.154]],.035,12)
}
part('maf')
box(trim,[3.544,6.958,3.011],[.471,.32,.632],.073,[0,-.21,0])
box(seal,[3.601,7.059,2.545],[.392,.325,.409],.045)
for(let i=0;i<3;i++)box(trim,[3.601,7.066,2.439+i*.101],[.429,.367,.038],.017)
box(steel,[3.602,7.249,2.541],[.154,.04,.304])
bolt(3.399,7.125,3.189,.046);bolt(3.719,7.125,2.883,.046)
hose(trim,[[3.603,7.157,2.412],[3.891,7.097,1.832],[4.492,6.921,1.228],[4.926,6.858,1.064],[5.279,6.857,1.142]],.085,[.082,.442])
part('airPipe')
for(let j=0;j<10;j++){
 let t=j/9
 tor(resin,[3.055+.049*t,6.37-.044*t,1.473+.746*t],.339,.041,[0,.059,0],26,6)
}
part('bpvHose')
hose(trim,[[.45,6.706,4.032],[.724,6.919,4.396],[1.663,6.837,4.395],[2.775,6.828,4.345],[3.356,6.885,4.136],[3.514,7.416,3.602],[3.368,7.569,2.822],[3.215,7.354,1.862],[3.126,6.619,1.657]],.147,[.106,.91])
const zincBlue=mat(0x97b9b6,.64,.329)
part('strutTower')
for(let s of S){
 let x=5.781*s,z=-.487
 // Drawn cup, rolled lip, separate triangular reinforcement and studs.
 const skin=[[1.457,6.91],[1.389,7.19],[1.308,7.323],[1.137,7.477],[1.069,7.542],[.981,7.596],[.817,7.632],[.649,7.635],[.507,7.699],[.431,7.706],[.38,7.662],[.362,7.538]]
 const radial=(a,r,h)=>[x+s*r*cos(a),h,z+r*sin(a)]
 for(let k=1;k<skin.length;k++)
  grid(paint,64,1,(t,v)=>radial(t*tau,...skin[k-1+v]))
 cyl(black,[x,7.542,z],.372,.083,'y',40)
 cyl(al,[x,7.594,z],.304,.028,'y',38)
 cyl(steel,[x,7.628,z],.166,.082,'y',6)
 cyl(trim,[x,7.737,z],.103,.157,'y',12)
 const foot=(t,u,h)=>{
  let a=t*tau,r=.673-.098*sin(a*3)
  return radial(a,mix(r-.097,r+.228,u),7.653+h)
 }
 for(let h of [0,.062])grid(trim,78,2,(t,v)=>foot(t,v,h))
 for(let u of [0,1])grid(resin,78,1,(t,v)=>foot(t,u,.062*v))
 for(let j=0;j<3;j++){
  let a=pi*.5+j*tau/3,[u,,v]=radial(a,.843,7.705)
  cyl(trim,[u,7.654,v],.209,.116)
  cyl(al,[u,7.73,v],.161,.034,'y',27)
  cyl(zincBlue,[u,7.779,v],.117,.079,'y',6)
  cyl(steel,[u,7.819,v],.058,.014,'y',18)
 }
 const bracket=t=>[s*(5.814+1.055*t-.279*Math.sin(pi*t)),7.59+.422*t,-1.433-1.536*t]
 belt(trim,t=>bracket(t),t=>{let [a,b,c]=bracket(t);return[a-.364*s,b+.031,c+.239]},25)
 for(let t of [.265,.857])bolt(...bracket(t),.081,steel)
 const contact=[5.628*s,7.546,.573]
 box(copper,contact,[.424,.031,.127],.014);bolt(contact[0],7.565,.573,.072)
 line(trim,[[6.98*s,7.684,-1.98],[6.949*s,7.59,-.177],[6.766*s,7.456,.326],[6.262*s,7.411,.584],[5.742*s,7.558,.568]],.023,25)
 hose(seal,[[6.838*s,7.374,2.364],[6.804*s,7.527,.521],[6.947*s,7.696,-1.226],[6.39*s,7.773,-2.259],[5.117*s,7.934,-2.88]],.085,[.132,.642])
}
part('bulk')
// Recess the LHD lower cowl lip and wire run around the reservoir.
// The lip profile is a visual estimate. The windshield edge stays fixed.
const cowlPocket=u=>Math.exp(-(((u*7.443-2.72)/1.446)**6))
const cowl=(u,v)=>[u*7.443,8.226+.802*v-.23*u*u+.077*cos(7*u),-3.041-2.301*v-.275*cos(4.812*u)-.87*(1-v)*cowlPocket(u)]
grid(trim,90,7,(u,v)=>cowl(2*u-1,v))
belt(resin,t=>cowl(2*t-1,0),t=>{let [x,y,z]=cowl(2*t-1,0);return[x,y-.753+.398*cowlPocket(2*t-1),z-.127]},86)
for(let v of [.025,.11,.65,.983])line(v<.2?rubber:resin,sample(70,t=>cowl(2*t-1,v)),v<.04?.118:.052,78)
for(let j=-5;j<=5;j++){
 let [x,y,z]=cowl(.178*j,.082)
 box(trim,[x,y-.233,z+.19],[.309,.443,.245],.096)
 cyl(black,[x,y-.171,z+.343],.093,.051,'z')
 if(j%2===0){
  box(trim,[x,y-.404,z+.329],[.347,.061,.394],.027)
  cyl(paint,[x,y-.364,z+.422],.093,.042,'y',20)
 }
}
for(let s of S)for(let j=0;j<21;j++){
 let u=s*(.468+j*.023)
 let a=cowl(u,.244),b=cowl(u,.565)
 line(dark,[a,b].map(([x,y,z])=>[x,y+.018,z]),.047,6)
 for(let t of [.313,.408,.504])line(trim,[cowl(u-.012,t),cowl(u+.012,t)].map(([x,y,z])=>[x,y+.068,z]),.017,3)
}
hose(trim,[[-6.684,7.681,-2.524],[-4.796,7.847,-2.865],[-2.467,8.258,-3.108],[.139,7.867,-3.123],[1.382,7.676,-3.254],[1.932,7.682,-3.657],[3.536,7.807,-3.608],[5.068,7.752,-3.099],[6.027,7.644,-2.907]],.097,[.115,.551,.883],45)
part('aprons')
for(let s of S){
 const pf=(t,u)=>[s*(7.001+.359*sin(pi*t)-.465*t*t+(.61*u-.28)),8.172-1.561*t*t+.125*u,-4.319+10.33*t]
 grid(paint,52,4,(u,v)=>pf(u,v))
 belt(paint,t=>pf(t,0),t=>{let [x,y,z]=pf(t,0);return [x-.537*s,y-1.381,z]},49)
 for(let j=1;j<11;j++){
  let [x,y,z]=pf(j/11,.47)
  if(j%3===2)bolt(x,y+.032,z,.099)
  else cyl(trim,[x,y+.009,z],.072,.026)
 }
 if(s>0)box(black,[s*5.414,5.417,4.909],[2.492,1.09,1.646],.252)
 else{
  // The right apron wraps around the bottle. The stud lands on the
  // outer drop of the support, leaving the filler and the hook free.
  box(black,[-6.634,5.583,4.481],[.05,.403,.356],.023)
  box(black,[-6.512,5.763,4.481],[.291,.06,.356],.023)
  box(black,[-6.385,5.901,4.481],[.06,.333,.356],.025)
 }
}
part('upperTie')
box(trim,[0,6.574,6.089],[11.443,.28,1.284],.139)
box(resin,[0,6.813,5.733],[10.27,.263,.537],.129)
box(anth,[0,6.915,5.716],[7.543,.164,.342],.078)
for(let s of S){
 box(grain,[3.336*s,6.668,6.513],[5.309,.217,1.219],.102)
 box(trim,[5.095*s,6.636,5.985],[1.539,.543,1.384],.268)
 for(let x of [1.085,2.959,4.563]){box(trim,[x*s,6.891,5.929],[.448,.244,.537],.082);bolt(x*s,7.016,5.974,.083,trim)}
 for(let j=0;j<10;j++)box(seam,[(2.48+.129*j)*s,6.788,6.905],[.064,.031,.288],.015)
 for(let x of [1.52,4.159,5.745])cyl(black,[x*s,6.789,6.499],.095,.044)
 cyl(dark,[5.018*s,6.912,6.201],.393,.079)
 cyl(black,[5.018*s,6.957,6.201],.209,.166,'y',8)
 bolt(5.018*s,7.037,6.201,.082,steel)
}
box(black,[0,6.638,6.728],[1.776,.129,.929],.058)
for(let x of [-.511,.514])bolt(x,6.721,6.781,.104,steel)
hose(al,[[.106,6.695,7.023],[.057,6.873,6.803],[-.129,6.905,6.619],[-.129,6.926,6.467],[.476,6.928,6.432]],.052)
box(steel,[.556,6.929,6.433],[.399,.098,.147],.032)
// Small two-colour fan pictogram and black print on the top tie.
box(label,[2.825,6.794,6.467],[.695,.019,.36],.009)
box(amber,[2.689,6.805,6.467],[.409,.007,.332])
const pict=[[2.676,6.815,6.361],[2.576,6.815,6.55],[2.777,6.815,6.55]]
for(let j=0;j<3;j++)rod(trim,pict[j],pict[(j+1)%3],.009,6)
for(let j=0;j<4;j++){
 let a=pi*.5*j
 ball(trim,[3.019+.059*cos(a),6.812,6.46+.059*sin(a)],[.059,.006,.029],[0,.31-a,0],10)
}
box(trim,[2.675,6.812,6.457],[.02,.009,.077]);cyl(trim,[2.675,6.814,6.517],.012,.006)
sticker(-2.808,6.794,6.467,1.032,.493,label,steel)
// Visible corrugated sleeves on the engine harness. Electrical connections
// stay in wiring.js, so these outer sleeves never imply wire colours/pinouts.
function loom(path,r=.069,turns=22){
 const c=new T.CatmullRomCurve3(path.map(V),false,'catmullrom',.34)
 put(trim,new T.TubeGeometry(c,24,r,9,false))
 for(let j=0;j<turns;j++){
  let u=(j+.5)/turns,p=c.getPointAt(u),q=c.getTangentAt(u)
  rod(resin,p.clone().addScaledVector(q,-.018).toArray(),p.clone().addScaledVector(q,.018).toArray(),r*1.071,9)
 }
}
part('cover')
loom([[-2.964,7.384,1.759],[-2.336,7.441,1.696],[.776,7.441,1.737],[1.286,7.351,1.578],[1.596,6.714,.852]],.076,49)
for(let i=0;i<4;i++){
 const x=-2.54+1.041*i
 part('coil'+(i+1))
 box(trim,[x,7.366,1.285],[.353,.241,.437],.064)
 box(steel,[x,7.492,1.308],[.142,.033,.228],.014)
 for(let j=-1;j<=1;j++)hose(j===0?copper:dark,[[x+.046*j,7.383,1.43],[x+.046*j,7.43,1.581],[x+.106+.053*j,7.431,1.721]],.022,[],9)
 cyl(black,[x,7.346,.85],.22,.071,'y',28);cyl(resin,[x,7.382,.85],.163,.039,'y',28)
}
part('fuelrail')
loom([[-3.33,6.057,3.122],[-2.311,6.117,3.216],[-.042,6.089,3.205],[1.262,6.024,3.204],[1.602,5.921,2.973]],.092,61)
for(let i=0;i<4;i++){
 let x=-2.54+1.041*i
 box(trim,[x,6.111,3.043],[.267,.264,.383],.036)
 box(steel,[x,6.251,3.049],[.156,.041,.155])
}
part('bulk')
for(let s of S){
 // The LHD booster and DSC block occupy the left cowl pocket.
 if(s>0){
  box(seal,[4.45,6.691,-2.404],[.87,.19,.469],.083)
  box(trim,[4.48,7.074,-2.39],[.791,.208,.409],.082)
  for(let i of [-1,1])bolt(4.48+.255*i,7.193,-2.39,.053,trim)
 }else{
  box(seal,[s*4.752,6.691,-2.683],[3.974,.19,1.061],.087)
  box(trim,[s*5.654,7.131,-2.669],[2.735,.273,.759],.122)
  for(let i=0;i<4;i++)bolt(s*(4.85+.411*i),7.277,-2.612,.076,trim)
 }
}
loom([[-6.427,7.468,-1.496],[-5.56,7.597,-1.781],[-4.433,7.573,-2.273],[-3.31,7.481,-2.363],[-3.086,7.123,-2.296]],.112,34)
part('upperTie')
box(trim,[0,6.517,7.109],[8.675,.331,.78],.134)
for(let s of S){
 box(resin,[s*4.196,6.302,6.908],[1.577,.234,.947],.112)
 box(black,[s*5.103,6.042,5.544],[1.722,.346,.592],.156)
}
part('boostPipe')
// Clamp lips and dark bores remain visible when the intercooler comes off.
function endRing(center,axis,rad,rotate,mouth=seal){
 const c=V(center),n=V(axis).normalize(),p=t=>c.clone().addScaledVector(n,t).toArray()
 tor(mouth,center,rad-.028,.033,rotate,48,9)
 rod(dark,p(-.025),p(-.012),rad-.048,40)
 rod(steel,p(-.169),p(-.068),rad+.019,40)
 for(let t of [-.169,-.068])tor(al,p(t),rad+.017,.009,rotate,40,5)
 box(steel,p(-.109).map((v,i)=>i===1?v+rad:v),[.183,.085,.14],.026)
}
hose(seal,[[-.01,5.552,-3.59],[-.167,6.394,-3.415],[-.953,6.891,-3.162],[-2.113,7.349,-2.84],[-2.44,7.61,-2.136],[-2.44,7.626,-1.71]],.333,[.093])
endRing([-2.44,7.626,-1.711],[0,0,1],.333,'z')
part('coldPipe')
hose(trim,[[1.873,7.515,2.565],[2.237,7.499,2.619],[2.596,7.183,2.903],[2.677,6.362,3.431],[2.557,5.436,3.597],[2.381,4.609,3.609],[1.965,4.373,3.612]],.396,[.257,.624,.948],38)
endRing([1.879,7.515,2.565],[-1,0,0],.396,'x')
for(let t of [0,1]){
 tor(steel,[2.567,5.53+.122*t,3.557],.409,.027,'y',30)
}
part('bpv')
cyl(seal,[.45,6.706,3.952],.289,.149,'z',32)
cyl(steel,[.45,6.706,4.029],.176,.067,'z',24)
for(let k=0;k<5;k++){
 let a=tau*k/5
 cyl(al,[.45+.387*cos(a),6.706+.387*sin(a),3.923],.033,.064,'z',6)
}

part('inlet')
for(let i=0;i<4;i++){
 let x=-2.561+1.046*i
 bolt(x+.349,5.764,3.199,.085)
 box(cast,[x,5.579,3.01],[.812,.31,.443],.121)
}
part('hpfp')
cyl(trim,[1.936,7.353,.267],.246,.103)
for(let i=0;i<3;i++)bolt(1.94+.421*cos(tau*i/3),6.779,.266+.421*sin(tau*i/3),.076)
// The fuel supply runs continuously from the quick connector to the pump.
cyl(cast,[1.911,6.494,-.112],.111,.274,'z',16)
tor(steel,[1.911,6.494,-.209],.116,.017,'z',24)

// Local loom sheathing and visible clips. These are visual details only.
// Wiring mode has its own connections, separate from this surface geometry.
const blueLead=mat(0x4885a6),tape=mat(0x131418,.04,.332), nylon=mat(0x393a3d,.057,.49)
const loomInk=mat(0xb89a60,.04,.714)
function clip(p,d,r=.104){
 let dir=V(d).normalize(),end=h=>V(p).addScaledVector(dir,h).toArray()
 rod(tape,end(-.079),end(.079),r,14)
 box(trim,[p[0],p[1]-r,p[2]],[.171,.132,.145],.022)
}
function tagWire(p,angle=0){
 box(label,p,[.215,.026,.321],.007,[0,angle,0])
 for(let k=0;k<9;k++){
  let e=(k-4)*.02
  box(trim,[p[0]+e*cos(angle),p[1]+.016,p[2]-e*sin(angle)],[k%3===1?.017:.009,.009,k%2?.22:.258],0,[0,angle,0])
 }
}
function plugAt(x,y,z,metal){
 box(metal,[x,y,z],[.324,.226,.406],.046)
 box(trim,[x,y,z+.113],[.297,.214,.266],.04)
 box(steel,[x,y+.129,z],[.122,.029,.277],.012)
 for(let j=0;j<4;j++)box(metal,[x-.103+.068*j,y+.1,z+.18],[.021,.073,.139])
}
part('cover')
// Cast flanges, sensor on the timing end, connector and hose support.
for(let s of S){
 const z=.839+s*1.318
 for(let j=0;j<7;j++){
  const x=-3.346+.784*j
  cyl(cast,[x,7.243,z],.168,.339,'y',18,.194)
  cyl(steel,[x,7.409,z],.119,.028,'y',18)
  cyl(al,[x,7.446,z],.08,.064,'y',6)
  cyl(steel,[x,7.478,z],.038,.006,'y',6)
 }
 line(cast,sample(17,t=>[-3.514+t*5.327,7.21+.038*sin(t*pi),.834+s*1.554]),.045,20)
}
for(let i=0;i<4;i++){
 const x=-2.54+i*1.041
 cyl(cast,[x,7.118,.815],.438,.193,'y',27,.503)
 tor(steel,[x,7.221,.815],.379,.049,'y')
 for(let s of S)box(cast,[x+.369*s,7.136,.765],[.086,.075,.868],.035)
 part('coil'+(i+1))
 cyl(steel,[x+.254,7.316,.465],.103,.082)
 bolt(x+.254,7.368,.465,.065)
 box(tape,[x,7.391,.798],[.374,.041,.311],.019)
 for(let j=0;j<3;j++)box(nylon,[x-.095+.095*j,7.43,.813],[.059,.029,.238],.013)
 box(nylon,[x,7.43,1.501],[.334,.105,.07],.02)
 for(let j of S){
  line(j<0?blueLead:loomInk,[[x+j*.048,7.427,1.478],[x+.031+j*.061,7.473,1.586],[x+.102+j*.066,7.457,1.695]],.016,7)
 }
 part('cover')
}
function metalSocket(x,y,z){
 cyl(steel,[x,y,z],.166,.147,'y',23)
 cyl(trim,[x,y+.096,z],.139,.096,'y',24)
 tor(alloy,[x,y+.067,z],.14,.019,'y')
}
metalSocket(-3.538,7.362,.79)
box(trim,[-3.499,7.548,.818],[.375,.157,.315],.066,[0,-.21,0])
loom([[-3.451,7.529,.727],[-3.316,7.469,.217],[-3.144,7.519,-.353],[-3.187,7.394,-1.114],[-3.71,7.21,-1.42]],.071,46)
for(let i of [-1,0,1])line(i===0?copper:ivory,[[-3.58+i*.041,7.542,.748],[-3.658+i*.033,7.555,.604],[-3.406+i*.04,7.518,.589]],.014,8)
loom([[-2.98,7.384,1.759],[-3.26,7.406,1.712],[-3.344,7.429,1.144],[-3.38,7.496,.807]],.076,24)
for(let i of [-2.036,.046])clip([i,7.457,1.723],[1,0,0],.092)
box(cast,[-3.623,6.963,2.384],[.674,.679,.308],.111)
tor(black,[-3.569,7.384,2.517],.181,.054,'x',34)
cyl(steel,[-3.547,7.203,2.515],.099,.135,'x',6)
part('hpfp')
cyl(steel,[1.936,7.33,.267],.317,.145)
tor(alloy,[1.936,7.382,.267],.297,.027,'y')
cyl(seal,[1.936,7.44,.267],.279,.125)
box(trim,[2.266,7.342,.259],[.339,.288,.344],.044)
for(let k=0;k<3;k++)box(nylon,[2.235+.064*k,7.472,.273],[.03,.066,.342])
loom([[2.364,7.347,.261],[2.476,7.396,.32],[2.501,7.287,.678],[2.293,7.177,1.147],[1.795,6.693,1.323]],.072,27)
cyl(copper,[2.336,6.699,.643],.134,.214,'z',6)
part('fuelrail')
box(black,[1.661,6.079,3.153],[.381,.221,.319],.041)
loom([[1.597,6.042,3.189],[1.936,6.051,3.236],[2.094,6.296,2.918],[2.012,6.471,2.308],[1.849,6.691,1.371]],.094,33)
loom([[-3.33,6.057,3.122],[-3.609,6.064,3.187],[-3.748,6.111,3.395],[-3.707,5.718,3.718],[-3.778,5.202,3.214],[-3.526,5.163,2.467]],.09,29)
for(let i of [-2.806,-1.174,.276])clip([i,6.097,3.19],[1,0,0])
tagWire([-.974,6.209,3.214],.15)
part('maf')
plugAt(5.229,6.863,1.169,nylon)
// The MAF pigtail belongs with the sensor, separate from the inlet pipe.
loom([[3.602,7.07,2.395],[3.687,7.09,2.086],[3.837,6.932,1.646],[4.477,6.914,1.29],[5.249,6.844,1.344]],.073,37)
part('bulk')
for(let s of S){
 loom([[6.812*s,7.651,1.572],[6.926*s,7.74,.235],[6.926*s,7.889,-1.386],[6.489*s,7.983,-2.139],[5.623*s,7.832,-2.708],[4.451*s,7.648,-2.818]],.12,77)
 plugAt(6.787*s,7.589,1.641,cast)
 for(let k=0;k<4;k++){
  const x=6.756*s+.042*k
  line([trim,copper,red,ivory][k],[[x,7.616,1.83],[x-.082*s,7.433,2.074],[6.774*s,7.21,2.257]],.018,8)
 }
}
part('upperTie')
for(let s of S){
 const x=s*4.557
 box(steel,[x,6.938,5.883],[.772,.137,.809],.068,[0,-s*.161,0])
 bolt(x-.13*s,7.031,5.927,.091)
 box(trim,[x+.188*s,7.007,5.903],[.126,.021,.248],.01)
 cyl(seal,[x+.181*s,6.999,6.213],.109,.139,'y',20)
 for(let j=0;j<6;j++){
  const X=s*(.289+j*.725)
  box(trim,[X,6.991,5.666],[.146,.088,.218],.04)
  box(steel,[X,7.027,5.645],[.083,.037,.098],.017)
 }
}
box(dark,[.028,6.787,6.708],[1.477,.071,.749],.033)
box(steel,[.057,6.837,6.629],[.171,.128,.488],.036,[0,.24,0])
for(let s of S)bolt(.549*s,6.836,6.733,.075)
line(steel,[[-.502,6.853,6.866],[-.22,6.846,6.831],[.132,6.894,6.746],[.414,6.865,6.529]],.042,11)
