import {S,pi,tau,sin,cos,sample,mix,mat,paint,black,plastic,alloy,steel,red,amber,ivory,blue,chrome,seal,parts,part,box,cyl,rod,tor,line,ball,grid,belt} from './kit.js'
const pressing=mat(0x868d99,.57,.41),grey=mat(0x585e69,.5,.38), zinc=mat(0xb9c3cf,.71,.4), primer=mat(0x676c75,.36,.45),stain=mat(0x7c5941,.67,.5),cool=mat(0x19191a,.078,.53),rub=mat(0x1a1a1d,.12,.66),warm=mat(0x989895,.51,.42)
const frame=(id,n)=>part(id,n,'Shape, holes and mounts are approximate. Use the shop manual for repairs BL.','chassis')
function head(x,y,z,r=.088,m=zinc,axis='y'){
 let p=[x,y,z];cyl(steel,p,r*1.456,.037,axis,14)
 cyl(m,[x,y+(axis==='y'?.039:0),z+(axis==='z'?.039:0)],r,.082,axis,6)
}
frame('tieFront','Radiator panel')
for(let s of S){
 let x=s*4.964
 box(black,[x,4.292,6.825],[.43,4.236,.386],.107)
 box(grey,[s*4.874,6.336,6.211],[1.139,.191,1.617],.084)
 for(let i of [-1,1])head(x+i*.33,6.434,6.326)
 rod(black,[s*.226,6.436,6.758],[s*4.671,3.197,6.82],.102)
 box(black,[s*4.248,2.171,6.737],[1.737,.264,.781],.098)
 for(let i=0;i<6;i++)cyl(seal,[s*(1.183+.616*i),6.596,6.195],.079,.042)
}
box(black,[0,2.031,6.66],[10.678,.394,.577],.116)
box(zinc,[0,5.964,6.896],[1.325,.989,.18],.063)
box(black,[0,6.027,7.02],[.307,.717,.147],.073)
for(let s of S)head(s*.442,5.921,7.028,.076,steel,'z')
frame('aprons','Front aprons')
for(let s of S){
 let path=t=>[s*(6.816+.705*sin(pi*t)-.877*t*t),8.047-1.623*t*t,-4.385+10.391*t]
 for(let j of [-1,1]){
  belt(paint,t=>{let [x,y,z]=path(t);return [x-.385,y+j*.124,z]},t=>{let [x,y,z]=path(t);return [x+.385,y+j*.124,z]})
  belt(paint,t=>{let [x,y,z]=path(t);return [x+j*.385,y+.124,z]},t=>{let [x,y,z]=path(t);return [x+j*.385,y-.124,z]})
 }
 for(let i=0;i<15;i++){let [x,y,z]=path(.033+.064*i);cyl(black,[x,y+.128,z],i%3?.061:.119,.041,'y',12)}
 for(let i of [.103,.546,.967]){let [x,y,z]=path(i);head(x+s*.18,y+.149,z)}
 box(pressing,[s*5.932,6.337,5.97],[1.346,.259,.882],.122)
 box(grey,[s*5.916,4.718,5.95],[.446,3.296,.603],.163)
}
frame('strutTower','Front strut towers')
for(let s of S){
 let x=5.781*s,z=-.487
 box(paint,[x,6.912,z],[2.55,.563,2.677],.274)
 cyl(paint,[x,6.748,z],1.144,1.19,'y',40,1.298)
 grid(paint,28,6,(u,v)=>[s*(4.918+1.989*v+.154*sin(u*pi)),3.193+(3.687+v*.166)*sin(pi*u),3.627*cos(pi*u)])
 box(paint,[s*6.256,5.908,-3.846],[1.917,3.617,.26],.113)
 box(paint,[s*(s>0?6.315:6.096),6.135,-2.589],[.254,2.424,2.777],.122)
}
frame('bulk','Upper firewall panel')
// LHD booster recess in the lower lip, clear of the top two studs.
box(pressing,[0,7.623,-4.86],[13.977,1.441,.331],.12)
for(const [x,w] of [[-2.196,9.584],[5.402,3.172]])box(pressing,[x,6.658,-4.86],[w,.655,.331],.093)
for(let x of [-4.45,-3.984,-2.889,-1.816,1.788,2.687,3.243,4.059])cyl(black,[x,7.607,-4.698],.184,.029,'z',18)
line(rub,sample(32,t=>[(t-.5)*14,8.321-.289*(2*t-1)**2,-4.328-.617*(2*t-1)**2]),.158,34)
for(let i=0;i<15;i++){let u=i/7-1;tor(plastic,[6.881*u,8.32-.289*u*u,-4.328-.617*u*u],.162,.032,'x',16)}
frame('frontBeam','Front impact beam')
// The ends return behind the fog lamp pockets. Bend only outside
// the two rail attachments, keeping the centre span and mounts fixed.
const bpos=t=>[t*6.619,3.561,8.354-.738*t*t-.769*Math.max(0,(Math.abs(t)-.784)/.216)**2]
for(let j=0;j<4;j++){
 let corners=[[-.423,.249],[.423,.249],[.423,-.249],[-.423,-.249]],a=corners[j],b=corners[(j+1)%4]
 grid(pressing,44,2,(u,v)=>{let [x,y,z]=bpos(u*2-1);return[x,y+mix(a[0],b[0],v),z+mix(a[1],b[1],v)]})
}
for(let i=-7;i<=7;i++){
 let [x,y,z]=bpos(i/8);cyl(black,[x,y,z+.251],i%2?.067:.12,.026,'z',16)
}
for(let s of S){
 box(pressing,[s*6.46,3.563,6.939],[.513,1.188,.571],.107)
 head(s*6.43,3.849,7.231,.116,steel,'z');head(s*6.43,3.266,7.231,.116,steel,'z')
 box(grey,[s*5.441,3.496,7.29],[.965,1.133,1.21],.131)
 for(let i=0;i<4;i++)box(steel,[s*5.413,3.498,6.746+i*.206],[1.019,1.17,.072],.031)
}
part('condenser','A/C condenser')
box(steel,[.07,4.213,6.57],[9.544,3.81,.18],.08)
for(let i=0;i<52;i++)box(zinc,[.049,2.411+i*.07,6.677],[9.31,.024,.022])
for(let s of S)cyl(black,[s*4.715,4.196,6.531],.107,3.887)

