import {S,tau,sin,cos,sample,line,box,cyl,tor,rod,black,seal,steel,alloy,plastic,ivory} from '../bl/kit.js'

// The BK hatch has separate windshield and liftgate pumps. Tank without the
// optional fluid sensor (1109252114). Pump positions are illustrative.
function washerPumps({piece}){
 piece('washer')
 box(ivory,[-6.395,5.276,4.992],[.279,.135,.291],.05)
 box(ivory,[-6.395,5.409,4.805],[.107,.378,.191],.028)
 cyl(steel,[-6.335,5.499,4.795],.074,.018,'x',20)
 cyl(alloy,[-6.315,5.499,4.795],.052,.036,'x',6)
 for(const s of S){
  const front=s>0,x=-6.395,y=front?4.471:4.94,z=5.451+s*.439
  const point=(dx,dy,dz)=>[x+dx,y+dy,z+s*dz]
  piece(front?'washerFront':'washerRear',front?'Windshield washer pump':'Rear washer pump','bay',
   front?'washerFrontMotor':'washerRearMotor',
   'Motor, tank seal, connector and outlet coupling. Downstream hose and vehicle wiring are outside this view.')
  // The motor barrel enters the tank through a ribbed rubber grommet.
  cyl(seal,point(0,0,-.013),.172,.097,'z',28)
  tor(black,point(0,0,.027),.146,.027,'z',28)
  cyl(plastic,point(0,0,-.103),.127,.472,'z',32)
  cyl(black,point(0,0,.107),.161,.105,'z',32)
  tor(steel,point(0,0,.101),.157,.012,'z',28)
  cyl(plastic,point(0,0,.174),.142,.075,'z',32)
  cyl(plastic,point(0,0,.21),.093,.024,'z',24)
  box(black,point(0,.143,.17),[.151,.101,.112],.025)
  box(seal,point(0,.222,.17),[.168,.109,.127],.027)
  box(black,point(0,.241,.232),[.071,.082,.027],.008)
  cyl(plastic,point(.162,0,.165),.038,.108,'x',20)
  cyl(ivory,point(.198,0,.165),.043,.032,'x',20)
  cyl(black,point(.245,0,.165),.047,.095,'x',20)
  tor(seal,point(.264,0,.165),.046,.009,'x',18)
 }
}

// Inspection drawing 902918592. Static release arm and return spring.
// The electrical lead ends at the latch-side harness connector.
function bonnetCatch({piece}){
 piece('hoodLatch','Hood latch, return spring and switch lead','bay','hoodLatch',
  'Latch-side connector only. Release cable, body wiring and switch operation remain unverified.')
 const z=6.745
 box(steel,[0,7.169,z],[.856,.257,.047],.023)
 for(const s of S){
  box(steel,[s*.441,7.175,z+.037],[.169,.211,.089],.021)
  cyl(alloy,[s*.441,7.197,z+.091],.051,.046,'z',6)
 }
 box(steel,[.038,7.092,z+.071],[.139,.112,.123],.02)
 cyl(alloy,[.038,7.11,z+.149],.043,.045,'z',6)
 rod(steel,[0,7.168,z+.052],[-.103,7.395,z+.052],.051,8)
 box(steel,[-.073,7.401,z+.05],[.159,.072,.072],.015)
 cyl(black,[0,7.168,z+.043],.067,.077,'z',24)
 cyl(alloy,[0,7.168,z+.087],.046,.031,'z',20)
 for(const sign of S)cyl(steel,[-.206,7.212+sign*.091,z+.052],.021,.123,'z',16)
 line(alloy,sample(128,t=>[-.206+.028*cos(t*8*tau),7.121+.182*t,z+.072+.028*sin(t*8*tau)]),.007,160,false,7)
 box(black,[.209,7.246,z-.047],[.157,.116,.083],.019)
 line(seal,[[.215,7.27,z-.063],[.441,7.343,z-.103],[.599,7.291,z-.116],[.657,7.193,z-.107]],.021,34,false,10)
 box(plastic,[.675,7.157,z-.11],[.123,.108,.092],.017)
 box(black,[.678,7.169,z-.066],[.056,.074,.027],.009)
}

// Rear alignment hooks C and front retaining hooks D on the tray.
function batteryClips({piece}){
 for(const s of S){
  const x=4.224+s*1.003
  piece('battery')
  for(const end of S){
   const z=end>0?-1.708:-3.225
   box(plastic,[x,7.763,z],[.182,.434,.069],.014)
   box(black,[x,7.954,z+(end>0?.031:.019)],[.173,.048,.104],.013)
  }
  piece('batteryLid')
  box(black,[x,8.012,-3.233],[.146,.221,.054],.01)
  box(black,[x,8.096,-3.192],[.145,.061,.131],.013)
  box(plastic,[x,8.008,-1.631],[.13,.258,.054],.009)
  box(plastic,[x,7.917,-1.663],[.129,.045,.102],.01)
  box(black,[x,8.114,-1.69],[.131,.067,.147],.012)
 }
}

export function bkExtra(g){
 washerPumps(g)
 bonnetCatch(g)
 batteryClips(g)
}
