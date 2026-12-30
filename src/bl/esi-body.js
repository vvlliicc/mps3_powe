// Mazda 3 BL 5HB, LHD. The ESI exploded views identify the parts and
// orientation. These are local fits to skin.js and the bodyshop surfaces.
// Dimensions, fastener profiles, counts and offsets are illustrative.
import {item} from './esi-item.js'
import {parts,S,tau,sin,cos,mix,sample,black,seal,seam,piano,alloy,chrome,steel,
        rubber,plastic,paint,ivory,red,amber,box,ball,cyl,rod,tor,line,grid,belt} from './kit.js'
const offset=([x,y,z],dx=0,dy=0,dz=0)=>[x+dx,y+dy,z+dz]
const between=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
const figure=(fig,layer='body')=>(n,id,name,desc)=>item(id,name,desc,layer,fig+':'+n)
const front=figure('am3zzw00008337'),rear=figure('am3uuw00005464'),door=figure('am3zzw00010331')
const exterior=figure('am3zzw00011637'),inside=figure('am3zzw00010320','cabin')
// Head origin lies on the inner face. The shank points in the direction
// of assembly, leaving the drive recess on the accessible side.
function fixing(p,d,length,clip=false){
 const at=t=>offset(p,...d.map(x=>x*t)),m=clip?black:steel
 rod(m,at(-.021),at(length),clip?.042:.027,14,clip?.035:.023)
 rod(m,at(-.026),at(.004),clip?.093:.071,18)
 rod(clip?plastic:alloy,at(-.049),at(-.021),clip?.056:.053,clip?18:12)
 if(clip)rod(black,at(-.054),at(-.046),.029,15)
 else for(let i=0;i<3;i++)if(!d[i]){
  const inc=[0,0,0];inc[i]=.031
  rod(seam,offset(at(-.05),...inc),offset(at(-.05),...inc.map(v=>-v)),.007,6)
 }
}

