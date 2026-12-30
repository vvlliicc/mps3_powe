import {bkAccessories} from './bk-accessories.js'
import {curve,smooth} from '../bl/kit.js'
// Five-door BK, 100 mm units. Envelope and wheel centres are dimensioned.
// The longitudinal stations and press lines below are photo estimates.
const bell=(x,w)=>Math.exp(-((x/w)**2))
export const bk={
 code:'bk',accessories:bkAccessories,color:0xd3181d,metal:.18,F:9.37,R:-34.98,A:26.4,W:8.825,H:14.65,
 sill:1.62,arch:3.54,frontDepth:5.17,rearDepth:4.42,
 cowl:-3.6,tail:-32.92,header:-12.74,hinge:-29.29,
 crown:curve([-32.92,10.11],[-31.53,11.894],[-30.32,13.19],[-29.29,13.86],[-26.32,14.4],[-20.65,14.65],[-16.7,14.52],[-12.74,13.89],[-10.61,12.98],[-6.6,10.87],[-3.6,9.14]),
 belt:curve([-34.98,9.29],[-30.56,9.58],[-26.6,9.7],[-22,9.54],[-16,9.22],[-6,8.67],[-2.3,8.48],[1,8.19],[4.2,7.72],[9.37,7.13]),
 deck:curve([-34.98,9.56],[-32.92,10.11],[-25,10.32],[-12,9.55],[-3.6,9.14],[-1,8.985],[3.4,8.57],[6.12,8.112],[8.29,7.478],[9.37,6.99]),
 width:curve([-34.98,8.12],[-30.56,8.39],[-28.6,8.48],[-26.4,8.51],[-22.6,8.46],[-18.5,8.404],[-10,8.407],[-5.23,8.472],[0,8.51],[4.2,8.413],[6.52,8.28],[9.37,8.21]),
 relief:(z,y)=>-.042*bell(y-4.19+.032*z,1.13)-.119*(1-smooth((y-2.45+.018*z)/.73)),
 // Broad power dome with a single swept press line, fading into the nose.
 bonnet:(z,u)=>smooth((z+3.6)/3.3)*smooth((9.37-z)/2.7)*(
  .083*(1-smooth((u-.407+.014*z)/.161))+.021*bell(u-.471+.014*z,.041)),
 hoodJoint:t=>.612+.226*t-.031*t*(1-t),
 frontSet:curve([1.5,.48],[1.76,.305],[2.05,.137],[2.39,.119],[3.76,.061],[4.5,0],[4.88,.043],[5.38,.255],[6.93,.558],[7.8,.764]),
 rearSet:curve([1.5,1.02],[2.43,.59],[3.85,.158],[4.58,0],[4.97,.061],[5.43,.493],[6.26,.626],[8.26,.827],[9.76,1.198],[10.6,1.65]),
 windows:{back:-28.44,far:-30.12,front:-5.52,b:-16.55,split:-25.6,apex:-26.72},
 door:[-5.3,-16.55,-25.64],handles:[-14.71,-23.82],mirror:-7.51,
 paintName:'True Red',spokes:10
}
