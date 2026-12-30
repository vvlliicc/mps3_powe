// BL ESI id091800800700, am3zzw00017068. One body connector on the
// back of each lamp. Dimensions and loom bends are reconstruction data.
export const headlampPlug=s=>[s*6.37,7.213,5.919]

// Two exits on the front face of the engine-bay fuse box. The longer
// branch crosses the car above the upper tie bar, behind the bonnet latch.
export const headlampFeed=s=>[s>0?6.056:5.894,7.008,4.024]
export function headlampBends(s){
 const cross=[[5.872,7.185,4.513],[5.517,7.266,5.355],[5.181,7.206,6.096],
  [4.81,7.192,6.435],[3.678,7.142,6.478],[1.83,7.091,6.531],[.544,7.136,6.533],
  [-.54,7.136,6.533],[-1.83,7.091,6.531],[-3.678,7.142,6.478],[-4.814,7.178,6.397],
  [-5.328,7.205,6.136],[-5.744,7.201,5.578],[-6.029,7.193,5.371],[-6.276,7.192,5.397]]
 const left=[[6.052,7.063,4.472],[6.108,7.154,4.938],[6.302,7.19,5.222]]
 const [x,y,z]=headlampPlug(s)
 return [...(s>0?left:cross),[x,y,z-.34],[x,y,z-.14]]
}
