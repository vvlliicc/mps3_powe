// Mazda3 BL 5866-1A-11H, 0140-7d (122). 00R p. 7 specifies the view
// from the harness side. The diagram names the colours, not cavity numbers.
// The clip positions, cable thickness and bends are a layout study.
import {T,V} from './kit.js'
import {pcmSeat} from './pcm-exit.js'

export const throttlePins=['2A','2B','2AJ','2AL','2AO','2AK'] // V L SB P BR LG
const guide=[
 [2.967,7.496,.446],[3.066,7.44,.781],[3.084,7.162,1.096],
 [3.113,6.986,1.26],[3.258,6.89,1.414],[3.38,6.747,1.594],
 [3.417,6.712,1.869],[3.568,6.54,2.082],[3.645,6.336,2.303],
 [3.659,5.979,2.546],[3.641,5.733,2.854],[3.644,5.623,3.243],
 [3.627,5.627,3.667],[3.292,5.646,4.071],[3.259,5.605,4.418],
 [3.088,5.147,4.636],[2.723,4.556,4.724],[2.307,4.007,4.767],
 [1.979,3.813,4.794],[1.706,3.776,4.772],[1.596,3.777,4.669]
].map(V)
// Carry an orthogonal section around the intake elbow. Keeping the
// paths in a common frame prevents their spacing collapsing at bends.
const tangents=guide.map((p,i)=>i===0?V([0,0,1]):i===guide.length-1?V([0,0,-1]):
 guide[i+1].clone().sub(guide[i-1]).normalize())
const width=V([1,0,0])
const axes=Array(guide.length)
for(let i=guide.length-1;i>=0;i--){
 if(i<guide.length-1)width.applyQuaternion(new T.Quaternion().setFromUnitVectors(tangents[i+1],tangents[i]))
 axes[i]=width.clone()
}

export function throttleLeg(pin,pcmIndex,end){
 const drain=pin==='2X',index=throttlePins.indexOf(drain?'2AK':pin)
 if(index<0||!pcmIndex)throw Error('Unknown throttle circuit '+pin)
 const [,row]=pcmIndex
 // Four rows fit inside the modeled PCM housing.
 // Guide the individual tails under the guard before gathering the loom.
 const [x,seatY,z]=pcmSeat(pcmIndex),y=7.647+.029*(3-row)
 const bend={
  '2A':[[3.039,7.725,.242],[3.005,7.65,.266],[2.998,7.561,.35]],
  '2B':[[3.032,7.68,.201],[2.952,7.603,.219],[2.949,7.575,.346]],
  '2AJ':[[2.97,7.731,z],[2.904,7.61,-.152],[2.914,7.525,-.046],[2.937,7.507,.236]],
  '2AL':[[2.986,7.654,z+.034],[2.936,7.58,-.181],[2.943,7.478,-.085],[2.946,7.48,.225]],
  '2AO':[[3.009,7.646,z],[2.917,7.57,-.274],[2.891,7.448,-.151],[2.906,7.444,.053],[2.917,7.455,.244]],
  '2AK':[[3.036,7.716,z-.042],[2.988,7.593,-.219],[2.975,7.432,-.092],[2.956,7.431,.215]],
  '2X':[[3.053,7.722,z],[3.003,7.567,.006],[2.992,7.396,.098],[2.974,7.396,.261]]
 }
 const path=[[x,seatY,z],[x,7.617,z],[x-.01,y-.01,z],[x-.041,y,z],...bend[pin]]
 for(let i=0;i<guide.length;i++){
  const across=axes[i],rise=new T.Vector3().crossVectors(tangents[i],across)
  const spacing=i===guide.length-1?.042:.025
  const p=guide[i].clone().addScaledVector(across,(index-2.5)*spacing)
  if(drain)p.addScaledVector(rise,i===guide.length-1?.014:.029)
  path.push(p.toArray())
 }
 // 2X meets the jacket of the 2AK signal lead before the connector.
 if(!drain){
  const tip=[end[0]+.05*index,end[1],end[2]]
  path.push([tip[0],tip[1],4.514],tip)
 }
 return path
}