// id091000800400, MPS Type. A is on the guard, B is a vertical
// push pin. D and E belong to separate layers behind the front mesh.
const bow=x=>.025*x*x
front(5,'bumperAirGuide','Front bumper intake air guide','Upper crosspiece, side channels and centre ring behind the MPS fascia. The duct depth follows the modeled bumper.')
function guide(x,t,h=0){
 return [x,7.196+.071*t-.022*bow(x)+h,mix(7.18,8.404,t)-bow(x)]
}
for(const h of [0,.056])grid(plastic,58,4,(u,t)=>guide((u*2-1)*4.27,t,h))
for(const t of [0,1])grid(black,58,1,(u,h)=>guide((u*2-1)*4.27,t,h*.056))
for(const s of S)grid(black,4,1,(t,h)=>guide(s*4.27,t,h*.056))
for(let x of [-3.97,-2.5,-.92,.92,2.5,3.97])rod(black,guide(x,.025,.055),guide(x,.975,.055),.023)
tor(plastic,[0,6.457,8.771],.735,.075,[-.528,0,0],44)
for(const s of S){
 const face=(u,t)=>[s*(.535+3.518*u),5.59+.074*u+1.63*t,9.343-.948*t-bow(.535+3.518*u)]
 for(const k of [0,1]){
  grid(plastic,30,2,(u,v)=>face(u,k?.863+.137*v:.111*v))
  grid(black,2,16,(v,t)=>face(k?.943+.057*v:.058*v,t))
 }
 grid(black,2,16,(u,v)=>face(.734+.05*u-.13*v,v))
 grid(plastic,30,5,(u,v)=>offset(face(u,0),0,-.04*v,.173*v))
 grid(black,30,5,(u,v)=>offset(face(u,1),0,0,-.715*v))
 // Port for the guard and two underside bosses, tied to the crosspiece.
 box(plastic,[s*.76,7.255,7.333],[.376,.391,.192],.027)
 box(black,[s*1.77,7.116,7.269],[.27,.246,.203],.023)
 rod(black,[s*.54,5.679,9.276],[s*.22,5.839,9.118],.087)
 rod(black,[s*.272,7.019,8.422],guide(s*.272,.966),.059)
}
front(2,'bumperGuard','Guard cover · MPS','Stepped centre guard above the inlet guide with return tabs and a raised bridge.')
for(const s of S){
 box(plastic,[s*.869,7.366,7.456],[.78,.106,.528],.049)
 box(black,[s*.755,7.312,7.164],[.481,.305,.078],.028)
 box(black,[s*.512,7.418,7.458],[.074,.175,.482],.025)
}
box(plastic,[0,7.461,7.46],[1.088,.087,.469],.038)
for(let x of [-.325,0,.325])box(black,[x,7.504,7.46],[.047,.046,.381],.018)
front(1,'guardScrewA','Guard screws A · MPS','Rear-facing screw heads clamp the guard tabs to the inlet guide.')
for(const s of S)fixing([s*.755,7.302,7.125],[0,0,1],.213)
front(3,'bumperClipB','Fascia fasteners B · MPS','Vertical push pins on the top return beneath the leading edge of the hood.')
for(const s of S){
 const p=guide(s*3.42,.96,.064)
 box(black,offset(p,0,-.028,.075),[.247,.054,.228],.023,[0,s*.169,0])
 fixing(p,[0,-1,0],.176,true)
}
front(4,'guideScrewC','Air guide screws C · MPS','Underside screw pair at the upper guide bosses.')
for(const s of S)fixing([s*1.77,7.097,7.166],[0,0,1],.181)
front(7,'bumperSealPlate','Front seal plates · MPS','Paired side baffles connect the rear mesh to the edges of the intake air guide.')
for(const s of S){
 const edge=(u,t)=>[s*(3.76+.724*u+.191*(1-t)),5.312+1.576*t,8.984-.798*t-.242*u]
 grid(seal,10,14,edge)
 for(let k of [0,1]){
  belt(rubber,u=>edge(u,k),u=>offset(edge(u,k),0,0,-.248),10)
  line(black,[edge(k,0),edge(k,.5),edge(k,1)],.037)
 }
 for(let i=1;i<5;i++)rod(black,edge(i/5,1),offset(edge(i/5,1),0,0,-.24),.019)
 cyl(black,[s*3.989,6.454,8.366],.133,.333,'z')
 box(black,[s*4.239,5.379,8.968],[.332,.184,.31],.045)
}
front(6,'sealPlateScrewD','Seal plate screws D · MPS','Fasteners enter the outer air guide uprights through the side plates.')
for(const s of S)fixing([s*3.989,6.454,8.198],[0,0,1],.276)
front(8,'rearMeshScrewE','Rear grille screws E · MPS','Two retaining points per side behind the upper corners of the grille. Mesh thickness is estimated.')
for(const s of S)for(let x of [2.392,4.239]){
 const z=9.604-bow(x)
 cyl(black,[s*x,5.377,z-.104],.112,.272,'z')
 fixing([s*x,5.377,z-.243],[0,0,1],.25)
}
front(10,'airdamScrewF','Airdam skirt screws F · MPS','Inner retaining bosses on the lower lip, separate from the front grille clips.')
for(const s of S){
 cyl(black,[s*1.704,1.61,9.21],.109,.205,'z')
 fixing([s*1.704,1.61,9.105],[0,0,1],.18)
}
front(12,'frontMeshClipG','Front grille fasteners G · MPS','Paired push retainers through the rear face of the upper grille surround.')
for(const s of S){
 cyl(black,[s*3.265,5.486,9.24],.123,.239,'z')
 fixing([s*3.265,5.486,9.118],[0,0,1],.237,true)
}

