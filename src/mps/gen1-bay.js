import {strutTop,supportTrim,warningDecal} from './gen1-trim.js'
import {ggWasherDetail,ggGrille,atJet} from './gg-washer.js'
import {ggHVAC,ggFirewall} from './gg-hvac.js'
import {ggBranches,ggEngineLoom} from './gg-lines.js'
import {ggSupply} from './gg-bay.js'
import {S,pi,tau,sin,cos,mix,smooth,sample,grid,box,ball,cyl,tor,line,rod,mat,alloy,steel,chrome,black,plastic,seal,ivory,yellow,red} from '../bl/kit.js'
import {hydraulics} from './gen1-hydraulics.js'
import {wheelLines} from './wheel-lines.js'
import {bkBattery,bkFuse,bkSleeve} from './bk-air-detail.js'
const iron=mat(0x4f555b,.63,.4),copper=mat(0x9d5429,.67,.38),lead=mat(0xa0a1a0,.71,.392)
const ink=mat(0x101213,.02,.77),silver=mat(0xc9cbd0,.6,.38),warning=mat(0xe48b19,.07,.51)
function screw(p,r=.061){
 cyl(iron,p,r*1.46,.037)
 cyl(lead,p,r,.083,'y',6)
}
function decal(x,y,z,w,d,m=ivory){
 box(m,[x,y,z],[w,.009,d])
 for(let j=0;j<5;j++)box(ink,[x-.066*w,y+.0059,z+(j-2)*.142*d],[w*(j===1?.462:.72),.004,d*(j===0?.092:.046)])
}
function engineElectrics(g,duct){
 const {piece,bk}=g
 if(!bk)ggSupply(g)
 else{
  const a=4.224,d=-2.507,h=7.814
  piece('battery','Battery and tray','electrics','charge','',{drawingRows:[1]})
  box(plastic,[a,h-.941,d],[2.229,1.707,1.546],.091)
  box(black,[a,h-1.732,d],[2.345,.106,1.714],.044)
  box(black,[a,h-.106,d],[2.257,.209,1.568],.052)
  for(const s of S){
   cyl(lead,[a+.861*s,h+.051,d+.493],.103,.113)
   tor(s<0?red:steel,[a+.861*s,h+.104,d+.493],.131,.035,'y')
   screw([a+.86*s,h+.079,d-.554])
  }
  box(red,[a-.857,h+.13,d+.48],[.483,.258,.384],.054)
  for(let j=0;j<6;j++)cyl(ink,[a-.79+j*.31,h,d+.109],.089,.021)
  decal(a+.62,h+.008,d-.287,.624,.413,yellow)
  decal(a-.406,h+.008,d-.421,.586,.271)
  bkBattery(g,a,d)
  const fx=6.093,fz=1.849,fy=7.714
  piece('relay','Engine bay fuse and relay box','electrics','fuel','Fuel pump relay shown by circuit location only.')
  box(black,[fx,fy-.416,fz],[1.378,.878,1.119],.15)
  box(plastic,[fx,fy,fz],[1.432,.224,1.214],.097)
  box(seal,[fx,fy+.098,fz],[1.295,.062,1.075],.03)
  bkFuse(fx,fy,fz)
  for(const s of S)box(black,[fx+.461*s,fy-.134,fz+.554],[.265,.259,.114],.028)
  const leadPath=[[a-.851,h+.126,d+.559],[a-.625,h+.095,d+.842],[a-.072,7.54,d+.934],[4.009,7.399,.04],[4.417,7.392,1.214],[fx-.626,7.221,fz]]
  duct(piece,'batteryLead','Battery positive feed','charge',leadPath,.064,'battery','relay',black,'electrics')
  bkSleeve(leadPath)
 }
 piece('alternator','Alternator and pulley','engine','charge','',{drawingRows:[2]})
 const cy=4.816,cz=-.137
 cyl(iron,[-3.641,cy,cz],.463,.393,'x',36)
 for(const x of [-3.749,-3.559]){
  cyl(copper,[x,cy,cz],.482,.181,'x',36)
  for(let j=0;j<23;j++){
   const t=tau*j/23
   box(alloy,[x,cy+.477*cos(t),cz+.477*sin(t)],[.222,.071,.071],.018,[t,.075,0])
  }
  for(const s of S)cyl(lead,[x+s*.094,cy,cz],.51,.044,'x',36)
 }
 piece('starter','Starter motor and solenoid','engine','starter','',{drawingRows:[1]})
 cyl(steel,[2.01,3.298,2.796],.302,1.09,'x',28)
 for(const s of S)cyl(alloy,[2.018+.512*s,3.298,2.796],.324,.152,'x',26)
 cyl(iron,[2.147,3.241,3.184],.164,.684,'x',24)
 cyl(copper,[2.505,3.241,3.184],.062,.071,'x',6)
}
function panels(g){
 const {piece,bk,color,F}=g
 const z=F-2.337,rear=bk?-3.624:-3.83
 piece('aprons','Upper aprons and strut towers','bay','spec',bk?
  'The reinforced cowl reaches both front strut mounts. Mazda USA 2007 press notes, page 4. The pressing profile and hardware are approximate.':
  'Front suspension mounting context. Tower profiles are illustrative.')
 const sx=bk?5.381:5.727,sz=bk?-.308:-.085
 for(const s of S){
  const center=[s*sx,7.952,sz]
  const shoulder=(a)=>.519*smooth((s*cos(a)+.8)/1.32)*smooth((sin(a)+1)/.853)
  const profile=[[.4,8.013],[.66,8.019],[.829,7.996],[.939,7.949],[1.066,7.823],[1.145,7.59],[1.19,7.093]]
  for(let i=1;i<profile.length;i++)grid(color,54,4,(u,v)=>{
   const [r,y]=profile[i].map((p,j)=>mix(profile[i-1][j],p,v))
   return [center[0]+r*cos(u*tau),y+shoulder(u*tau)*(7.958-Math.min(7.958,y))/.865,sz+r*sin(u*tau)]
  })
  tor(ink,center,.426,.065,'y')
  strutTop(bk,s,center[0],sz)
  // Turn the return inboard behind the combination lamp. Keep the
  // outboard flange short and the inner washer-filler seat in place.
  const apron=(u,v)=>{
   const x=6.965+.82*v-.778*u**6
   const inset=Math.max(0,(u-.68)/.32)**2*(.13+1.29*v)*(bk?smooth((x-6.652)/.257):1)
   return [s*x,7.733+.226*v-.983*u**3-.48*v**6,mix(rear,z-.94,u)-inset]
  }
  grid(color,56,16,apron)
  // Drawn wheelhouse pressing. The centre is open for the strut mount.
  const wheelHouse=(u,v)=>{
   const t=tau*u,dx=cos(t),dz=sin(t),r=Math.max(Math.abs(dx),Math.abs(dz))
   const X=mix(1.189*dx,(dx>0?7.11-sx:1.28)*dx/r,v),Z=mix(1.189*dz,1.291*dz/r,v)
   return [s*(sx+X),7.093+.196*v+.049*sin(v*pi)+.375*Math.max(0,dx)**4*v+shoulder(t)*(1-v*v),sz+Z]
  }
  grid(color,72,12,wheelHouse)
  grid(iron,72,6,(u,v)=>{const a=wheelHouse(u,1);a[1]-=.162*v;return a})
  const xr=sx-1.28
  for(const d of s<0?[-1,1]:[])grid(color,17,11,(u,v)=>{
   const x=mix(xr,7.086,u)
   return [s*x,7.289-.442*v+.173*sin(pi*u*v)+.31*u**4,sz+d*(1.291+v*(d<0?.192:.241))]
  })
  const back=s>0?5.532:5.862
  grid(color,13,17,(u,v)=>[s*mix(back,7.151,u),6.82+.578*u+.205*v+.057*sin(pi*u),mix(rear+(bk?.071:.141),sz-1.291,v)])
  grid(iron,9,14,(u,v)=>[s*(back-.082*sin(pi*u)),(bk?6.82:6.84)+.205*v-1.393*u,mix(rear+(bk?.071:.141),sz-1.291,v)])
  grid(iron,24,32,(u,v)=>{
    const d=mix(sz+1.291,z-2.204,v),a=Math.min(1,u*2)
    const x=mix(6.996-.058*v,s<0&&!bk?6.601:6.448,a*a*(3-2*a))
    const arch=3.431+Math.sqrt(Math.max(0,g.arch*g.arch-d*d))
    return [s*x,Math.max(arch,6.565+.035*cos(2*pi*v)-1.219*Math.max(0,2*u-1)),d]
  })
  // Raised return above the wheel and behind the fuse enclosure.
  grid(color,9,29,(u,v)=>[s*(6.996-.058*v),Math.max(3.431+Math.sqrt(Math.max(0,g.arch*g.arch-mix(sz+1.291,z-2.204,v)**2)),6.565+.035*cos(2*pi*v))+u*(1.021-.341*v),mix(sz+1.291,z-2.204,v)])
  for(let j=0;j<3;j++){
   const x=s*(s<0&&!bk?6.582:6.437),d=3.12+.342*j
   line(iron,[[x,6.366,d],[x,5.927,d+.03],[x,5.495,d+.095]],.019)
  }
  for(let j=0;j<4;j++){
   const x=s*(6.856-j*.263)
   line(color,[[x,7.137,sz-1.162],[x,7.231,sz-1.621],[x,7.236,rear+.346]],.041)
  }
  decal(s*6.448,7.332,sz-.891,.729,.479)
  for(let j=0;j<8;j++){
   const p=apron(.1+j*.106,.31)
   p[1]+=.024
   screw(p)
  }
 }
 piece('bulkhead','Bulkhead, cowl seal and engine loom','bay','wiring','Body boundary and main trunk only. Wire colours and pin locations are unverified.')
 if(bk)box(iron,[0,6.91,rear],[14.289,2.604,.146],.069)
 else ggFirewall(iron,ink,rear)
 box(seal,[0,8.196,rear+.039],[14.31,.239,.217],.114)
 // Acoustic shield, wiring saddles and ribbed scuttle return.
 if(bk)grid(ink,72,17,(u,v)=>[(u-.5)*13.81,5.803+2.15*v,rear+.079+.045*sin(20*pi*u)**2])
 if(bk)grid(black,60,9,(u,v)=>[(u-.5)*14.2,7.953+.112*v+.09*cos(pi*u),rear+.022+.316*v])
 else ggGrille()
 for(let i=0;i<108;i++){
  const x=i/108
  if(!bk&&atJet((x-.5)*14))continue
  box(plastic,[(x-.5)*14,8.062+.09*cos(x*pi),rear+.278],[.037,.077,.161],.018)
 }
 for(let i=0;i<10;i++)box(ink,[i*1.413-6.33,7.391+.147*cos(tau*i/9),rear+.25],[.161,.447,.14],.061)
 if(bk)for(const s of S){
  grid(ink,26,14,(u,v)=>[s*mix(1.509,5.991,u),5.69+1.001*v-.307*u,rear+.117+.026*sin(23*u)])
 }
 line(black,sample(23,t=>[t*13.928-6.964,7.352+.167*cos(tau*t),rear+.119]),.129,48)
 for(let i=0;i<19;i++)tor(plastic,[-6.758+i*.746,7.352+.167*cos(tau*i/18),rear+.119],.127,.021,'x',18)
 piece('upperPanel',bk?'Upper radiator duct and striker opening':'Upper radiator duct and bonnet latch','bay','bumper')
 grid(plastic,46,12,(u,v)=>{
  const x=2*u-1
  return [x*(bk?5.917:6.115),6.984+.066*cos(pi*v)+.039*x*x,z-.836+.99*v-.576*x**6]
 })
 box(black,[0,7.008,z-.431],[1.517,.131,.71],.057)
 box(ink,[0,7.081,z-.461],[.746,.057,.364],.028)
 line(lead,[[-.129,7.122,z-.425],[-.092,7.214,z-.43],[.117,7.192,z-.43],[.223,7.12,z-.431]],.032)
 for(let i=0;i<10;i++){
  const x=(i-4.5)*1.276
  if(Math.abs(x)<.87)continue
  cyl(black,[x,7.023,z-.461-.571*(x/6.12)**6],.093,.063)
 }
 decal(-2.447,7.055,z-.623,.954,.253)
 warningDecal(.996,7.057,z-.645)
 supportTrim(bk,z)
 piece('washer','Windscreen washer filler and reservoir','bay','washerTank',bk?'Tank without the optional level sensor. Front and rear pumps shown separately.':'Right front tank with pump and level sensor. The hose reaches both cowl nozzles. The branch shape, clip positions and mounting faces are estimates.',bk?{}:{drawingRows:[1,2,3,4]})
 const p=bk?[-6.395,6.769,z-1.582]:[-6.055,7.03,5.196]
 cyl(ivory,[p[0],bk?5.855:6.056,p[2]],.182,bk?1.81:1.964)
 box(ivory,[p[0],4.78,p[2]],[.86,1.304,.899],.269)
 cyl(yellow,p,.257,.093)
 box(yellow,[p[0]-.218,p[1],p[2]],[.246,.091,.237],.041)
 // Raised windscreen and spray pictogram on the filler lid.
 const spray=(x,a)=>[p[0]+x,p[1]+.047,p[2]+a]
 const emboss=mat(0xc59113,.12,.62)
 for(const d of [-.061,.101])line(emboss,sample(12,t=>spray((t-.5)*(d<0?.347:.235),d-.026*sin(pi*t))),.009,14)
 for(const s of S){
  rod(emboss,spray(s*.174,-.061),spray(s*.117,.101),.009,9)
  line(emboss,[spray(0,.063),spray(.049*s,-.077),spray(.137*s,-.131)],.009,16)
 }
 if(bk)return
 // 777497464, upper neck ear and lower tank foot. Landing areas are
 // reconstructed on the right wing return and the longitudinal member.
 box(ivory,[-6.406,6.632,5.196],[.691,.092,.238],.036)
 cyl(steel,[-6.712,6.679,5.196],.101,.046)
 cyl(chrome,[-6.712,6.721,5.196],.065,.082,'y',6)
 box(ivory,[-5.455,4.28,4.964],[.568,.144,.266],.047)
 box(ivory,[-5.252,4.119,4.964],[.106,.443,.266],.042)
 box(ivory,[-5.104,3.961,4.964],[.392,.097,.261],.038)
 screw([-5.044,4.038,4.964],.073)
 // Right front pump, intake grommet, two-terminal plug and delivery barb.
 cyl(seal,[-6.223,4.369,4.769],.115,.179,'z')
 cyl(black,[-6.223,4.564,4.624],.126,.538)
 cyl(plastic,[-6.223,4.395,4.624],.144,.159)
 box(ink,[-6.223,4.896,4.624],[.189,.226,.158],.03)
 for(const x of [-6.261,-6.185])cyl(lead,[x,5.012,4.624],.013,.059,'y',8)
 cyl(plastic,[-6.369,4.39,4.624],.045,.158,'x')
 // 776706245. The right-wing hose joins the cowl feed at pipe 2.
 const run=[[-6.428,4.39,4.624],[-6.487,4.39,4.624],[-6.513,4.528,4.622],[-6.352,5.482,4.641],[-6.326,6.502,4.614],[-6.324,6.927,3.606],[-6.445,7.008,2.107],[-6.464,7.615,1.321],[-6.452,8.168,.585],[-6.444,8.173,-.142],[-6.573,8.103,-1.086],[-6.528,7.891,-2.107],[-6.526,7.964,-3.182],[-6.526,8.013,-3.519]]
 line(seal,run,.034,202,false,12)
 cyl(black,[-6.526,8.013,-3.614],.069,.266,'z')
 cyl(ivory,[-6.526,8.013,-3.505],.075,.054,'z')
 ggWasherDetail()
}
export function gen1Bay(g,duct){
 engineElectrics(g,duct)
 if(!g.bk){ggBranches(g);ggEngineLoom(g);ggHVAC(g)}
 panels(g)
 hydraulics(g,duct)
 wheelLines(g)
}
