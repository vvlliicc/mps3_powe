import {S,pi,tau,sin,cos,mix,grid,box,cyl,tor,line,rod,mat,plastic,seal,black,ivory} from '../bl/kit.js'

// GG, US L3 with TC. Dimensions and clip stations are reconstructed.
const jetX=3.48,jetZ=-3.569
const lip=mat(0x5c6268,.14,.46),recess=mat(0x040607,.02,.94)
const yAt=x=>8.038+.09*cos(pi*(x/14.2+.5))
export const atJet=x=>Math.abs(Math.abs(x)-jetX)<.157

// 671920770. Form two through-slots in the cowl grille for the clips.
// Keep the original rise of the scuttle and omit vent ribs in the seats.
export function ggGrille(){
 const strip=(x0,x1,z0=-3.808,z1=-3.492)=>{
  grid(black,Math.max(2,Math.ceil((x1-x0)*4.3)),4,(u,v)=>{
   const x=mix(x0,x1,u),z=mix(z0,z1,v)
   return [x,yAt(x)+(z-jetZ)*.112/.316,z]
  })
 }
 let start=-7.1
 for(const s of S){
  const x=s*jetX
  strip(start,x-.081)
  strip(x-.081,x+.081,-3.808,jetZ-.054)
  strip(x-.081,x+.081,jetZ+.054,-3.492)
  start=x+.081
 }
 strip(start,7.1)
}

// The upper moulding overlaps the lower grille. Both require slots.
// Preserve the curvature and the ribs to either side of the nozzle.
const crown=x=>cos(tau*(x/14.054+.5))
// Place the nozzle pads above the hose channel. This is an estimated
// installation height and an illustrative aim, not a service adjustment.
export const padRise=x=>.19*Math.exp(-(((Math.abs(x)-jetX)/.86)**4))
const topY=(x,z)=>padRise(x)+8.106+.314*(-3.48+.182*crown(x)-z)/.487+.106*crown(x)
export function ggGrilleTop(){
 const strip=(x0,x1,lo,hi)=>{
  grid(plastic,Math.max(2,Math.ceil((x1-x0)*3)),12,(u,v)=>{
   const x=mix(x0,x1,u),z=mix(lo??(-3.48+.182*crown(x)),hi??(-3.967+.182*crown(x)),v)
   return [x,topY(x,z),z]
  })
 }
 let start=-7.027
 for(const s of S){
  const x=s*jetX
  strip(start,x-.081)
  strip(x-.081,x+.081,undefined,jetZ+.054)
  strip(x-.081,x+.081,jetZ-.054)
  start=x+.081
 }
 strip(start,7.027)
}

// 777662831. One elbow feeds a snap-in nozzle with two recessed spray
// outlets. The pair of side fingers catches the underside of the grille.
function nozzle(x){
 const y=topY(x,jetZ),barb=yAt(x)-.151,tilt=.512
 box(black,[x,y+.019,jetZ],[.262,.074,.164],.029,[.573,0,0])
 box(black,[x,y+.064,jetZ+.012],[.228,.084,.136],.031)
 box(plastic,[x,y+.125,jetZ+.019],[.249,.105,.174],.038,[-.16,0,0])
 box(black,[x,(y+barb)/2,jetZ],[.096,y-barb+.061,.086],.018)
 cyl(black,[x-.08,barb,jetZ],.041,.208,'x',16)
 cyl(plastic,[x-.149,barb,jetZ],.048,.036,'x',16)
 for(const side of S){
  box(plastic,[x+side*.066,y-.063,jetZ],[.027,.121,.076],.009,[0,0,side*-.426])
  box(black,[x+side*.082,y-.016,jetZ],[.037,.029,.094],.007)
  // Revolve from the outer rim down the bore. No disc spans the spray opening.
  const wall=(m,za,ra,zb,rb)=>grid(m,18,1,(u,v)=>{
   // The upward inclination clears the cowl lip. It is not a spray setting.
   const r=mix(ra,rb,v),d=mix(za,zb,v),h=r*sin(tau*u)
   return [x+side*.051+r*cos(tau*u),y+.132+h*cos(tilt)-d*sin(tilt),jetZ+d*cos(tilt)+h*sin(tilt)]
  })
  wall(lip,-.046,.036,-.097,.031)
  wall(lip,-.097,.031,-.098,.015)
  wall(recess,-.098,.015,-.043,.014)
 }
}

// 243939631. Connector 1 on a short sensor lead, level sender 2 and
// separate grommet 3. No harness-side pin assignments are inferred.
function sender(){
 const x=-5.887,y=4.337
 cyl(seal,[x,y,4.781],.121,.132,'z',24)
 tor(black,[x,y,4.722],.098,.024,'z',24)
 cyl(ivory,[x,y,4.651],.079,.199,'z',18)
 cyl(black,[x,y,4.569],.091,.051,'z',18)
 line(seal,[[x,y,4.55],[-5.879,4.351,4.436],[-5.747,4.341,4.32],[-5.549,4.307,4.304]],.029,28,false,12)
 box(black,[-5.488,4.307,4.303],[.17,.117,.139],.022)
 box(plastic,[-5.432,4.371,4.303],[.094,.033,.063],.009)
}

// 776706245 shows two clips along the right wing. Each saddle has a
// locating foot on the apron. The main feed then enters the cowl.
function clip(position,foot){
 const [x,y,z]=position
 tor(black,position,.043,.016,'z',20)
 rod(plastic,position,foot,.025,10)
 cyl(black,foot,.067,.048,z>0?'x':'y',18)
}

export function ggWasherDetail(){
 sender()
 clip([-6.324,6.927,3.606],[-6.96,6.927,3.606])
 clip([-6.528,7.891,-2.107],[-6.528,7.31,-2.107])
 // 244098090, nozzle pair 4 and hose 6. The exact take-off location
 // and fitting shape are unknown. Show an estimated shared branch only.
 const feed=x=>[x,yAt(x)-.151,jetZ]
 const branch=-3.891
 const common=[[-6.526,8.013,-3.629],[-6.405,7.998,-3.593],feed(-6.237),feed(-5.2),feed(-4.16),feed(branch),feed(-3.623)]
 line(seal,common,.034,76,false,14)
 const across=[feed(branch),[branch,yAt(branch)-.151,-3.43],[-3.63,7.949,-3.387],[-3.019,7.944,-3.393],
  [-2.61,7.921,-3.535],feed(-1.443),feed(0),feed(1.833),feed(3.335)]
 line(seal,across,.034,112,false,14)
 cyl(black,feed(branch),.045,.169,'x',16)
 cyl(black,[branch,yAt(branch)-.151,jetZ+.047],.044,.108,'z',16)
 for(const s of S)nozzle(s*jetX)
}