// id091000800800. Screw B enters the reflector from behind the
// valance. The second locator on the existing reflector stays a stud.
const cheek=(s,t)=>[s*(8.369-.056*t-.076*t*t),6.822+.136*t,-31.489-1.438*t]
rear(2,'rearCornerBracket','Rear bumper side brackets','Curved side retainers on the inner faces of the rear bumper, with molded returns.')
for(const s of S){
 const lip=t=>offset(cheek(s,t),-s*.221,.181)
 belt(black,t=>offset(cheek(s,t),0,-.143),t=>offset(cheek(s,t),0,.181),18)
 belt(plastic,t=>offset(cheek(s,t),0,.181),lip,18)
 for(let t of [.06,.37,.67,.94])rod(black,cheek(s,t),lip(t),.038)
 for(let t of [.215,.819])cyl(black,offset(cheek(s,t),-s*.042),.117,.142,'x')
}
rear(1,'rearCornerClipA','Rear bumper fasteners A','Two side-facing push retainers on each rear bumper bracket.')
for(const s of S)for(let t of [.215,.819])fixing(offset(cheek(s,t),-s*.116),[s,0,0],.105,true)
rear(3,'reflectorScrewB','Reflector screws B','Rear bumper reflector retaining screws at the inner studs, one per side.')
for(const s of S)fixing([s*4.463,3.785,-35.095],[0,0,-1],.184)

// id091100520000 and door module views am3zzw00010332 / am3uuw00008146.
// The regulator cases already live in the door groups in wiring.js.
// Mold the carriers behind their three stand-offs and keep the cable
// connectors accessible on the passenger compartment side.
for(const back of [false,true]){
 const k=back?'rear':'front',label=back?'Rear':'Front'
 const base=back?8.074:8.121,cy=back?6.242:6.04,cz=back?-19.987:-10.56
 const near=back?-16.374:-5.553,far=back?-22.718:-14.336
 door(back?8:2,k+'DoorCarrier',label+' door module panels',label+' inner carriers with a perimeter seal, stamped ribs, a speaker seat and regulator mounts. Motor cases are part of the door groups.')
 for(const s of S){
  const x=s*base,pt=(z,y,o=0)=>[x+s*o,y,z]
  const edge=(u,v,d=0)=>pt(mix(near-.19*(1-v),far+(back?2.126:1.172)*(1-v)**1.67,u),
   mix(3.328+.529*(u**6+(1-u)**6),8.69-.604*(u**6+(1-u)**6)+.45*u,v),d)
  for(const d of [0,.049])grid(plastic,24,14,(u,v)=>edge(u,v,d))
  for(const t of [0,1]){
   for(const side of [u=>edge(u,t),v=>edge(t,v)]){
    line(seal,sample(19,side),.068,24)
    for(let n of [.104,.516,.901])fixing(offset(side(n),-s*.074),[s,0,0],.147)
   }
  }
  const z=back?-17.526:-7.044,y=back?4.392:4.718
  cyl(black,pt(z,y,-.037),1.039,.112,'x',36)
  tor(rubber,pt(z,y,-.108),.928,.072,'x',40)
  cyl(seam,pt(z,y,-.099),.861,.031,'x',32)
  for(let j=0;j<12;j++){
   const angle=j*tau/12
   rod(plastic,pt(z,y,-.123),pt(z+.915*cos(angle),y+.915*sin(angle),-.123),.028)
  }
  cyl(plastic,pt(z,y,-.127),.262,.056,'x')
  const rib=(...points)=>line(black,points.map(([a,b])=>pt(a,b,-.02)),.057,24)
  rib([near-.104,6.674],[near-.439,7.987],[cz+.417,8.373],[far+.645,8.213],[far+.638,7.28],[cz-.502,6.618])
  rib([near-.441,6.236],[z-.689,5.942],[z-1.229,5.297],[z-1.368,3.592])
  rib([z-1.282,4.199],[cz,3.874],[cz-.778,4.323],[cz-.328,5.396])
  rib([cz-.308,6.257],[cz-1.035,7.271],[cz-1.31,8.315])
  for(let i=0;i<3;i++){
   const a=tau*i/3
   cyl(steel,pt(cz+.325*sin(a),cy+.325*cos(a),-.013),.113,.108,'x',12)
  }
  // Short webs from the perimeter to the door return inside the skin.
  for(let z of back?[-16.613,-21.172]:[-5.923,-13.891])
   rod(seal,pt(z,7.132),[s*(back?8.46:z<-10?8.49:8.556),7.132,z],.086)
 }
 door(back?4:7,k+'Hinge',label+' door hinges',label+' upper and lower hinge leaves with offset pins. The doors are shown shut. The hinge axis and flange shapes are estimated.')
 for(const s of S)for(const high of [false,true]){
  const y=high?7.65:3.65,z=back?(high?-15.328:-15.161):(high?-5.132:-5.075)
  const mount=back?(high?8.082:7.987):(high?7.856:7.892)
  const outer=back?(high?8.467:8.318):(high?8.596:8.483)
  const x=mix(mount,outer,.483),mid=[s*x,y,z]
  box(paint,[s*mount,y,z+.117],[.088,.688,.441],.028)
  box(paint,[s*outer,y,z-.334],[.085,.636,.563],.031)
  for(let h of S){
   rod(paint,[s*mount,y+h*.197,z+.139],offset(mid,0,h*.197),.081)
   cyl(steel,offset(mid,0,h*.233),.101,.124)
   cyl(alloy,[s*(mount+.043),y+h*.245,z+.238],.071,.095,'x',6)
   cyl(steel,[s*(outer-.06),y+h*.191,z-.464],.075,.09,'x',6)
  }
  rod(paint,[s*outer,y,z-.19],mid,.129)
  cyl(paint,mid,.12,.322)
  cyl(alloy,mid,.066,.635)
 }
 door(back?3:6,k+'Check',label+' door check straps',label+' pivot brackets and sliding check arms between the upper and lower hinges. Closed position only.')
 for(const s of S){
  const z=back?-15.223:-4.992,x=back?8.198:8.177,y=5.168
  const mount=back?8.046:7.914
  box(paint,[s*mount,y,z+.111],[.104,.365,.447],.037)
  rod(steel,[s*mount,y,z+.16],[s*x,y,z],.109)
  cyl(alloy,[s*x,y,z],.076,.348,'y',12)
  box(steel,[s*x,y,z-.613],[.177,.103,1.344],.042)
  box(black,[s*x,y,z-.791],[.263,.371,.408],.049)
  for(const h of S)cyl(alloy,[s*x,y+h*.157,z-.572],.064,.119,'z',6)
 }
}
door(5,'frontDoorPad','Front door pads','Lower rear pads behind the module panels with a round attachment boss, following am3zzw00010334.')
for(const s of S){
 box(rubber,[s*8.286,4.972,-12.925],[.223,1.064,1.52],.106)
 cyl(seal,[s*8.296,4.798,-12.253],.302,.26,'x',26)
 cyl(steel,[s*8.183,4.798,-12.253],.121,.128,'x',14)
 for(let j=0;j<4;j++)box(seal,[s*8.201,4.994,-13.536+j*.297],[.101,.742,.104],.041)
}

