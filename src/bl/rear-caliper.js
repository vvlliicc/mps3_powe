// BL 04-11, rear 280 mm disc. ESI am3zzw00007511, am3uuw00003135,
// am3uuw00003136, am3uuw00004722. Support and piston dimensions,
// clocking and spring profiles are illustrative. 100 mm per unit.
import {S,tau,sin,cos,mix,mat,black,steel,chrome,alloy,seal,cyl,box,rod,tor,grid,line} from './kit.js'
const cast=mat(0x888888,.64,.43),lining=mat(0x363534,.15,.79),plate=mat(0x343638,.48,.4)
export function rearCaliper(s){
 const angle=.4785
 // d is outboard, h tangential, r radial. The rear body trails the axle.
 const p=(d,h,r)=>[s*(7.625+d),3.186+h*cos(angle)+r*sin(angle),-26.4+h*sin(angle)-r*cos(angle)]
 const axis=(m,d,h,r,radius,length,n=24)=>cyl(m,p(d,h,r),radius,length,'x',n)
 const ring=(m,d,h,r,radius,t)=>tor(m,p(d,h,r),radius,t,'x',40)
 const block=(m,d,h,r,w,l,t,b=.018)=>box(m,p(d,h,r),[w,l,t],b,[angle,0,0])
 const arc=(m,a,b,lo,hi,span)=>{
  const v=(d,r,t)=>p(d,r*sin(t),r*cos(t))
  for(const d of [a,b])grid(m,18,1,(u,w)=>v(d,mix(lo,hi,w),mix(-span,span,u)))
  for(const r of [lo,hi])grid(m,18,1,(u,w)=>v(mix(a,b,w),r,mix(-span,span,u)))
  for(const t of [-span,span])grid(m,1,1,(u,w)=>v(mix(a,b,u),mix(lo,hi,w),t))
 }
 // Inboard and outboard linings and steel backing plates.
 for(const k of S){
  const face=.47+.058*k
  arc(lining,face,face+.085*k,.937,1.363,.337)
  arc(plate,face+.085*k,face+.118*k,.916,1.383,.373)
  for(const side of S)block(plate,face+.1015*k,.452*side,1.169,.033,.133,.124,.007)
 }
 // Screw-in piston and its external dust seal. The operating mechanism
 // and internal fluid galleries are not represented.
 axis(cast,.117,0,1.132,.254,.246,36)
 axis(steel,.24,0,1.132,.208,.042,36)
 axis(chrome,.267,0,1.132,.18,.055,36)
 for(let j=0;j<2;j++)ring(black,.236+.023*j,0,1.132,.216-.019*j,.019)
 for(const k of S)axis(plate,.294,.116*k,1.132,.028,.004)
 // Threaded hydraulic inlet aligned with the existing flexible hose.
 const h=.245*cos(angle)-1.22*sin(angle),r=.245*sin(angle)+1.22*cos(angle)
 axis(cast,.215,h,r,.105,.127)
 axis(steel,.166,h,r,.092,.062,6)
 // Bleeder opposite the hose and a rubber protective cap.
 axis(cast,.031,.142,1.331,.076,.132)
 axis(alloy,-.052,.142,1.331,.062,.072,6)
 axis(steel,-.103,.142,1.331,.039,.09)
 axis(black,-.159,.142,1.331,.051,.088)
 ring(seal,-.118,.142,1.331,.049,.012)
 // Return spring and actuating lever on the inboard piston housing.
 // The cable terminal and both rear runs are made in esi-controls.js.
 axis(cast,-.045,.002,1.132,.149,.118)
 axis(steel,-.13,.002,1.132,.072,.181)
 block(steel,-.166,.131,1.136,.036,.365,.097)
 axis(alloy,-.179,.271,1.136,.056,.064,6)
 const coil=Array.from({length:85},(_,i)=>{
  const u=i/84,t=u*4.5*tau
  return p(-.084-.112*u,.002+.108*sin(t),1.132+.108*cos(t))
 })
 line(steel,[p(-.035,-.104,1.277),...coil,p(-.17,.251,1.129)],.013,106,false,8)
 axis(alloy,-.222,.002,1.132,.069,.051,6)
 // The mounting support is stationary. Two cast ears connect to the
 // upright, clear of the rotating bearing and hub. ESI 03135/12–13.
 arc(steel,.17,.241,.786,.861,.547)
 for(const k of S){
  const elbow=[s*6.664,3.133+.193*k,-27.024],lug=p(-.055,.428*k,.851)
  rod(cast,[s*6.589,3.096+.152*k,-26.612],elbow,.097,16)
  rod(cast,elbow,lug,.104,16)
  axis(cast,.043,.428*k,.851,.113,.297)
  axis(steel,-.128,.428*k,.851,.084,.085,6)
  block(cast,.193,.427*k,.875,.144,.2,.275)
  block(cast,.244,.562*k,1.096,.154,.157,.396)
  block(cast,.331,.562*k,1.317,.14,.142,.271)
  block(cast,.498,.56*k,1.42,.383,.154,.136,.031)
  block(cast,.637,.56*k,1.26,.123,.143,.343)
  // Parallel guide bolts, bushings, folded boots and closing caps.
  const gh=.583*k
  block(cast,.098,.372*k,1.007,.177,.397,.139,.028)
  axis(cast,.098,gh,1.158,.107,.213)
  axis(steel,.099,gh,1.158,.054,.398)
  axis(seal,-.01,gh,1.158,.08,.126)
  for(let j=0;j<4;j++)ring(black,-.058+.023*j,gh,1.158,.083,.009)
  axis(alloy,-.083,gh,1.158,.074,.06,6)
  axis(black,-.143,gh,1.158,.085,.075)
  // Arched bridge and forked outboard jaw.
  block(cast,.115,.158*k,1.375,.145,.149,.31,.033)
  block(cast,.392,.201*k,1.492,.621,.185,.123,.038)
  block(cast,.678,.201*k,1.241,.068,.171,.521,.022)
  block(cast,.679,.209*k,1.012,.069,.216,.107)
  axis(steel,.713,.221*k,1.09,.039,.033)
 }
 block(cast,.679,0,1.369,.068,.439,.191)
 // Clip feet rest on the carrier. Both inner ends engage the jaw.
 const flank=[[.711,.221,1.09],[.737,.221,1.086],[.741,.274,1.163],[.722,.463,1.181],[.704,.564,1.153],[.673,.596,1.175]]
 line(alloy,[...flank.slice().reverse().map(([d,h,r])=>p(d,-h,r)),p(.73,-.146,1.05),p(.736,0,1.029),p(.73,.146,1.05),...flank.map(v=>p(...v))],.013,72,false,9)
}
