import {tau,sample} from './kit.js'
// Centre height, thickness, groove clearance, end gap and display angle.
// The gaps are examples inside the stock A13 intervals. All units are 100 mm.
export const ringPack=[[.259,.014,.0006,.0019,.38],[.216,.016,.0005,.0039,2.54],[.153,.037,.0004,.0027,4.54]]
export const ringSegments=144
// Register ring vertices in the wall as well, so a circular insert does not
// protrude through a flat polygon on the nominal bore.
const angles=sample(4,u=>u*tau)
for(const [,,,gap,phase] of ringPack){
 const a=Math.asin(gap/.875)
 angles.push(...sample(ringSegments,u=>(phase+a+u*(tau-2*a))%tau))
}
angles.sort((a,b)=>a-b)
export const boreAngles=[0]
for(const angle of angles.slice(1)){
 const start=boreAngles.at(-1)
 const divisions=Math.ceil((angle-start)*384/tau)
 for(let i=1;i<=divisions;i++)boreAngles.push(start+(angle-start)*i/divisions)
}