door(10,'hatchStay','Liftgate stays · 5HB','Pair of gas springs between the opening flanges and liftgate returns. The stroke and mounting points depict the closed hatch.')
for(const s of S){
 const base=[s*6.048,9.425,-31.928],tip=[s*5.08,12.884,-29.842]
 const p=t=>between(base,tip,t)
 rod(chrome,base,p(.497),.046,14)
 rod(black,p(.373),p(.929),.106,18)
 for(let t of [.385,.903])rod(steel,p(t),p(t+.025),.115,16)
 rod(seal,p(.904),tip,.068,14)
 for(let t of [0,1]){
  const end=t?[s*5.21,13.271,-29.839]:[s*6.429,9.425,-31.913]
  rod(steel,p(t),end,.065)
  ball(black,p(t),[.143,.141,.142],undefined,14)
  cyl(alloy,end,.1,.109,'x',6)
 }
}
door(11,'hatchHinge','Liftgate hinges · 5HB','Roof header brackets and pivot barrels at the head of the hatch, following am3uuw00008116.')
for(const s of S){
 const x=s*3.852,p=[x,13.41,-29.666]
 box(paint,[x,13.313,-29.493],[.689,.122,.525],.041,[.289,0,0])
 for(let h of S){
  rod(paint,[x+h*.227,13.291,-29.492],offset(p,h*.227),.103)
  cyl(steel,offset(p,h*.228),.119,.152,'x')
  cyl(alloy,[x+h*.224,13.216,-29.391],.075,.158,'y',6)
 }
 cyl(alloy,p,.065,.677,'x',14)
 cyl(paint,p,.129,.314,'x')
 rod(paint,p,[x,13.663,-29.675],.122)
 box(paint,[x,13.669,-29.675],[.412,.085,.142],.031,[.245,0,0])
}

