import {S,pi,tau,sin,cos,mix,sample,mat,alloy,chrome,steel,seal,black,plastic,ivory,part,box,cyl,rod,tor,line,ball,grid} from './kit.js'
const cast=mat(0x93979a,.56,.483),rim=mat(0xd6d6d6,.75,.229),inner=mat(0x545557,.53,.53),iron=mat(0x75655a,.63,.579),copper=mat(0xc89347,.75,.306),gold=mat(0xd19b51,.82,.341),zinc=mat(0x989c9f,.72,.34),shaft=mat(0x4c5054,.81,.39),jet=mat(0x101212,.07,.76)
let O=[1.63,4.367,3.612]
const xyz=(x,y,z)=>[O[0]+x,O[1]+y,O[2]+z]
const polar=(x,r,a)=>xyz(x,r*cos(a),r*sin(a))
function barrel(x0,x1,a,b,m=cast,n=68){
 grid(m,n,1,(u,v)=>polar(mix(x0,x1,v),mix(a,b,v),tau*u))
}
function stud(p,r=.044,length=.049,metal=steel){
 cyl(inner,p,r*1.28,.012,'x',20);cyl(metal,[p[0]+length*.48,p[1],p[2]],r,length,'x',6)
 cyl(black,[p[0]+length,p[1],p[2]],r*.426,.006,'x',6)
}
part('throttle')
barrel(-.316,.246,.447,.407)
barrel(.244,.416,.407,.409,zinc)
barrel(.416,.416,.409,.342,rim)
barrel(.416,.331,.342,.322,alloy)
barrel(.332,-.31,.322,.322,inner)
for(let x of [.368,.414,.201,-.167])tor(x===.414?chrome:cast,xyz(x,0,0),x<0?.438:.41,x<0?.031:.014,'x',62)
for(let s of S)for(let t of S){
 let u=.409*t+.025*s,v=.41*s
 rod(cast,xyz(-.224,u*.61,v*.66),xyz(-.224,u,v),.124,18)
 cyl(cast,xyz(-.211,u,v),.114,.191,'x')
 cyl(inner,xyz(-.103,u,v),.060,.042,'x')
 stud(xyz(-.08,u,v),.051,.051)
}
cyl(copper,xyz(.014,0,0),.319,.022,[0,.23,-pi/2],56)
tor(gold,xyz(.014,0,0),.307,.008,[0,pi/2+.23,0],61)
cyl(rim,xyz(.045,0,0),.038,.897,'y',18)
for(let s of S){
 stud(xyz(.083,.14*s,0),.029,.018,shaft)
 cyl(zinc,xyz(0,.423*s,0),.111,.165)
}
box(cast,xyz(-.037,-.47,-.076),[.597,.22,1.046],.089)
box(black,xyz(-.025,-.621,-.065),[.654,.215,1.166],.079)
box(plastic,xyz(.039,-.702,.124),[.506,.144,.556],.063)
cyl(cast,xyz(-.011,-.102,-.574),.195,.773,'y',33);cyl(zinc,xyz(-.011,.302,-.574),.182,.062)
for(let z of [-.537,-.233,.076,.372]){
 box(inner,xyz(.302,-.618,z),[.034,.123,.108],.012)
 box(zinc,xyz(.286,-.562,z),[.065,.121,.09],.018)
}
for(let s of S){
 rod(cast,xyz(.166,-.311,.181*s),xyz(.166,-.482,.365*s),.044,12)
 cyl(zinc,xyz(.183,-.393,.338*s),.06,.092,'y',16)
 cyl(steel,xyz(.183,-.341,.338*s),.042,.022,'y',6)
}
cyl(zinc,xyz(0,.504,0),.095,.018)
cyl(inner,xyz(0,.519,0),.049,.014,'y',6)
for(let i=0;i<8;i++)box(cast,xyz(-.011+.19*cos(tau*i/8),-.053,-.574+.19*sin(tau*i/8)),[.023,.637,.023],.008)

