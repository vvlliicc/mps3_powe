// BL, MZR 2.3 DISI Turbo. See ESI am3zzw00010298 (leading),
// am3uuw00005750/05751 (mount) and am3uuw00005672 (section).
// 100 mm per unit. Local +d points outboard. Offset, clocking, cast
// surfaces and piston stroke are illustrative. 57 mm is a replacement
// catalogue dimension, not an ESI service limit. See qa/bl-review.md.
import {S,tau,sin,cos,mix,mat,steel,seal,alloy,chrome,black,cyl,tor,line,box,rod,grid} from './kit.js'
const casting=mat(0x858789,.61,.41),friction=mat(0x393938,.16,.785),plate=mat(0x313235,.51,.396)
export function frontCaliper(s){
 const angle=.166,x=7.675,y=3.186
 const p=(d,h,r)=>[s*(x+d),y+h*cos(angle)+r*sin(angle),r*cos(angle)-h*sin(angle)]
 const axis=(m,d,h,r,radius,width,n=28)=>cyl(m,p(d,h,r),radius,width,'x',n)
 const block=(m,d,h,r,w,l,t,b=.022)=>box(m,p(d,h,r),[w,l,t],b,[-angle,0,0])
 const ring=(m,d,h,r,radius,t)=>tor(m,p(d,h,r),radius,t,'x',48)
 const arc=(m,a,b,inner,outer,start,end)=>{
  const pos=(d,r,t)=>p(d,r*sin(t),r*cos(t))
  for(const d of [a,b])grid(m,22,1,(u,v)=>pos(d,mix(inner,outer,v),mix(start,end,u)))
  for(const r of [inner,outer])grid(m,22,1,(u,v)=>pos(mix(a,b,v),r,mix(start,end,u)))
  for(const t of [start,end])grid(m,1,1,(u,v)=>pos(mix(a,b,u),mix(inner,outer,v),t))
 }
 // Sliding caliper and two pads. A thin visual air gap at each face
 // represents the released static pose, not a specified service gap.
 for(const k of S){
  const face=.47+.128*k
  arc(friction,face,face+.096*k,1.008,1.567,-.435,.435)
  arc(plate,face+.096*k,face+.129*k,.979,1.586,-.456,.456)
 }
 // Radial profiles run continuously around the bore. A cup facing the
 // inner pad leaves room for the retaining fingers and the piston seal.
 const turn=(m,profile)=>{
  for(let i=1;i<profile.length;i++){
   const [d1,r1]=profile[i-1],[d2,r2]=profile[i]
   grid(m,56,1,(u,v)=>p(mix(d1,d2,v),mix(r1,r2,v)*sin(tau*u),1.304+mix(r1,r2,v)*cos(tau*u)))
  }
 }
 turn(casting,[[-.235,0],[-.235,.252],[-.189,.322],[-.153,.345],[.119,.345],[.136,.337],[.136,.319],[.117,.319],[.117,.287],[.064,.287],[.064,.309],[.022,.309],[.022,.287],[-.193,.287],[-.193,0]])
 turn(chrome,[[-.167,0],[-.167,.265],[-.152,.285],[.153,.285],[.153,.275],[.173,.275],[.173,.285],[.213,.285],[.213,.232],[.185,.225],[-.122,.225],[-.122,0]])
 turn(seal,[[.022,.285],[.064,.285],[.064,.309],[.022,.309],[.022,.285]])
 turn(black,[[.117,.319],[.136,.329],[.158,.345],[.178,.335],[.162,.314],[.174,.298],[.173,.275],[.153,.275],[.153,.297],[.138,.301],[.117,.319]])
 // Inlet on the inboard face and a separate capped high-point bleeder.
 axis(casting,-.249,0,1.304,.121,.103,20)
 axis(steel,-.306,0,1.304,.084,.047,6)
 axis(casting,-.222,.239,1.402,.083,.098)
 axis(alloy,-.271,.239,1.402,.066,.074,6)
 axis(steel,-.326,.239,1.402,.038,.083)
 axis(black,-.369,.239,1.402,.054,.079)
 ring(seal,-.338,.239,1.402,.052,.009)
 ring(seal,-.29,.239,1.402,.066,.01)
 // A fixed support follows the knuckle. The outer fingers carry the spring.
 arc(steel,.077,.189,.882,.956,-.546,.546)
 for(const k of S){
  // Rear face of the carrier attaches to the stationary upright.
  const lug=p(.014,.582*k,.992)
  rod(steel,p(.131,.457*k,.808),p(.131,.595*k,.977),.052,12)
  rod(casting,[s*7.026,3.19+.146*k,.356],lug,.096,14)
  axis(casting,.032,.582*k,.992,.12,.131)
  axis(steel,-.063,.582*k,.992,.093,.079,6)
  axis(alloy,-.114,.582*k,.992,.048,.032,6)
  block(casting,.139,.622*k,1.169,.154,.166,.554)
  block(casting,.239,.708*k,1.365,.161,.136,.403)
  block(casting,.47,.744*k,1.536,.565,.15,.137)
  block(casting,.682,.736*k,1.356,.151,.124,.443)
  // Sliding guide, protective boot, pin head and plastic closing cap.
  const h=.552*k
  block(casting,-.027,.440*k,1.423,.244,.248,.207,.036)
  axis(casting,-.021,h,1.448,.132,.227)
  axis(steel,-.034,h,1.448,.058,.437)
  axis(seal,-.179,h,1.448,.091,.111)
  for(let i=0;i<4;i++)ring(black,-.206+.023*i,h,1.448,.092,.009)
  axis(alloy,-.244,h,1.448,.073,.051,6)
  axis(black,-.286,h,1.448,.092,.058)
  ring(seal,-.273,h,1.448,.091,.009)
  // Two arched bridges leave the central inspection opening free.
  block(casting,.008,.336*k,1.603,.182,.178,.210,.019)
  block(casting,.364,.301*k,1.69,.827,.251,.132,.047)
  block(casting,.755,.301*k,1.402,.075,.216,.569,.031)
  block(casting,.752,.241*k,1.154,.074,.301,.121)
  axis(steel,.795,.288*k,1.338,.035,.025)
 }
 block(casting,.756,0,1.498,.073,.644,.133)
 // Retaining spring visible through the spoke openings.
 const flank=[[.793,.288,1.338],[.812,.282,1.334],[.815,.287,1.419],[.81,.432,1.44],[.799,.658,1.317],[.75,.747,1.31]]
 line(alloy,[...flank.slice().reverse().map(([d,h,r])=>p(d,-h,r)),p(.813,-.219,1.269),p(.812,0,1.243),p(.813,.219,1.269),...flank.map(v=>p(...v))],.014,72,false,9)
}