// id091800800100, 5HB exterior and interior layouts. Equipment of the
// represented VIN is unknown. Keep the manual leveling alternative
// separate from the automatic system and use the LHD column layout.
exterior(1,'autoLightSensor','Automatic light sensor','Auto light and wiper option. The optical pad shares the rain sensor housing above the rear-view mirror shoe.')
const rake=[-.369,0,0]
box(black,[0,13.126,-9.412],[.713,.248,.732],.104,rake)
cyl(piano,[0,13.242,-9.366],.268,.068,rake,32)
for(const x of [-.102,.102])cyl(chrome,[x,13.271,-9.355],.068,.022,rake,16)
box(plastic,[0,13.191,-9.786],[.378,.172,.211],.029,rake)

exterior(6,'hidBallast','Discharge headlight control modules','HID option. Finned ballast cases under each headlight, three mounting ears and connector A from am3uuw00007846. Internal wiring is omitted.')
for(const s of S){
 const x=s*6.834,z=6.935
 box(alloy,[x,6.184,z],[.921,.274,.889],.118)
 cyl(steel,[x,6.343,z],.371,.176,'y',28)
 tor(seal,[x,6.367,z],.352,.034,'y',30)
 for(let i=-4;i<=4;i++)box(steel,[x+.087*i,6.049,z],[.037,.071,.742-.012*i*i],.016)
 for(let a of [.354,2.458,4.512]){
  const p=[x+s*.531*cos(a),6.239,z+.524*sin(a)]
  rod(alloy,[x,6.21,z],p,.119,12)
  cyl(steel,p,.056,.246,'y',6)
 }
 box(black,[x-s*.51,6.189,z],[.267,.18,.314],.043)
 box(plastic,[x-s*.613,6.189,z],[.136,.14,.256],.024)
}
exterior(8,'numberPlateLights','License plate lamps · 5HB','Two downward-facing lenses, hooks and bulb sockets above the plate recess in the rear bumper.')
for(const s of S){
 const x=s*1.199
 box(black,[x,4.318,-35.55],[.762,.146,.388],.049)
 box(ivory,[x,4.253,-35.623],[.585,.053,.232],.023)
 for(let i=-4;i<=4;i++)box(alloy,[x+i*.057,4.227,-35.621],[.011,.009,.18])
 for(let d of S)box(steel,[x+d*.315,4.343,-35.415],[.043,.152,.162],.016)
 cyl(plastic,[x,4.343,-35.354],.118,.241,'z',14)
}
exterior(11,'rearLevelLink','Headlight auto-leveling sensor','Automatic leveling option. Rotary sensor, arm and ball-ended link near the rear spring, following am3zzw00011641. Link angle and brackets are estimates.')
box(steel,[-4.718,2.949,-26.982],[.239,.817,.707],.055)
box(black,[-4.887,3.108,-26.97],[.258,.484,.621],.093)
box(plastic,[-4.872,3.113,-26.584],[.162,.231,.243],.037)
cyl(alloy,[-5.043,3.108,-27.076],.161,.19,'x',20)
const lever=[-5.212,3.146,-27.454],link=[-5.264,2.439,-27.182]
rod(steel,[-5.118,3.108,-27.076],lever,.072)
rod(alloy,lever,link,.042,12)
for(const p of [lever,link]){
 ball(black,p,[.103,.105,.103],undefined,13)
 cyl(steel,p,.06,.266,'x',6)
}

