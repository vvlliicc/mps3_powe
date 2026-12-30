import {T,put,grid,clamp,curve,mix,pi,sin,seam,line,sample} from '../bl/kit.js'

// Cut the continuous flank at each shut line. Interpolate the existing vertex
// normals at cut points so the highlights still flow across adjacent panels.
export function doorSkins(g,s){
 const {bk,A,arch,piece,side,belt,sill,color}=g
 const code=s===1?'L':'R',label=s===1?'left':'right'
 const half=bk?.0185:.0175
 const edges=g.door.map((z,i)=>{
  const start=belt(z)
  const bottom=sill+.48
  // Leave the wheel opening and stamped return in the quarter. The
  // trailing cut follows the reference silhouette down to the rocker.
  // Only the panel gap and flushness bands are from Door Adjustment.
  const foot=-A+arch+(bk?.846:.741)
  const rear=bk?
   curve([bottom,foot+.29],[bottom+.27,foot+.072],[3.28,foot],[4.67,foot-.324],
    [6.25,-23.36],[7.53,-24.39],[8.96,z+.046],[start-.36,z-.041],[start,z]):
   curve([bottom,foot+.275],[bottom+.25,foot+.091],[3.28,foot],[4.58,foot-.226],
    [5.76,-23.19],[6.80,-24.013],[7.993,-25.341],[start-.59,z-.158],[start,z])
  function at(y){
   if(i===2)return rear(y)
   const t=clamp((start-y)/(start-bottom))
   return z+(i?.099:.471)*t+(.198-i*.17)*sin(pi*t)
  }
  // Pale highlights on the returned lip stop above the recessed channel.
  grid(seam,96,4,(u,v)=>{
   const y=mix(start,bottom,u)
   return side(s,at(y)+(v-.5)*(half*2+.027),y,-.058+.045*clamp(3.2-y))
  })
  for(const k of [-1,1])grid(seam,96,3,(u,v)=>{
   const y=mix(start,bottom,u)
   return side(s,at(y)+k*(half+.005*v),y,-.005-(.057-.045*clamp(3.2-y))*v)
  })
  // Rolled dark channel at the lip. The door skins stay separate, with
  // the physical cut below. This also shades the return at grazing angles.
  line(seam,sample(96,t=>{
   const y=mix(start,bottom,t)
   return side(s,at(y),y,-.004)
  }),bk?.022:.021,128)
  return at
 })
 function choose(which){
  if(!which||which===3)return piece('MPS')
  const front=which===1
  return piece('door'+(front?'F':'R')+code,(front?'Front':'Rear')+' door skin · '+label,
   'skin',front?'frontDoor':'rearDoor','Outer panel and handle. The glass, pillar and inner frame are separate from this skin.')
 }
 function patch(n,m,point){
  const source=new T.PlaneGeometry(1,1,n,m)
  const pos=source.attributes.position
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)pos.setXYZ(j*(n+1)+i,...point(i/n,j/m))
  source.computeVertexNormals()
  const ns=source.attributes.normal,ix=source.index.array
  const vertices=Array.from({length:pos.count},(_,i)=>{
   const y=pos.getY(i),z=pos.getZ(i)
   return [pos.getX(i),y,z,ns.getX(i),ns.getY(i),ns.getZ(i),...edges.map(f=>z-f(y))]
  })
  const panels=Array.from({length:4},()=>({indices:[],ids:new Map(),coords:[],normals:[]}))
  function clip(poly,edge,k){
   const out=[]
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length]
    const da=k*a[6+edge]-half,db=k*b[6+edge]-half
    if(da>=0)out.push(a)
    if(da*db<0)out.push(a.map((x,j)=>mix(x,b[j],da/(da-db))))
   }
   return out
  }
  for(let j=0;j<ix.length;j+=3){
   let poly=[vertices[ix[j]],vertices[ix[j+1]],vertices[ix[j+2]]]
   for(let i=0;poly.length&&i<4;i++){
    const pts=i===3?poly:clip(poly,i,1)
    if(pts.length>=3){
     const {ids,indices,coords,normals}=panels[i]
     const keys=pts.map(v=>{
      if(!ids.has(v)){
       ids.set(v,ids.size)
       coords.push(v[0],v[1],v[2])
       normals.push(v[3],v[4],v[5])
      }
      return ids.get(v)
     })
     for(let k=1;k<keys.length-1;k++)indices.push(keys[0],keys[k],keys[k+1])
    }
    if(i<3)poly=clip(poly,i,-1)
   }
  }
  for(const [i,{indices,coords,normals}] of panels.entries()){
   if(!indices.length)continue
   choose(i)
   const b=new T.BufferGeometry()
   b.setAttribute('position',new T.Float32BufferAttribute(coords,3))
   b.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
   b.setIndex(indices)
   put(color,b)
  }
  choose(0)
  source.dispose()
 }
 return {patch,choose,edges,half}
}
