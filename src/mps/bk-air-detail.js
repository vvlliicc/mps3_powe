// 2007 Mazdaspeed3, L3 with TC. Service plates 374734827, 374762280,
// 374825691 and 652032714–652059193. Exterior references and scope in
// qa/bk-air-detail.cjs. Shape, moulding thickness and routing are estimates.
import {T,V,S,pi,tau,sin,cos,mix,grid,put,cyl,box,rod,line,mat,steel,seal,black,plastic} from '../bl/kit.js'

const polymer=mat(0x22262b,.047,.493),rim=mat(0x33383e,.08,.457)
const clip=mat(0x9c9c93,.624,.346),paper=mat(0xdac8a6,0,.853)
const blend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
function outline(path,x,z,w,d,r){
 const l=x-w/2,h=x+w/2,b=z-d/2,f=z+d/2
 path.moveTo(l+r,b);path.lineTo(h-r,b);path.quadraticCurveTo(h,b,h,b+r)
 path.lineTo(h,f-r);path.quadraticCurveTo(h,f,h-r,f)
 path.lineTo(l+r,f);path.quadraticCurveTo(l,f,l,f-r)
 path.lineTo(l,b+r);path.quadraticCurveTo(l,b,l+r,b)
 path.closePath()
}
function shell(m,p,size,r,openings=[]){
 const shape=new T.Shape()
 outline(shape,p[0],p[2],size[0],size[2],r)
 for(const opening of openings){
  const hole=new T.Path()
  outline(hole,...opening);shape.holes.push(hole)
 }
 const geo=new T.ExtrudeGeometry(shape,{depth:size[1]-.016,bevelEnabled:true,bevelSegments:2,bevelThickness:.008,bevelSize:.008,curveSegments:5})
 put(m,geo,[0,p[1]+size[1]*.5-.008,0],[pi/2,0,0])
}
function screw(x,y,z){
 cyl(black,[x,y,z],.069,.044,'y',18)
 cyl(steel,[x,y+.023,z],.049,.025,'y',6)
 for(const a of [0,1])box(black,[x,y+.037,z],[a?.045:.011,.006,a?.011:.045])
}
// Face normals stay separate at the folded ridges of the upper moulding.
function panel(m,a,b,c,d){
 grid(m,1,1,(t,v)=>blend(blend(a,b,t),blend(d,c,t),v))
}
function rib(a,b,c,axis){
 const at=(p,s)=>p.map((x,i)=>x+(i===axis?.016*s:0))
 for(const s of S){
  const verts=[a,b,c].map(p=>at(p,s)).flat()
  const face=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(verts,3))
  put(polymer,face.setIndex(s>0?[0,1,2]:[2,1,0]))
 }
 for(const [p,q] of [[a,b],[b,c],[c,a]])panel(rim,at(p,-1),at(p,1),at(q,1),at(q,-1))
}
function intakeCover(u,w){
 // Fresh-air riser 7. Form the turn and flared mouth as rings, keeping
 // the opening clear under the overhanging intake cover 1.
 const rings=[[4.651,5.585,.497,.327,0],[4.931,5.572,.503,.345,.08],
  [5.185,5.652,.547,.351,.57],[5.349,5.851,.616,.345,1.18],
  [5.405,6.085,.663,.322,1.54],[5.405,6.394,.738,.342,pi/2]]
 const arc=(r,t,k=1)=>{
  const [z,y,a,b,h]=r
  return [u-.059+k*a*cos(t*tau),y+k*b*sin(t*tau)*cos(h),z-k*b*sin(t*tau)*sin(h)]
 }
 for(const k of [1,.91])grid(k===1?polymer:black,48,rings.length-1,(t,v)=>arc(rings[Math.round(v*(rings.length-1))],t,k),k<1)
 grid(rim,48,1,(t,v)=>arc(rings.at(-1),t,.91+.09*v))
 shell(black,[u-.059,6.363,5.405],[1.548,.091,.756],.263,[[u-.059,5.405,1.302,.483,.219]])
 const contour=[[-.999,4.653],[.786,4.653],[.815,5.554],[.739,5.633],[-.18,5.633],[-.372,5.751],[-.982,5.751]]
 const flange=new T.Shape(contour.map(([x,z])=>new T.Vector2(u+x,z)))
 put(polymer,new T.ExtrudeGeometry(flange,{depth:.052,bevelSize:.013,bevelThickness:.011,bevelSegments:2}),[0,6.562,0],[pi/2,0,0])
 for(const x of [u-.211,u+.519]){
  box(polymer,[x,6.566,w+1.143],[.29,.301,.295],.023)
  rib([x-.137,6.6,w+1.279],[x-.137,6.546,w+1.508],[x-.137,6.546,w+1.239],0)
  screw(x,6.731,w+1.148)
 }
 // 374825691. Fold the retaining strap over the upper support flange.
 // The station clears the vent hose as it crosses behind the panel.
 const x=u+.414
 const points=[[x,6.094,4.706],[x,6.029,4.882],[x,6.031,5.103],
  [x,6.195,5.343],[x,6.549,5.458],[x,6.805,5.539],[x,6.971,5.722],
  [x,7.029,5.976],[x,7.028,6.135]]
 for(const s of S){
  const edge=(p,a)=>[p[0]+a*.071,p[1]+s*.018,p[2]]
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i]
   panel(seal,edge(a,-1),edge(a,1),edge(b,1),edge(b,-1))
  }
  line(black,points.map(p=>[p[0]+s*.064,p[1],p[2]]),.026,42,false,8)
 }
 box(black,[x,7.037,6.14],[.226,.088,.169],.025)
 cyl(steel,[x,7.082,6.148],.052,.046,'y',6)
}
export function bkAirbox({piece},u,w){
 piece('airbox','Filter housing and intake snorkel','air','intake',
  'L3 turbo air cleaner with pleated element, intake cover and retaining strap. Fastener stations and pleat pitch are illustrative.',
  {drawingRows:[1,3,4,5,6,7]})
 // Lower case 5 and replaceable element 4. The sealing edge and pleats
 // occupy the case opening between the lower lip and upper lid.
 box(plastic,[u,4.671,w],[2.475,.686,2.152],.215)
 shell(plastic,[u,5.461,w],[2.427,1.215,2.107],.159,[[u,w,2.317,1.997,.132]])
 shell(black,[u,6.166,w],[2.576,.217,2.221],.094,[[u,w,2.246,1.925,.132]])
 shell(seal,[u,6.048,w],[2.373,.214,2.012],.119,[[u,w,2.086,1.83,.067]])
 grid(paper,62,1,(t,v)=>[u+(t-.5)*2.127,6.112-.143*(Math.round(62*t)%2),w+(v-.5)*1.864])
 for(let j=0;j<7;j++)box(black,[u+1.207,5.52,w-.827+j*.274],[.094,1.163,.043],.018)
 // Upper cover 3. A narrow rear edge widens into a broad sloping face.
 // The warm-side corner is cut back towards the meter.
 const foot=[[-.656,-1.046],[1.181,-1.046],[1.198,1.02],[-1.16,1.02],[-1.16,-.603]]
 const crown=[[-.27,-.744],[.433,-.744],[.676,.865],[-.795,.865],[-.979,.163]]
 const low=foot.map(([x,z])=>[u+x,6.219,w+z])
 const high=crown.map(([x,z])=>[u+x,7.392-.233*z,w+z])
 const top=new T.Shape(high.map(([x,,z])=>new T.Vector2(x,z)))
 const surface=new T.ExtrudeGeometry(top,{depth:.031,bevelSize:.025,bevelThickness:.021,bevelSegments:3})
 surface.rotateX(pi/2)
 const pos=surface.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+7.393-.233*(pos.getZ(i)-w))
 surface.computeVertexNormals()
 put(polymer,surface)
 for(let i=0;i<5;i++){
  const n=(i+1)%5
  panel(polymer,low[i],low[n],high[n],high[i])
  rod(rim,low[i],high[i],.021,12)
 }
 for(let j=0;j<7;j++){
  const t=(j+.58)/7.2
  const a=blend(low[1],low[2],t),b=blend(high[1],high[2],t)
  rib([a[0]-.022,a[1],a[2]], [a[0]-.037,mix(a[1],b[1],.704),a[2]],blend(a,b,.982),2)
 }
 for(let j=0;j<5;j++){
  const t=(j+.54)/5.22
  const a=blend(low[2],low[3],t),b=blend(high[2],high[3],t)
  rib([a[0],6.233,a[2]-.03],[a[0],b[1]-.19,a[2]-.004],blend(a,b,.92),0)
 }
 for(const z of [w-.792,w+.789]){
  const x=u+1.159
  box(black,[x,6.094,z],[.145,.289,.274],.024)
  line(clip,[[x,6.339,z-.087],[x+.098,6.225,z-.087],[x+.113,6.067,z-.077],[x+.113,6.022,z],
   [x+.113,6.067,z+.077],[x+.098,6.225,z+.087],[x,6.339,z+.087]],.018,25,false,9)
  cyl(steel,[x+.061,6.13,z],.033,.238,'z',12)
 }
 intakeCover(u,w)
}

