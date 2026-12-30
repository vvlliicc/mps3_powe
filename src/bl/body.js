// Profiles of the BIW, based on the 5HB EU component index. 1 unit = 100 mm.
// Datum bosses are registered to the dimension drawing. Section shapes are illustrative.
import {firewallOpenings} from './inside.js'
import {T,put,S,pi,tau,sin,cos,mix,smooth,sample,V,mat,paint,black,steel,alloy,seal,plastic,part,parts,box,ball,cyl,rod,tor,line,grid} from './kit.js'
import {eu,doc,datum,markPt,wpA,wpB,backPts} from './bodybook.js'
const zinc=mat(0xa2aab4,.59,.39),gray=mat(0x7a8390,.61,.38),deep=mat(0x555b68,.49,.44),rim=mat(0xb2bcc8,.71,.39),shadow=mat(0x272831,.24,.56)
const top=[30,31,33,36,37,38,39,40,42,45,46,49,50,51,52,53,54,65,66,67,68,69,70,86]
let m
function panel(i){
 let r=eu[i-1];m=[14,15,16,17,20,23,24,26].includes(i)?paint:[gray,zinc,gray,rim,deep][i%5]
 part('bl'+i,r.name,'5HB · No. '+i+' · '+r.detail+'. Outline is approximate.',top.includes(i)?'body':'chassis',{doc:doc(4532),search:'5HB '+i+' bodyshop body'})
}
function plug(p,r=.078,a='y',material=shadow){
 cyl(material,p,r,.032,a,15)
 tor(rim,p,r,.012,a,16,4)
}
function plate(t,p,d,r=.058,rot){box(t,p,d,Math.min(r,...d.map(x=>x*.484)),rot)}
// Rolled, hat-shaped open channel with perimeter seams, flanges and tooling holes.
function channel(pts,width,height,axis='x',holes=0,material=m,form=p=>p,n=pts.length*4){
 const c=new T.CatmullRomCurve3(pts.map(V),false,'catmullrom',.35),e=axis==='x'?V([1,0,0]):axis==='z'?V([0,0,1]):V([0,1,0])
 const frames=sample(n,t=>{let q=c.getTangent(t),b=q.clone().cross(e).normalize(),a=b.clone().cross(q).normalize();return (x,y)=>form(c.getPoint(t).addScaledVector(a,width*x).addScaledVector(b,height*y).toArray())})
 const path=[[-.68,-.36],[-.48,-.36],[-.39,.33],[-.32,.5],[.32,.5],[.39,.33],[.48,-.36],[.68,-.36]]
 for(let j=0;j<7;j++)grid(material!==paint&&(j===2||j===4)?rim:material,n,1,(u,v)=>frames[Math.round(u*n)](...path[j+v]))
 for(let j of [0,7])line(material,frames.map(f=>f(...path[j])),.019,n)
 for(let j=1;j<=holes;j++){
  let t=j/(holes+1),q=c.getTangent(t),normal=q.clone().cross(e).normalize()
  const p=c.getPoint(t).addScaledVector(normal,height*.503)
  rod(deep,form(p.toArray()),form(p.addScaledVector(normal,.013).toArray()),Math.min(.087,width*.185),11)
 }
}
for(let s of S){
 const point=(i,dx=0,dy=0,dz=0)=>{let [x,y,z]=markPt(i,s);return [x+s*dx,y+dy,z+dz]}
 const P=(x,y,z)=>[s*x,y,z]
 const sheet=(i,p,d,rot)=>{panel(i);plate(m,p,d,.058,rot)}
 const bar=(i,p,w,h,a='x',n=0)=>{panel(i);channel(p,w,h,a,n)}
 sheet(2,point(0,0,0,.08),[1.2,1.18,.19]);for(let j of S)plug(point(0,.196,j*.356,.189),.071,'z')
 for(let j of S)bar(j<0?3:4,[point(0,j*.131,0,.68),point(0,j*.131),point(1,j*.131)],.37,.65,'x',3)
 bar(5,[P(5.1,2.16,6.51),P(5.01,4.817,6.575),P(5.46,6.337,6.407)],.44,.28,'x',4)
 bar(6,[point(0,-.23,.21),point(1,-.23,.21),point(2,-.23,.21)],.188,.806)
 bar(7,[point(1,.216,.23),point(2,.216,.22),point(3,.214,.166)],.223,.72)
 if(s===1){
  // Bodyshop 09-80, 5HB item 8. Fold 2.00 mm stock along the outer
  // support and leave the A26M-R switch and cable path open inboard.
  sheet(8,P(4.798,5.363,-.971),[.496,.02,2.842])
  sheet(8,P(4.561,5.425,-.971),[.02,.136,2.842])
  sheet(8,P(4.222,5.363,-2.304),[.733,.02,.176])
 }
 bar(9,[point(2,-.08,.611,.6),point(2,-.05,.666),point(3,-.053,.711)],.49,.377,'x',4)
 sheet(10,point(2,0,.173),[1.244,.457,1.2])
 bar(11,[point(2,-.28,.384,.88),point(2,-.264,.306),point(3,-.326,.677)],.238,.624)
 for(let j of S)bar(j===1?13:12,[point(0,j*.216,.415),point(1,j*.216,.415),point(2,j*.216,.415),point(3,j*.216,.397)],.381,.92,'x',7)
 // 5HB am3uub00000068, item 14. The RH pressing follows the outboard
 // edge of the coolant tank. Its inner lip returns gradually past the
 // steering sub-tank and the washer neck, leaving the upper bolt seat.
 // Reconstructed sections. The service drawings do not dimension these gaps.
 const apron=[P(5.32,4.567,6.412),P(5.91,5.93,4.736),P(6.314,6.668,2.221)]
 if(s===1)bar(14,apron,1.04,.18,'x',3)
 else{
  panel(14)
  channel(apron,1.04,.18,'x',3,m,([x,y,z])=>{
   const filler=smooth((4.585-z)/.7)
   const steering=smooth((5.078-z)/.51)
   const coolant=smooth((3.96-z)/.86)
   const edge=x-(x+6.891)*.526*filler
   const lip=Math.max(0,edge+5.92)
   return [edge-.75*lip*lip/(lip+.079)*steering-.496*coolant,y,z]
  },84)
 }
 panel(15);grid(paint,36,9,(u,v)=>P(5.909+(1.274-v*.289)*cos(u*tau),5.176+2.16*v,-.522+(1.506-v*.429)*sin(u*tau)))
 bar(16,[point(2,-.498,.129),point(2,-.543,1.991),P(4.988,7.024,-1.168)],.446,.333)
 panel(17);tor(paint,P(5.785,7.474,-.511),1.04,.093,'y')
 sheet(18,P(6.255,5.312,6.05),[1.504,2.34,.168],[0,s*.361,0])
 bar(20,[P(5.973,7.452,-1.25),P(6.551,7.941,-2.136),P(7.288,8.063,-4.67)],.60,.286)
 sheet(21,point(3,0,.451,.64),[.828,.466,1.937])
 bar(22,[point(2,0,.303),point(3,0,.461),point(4,.091,.604)],.72,.637)
 const wing=[P(5.893,6.343,6.298),P(7.159,7.347,3.709),P(7.38,7.863,-.278),P(7.146,8.141,-4.68)]
 for(let j of S)bar(j===1?24:23,wing.map(([x,y,z])=>[x,y-.22+j*.217,z]),.453,.196,'x',9)
 bar(25,[P(.01,6.367,6.016),P(3.96,6.48,5.922),P(6.143,6.42,5.817)],.67,.21,'z',5)
 sheet(26,P(7.393,7.783,.382),[.321,.316,.414])
 sheet(27,point(4,.513,.406),[2.468,.688,1.489])
 bar(28,[point(3,0,.527),point(4,.224,.717),P(7.02,2.53,-7.132)],.621,.47)
 bar(29,[P(6.502,7.34,-4.927),P(6.96,8.13,-5.125),P(7.368,8.628,-5.461)],.547,.331)
 const a=P(...wpA),b=P(...wpB)
 bar(30,[P(6.112,11.842,-10.307),P(5.904,12.862,-11.52),P(5.941,13.362,-13.51)],.51,.388)
 const ap=[P(7.49,7.214,-5.16),b,P(6.536,10.857,-8.41),P(5.966,12.911,-11.423),P(5.88,13.304,-13)]
 bar(31,ap,.376,.37,'x',6)
 bar(32,[P(7.48,2.1,-5.25),P(7.58,5.794,-5.01),P(7.466,8.679,-5.463)],.783,.592,'x',4)
 bar(33,[P(6.076,13.467,-22.017),P(5.856,13.135,-26.883),P(5.711,12.65,-28.96)],.489,.344)
 bar(34,[P(7.411,2.693,-4.808),P(7.404,2.414,-9.571),P(7.368,2.424,-20.881),P(7.345,3.173,-22.886)],.6,.74,'x',11)
 panel(35);for(let y of [4.14,7.206]){plate(rim,P(7.691,y,-5.411),[.255,1.047,.903]);for(let v of S)plug(P(7.824,y+.278*v,-5.608),.064,'x')}
 bar(36,ap.map(([x,y,z])=>[x+s*.223,y-.085,z+.167]),.146,.411)
 const bp=[P(7.351,2.364,-15.041),P(7.638,4.114,-15.06),P(7.651,8.826,-15.361),P(6.853,11.382,-15.68),P(5.957,13.617,-16.143)]
 bar(37,bp,1.03,.254,'z',9)
 const roofline=[P(5.872,13.282,-12.295),P(5.923,13.812,-15.52),P(5.933,13.753,-21.571),P(5.887,13.19,-26.52),P(5.608,12.769,-28.94)]
 bar(38,roofline,.476,.319,'x',14)
 for(let j=0;j<2;j++)bar(39+j,bp.map(([x,y,z])=>[x+s*(.176+j*.162),y,z]),.693-j*.224,.151,'z',4)
 bar(41,[P(7.681,2.139,-4.381),P(7.619,2.174,-13.86),P(7.589,2.311,-22.59)],.335,.755,'x',10)
 panel(42);for(let p of [ap,bp,roofline])line(zinc,p.map(([x,y,z])=>[x+s*.237,y,z]),.139,25)
 line(zinc,[P(7.83,2.396,-4.535),P(7.682,2.459,-14.15),P(7.63,2.667,-22.693)],.182,23)
 sheet(43,P(7.619,3.029,-22.784),[.963,1.235,.298])
 panel(44)
 for(let h of [5.632,7.424])channel(sample(15,t=>P(h,3.167+3.704*sin(t*pi),-26.4+3.637*cos(pi*t))),.303,.198,'x',10)
 const cp=[P(7.521,4.836,-22.66),P(7.62,8.983,-23.249),P(6.641,11.651,-24.209),P(5.867,13.31,-25.073)]
 bar(45,cp,1.183,.377,'z',4)
 sheet(46,P(5.534,12.698,-28.623),[.801,.388,1.312])
 bar(47,[P(5.744,6.785,-26.98),P(6.265,8.142,-26.333),P(6.322,9.36,-25.011)],.816,.201,'z',4)
 sheet(48,P(5.622,5.295,-28.16),[.42,2.582,1.721],[.338,0,0])
 bar(49,[P(6.165,7.034,-26.634),P(6.811,8.327,-28.475),P(6.507,9.534,-31.635)],.532,.262,'x',5)
 bar(50,[P(5.503,12.74,-28.777),P(6.033,11.188,-30.828),P(6.334,8.749,-32.913)],.592,.436,'x',6)
 sheet(51,P(6.387,8.776,-32.117),[.975,.822,1.481])
 bar(52,[P(6.552,9.301,-32.029),P(7.276,9.571,-29.84),P(7.281,9.361,-24.246)],.488,.521)
 bar(53,[P(6.126,7.491,-33.214),P(6.412,5.738,-33.369),P(6.112,4.48,-33.563)],.671,.269)
 bar(54,[P(7.128,9.422,-28.531),P(6.901,7.078,-30.183),P(6.234,4.123,-31.805)],.992,.426,'z',4)
 sheet(60,P(5.032,8.217,-5.138),[.893,.222,.867])
 bar(72,[point(4,0,.2),point(5,0,.122),point(6,0,.094),point(7,0,.113),point(8,-.74,.163)],.464,.302,'x',9)
 sheet(73,P(6.47,6.69,-5.783),[1.608,.327,1.107])
 for(let [i,y,z,w] of [[74,2.55,-10.33,.786],[75,2.577,-14.188,.609],[78,3.283,-19.408,.63],[82,3.297,-20.157,.48]])bar(i,[P(1.02,y-.142,z),P(3.665,y,z),P(7.39,y-.183,z)],w,.361,'z',5)
 sheet(79,P(6.353,3.109,-19.644),[1.53,.63,1.172])
 sheet(80,point(8,.576,.045),[1.207,.46,1.432]);plug(point(8,.576,-.193),.139)
 sheet(81,point(8,-.285,.349),[1.541,.42,1.574])
 bar(83,[point(8,0,.315),point(9,0,.338),point(10,0,.346),point(11,0,.34),P(5.225,4.295,-33.986)],.678,.678,'x',9)
 sheet(84,point(11,.165,-.364),[.47,1.227,1.252]);plug(point(11,.398,-.642),.183,'x')
 sheet(85,point(11,.246,.293,-1.488),[1.52,.492,1.725])
 for(let i=0;i<12;i++){
   panel([2,12,10,22,27,72,72,72,83,83,83,83][i])
   let r=[.086,.08,.09,.11,.06,.08,.035,.035,.08,.1,.085,.08][i],p=point(i)
   cyl(gray,point(i,0,.066),r+.124,.145)
   plug(p,r)
 }
 for(let j of [30,31]){panel(j);plug(j===30?a:b,.075,'z')}
 for(let [i,p] of backPts.entries())if(p){panel([70,50,52,53,51,86,86,86,86,86][i]);plug(P(...p),.071,'z')}
}
for(let [i,y,z,w,h] of [[58,8.28,-4.861,1,.138],[59,7.89,-5.229,.438,.39],[61,8.219,-4.89,.766,.215],[62,7.831,-5.061,.303,1.227],[63,4.725,-5.369,.138,5.019],[64,2.545,-5.527,.44,.661],
 [65,13.405,-13.01,.917,.227],[66,13.781,-15.162,.493,.163],[67,13.871,-17.965,.949,.22],
 [68,13.802,-21.752,.54,.169],[69,13.36,-25.66,.498,.162],[70,12.815,-28.35,.847,.288],
 [86,5.081,-33.609,.267,2.577]]){
 let roof=i>=65&&i<=70,l=i===61?.842:roof?5.984:6.965
 if(i===63){
  // Approximate dash pressing. A continuous wall through the HVAC lines,
  // clutch supply and control cables would close the firewall openings.
  panel(i)
  const shape=new T.Shape()
  shape.moveTo(-l,-h/2);shape.lineTo(-l,h/2);shape.lineTo(l,h/2);shape.lineTo(l,-h/2);shape.closePath()
  for(const [x,cy,r] of firewallOpenings){
   const hole=new T.Path()
   hole.absarc(x,cy-y,r,0,tau,false)
   shape.holes.push(hole)
  }
  const web=new T.ExtrudeGeometry(shape,{depth:w,bevelEnabled:false,curveSegments:14}).translate(0,0,-w/2)
  const depth=x=>z+.359*cos(pi*x/(2*l))
  const p=web.attributes.position
  for(let j=0;j<p.count;j++)p.setZ(j,p.getZ(j)+depth(p.getX(j)))
  web.computeVertexNormals()
  put(m,web,[0,y,0])
  for(const side of S)line(rim,sample(24,t=>{const x=l*(2*t-1);return [x,y+side*(h/2-.027),depth(x)]}),.043,48)
  continue
 }
 panel(i);channel(sample(9,t=>[(2*t-1)*l,y+(roof?.372:.068)*sin(t*pi),z+(i===86?-.38:.359)*sin(pi*t)]),w,h,'z',i===61?2:13)
}
for(let i of [76,77]){
 panel(i)
 for(let s of S){
  for(let j=0;j<6;j++){let x=s*(1.633+(i===76?.828:.694)*j),z=i===76?-12.826:-26.683,y=i===76?2.316:4.711
   // Terminate the inner ribs ahead of the tire well opening.
   if(i===77)plate(gray,[x,y,j<3?-25.402:z],[.537,.061,j<3?3.238:5.8],.024)
   else plate(gray,[x,y,z],[.563,.118,i===76?12.461:5.8],.055)}
 }
}
