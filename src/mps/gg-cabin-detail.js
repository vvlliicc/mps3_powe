// US Mazdaspeed6 rear seats, not the 5-door seat or the wagon folding system.
// The service drawings describe the arrangement, not body mounting coordinates.
import {S,sin,cos,rod,box,line,tor,cyl,mat,seal,black,plastic,alloy,steel,ivory} from '../bl/kit.js'
const fabric=mat(0x25262a,.07,.73),piping=mat(0x393d42,.08,.74),web=mat(0x13161c,.13,.63)
const plated=mat(0x838688,.66,.38),poly=mat(0xe3ddc1,.04,.48)
function rearSeat({piece}){
 const seat=(id,label,rows,note,ref='rearSeat')=>piece(id,label,'cabin',ref,note,{drawingRows:rows})
 // Rear cushion is one assembly. The two front release levers engage the floor.
 seat('seatCushion','Rear seat cushion and release levers',[1],'735353954 and 735365480. One cushion with two floor catches.')
 box(fabric,[0,5.69,-21.256],[12.519,1.02,3.76],.487)
 box(piping,[0,6.081,-21.236],[3.328,.429,3.511],.201)
 for(const s of S){
  for(const [z,d] of [[-22.226,1.46],[-21.041,.893],[-20.146,.885]])box(fabric,[s*3.708,6.148,z],[3.782,.439,d-.023],.191)
  for(const x of [1.723,5.633])box(piping,[s*x,6.107,-21.207],[x>4?1.118:.577,.681,3.397],.285)
  const x=s*4.693
  box(steel,[x,4.825,-20.016],[.672,.943,.575],.105)
  box(black,[x,5.112,-19.786],[.578,.18,.501],.072)
  box(black,[x,5.098,-19.523],[.37,.089,.217],.033,[0,s*.265,0])
  cyl(plated,[x,5.045,-19.736],.063,.25)
  box(web,[s*1.58,6.171,-22.316],[.286,.531,.232],.051,[-.256,0,0])
  box(matBuckle,[s*1.58,6.405,-22.376],[.214,.081,.131],.023,[-.256,0,0])
 }
 // 735401486, frame behind each pad and the central armrest on the wide half.
 // Coordinates follow the rake of the seat back. The 60/40 ratio is estimated.
 const angle=-.198,rot=[angle,0,0],p=(x,h,d=0)=>[x,5.462+h*cos(angle)-d*sin(angle),-23.014+h*sin(angle)+d*cos(angle)]
 for(const s of S){
  const name=s>0?'left':'right',id=s>0?'L':'R'
  const lo=s>0?-1.112:-5.396,hi=s>0?5.396:-1.175,w=hi-lo,x=(lo+hi)/2
  seat('seatFrame'+id,'Rear backrest frame · '+name,[10],'Stamped back and two hinged feet. Attachment points are estimated.','rearFrame')
  box(steel,p(x,2.425,-.593),[w-.096,4.726,.121],.053,rot)
  for(const k of S){
   const u=x+k*(w*.5-.256)-((s===k)?s*.962:0)
   box(plated,p(u,2.42,-.665),[.131,4.609,.083],.035,rot)
   rod(plated,p(u,4.538,-.664),p(x,.472,-.664),.058,7)
   box(steel,[u,4.877,-23.584],[.467,.124,1.008],.04)
   box(steel,[u,5.219,-23.579],[.126,.664,.691],.047)
   for(const dz of [-.362,.358]){
    cyl(alloy,[u,4.972,-23.584+dz],.092,.091,'y',6)
    cyl(steel,[u,4.608,-23.584+dz],.088,.584)
   }
   cyl(alloy,[u,5.559,-23.56],.118,.384,'x')
  }
  seat('seatBack'+id,'Rear seat back · '+name,[2],'Separate cushioned backrest. Retainers and head restraint geometry are estimated.')
  box(fabric,p(x,2.482,-.148),[w,4.942,.886],.391,rot)
  const m=3.234*s
  for(const [h,l] of [[1.36,1.37],[2.718,1.307],[4.058,1.33]])box(fabric,p(m,h,.319),[3.529,l,.536],.229,rot)
  for(const k of S){
   box(piping,p(m+k*1.783,2.744,.177),[.623,4.242,.821],.274,rot)
   rod(steel,p(m+k*.612,4.73),p(m+k*.612,5.731),.061)
  }
  box(fabric,p(m,5.665),[2.678,1.527,1.238],.427,rot)
  seat('seatSide'+id,'Rear side bolster · '+name,[3],'Separate side pad with upper clip and lower retaining bolt.')
  const b=s*5.944
  box(fabric,p(b,2.588,.017),[1.047,4.345,1.327],.471,rot)
  box(steel,p(b,.401,-.216),[.308,.596,.089],.044,rot)
  cyl(alloy,p(b,.218,-.133),.096,.173,'z',6)
  rod(steel,p(b,3.981,-.568),p(b,3.981,-1.693),.093)
  cyl(black,p(b,3.981,-1.511),.167,.174,'z')
 }
 seat('seatArmrest','Rear centre armrest and cup holder',[3,4,5,6,7],'Folded position on the wider seat back. Hinge travel is unverified.','rearFrame')
 box(piping,p(.033,2.221,.418),[2.013,3.104,.722],.298,rot)
 box(web,p(.033,3.134,.776),[1.692,.92,.119],.055,rot)
 for(const s of S){
  const q=p(.033+s*.401,3.132,.831)
  cyl(black,q,.339,.063,[Math.PI/2+angle,0,0],32)
  tor(plastic,q,.353,.045,rot)
 }
 cyl(steel,p(.033,.772,.365),.104,2.172,'x')
 seat('seatPartition','Partition board and rear shelf support',[],'735349931. Trunk-side board behind both backs. Outline is estimated.')
 box(web,[0,7.174,-25.037],[12.18,3.941,.164],.071,rot)
 box(steel,[0,8.898,-25.406],[12.765,.207,.623],.072)
 for(const s of S){
  box(steel,[s*5.927,6.912,-24.986],[.237,4.213,.292],.114,rot)
  box(plastic,[s*4.682,7.196,-25.136],[.233,2.857,.097],.043,rot)
 }
 for(const s of S){
  seat('seatCatch'+(s>0?'L':'R'),'Rear remote catch · '+(s>0?'left':'right'),[],'735349931 shows hole A in the left catch. Opposite side mirrored. Release motion unverified.')
  const c=s*4.742
  box(black,[c,8.913,-24.973],[.729,.264,.564],.092)
  box(plated,[c,9.051,-24.952],[.802,.052,.446],.025)
  box(black,[c,9.077,-24.951],[.419,.016,.147],.007)
  tor(alloy,[c+s*.131,9.092,-24.951],.057,.012,'y',20)
  cyl(steel,[c-s*.238,9.083,-24.826],.07,.043,'y',6)
  line(plated,[[c-.193,8.953,-24.263],[c-.193,8.953,-24.736],[c+.193,8.953,-24.736],[c+.193,8.953,-24.263]],.043,24,false,10)
 }
}
const matBuckle=mat(0xb52d25,.04,.404)