inside(1,'levelWheel','Manual headlamp level switch · alternative','Thumbwheel below the outer driver vent on vehicles with manual leveling. An alternative to the automatic system.')
parts.levelWheel.alternative=true
box(black,[6.964,6.635,-8.041],[.434,.584,.226],.062)
cyl(plastic,[6.964,6.639,-8.09],.199,.201,'x',24)
for(let n=-3;n<=3;n++)box(alloy,[6.964,6.639+.198*sin(n*.314),-8.09-.198*cos(n*.314)],[.17,.019,.018])
inside(2,'adaptiveOff','AFS OFF switch','Adaptive lighting option. Push switch and indicator below the driver-side outer vent.')
box(black,[6.395,6.642,-8.058],[.681,.439,.188],.044)
box(plastic,[6.395,6.642,-8.167],[.569,.323,.073],.035)
box(amber,[6.395,6.739,-8.206],[.207,.025,.013])
tor(ivory,[6.324,6.617,-8.206],.062,.013,'z',16,5)
for(let i=-1;i<=1;i++)rod(ivory,[6.421,6.609+i*.037,-8.206],[6.501,6.609+i*.037,-8.206],.009,5)
inside(3,'roofDome','Interior dome lamp','Centre cabin lamp under the roof bow with lens, latch recess and slide switch.')
box(black,[0,14.054,-17.792],[1.372,.223,.853],.106)
box(ivory,[0,13.935,-17.792],[1.216,.114,.669],.055)
box(steel,[0,13.876,-18.008],[.32,.051,.121],.022)
box(black,[.061,13.846,-18.008],[.126,.032,.101],.015)
for(let i=-5;i<=5;i++)box(alloy,[i*.089,13.877,-17.698],[.012,.01,.297])
// id091800819300 shows two separate locations under indirect illumination.
inside(4,'windowAccent','Window switch indirect lights','Optional inserts at the front power window switch pulls. The door trim recesses are schematic.')
for(const s of S){
 box(black,[s*7.924,7.094,-8.967],[.41,.319,1.693],.118)
 box(plastic,[s*7.796,7.243,-8.942],[.331,.088,1.342],.042)
 for(let j=0;j<4;j++)box(seal,[s*7.796,7.299,-9.396+j*.276],[.242,.094,.184],.04)
 box(ivory,[s*7.679,7.238,-8.364],[.082,.055,.137],.021)
}
inside(4,'consoleAccent','Console indirect light','Small downward-facing emitter at the front reading lamp, following am3uuw00004440.')
box(black,[-.371,13.253,-11.857],[.373,.083,.145],.037)
cyl(ivory,[-.371,13.209,-11.857],.049,.022,'y',14)
inside(5,'vanityLights','Vanity mirror lamps','Illuminated mirror inserts in both lowered sun visors. Pivot and visor outlines are estimated.')
for(const s of S){
 const x=s*3.641
 box(plastic,[x,12.684,-12.922],[3.77,1.413,.133],.064)
 rod(steel,[x-s*1.59,13.338,-12.909],[x+s*1.527,13.338,-12.909],.065)
 for(let i of S){
  const pin=x+s*i*1.432
  rod(black,[pin,13.338,-12.909],[pin,13.792,-12.57],.062)
  cyl(plastic,[pin,13.621,-12.688],.117,.116)
 }
 box(black,[x,12.665,-13.007],[1.916,.92,.084],.037)
 box(chrome,[x,12.665,-13.056],[1.331,.712,.028],.013)
 for(let t of S)box(ivory,[x+t*.816,12.662,-13.067],[.151,.697,.057],.027)
}
inside(7,'hazardButton','Hazard warning switch','Centre switch between the instrument panel vents with a triangular lens.')
box(piano,[0,7.506,-8.218],[.738,.61,.273],.115)
line(red,[[0,7.68,-8.367],[.204,7.362,-8.367],[-.204,7.362,-8.367]],.036,18,true)
inside(8,'keyLamp','Ignition key illumination','Illuminated cylinder ring on the keyed steering column where equipped. Keyless start uses different hardware.')
parts.keyLamp.alternative=true
// Fit the cylinder into the side of the ignition housing above the
// wiper stalk. All rings share the same axis.
const barrel=x=>[x,7.374,-8.801]
cyl(black,barrel(2.891),.133,.217,'x')
cyl(steel,barrel(2.783),.103,.045,'x')
tor(ivory,barrel(2.767),.12,.018,'x',28)
tor(black,barrel(2.778),.146,.012,'x',32)
box(seam,barrel(2.757),[.015,.193,.032])
inside(9,'adaptiveModule','AFS control module','Adaptive lighting control box under the passenger dash. The automatic leveling version uses the same illustrated location in am3uuw00007852.')
box(steel,[-3.082,6.038,-7.604],[1.018,.122,.811],.057)
box(black,[-3.082,5.806,-7.604],[.847,.437,.721],.088)
for(let i of S){
 cyl(alloy,[-3.082+i*.441,5.984,-7.59],.075,.116,'y',6)
 box(plastic,[-3.082+i*.191,5.79,-7.974],[.345,.231,.248],.032)
}
inside(10,'gloveLamp','Glove compartment lamp','Passenger-side lamp and recessed socket on the underside of the glove compartment lip.')
box(black,[-5.294,6.033,-7.592],[.599,.154,.385],.064)
box(ivory,[-5.294,5.937,-7.592],[.434,.073,.227],.034)

