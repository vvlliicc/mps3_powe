import {bkAccessories} from './bk-accessories.js'
import {curve,smooth} from '../bl/kit.js'
// Five-door BK, 100 mm units. Envelope and wheel centres are dimensioned.
// The longitudinal stations and press lines below are photo estimates.
const bell=(x,w)=>Math.exp(-((x/w)**2))
export const bk={
 code:'bk',accessories:bkAccessories,color:0xd3181d,metal:.18,F:9.37,R:-34.98,A:26.4,W:8.825,H:14.65,
 sill:1.62,arch:3.54,frontDepth:5.61,rearDepth:4.42,
 cowl:-3.6,tail:-32.92,header:-12.74,hinge:-29.29,
 crown:curve([-32.92,10.11],[-31.53,11.768],[-30.32,13.047],[-29.29,13.572],[-26.4,14.029],[-23.54,14.344],[-20.35,14.563],[-17.61,14.65],[-15.47,14.568],[-13.62,14.31],[-12.14,13.865],[-10.61,13.148],[-6.6,10.931],[-3.6,9.14]),
 belt:curve([-34.98,9.29],[-30.56,9.58],[-26.6,9.7],[-22,9.54],[-16,9.22],[-6,8.67],[-3.6,8.5554],[-1.6,8.383],[.74,8.18],[2.42,7.942],[3.76,7.635],[9.37,7.06]),
 deck:curve([-34.98,9.56],[-32.92,10.11],[-25,10.32],[-12,9.55],[-3.6,9.14],[-1.42,8.999],[1.34,8.779],[4.3,8.386],[6.45,7.94],[8.19,7.47],[9.37,7.049]),
 width:curve([-34.98,8.12],[-30.56,8.39],[-28.6,8.48],[-26.4,8.51],[-22.6,8.46],[-18.5,8.404],[-10,8.407],[-5.23,8.472],[0,8.51],[4.2,8.413],[6.52,8.28],[9.37,8.21]),
 relief:(z,y)=>-.042*bell(y-4.19+.032*z,1.13)-.119*(1-smooth((y-2.45+.018*z)/.73)),
 // Closed bonnet. The inner pressings fan out from the five-point grille.
 // The separate outer fold wraps towards the A-pillar above the wheel.
 bonnet:(z,u)=>{
  const t=(9.37-z)/12.97,press=.371+.292*t,shoulder=.752+.106*t
  return smooth(t/.298)*smooth((1-t)/.245)*(
   .20*(1-smooth((u-press+.043)/.161))+.028*bell(u-press,.031)
   -.046*bell(u-press-.124,.095)+.099*bell(u-shoulder,.086))
 },
 noseTop:curve([0,7.049],[.413,7.047],[.55,7.104],[.627,7.202],[.765,7.392],[.883,7.498],[.957,7.557],[1,7.635]),
 hoodJoint:t=>.864+.079*t+.018*Math.sin(Math.PI*t),
 frontSet:curve([1.5,.64],[1.78,.397],[2.09,.188],[2.42,.199],[3.74,.094],[4.38,0],[4.9,.087],[5.39,.286],[6.19,.552],[7.05,.991],[7.8,1.542]),
 rearSet:curve([1.5,1.02],[2.43,.59],[3.85,.158],[4.58,0],[4.97,.061],[5.43,.493],[6.26,.626],[8.26,.827],[9.76,1.198],[10.6,1.65]),
 windows:{back:-28.44,far:-30.12,front:-5.52,b:-16.55,split:-25.6,apex:-26.72},
 door:[-5.3,-16.55,-25.64],handles:[-14.71,-23.82],mirror:-7.51,
 paintName:'True Red',spokes:10
}