box(plastic,xyz(-.034,-.603,.619),[.357,.178,.226],.039)
for(let s of S){
 box(black,xyz(-.034,-.603+.077*s,.755),[.349,.024,.158],.009)
 box(black,xyz(-.034+.166*s,-.603,.755),[.022,.153,.158],.009)
}
box(seal,xyz(-.034,-.5,.696),[.136,.035,.167],.008)
box(jet,xyz(-.034,-.603,.731),[.311,.131,.017],.007)
for(let i=0;i<6;i++)cyl(gold,xyz(-.159+i*.05,-.59,.743),.01,.076,'z',6)
// Integrated TP sensor inside the actuator cover. The sensing element
// is represented schematically, not as a separate service replacement.
part('tpSensor','Throttle position sensor','Integrated into the throttle body. Sensor internals are schematic.')
cyl(shaft,xyz(.045,-.541,0),.164,.114,'y',36)
cyl(copper,xyz(.045,-.594,0),.119,.019,'y',36)
tor(gold,xyz(.045,-.607,0),.095,.011,'y')
for(const s of S)rod(gold,xyz(.045+.056*s,-.601,.05),xyz(.045+.056*s,-.601,.539),.012)
O=[.038,4.806,-2.466]
part('turbo')
function snail(x,r,m,dir){
 let pt=(a,b)=>{let t=a*tau,d=mix(.127,.333,a**.834);return polar(x+d*cos(b*tau),r*.84+.113*a+d*sin(b*tau),dir*t)}
 grid(m,96,26,pt)
 for(let a of [.417,.765])line(m,sample(27,t=>pt(a,t)),.019,32)
}
snail(-.098,.647,cast,-1)
snail(-1.262,.573,iron,1)
for(let s of S){
 let x=s===1?-.076:-1.209
 cyl(s>0?cast:iron,xyz(x,0,0),.623,.354,'x',62)
 tor(zinc,xyz(x+.176*s,0,0),.531,.037,'x',63)
 for(let i=0;i<7;i++)stud(polar(x+.208,.517,tau*i/7),.047,.052)
}
barrel(.07,.332,.487,.395,cast);barrel(.332,.603,.395,.396,cast)
barrel(.606,.606,.396,.331,rim)
barrel(.606,.233,.332,.291,inner);barrel(.233,.152,.291,.271,shaft)
for(let x of [.353,.565,.601])tor(x===.601?rim:cast,xyz(x,0,0),.391,.023,'x',69)
cyl(jet,xyz(.136,0,0),.322,.028,'x',63)
for(let k=0;k<12;k++){
 let a=tau*k/12
 const imp=(u,v)=>polar(.178+(.231-.09*(k%2))*(1-u)+.087*v,.071+.214*u,a+u*.546+.315*v)
 grid(k%2?alloy:rim,14,6,imp)
 line(rim,sample(14,u=>imp(u,1)),.009,15,false,5)
}
cyl(zinc,xyz(.307,0,0),.071,.368,'x',21)
stud(xyz(.491,0,0),.062,.055,rim)
// Tangent exit of the compressor volute and a recessed port with a rolled lip.
grid(cast,64,24,(u,v)=>{
 const w=Math.min(v*1.46,1),q=w*w*(3-2*w),r=mix(.333,.297,q)
 return xyz(mix(-.098,-.044,q)+r*cos(tau*u),mix(.65648,.739,q)+r*sin(tau*u),.001-1.227*v)
})
for(let z of [-.996,-1.176])tor(zinc,xyz(-.044,.739,z),.302,.028,'z',60,12)
const outlet=(a,b,r0,r1,m)=>grid(m,64,1,(u,v)=>{
 const r=mix(r0,r1,v)
 return xyz(-.044+r*cos(tau*u),.739+r*sin(tau*u),mix(a,b,v))
})
outlet(-1.226,-1.226,.297,.25,rim)
outlet(-1.226,-1.193,.25,.239,zinc)
outlet(-1.193,-.81,.239,.236,inner)
cyl(jet,xyz(-.044,.739,-.811),.238,.011,'z',64)
box(cast,xyz(-.032,.328,-.866),[.218,.455,.254],.061)
cyl(zinc,xyz(-.034,.135,-.865),.116,.225,'x');cyl(black,xyz(.082,.135,-.865),.055,.016,'x')
for(let i=0;i<3;i++)cyl(shaft,xyz(-.362-.221*i,0,0),.394,.264,'x')
for(let x of [-.316,-.751,-.966])tor(alloy,xyz(x,0,0),.405,.058,'x')
cyl(iron,xyz(-1.592,0,0),.418,.358,'x')
box(iron,xyz(-1.799,0,0),[.119,.919,.983],.059)
cyl(jet,xyz(-1.864,0,0),.321,.036,'x')
tor(steel,xyz(-1.873,0,0),.344,.031,'x')
for(let s of S)for(let t of S)cyl(black,xyz(-1.865,.366*s,.372*t),.052,.019,'x',14)
rod(iron,xyz(-1.205,.444,.21),xyz(-1.213,.606,.787),.316,26)
box(iron,xyz(-1.204,.619,.808),[.913,.864,.147],.06)
cyl(inner,xyz(-1.204,.619,.891),.263,.035,'z',29)
for(let i of S)for(let t of S)cyl(black,xyz(-1.205+.331*i,.622+t*.307,.885),.055,.022,'z',13)
cyl(zinc,xyz(-.613,.414,.019),.109,.311,'y',6)
part('actuator','Wastegate actuator · Wastegate','Diaphragm and rod, operate the exhaust bypass. Separate from the control solenoid.')
cyl(zinc,xyz(-.171,-.622,-.581),.301,.495,'x',42)
ball(alloy,xyz(.06,-.622,-.581),[.143,.299,.298])
tor(rim,xyz(.023,-.622,-.581),.307,.037,'x',40)
cyl(steel,xyz(.186,-.622,-.58),.114,.139,'x')
rod(zinc,xyz(-.371,-.622,-.581),xyz(-1.203,-.622,-.581),.044,13)
cyl(brass(),xyz(-1.069,-.622,-.581),.073,.195,'x',6)
rod(iron,xyz(-1.192,-.623,-.581),xyz(-1.206,-.387,-.281),.061)
rod(steel,xyz(-.234,-.552,-.51),xyz(-.254,-.201,-.323),.09)
line(seal,[xyz(.202,-.618,-.581),xyz(.358,-.674,-.606),xyz(.286,-1.034,-.19),xyz(.097,-.973,.345),xyz(-.018,-.739,.595)],.055,49,false,14)
rod(zinc,xyz(-.018,-.739,.595),xyz(-.042,-.517,.461),.050,19)
rod(copper,xyz(-.018,-.746,.593),xyz(-.037,-.644,.54),.075,6)
rod(steel,xyz(-.011,-.749,.591),xyz(-.003,-.79,.561),.068,15)
cyl(zinc,xyz(.238,-.62,-.584),.078,.055,'x',21)

function brass(){return copper}

