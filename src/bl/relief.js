import {T,put,pi,grid,mix,sin,cos,tau} from './kit.js'
// Outlines for cast badges. Stroke ends, counters and edges are real geometry.
// Coordinates run left-to-right, top-to-bottom. A second outline cuts a counter.
const chars={
 M:[1.23,'0A 00 30 65 90 C0 CA 9A 93 67 57 33 3A'],
 Z:[1,'00 A0 A2 38 A8 AA 0A 08 72 02'],
 R:[1,'00 80 A2 A5 86 76 AA 7A 46 36 3A 0A','32 72 74 34'],
 D:[1,'00 80 A2 A8 8A 0A','32 72 78 38'],
 I:[.3,'00 30 3A 0A'],
 S:[.96,'20 A0 A2 32 34 84 A5 A8 8A 0A 08 78 76 26 05 02'],
 T:[1,'00 A0 A2 72 7A 4A 42 02'],
 U:[1,'00 30 38 78 70 A0 A8 8A 2A 08'],
 B:[1,'00 80 A2 A4 85 A6 A8 8A 0A','32 72 74 34','36 76 78 38'],
 O:[1,'20 80 A2 A8 8A 2A 08 02','32 72 78 38'],
 A:[1.1,'00 90 B2 BA 8A 87 37 3A 0A','32 82 85 35'],
 P:[1,'00 80 A2 A5 87 37 3A 0A','32 72 75 35'],
 E:[1,'00 A0 A2 32 34 94 96 36 38 A8 AA 0A'],
 L:[.86,'00 30 38 98 9A 0A'],
 F:[.88,'00 90 92 32 34 84 86 36 3A 0A'],
 X:[1,'00 30 53 70 A0 75 AA 7A 57 3A 0A 35'],
 '0':[.87,'20 70 92 98 7A 2A 08 02','22 72 78 28'],
 '1':[.6,'00 50 5A 2A 22 02'],
 '2':[.95,'00 80 A2 A4 86 26 28 A8 AA 0A 06 24 74 72 02'],
 '3':[.95,'00 80 A2 A4 85 A6 A8 8A 0A 08 78 76 36 34 74 72 02'],
 '4':[.9,'00 20 26 66 60 90 9A 6A 68 08'],
 '5':[.95,'00 A0 A2 22 24 84 A6 A8 8A 0A 08 78 76 06'],
 '6':[.9,'20 90 92 32 34 74 96 98 7A 2A 08 02','36 76 78 38'],
 '8':[.9,'20 70 92 94 75 96 98 7A 2A 08 06 25 04 02','22 72 74 24','26 76 78 28'],
 '.':[.24,'08 28 2A 0A'],'/':[.51,'40 60 2A 0A'],' ':[.437]
}
export function relief(m,text,center,h,w,axis='y',thick=.009,slant=.085,arc=0,slope=0){
 let run=[...text].map(k=>chars[k]||chars[' '])
 let sx=w/(run.reduce((a,ch)=>a+ch[0]+.156,0)-.156),x=-w/2
 for(let [advance,...contours] of run){
  if(contours.length){
   const [shape,...holes]=contours.map((p,j)=>{
     const points=p.split(' ').map(pair=>new T.Vector2(x+(parseInt(pair[0],16)/10+slant*(1-parseInt(pair[1],16)/10))*sx,h*(parseInt(pair[1],16)*.1-.5)))
     return j?new T.Path(points):new T.Shape(points)
   })
   shape.holes=holes
   const geom=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:false,steps:1})
   if(arc){
    const pos=geom.attributes.position
    for(let i=0;i<pos.count;i++){
     const ang=pos.getX(i)/arc,rad=arc-pos.getY(i)
     pos.setXY(i,sin(ang)*rad,arc-cos(ang)*rad)
    }
    geom.computeVertexNormals()
   }
   if(axis==='y')geom.rotateX(pi/2+slope)
   else if(axis==='z')geom.rotateX(pi)
   else if(axis==='-z')geom.rotateX(pi).rotateY(pi)
   else geom.rotateX(pi).rotateY(axis==='x'?pi/2:-pi/2)
   put(m,geom,center)
  }
  x+=(advance+.156)*sx
 }
}
// Curved plated ring and folded bird, with the dark inset visible through it.
export function wingMark(m,origin,w,axis='y',tilt=0){
 const at=(x,z,d)=>{
  const q=axis==='y'?[x,d,z]:axis==='x'?[d,-z,-x]:axis==='-x'?[-d,-z,x]:[x,-z,d+tilt*z]
  return q.map((k,i)=>origin[i]+w*k)
 }
 grid(m,80,12,(u,v)=>{
   let a=tau*u,b=tau*v
   return at((.47+.035*cos(b))*cos(a),(.373+.039*cos(b))*sin(a),.028*sin(b))
 })
 for(let side of [-1,1]){
   const pt=(u,v)=>{
    const x=.443*u
    const y=mix(.184-.337*Math.sin(u*1.49),.045-.25*Math.sin(u*1.304),v)
    return at(x*side,y,.008+.037*sin(pi*v)+.013*u)
   }
   grid(m,27,8,pt)
 }
}