// Clock spring carrier and switch stack follow the existing column,
// with a through bore for the shaft. LHD light stalk on the left.
const shaft=t=>between([2.95,3.398,-2.21],[3.73,7.52,-9.31],t)
const ring=(at,r,w,m)=>tor(m,shaft(at),r,w,[.118,-.11,0],32,8)
inside(13,'columnSwitch','Combination switch','Column switch carrier, right wiper stalk and lower connector. Left lighting stalk is a separate selection.')
ring(.909,.238,.093,black)
for(let s of S){
 box(plastic,offset(shaft(.917),s*.392,-.171,.029),[.36,.214,.258],.065)
 box(black,offset(shaft(.917),s*.25,-.279,.025),[.335,.148,.155],.048)
}
const stalk=s=>{
 const p=(t,y=0)=>offset(shaft(.917),s*(.516+1.264*t),-.164+t*.214+y,.027-.022*t)
 rod(black,p(0),p(.701),.091,15,.118)
 rod(plastic,p(.553),p(1),.155,18,.175)
 for(let t of [.611,.83,.886,.941])rod(t<.7?alloy:black,p(t),p(t+.021),.176,18)
 ball(black,p(1),[.091,.171,.17],undefined,14)
}
stalk(-1)
inside(11,'lightStalk','Lighting and turn signal switch','Left-side light stalk with rotating collars at the combination switch. The ESI also shows a right-side alternative.')
stalk(1)
inside(12,'anglePickup','Steering angle sensor','Annular steering angle pickup and lower connection case beneath the clock spring, following am3uuw00004496.')
ring(.922,.237,.054,steel)
ring(.925,.232,.046,black)
box(black,offset(shaft(.921),-.025,-.226,.047),[.441,.121,.103],.047,[.522,0,0])
box(plastic,offset(shaft(.921),-.171,-.257,.038),[.147,.121,.106],.037)
inside(15,'cargoLight','Cargo compartment light · 5HB','Side trim lamp below the rear shelf rail. This is the five-door installation from am3uuw00003173.')
box(black,[-6.881,8.859,-28.945],[.212,.582,1.024],.093)
box(ivory,[-6.756,8.859,-28.876],[.086,.463,.744],.041)
box(plastic,[-6.741,8.859,-29.33],[.089,.214,.125],.032)
for(let i=-3;i<=3;i++)box(alloy,[-6.711,8.859,-28.876+.079*i],[.012,.362,.013])