// Fig. 557614319. The clutch takes its supply from the brake reservoir.
// The two DSC unions are separate and remain on the master barrel.
function clutch({piece}){
 const component=(key,label,ref,rows,note,route={})=>piece(key,label,'hydraulics',ref,note,{drawingRows:rows,...route})
 const path=(key,label,ref,rows,note,from,to,pts,m,r)=>{
  component(key,label,ref,rows,note,{connects:[from,to],ends:[pts[0],pts.at(-1)]})
  line(m,pts,r,pts.length*10,false,14)
 }
 piece('master','Brake master cylinder and reservoir','hydraulics','master')
 cyl(poly,[2.493,7.358,-2.789],.062,.224,'x',20)
 tor(ivory,[2.58,7.358,-2.789],.064,.009,'x',22)
 tor(seal,[2.073,6.626,-3.18],.18,.019,'z',30)
 for(const z of [-2.805,-2.525])cyl(plated,[1.879,6.626,z],.062,.113,'x',6)
 component('fluidLevel','Brake fluid level switch · A/B connector','fluidLevel',[],'Inspection drawing 213989385. Two terminal cavities at the front of the reservoir. No electrical test.')
 box(black,[2.135,7.083,-2.243],[.287,.181,.253],.044)
 for(const s of S){
  box(plastic,[2.135+s*.137,7.081,-2.025],[.028,.171,.236],.011)
  box(plastic,[2.135,7.081+s*.074,-2.025],[.288,.027,.236],.011)
  box(plated,[2.135+s*.062,7.08,-2.031],[.038,.025,.217],.006)
 }
 box(black,[2.135,7.081,-2.025],[.016,.152,.233],.006)
 box(black,[2.135,7.182,-2.025],[.118,.044,.147],.014)
 component('clutchMaster','Clutch master cylinder and flange · A26MX-R','clutchMaster',[3,4,5],'526668287. Flange gasket, stud pair and feed nipple. Pedal linkage omitted.')
 const x=3.526,z=-3.555,y=6.728
 cyl(plated,[x,y-.346,z],.118,.783)
 cyl(steel,[x,y-.703,z],.124,.116,'y',6)
 box(plated,[x,y,-3.638],[.694,.339,.166],.067)
 box(seal,[x,y,-3.728],[.729,.365,.069],.032)
 for(const s of S)cyl(alloy,[x+s*.252,y,-3.554],.072,.135,'z',6)
 cyl(alloy,[x-.146,y-.218,z],.065,.274,'x')
 path('clutchFeed','Reservoir supply hose and clip','master',[4],'Low-pressure supply to the clutch master. Hose bends and clip position are illustrative.','master','clutchMaster',
  [[2.558,7.358,-2.789],[2.742,7.358,-2.789],[2.919,7.274,-2.982],[3.004,7.159,-3.427],[3.092,6.996,z],[3.134,6.581,z],[3.218,6.51,z],[3.324,6.51,z]],seal,.054)
 cyl(plated,[2.598,7.358,-2.789],.071,.062,'x')
 box(plated,[2.598,7.439,-2.789],[.052,.057,.032],.012)
 cyl(plated,[3.266,6.51,z],.071,.062,'x')
 component('clutchSlave','Clutch release cylinder · A26MX-R','clutchSlave',[2,3],'526932896. Two mounting feet and a bellows. Fork contact and clocking are unverified.')
 const a=4.116,b=4.237,d=2.712
 cyl(alloy,[a-.404,b,d],.156,.894,'x')
 cyl(plated,[a-.844,b,d],.181,.163,'x')
 for(let i=0;i<5;i++)cyl(seal,[a-.957-i*.072,b,d],.18-i*.012,.085,'x',21,.132-i*.01)
 cyl(steel,[a-1.442,b,d],.059,.436,'x')
 for(const t of [.198,.652]){
  box(alloy,[a-t,b-.164,d-.143],[.225,.328,.431],.079)
  cyl(plated,[a-t,b-.239,d+.104],.083,.116,'z',6)
 }
 cyl(steel,[a,b+.107,d],.071,.332)
 cyl(alloy,[a,b+.274,d],.064,.098,'y',6)
 cyl(plated,[a,b,d+.137],.094,.202,'z',6)
 path('clutchPipe','Clutch master to release cylinder','clutchSlave',[1],'526668287 item 2 and 526932896 item 1. Intermediate bends and brackets are estimates.','clutchMaster','clutchSlave',
  [[x,6.003,z],[x,5.794,z],[3.738,5.481,-3.263],[4.554,5.421,-2.466],[4.993,5.394,-1.449],[5.118,5.294,.015],[5.034,5.069,1.827],[4.996,4.495,2.359],[4.871,4.18,2.721],[4.563,4.123,3.137],[4.239,4.208,3.271],[a,b,3.182],[a,b,2.918]],plated,.027)
 cyl(alloy,[x,5.943,z],.058,.149,'y',6)
 cyl(alloy,[a,b,2.985],.063,.144,'z',6)
}
export function ggCabinDetail(g){
 rearSeat(g)
 clutch(g)
}
