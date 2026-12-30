import {curve,smooth} from '../bl/kit.js'
// GG saloon. The boot lid, concave lower bumper and power dome have their
// own stations. Only the running dimensions come from the Mazda press kit.
export const gg={
 code:'gg',color:0xb0b6bf,metal:.48,F:9.82,R:-37.83,A:26.75,W:8.90,H:14.30,
 sill:1.54,arch:3.56,frontDepth:6.01,rearDepth:4.953,
 // Side photograph, wheel centres at 0 and -26.75. The upper end of
 // the backlight is just ahead of the rear axle on this saloon.
 cowl:-4.91,tail:-32.13,header:-12.75,hinge:-24.63,
 crown:curve([-32.13,10.09],[-30.27,11.128],[-28.31,12.234],[-26.75,13.106],[-24.63,13.923],[-22.42,14.191],[-19.57,14.3],[-17.39,14.263],[-15.29,14.125],[-13.59,13.856],[-12.03,13.354],[-9.54,12.005],[-4.91,9.04]),
 belt:curve([-37.83,8.86],[-32.877,9.364],[-27.1,9.545],[-21,9.282],[-12.4,8.899],[-5.6,8.587],[-4.91,8.554],[-2,8.313],[.53,8.069],[2.3,7.816],[3.81,7.45],[9.82,7.03]),
 deck:curve([-37.83,9.793],[-36.67,9.849],[-34.25,9.991],[-32.13,10.09],[-17,9.8],[-4.91,9.04],[-2.45,8.74],[.71,8.451],[4.04,8.062],[6.69,7.66],[8.34,7.295],[9.82,6.88]),
 width:curve([-37.83,8.16],[-32.877,8.395],[-29.8,8.53],[-26.75,8.585],[-23,8.47],[-17,8.44],[-7,8.49],[-3.5,8.54],[0,8.585],[4.99,8.46],[7,8.28],[9.82,8.21]),
 relief:(z,y)=>-.043*Math.exp(-(((y-3.23+.024*z)/.78)**2))-.031*Math.exp(-(((y-6.04+.042*z)/.317)**2)),
 bonnet:(z,u)=>{
  // The wide GG rise feeds into the upper grille, without an open scoop.
  const t=(9.82-z)/14.73,ridge=.411+.287*t,wing=.657+.179*t
  const bead=(x,w)=>Math.exp(-((x/w)**2))
  return smooth(t/.356)*smooth((1-t)/.383)*(
   .40*(1-smooth((u-ridge+.128)/.244))+.045*bead(u-ridge+.044,.047)
   +.118*bead(u-wing,.119)-.028*bead(u-wing-.102,.064))
 },
 noseTop:curve([0,6.88],[.319,6.872],[.444,6.869],[.548,6.852],[.604,6.882],[.745,7.106],[.902,7.253],[.965,7.344],[1,7.45]),
 hoodJoint:t=>.849+.086*t+.013*Math.sin(Math.PI*t),
 frontSet:curve([1.51,.56],[1.83,.274],[2.101,.174],[2.524,.305],[3.47,.191],[4.365,0],[4.815,.092],[5.27,.259],[5.98,.536],[6.86,.997],[7.56,1.549]),
 rearSet:curve([1.37,1.29],[2.45,.616],[3.31,.323],[3.91,.079],[4.972,0],[5.226,.081],[5.64,.686],[6.61,.821],[7.98,.883],[9.0,.993],[9.83,1.189]),
 windows:{back:-28.74,far:-26.391,front:-5.504,b:-15.822,split:-23.452,apex:-21.93},
 door:[-5.401,-15.822,-25.83],handles:[-13.983,-23.914],mirror:-7.317,
 paintName:'Titanium Gray',spokes:15
}
