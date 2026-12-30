// Mazda 5866-1A-11H, 0140-7a…i. Colour at PCM (EM). Other harnesses can change colour.
// Index goes in the order of the publication's connector end views. An asterisk is unused.
import {pdf} from './bodybook.js'
export const paintCodes={G:['green','#48bf72'],SB:['sky blue','#66cef8'],GY:['gray','#aeb0b4'],V:['violet','#a582e7'],R:['red','#ff5048'],Y:['yellow','#ffd719'],B:['black','#19191e'],W:['white','#f6f6f2'],LG:['light green','#a0e765'],P:['pink','#ff93c3'],BR:['brown','#9c6547'],L:['blue','#4670fa'],O:['orange','#ff872e']}
const alpha=['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z']
const pinName=i=>(i>=26?alpha[Math.floor(i/26)-1]:'')+alpha[i%26]
export const mapColor={},mapIndex={},pcmFace={}
;[
 ['R G R SB * G LG SB O LG GY Y O * *','GY B W Y * * * * * * * BR * * R',
 'B * LG * G W R V L SB V * * * *','B B B P GY * * * G * * P * BR W'],
 ['G V W G BR LG R G B W L R Y P V','G R O SB L P GY W R O G P * BR L',
 'SB BR R GY Y W * * LG W Y SB GY Y Y','LG V LG L V P SB BR GY B * O * B SB']
].forEach((conn,i)=>conn.forEach((row,r)=>row.split(' ').forEach((col,j)=>{
 const pin=(i+1)+pinName((14-j)*4+r)
 // Keep unpopulated cavities. 2AE on the alternate swirl-switch
 // circuit is listed in id0140e5802500 but starred on 0140-7i.
 pcmFace[pin]=[i,r,j]
 if(col!=='*'){mapColor[pin]=col;mapIndex[pin]=pcmFace[pin]}
})))
// The four leader dots on 0140-7i explicitly mark unused positions
// even though their colour codes are present in the connector picture.
export const pcmUnused=['1N','1AG','1AS','2AP']
export const pcmVariant=pin=>pin==='2AE'||pcmUnused.includes(pin)
export const pcmWarning=pin=>pin==='2AE'
 ?'The ESI table lists the swirl switch here. The 0140-701B drawing marks this cavity unused.'
 :pcmUnused.includes(pin)?'Marked unused on 0140-7i and in the AU terminal table. The illustrated branch is equipment dependent.':''
const groups=[
 'mainRelay battery injectorRelay cruise','wastegate maf egr purge','af cmp ckp','rail throttle swirl knock','alternator app o2 ocv',
 'coil1 coil2 coil3 coil4 ignition can','inj1 inj2 inj3 inj4 hpfp ect1 ectGround','clutch neutral map','starter ac pumpRelay pumpSpeed brake fan ground'
]
export const control={}
for(let [i,row] of groups.entries())for(const k of row.split(' '))control[k]={p:141+i*2,url:pdf(141+i*2),ref:'0140-7'+'abcdefghi'[i]}
export const plug={throttle:'712',maf:'705',wastegate:'704',hpfp:'722',rail:'709',map:'730',app:'713',ckp:'706',cmp:'708',purge:'703',egr:'702',swirl:'710',knock:'711',o2:'714',ocv:'715',ect1:'721',clutch:'727',neutral:'728'}
for(let i=1;i<=4;i++){plug['coil'+i]=715+i;plug['inj'+i]=722+i}
export const caveat='Diagram Mazda 5866-1A-11H. Wire color at the PCM. Color may change at an intermediate connector. Routing in 3D is illustrative.'
export const wirelabel=pin=>pcmVariant(pin)?pin+' · variant':mapColor[pin]?pin+' • '+mapColor[pin]+' · '+paintCodes[mapColor[pin]][0]:pin+' · check market'
export const pg=[
 [21,'Overview'],[29,'Fuse box'],[37,'Common connectors'],[49,'Ground points'],[75,'Diagnostic port'],[81,'Cooling'],[85,'Fuel · 2.3 Turbo'],[87,'Charging'],[95,'Starter · 6MT'],[101,'Cruise control'],[141,'PCM · 2.3 DISI Turbo'],[183,'Stability control DSC'],[327,'Wipers and washers'],[337,'Audio'],[377,'Instrument cluster'],[405,'Body electronics BCM']
]