part('cover')
for(let s of S){box(warm,[-.917,7.081,.831+s*1.118],[5.391,.6,.902],.205)
 for(let i=0;i<=6;i++)head(-3.346+i*.784,7.383,.831+s*1.259,.073)}
box(warm,[-1.055,6.79,.937],[5.413,.756,3.509],.21)
part('coldPipe')
part('airPipe')
part('mafHose','Housing hose MAF')
line(zinc,[[3.102,6.333,2.183],[3.173,6.265,2.571],[3.296,6.236,2.892],[3.489,6.236,3.045]],.338,23,false,22)
line(cool,[[2.941,6.402,.922],[3.014,6.395,1.158],[3.05,6.376,1.421]],.348,15,false,22)
for(let z of [1.033,1.318])tor(alloy,[2.969+.188*(z-1),6.389,z],.351,.028,[0,.174,0])
part('bpv','Air bypass valve · BPV','The valve seats on the cooler outlet. The return and reference hose routes are approximate.')
cyl(iron(),[.45,6.706,3.574],.372,.625,'z')
cyl(zinc,[.45,6.706,3.835],.415,.143,'z')
cyl(black,[.45,6.706,3.907],.328,.051,'z')
tor(chrome,[.45,6.706,3.941],.349,.048)
part('bpvHose','Bypass return and manifold reference hoses')
// The return hose is drawn in bay.js. This small line supplies manifold pressure.
line(cool,[[.179,6.871,3.644],[.028,6.754,3.946],[-.013,6.361,4.194],[.141,5.576,4.535],[-.188,4.969,4.5],[-.287,4.475,3.985]],.055,42,false,14)
function iron(){return grey}
frame('rearBody','Rear arches and mounts')
for(let s of S){
 grid(primer,35,9,(u,v)=>[s*(5.842+1.724*v),3.164+(3.612+.143*v)*sin(pi*u),-26.4+3.601*cos(pi*u)])
 box(grey,[s*5.944,5.294,-26.896],[.42,3.425,4.049],.162)
 box(pressing,[s*5.853,7.033,-26.758],[1.599,.313,1.844],.141)
}
frame('spare','Spare tire well')
// ESI rear floor pan, am3zzb00000055. Shallow pressing with radial
// stiffeners and a central bracket. Depth and bead positions are estimates.
const well=[[.002,3.746],[.292,3.742],[.637,3.671],[.781,3.67],[.946,3.712],[2.321,3.702],[2.433,3.657],[2.726,3.661],[2.873,3.716],[2.986,3.821],[3.034,4.086],[3.089,4.532],[3.132,4.672],[3.213,4.741],[3.287,4.741]]
grid(grey,128,well.length-1,(u,v)=>{
 const [r,h]=well[Math.round(v*(well.length-1))],a=tau*u
 return [r*cos(a),h-.056*Math.max(0,cos(10*a))**2*Math.sin(pi*v)**4,-30.27+r*sin(a)]
})
tor(steel,[0,4.738,-30.27],3.208,.011,'y',80)
box(steel,[0,3.785,-30.27],[.787,.114,.483],.045)
cyl(zinc,[0,3.87,-30.27],.119,.119,'y',16)
for(let i=0;i<10;i++)cyl(steel,[2.582*cos(i*tau/10),3.652,-30.27+2.582*sin(i*tau/10)],.098,.036)
frame('panRails','Floor reinforcements')
for(let s of S){
 box(primer,[s*5.233,1.876,-13.334],[.704,.426,16.873],.169)
 for(let i=0;i<9;i++){let z=-5.857-i*1.91;cyl(black,[s*5.222,1.663,z],.096,.026,'y',13)}
 for(let z of [-8.195,-13.616,-17.403])box(pressing,[s*3.602,1.916,z],[4.82,.487,.586],.118)
 box(zinc,[s*3.916,1.947,-21.449],[.284,.111,4.941],.048)
 for(let i=0;i<3;i++)line(i===0?stain:zinc,[[s*3.437,3.07,-2.779],[s*4.16,1.929,-4.301],[s*(4.731-i*.122),1.75,-8.986],[s*(4.731-i*.122),1.75,-17.461],[s*5.816,1.924,-23.017],[s*5.762,2.443,-26.522]],.044,43)
}
part('exhaust')
for(let z of [-8.24,-11.045,-15.845,-18.32,-20.68])tor(zinc,[0,2.048,z],.369,.05)
