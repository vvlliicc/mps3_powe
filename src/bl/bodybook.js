import rows from './sheetmetal.json'
import links from './esilinks.json'
export const mazda='https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/'
export const doc=n=>mazda+'esicont/srvc/html/'+links[n]
export const pdf=p=>mazda+'esicont/srvc/pdf/elwiring.pdf#page='+p
export const eu=rows.map(([name,ids,all],i)=>{
 let k=i+1,a=({5:['Top','Bottom'],12:['Front','Rear'],37:['Top','Bottom'],40:['Top','Bottom'],83:['Front','Center','Rear'],84:['Inner.','Outer.']})[k]
 let layers=all.map((z,j)=>{const [type,t]=z.split(' ');return {desc:(a?a[j]+' · ':'')+t.replace('.',',')+' mm'+(type[0]==='x'?' · ultra-high-strength steel':type[1]==='x'?' · high-strength steel':'')+(type[2]==='x'?' · corrosion protection':''),t,type}})
 return {n:k,name,ids:ids.split(' '),layers,detail:layers.map(l=>l.desc).join(' / ')}
})
// Bodyshop 09-80. Flat-plane ordinates in mm. Origin relative to the car is a display transform.
// A-L are local to this drawing. See figure am3uub00000048, not the straight-line subfigure.
export const datum=[
 [0,974,723,'Bumper support'],[304,958,707,'Frame rail · Ø16'],[474,945,684,'Front subframe · Ø18'],
 [365,722,488,'Front subframe · Ø22'],[183,930,454,'Floor box section · Ø12'],[202,430,475,'Floor beam · Ø16'],
 [325,377,445,'Floor beam · Ø7'],[523,288,447,'Floor beam · Ø7'],[522,960,528,'Rear rail · Ø16'],
 [311,988,647,'Rear subframe · Ø20'],[271,988,669,'Rear rail · Ø17'],[364,960,667,'Rear rail · slot 16 × 20']
].map(([pitch,width,height,name],i)=>({pitch,width,height,name,key:'ABCDEFGHIJKL'[i]}))
let d=0
datum.forEach(m=>{m.z=d+=m.pitch;m.pt=[m.width/200,(m.height-275)/100,7.11-m.z/100]})
export const markPt=(i,s=1)=>{let [x,y,z]=datum[i].pt;return [s*x,y,z]}
export const mirror=([x,y,z])=>[-x,y,z]
export const shellIds=eu.filter(r=>r.ids[0].match(/^bl\d/)).flatMap(r=>r.ids)
export const bareIds=[...shellIds,'frontBeam','bulk','strutTower','aprons','tieFront','upperTie','rearBody','spare','panRails','cargo','pan','firewall']
// Roof seam and A-pillar projection. A-B controls the incline. Other locations are visual registrations.
export const wpB=[7.09,8.91,-5.43],wpA=[5.62,13.08,0]
wpA[2]=wpB[2]-Math.sqrt(7.31**2-(wpB[0]-wpA[0])**2-(wpA[1]-wpB[1])**2)
export const hTop=[3.5,13.06,-28.82]
export const backPts=[hTop,[5.595,11.71,-31.18],[6.34,8.21,-32.896],[5.955,7.29,-33.12],[7.25,8.16,-32.89],[3.47,4.08,-32.796],[2.85,3.95,-33.627],null,[5.95,4.37,-33.51],[5.375,3.928,-33.72]]