// Battery protection. 652032714 items 7, 8 and 9. In this view the two
// connector shells and the PCM cover belong to the battery tray group.
export function bkBattery({piece},x,z){
 // Seat the terminal hardware and printed safety plates on the case.
 for(const sign of S)cyl(black,[x+.86*sign,7.836,z-.554],.097,.066,'y',18)
 for(const [u,v,w,d] of [[.62,-.287,.615,.41],[-.406,-.421,.58,.266]])
  box(black,[x+u,7.814,z+v],[w,.013,d])
 const p=2.852
 box(black,[p,8.025,-2.384],[.316,.14,1.184],.037)
 box(black,[3.042,7.969,-2.384],[.265,.065,1.102],.024)
 box(black,[3.119,7.822,-2.384],[.118,.29,1.102],.022)
 for(const i of S){
  const a=-2.402+i*.268
  box(seal,[p,8.135,a],[.264,.133,.424],.023)
  box(polymer,[p,8.206,a],[.233,.089,.346],.017)
  for(const t of S)box(rim,[p+t*.124,8.162,a],[.028,.111,.364],.012)
  box(black,[p-.122,8.182,a],[.046,.084,.139],.012)
  line(seal,[[p,8.209,a],[p,8.253,a],[p+.029,8.268,a+.097],[p+.083,8.233,a+.164],[p+.087,8.171,a+.189]],.043,24,false,12)
 }
 // Folded lower edge and hooks A. The two harness plugs remain beneath
 // the narrow protective cap on the inboard side of the tray.
 shell(polymer,[p,8.374,-2.38],[.322,.105,1.422],.05)
 box(black,[p-.144,8.221,-2.398],[.048,.319,1.352],.021)
 for(const a of [-2.926,-1.836]){
  box(polymer,[p,8.211,a],[.325,.379,.071],.025)
  box(seal,[p-.115,8.008,a],[.141,.063,.132],.014)
 }
 piece('batteryLid','Battery box cover','electrics','batteryService',
  'Removable battery cover with rear hooks C, catches D and an open grip. Snap deflection and tray position are estimates.',{drawingRows:[1]})
 // 652056441/652059193. Keep all four latch seats on the tray.
 const edge=z+.804
 shell(polymer,[x,8.164,z+.077],[2.371,.162,1.858],.074,[[x+.051,edge,.95,.199,.041]])
 shell(rim,[x+.051,8.233,edge],[1.003,.037,.25],.059,[[x+.051,edge,.948,.193,.042]])
 shell(black,[x+.051,8.139,edge],[.987,.158,.239],.053,[[x+.051,edge,.926,.18,.042]])
 shell(polymer,[x-.086,8.276,z-.176],[1.951,.107,1.201],.134)
 for(let i=0;i<3;i++)box(rim,[x-.105,8.337,z+.111+i*.087],[1.703,.041,.031],.015)
 // Aperture and moulded battery pictogram. No assumed warning text.
 box(black,[x-.811,8.248,edge],[.331,.024,.159],.019)
 for(const a of S){
  box(black,[x-.811+a*.101,8.248,edge-.091],[.049,.021,.049],.01)
  box(rim,[x-.811+a*.086,8.262,edge],[.059,.009,.014])
 }
 box(rim,[x-.897,8.262,edge],[.014,.009,.059])
 for(const a of S){
  box(polymer,[x+a*1.145,8.103,z+.139],[.055,.183,1.367],.029)
  box(black,[x+a*.904,8.048,z+.973],[.421,.271,.071],.028)
 }
 box(polymer,[x,8.046,z+1.014],[1.414,.274,.061],.018)
}

// 655224375 identifies the battery. Protective conduit is a visual
// reconstruction only. Keep the original lead and both contact stations.
export function bkSleeve(points){
 const c=new T.CatmullRomCurve3(points.map(V),false,'catmullrom',.43)
 for(const [a,b] of [[.235,.367],[.752,.914]]){
  const pos=t=>c.getPointAt(mix(a,b,t)).toArray()
  for(let i=0;i<17;i++)rod(plastic,pos(i/17),pos((i+.61)/17),.078,15)
  for(const t of [0,.94])rod(black,pos(t),pos(t+.06),.082,16)
 }
}

// Raised manual and electrical icons are visible on the factory fuse cover.
export function bkFuse(x,y,z){
 for(const s of S){
  const a=x+s*.096
  shell(black,[a,y+.133,z+.094],[.149,.023,.196],.008)
  box(rim,[a,y+.146,z+.094],[.124,.01,.177],.005)
  for(let j=0;j<3;j++)box(seal,[a,y+.153,z+.04+j*.044],[.088,.006,.012])
 }
 line(black,[[x+.039,y+.141,z+.249],[x-.05,y+.141,z+.341],[x+.061,y+.141,z+.341],[x-.031,y+.141,z+.431]],.021,11,false,10)
}
