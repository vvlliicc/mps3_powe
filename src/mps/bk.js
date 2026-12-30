import {bkAccessories} from './bk-accessories.js'
import {curve,clamp,sin,pi,smooth} from '../bl/kit.js'
// Five-door BK. Stations run from the liftgate to the nose in 100 mm units.
// The short rear platform ends below the steep rear screen.
export const bk={
 code:'bk',accessories:bkAccessories,color:0xc51521,metal:.24,F:9.37,R:-34.98,A:26.4,W:8.825,H:14.65,
 sill:1.62,arch:3.54,frontDepth:4.23,rearDepth:3.12,
 // Windshield/rain gutter, roof and hatch longitudinal sections.
 cowl:-3.6,tail:-33.72,header:-12.74,hinge:-29.29,
 crown:curve([-33.72,10.37],[-32.7,11.67],[-30.64,13.43],[-29.29,14.01],[-26,14.39],[-20.65,14.65],[-16.7,14.52],[-12.74,13.91],[-10.61,13.01],[-6.6,10.82],[-3.6,9.03]),
 belt:curve([-34.98,9.46],[-31,9.95],[-26,9.83],[-21,9.42],[-13,9.03],[-6,8.6],[-2,8.28],[2,8.04],[6,7.55],[9.37,7.31]),
 deck:curve([-34.98,10.05],[-33.72,10.37],[-26,10.28],[-12,9.42],[-3.6,9.03],[-1,8.88],[3.48,8.35],[6.38,7.78],[8.48,7.01],[9.37,6.45]),
 width:curve([-34.98,8.15],[-31.86,8.36],[-29,8.49],[-26.4,8.51],[-22.6,8.48],[-18.5,8.39],[-10,8.41],[-5.23,8.48],[0,8.51],[4.33,8.43],[6.52,8.28],[9.37,8.21]),
 relief:(z,y)=>.073*Math.exp(-(((y-4.66+.018*z)/.38)**2))-.102*Math.exp(-(((y-3.71+.022*z)/.6)**2)),
 bonnet:(z,u)=>smooth((z+4)/2)*(.086*Math.exp(-(((u-.52+.012*z)/.076)**2))+.195*Math.exp(-(((u-.784)/.147)**2)))*smooth((9.37-z)/2),
 hoodJoint:t=>.635+.17*t,
 frontSet:curve([1.5,.32],[1.75,.25],[2.1,.38],[3.76,.042],[4.38,0],[4.99,.12],[5.45,.31],[6.5,.64],[7.72,1.02]),
 rearSet:curve([1.5,1.02],[2.43,.57],[3.85,.15],[4.47,0],[4.99,.085],[5.51,.54],[6.36,.7],[8.26,.74],[9.4,.89],[10.6,1.27]),
 windows:{back:-28.44,far:-30.47,front:-5.72,b:-16.99,split:-26.54,apex:-26.72},
 door:[-5.38,-16.97,-25.47],handles:[-15.22,-23.67],mirror:-7.54,
 paintName:'True Red',spokes:10
}
