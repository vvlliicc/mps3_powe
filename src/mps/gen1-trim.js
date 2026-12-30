// BK press notes p.4 link the damper mounts to the cowl reinforcement.
// GG has individual round top plates. The perimeter, swages and hardware
// are modelling guides, not sheet gauges or factory fixing coordinates.
import {S,pi,tau,cos,sin,mix,sample,grid,box,cyl,tor,line,mat,black,seal,plastic,steel,alloy,ivory} from '../bl/kit.js'
const coat=mat(0x26272a,.31,.42),rim=mat(0x33373c,.25,.38)
const chromate=mat(0xae9567,.68,.34),zinc=mat(0xb9b9b2,.64,.33)
const stud=(x,y,z,r,m)=>{
 cyl(black,[x,y-.019,z],r*1.65,.029,'y',32)
 cyl(steel,[x,y+.003,z],r*1.43,.028)
 cyl(m,[x,y+.047,z],r,.07,'y',6)
 cyl(steel,[x,y+.095,z],r*.51,.038,'y',20)
 tor(zinc,[x,y+.111,z],r*.364,.006,'y',16)
}
export function strutTop(bk,side,x,z){
 const outer=a=>(bk?.819+.097*cos(a*3):.77)
 const mount=bk?coat:black
 const surface=(u,v)=>{
  const a=tau*u,r=mix(.412,outer(a),v)
  return [x+r*cos(a),8.06+.011*sin(pi*v)-.037*v**6,z+r*sin(a)]
 }
 grid(mount,96,8,surface)
 grid(mount,96,1,(u,v)=>{const p=surface(u,1);p[1]-=.095*v;return p})
 tor(rim,[x,8.061,z],.414,.038,'y',48)
 tor(bk?alloy:seal,[x,8.092,z],.327,.027,'y',44)
 tor(black,[x,8.129,z],.227,.034,'y',36)
 stud(x,8.169,z,.114,bk?alloy:chromate)
 for(let j=0;j<3;j++){
  const a=tau*j/3
  stud(x+.671*cos(a),8.064,z+.671*sin(a),.086,bk?zinc:chromate)
  const b=a+pi/3
  tor(rim,[x+.553*cos(b),8.07,z+.553*sin(b)],.044,.009,'y',18)
  cyl(black,[x+.553*cos(b),8.072,z+.553*sin(b)],.041,.008,'y',16)
 }
 if(!bk)return
 // The folded return stays outboard of the battery cover on the left.
 const brace=(u,v)=>{
  const k=v*2-1
  return [side*(5.648+.644*u+k*mix(.426,.331,u)),
   8.044+.124*u+.037*(1-k*k)-.023*k**8,
   z-.42-2.815*u+.086*k*(1-u)]
 }
 grid(coat,32,14,brace)
 for(const v of [0,1]){
  grid(coat,32,1,(u,h)=>{const p=brace(u,v);p[1]-=.107*h;return p})
  line(rim,sample(20,u=>brace(.084+.876*u,.117+.766*v)),.032,36)
  stud(...brace(.893,.229+.542*v),.073,zinc)
 }
 grid(coat,13,1,(v,h)=>{const p=brace(1,v);p[1]-=.107*h;return p})
}
export function supportTrim(bk,z){
 // Retain the shaped lip either side of the latch, with separate moulds
 // on the 3 and a low raised flange on the 6.
 for(const s of S){
  const corner=(u,v)=>{
   const x=mix(bk?1.031:1.188,bk?4.842:5.327,u)
   const cheek=Math.sin(pi*u)**.68
   return [s*(x-.131*v*u),
    6.957+.036*u+(bk?.21:.091)*cheek*sin(v*pi)-v*v*(bk?.093:.123),
    z-.197-.32*u**5+v*((bk?1.003:.624)-.513*u**3)]
  }
  grid(plastic,32,21,corner)
  for(const u of [0,1])grid(seal,16,1,(v,k)=>{const p=corner(u,v);p[1]-=(bk?.081:.176)*k;return p})
  grid(seal,30,1,(u,k)=>{const p=corner(u,1);p[1]-=(bk?.079:.169)*k;return p})
  line(coat,sample(25,u=>corner(u,1)),.036,38)
  if(bk){
   const ridge=(u,v)=>{
    const [x,y,d]=corner(u*.928,v)
    return [x,y+.152*(.49+.51*sin(pi*v))*(1-u**3),d]
   }
   grid(rim,25,16,ridge)
   for(const v of [0,1])grid(plastic,25,1,(u,h)=>{
    const p=ridge(u,v);p[1]-=.139*h;return p
   })
   grid(seal,15,1,(v,h)=>{const p=ridge(0,v);p[1]-=.143*h;return p})
   line(black,sample(17,v=>ridge(0,v)),.031,20)
  }
  // Push rivet, collar and the recessed outer fastener.
  const x=s*(bk?5.073:5.319),y=7.026,d=z-(bk?.537:.678)
  cyl(coat,[x,y,d],.222,.089,'y',32)
  tor(seal,[x,y+.056,d],.181,.034,'y',36)
  cyl(black,[x,y+.078,d],.113,.034,'y',6)
  cyl(steel,[x,y+.099,d],.044,.013,'y',18)
  for(const h of [1.783,3.611]){
   const a=s*h,t=z-.398-.473*(a/6.12)**6
   cyl(seal,[a,7.017,t],.098,.073)
   cyl(black,[a,7.067,t],.068,.033)
   box(plastic,[a,7.085,t],[.083,.009,.016])
  }
 }
}
export function warningDecal(x,y,z){
 const amber=mat(0xe7801c,.07,.52)
 box(ivory,[x,y,z],[.691,.012,.337],.004)
 box(amber,[x-.169,y+.009,z],[.339,.008,.333])
 const glyph=(dx,dz)=>[x+dx,y+.021,z+dz]
 line(black,[glyph(-.168,-.117),glyph(-.281,.093),glyph(-.052,.093),glyph(-.168,-.117)],.012,3)
 box(black,glyph(-.167,.005),[.021,.014,.077])
 cyl(black,glyph(-.167,.061),.013,.015)
 for(let i=0;i<5;i++){
  const a=tau*i/5
  box(black,glyph(.165+.069*cos(a),.069*sin(a)),[.104,.021,.055],.009,[0,-a-.455,0])
 }
 tor(black,glyph(.165,0),.027,.01,'y',16)
}
