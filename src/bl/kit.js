import * as T from 'three'
import {RoundedBoxGeometry} from '../lib/RoundedBoxGeometry.js'
export {T}
export const parts={},models={},S=[-1,1],pi=Math.PI,tau=pi*2, sin=Math.sin,cos=Math.cos, abs=Math.abs,sq=x=>x*x, mix=(x,y,t)=>x+(y-x)*t,clamp=t=>Math.max(0,Math.min(1,t)),smooth=x=>(x=clamp(x),x*x*(3-2*x)), V=p=>new T.Vector3(...p)
export const sample=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
export const curve=(...pts)=>t=>{
 let i=0;if(t<=pts[0][0])return pts[0][1];while(i<pts.length-2&&pts[i+1][0]<t)i++
 let a=pts[i-1]||pts[i],b=pts[i],c=pts[i+1],d=pts[i+2]||c,h=c[0]-b[0],u=clamp((t-b[0])/h)
 return mix(b[1],c[1],smooth(u))+h*u*(1-u)*((1-u)*(c[1]-a[1])/(c[0]-a[0])-u*(d[1]-b[1])/(d[0]-b[0]))
}
export const mat=(color,metalness=.05,roughness=.5,opts={})=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,...opts})
export const paint=new T.MeshPhysicalMaterial({color:0xaf0815,metalness:.296,roughness:.272,clearcoat:.934,clearcoatRoughness:.138,side:T.DoubleSide}), black=mat(0x0b0e12,.14,.46),seal=mat(0x191c1f,.04,.62),tire=mat(0x16171a,.024,.674),plastic=mat(0x26292c,.1,.57), seam=mat(0x06080b,.02,.73),piano=mat(0x101317,.4,.19),alloy=mat(0xa2a4a4,.65,.39),chrome=mat(0xe3e6e7,.91,.18),steel=mat(0x51535a,.71,.46),rubber=mat(0x25262a,.08,.7),glass=mat(0x11212b,.21,.127,{envMapIntensity:.57,transparent:true,opacity:.82,depthWrite:false}),smoke=mat(0x0c161e,.2,.126,{envMapIntensity:.65,transparent:true,opacity:.868,depthWrite:false}),red=mat(0xac0815,.4,.25),amber=mat(0xe97614,.48,.19),ivory=mat(0xe1e4dc,.29,.23),yellow=mat(0xf4b525),blue=mat(0x215db0)
let g; const pending=new Map()
export function part(id,name,does='',file='base',extra={}) {
 if(parts[id]){g=models[parts[id].file].getObjectByName(id);return g}
 parts[id]={name,does,nodes:[id],file,...extra};g=new T.Group();g.name=id;(models[file]??=new T.Group()).add(g);pending.set(g,new Map());return g
}
export const shell=(id,name,desc)=>part(id,name,desc,'body')
export function put(m,geo,p,rot){
 if(rot)geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)))
 if(p)geo.translate(...p)
 const materials=pending.get(g);if(!materials.has(m))materials.set(m,[]);materials.get(m).push(geo)
}
export function finish(){
 for(const [obj,materials] of pending){for(const [m,list] of materials){
  let n=0,q=0;for(let b of list){n+=b.attributes.position.count;q+=b.index?.count??b.attributes.position.count}
  const p=new Float32Array(n*3),norm=new Float32Array(n*3),uv=new Float32Array(n*2),indices=n>=65535?new Uint32Array(q):new Uint16Array(q)
  let k=0,j=0;for(let b of list){const a=b.attributes;if(!a.normal)b.computeVertexNormals();p.set(a.position.array,k*3);norm.set(a.normal.array,k*3);if(a.uv)uv.set(a.uv.array,k*2)
   if(b.index)for(let i of b.index.array)indices[j++]=k+i;else for(let i=0;i<a.position.count;i++)indices[j++]=k+i;k+=a.position.count}
  const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(p,3));b.setAttribute('normal',new T.BufferAttribute(norm,3));b.setAttribute('uv',new T.BufferAttribute(uv,2));b.setIndex(new T.BufferAttribute(indices,1));b.computeBoundingSphere()
  let mesh=new T.Mesh(b,m);mesh.receiveShadow=true;obj.add(mesh)
 }materials.clear()} pending.clear()
}
export const box=(m,p,d,r=0,rot)=>put(m,r?new RoundedBoxGeometry(...d,2,r):new T.BoxGeometry(...d),p,rot)
export const ball=(m,p,d,rot,n=24)=>put(m,new T.SphereGeometry(1,n,Math.ceil(n/2)).scale(...d),p,rot)
export const cyl=(m,p,r,h,axis='y',n=24,r2=r)=>put(m,new T.CylinderGeometry(r,r2,h,n),p,axis==='z'?[pi/2,0,0]:axis==='x'?[0,0,-pi/2]:axis==='y'?null:axis)
export function rod(m,a,b,r,n=10,r2=r){let u=V(b).sub(V(a)),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),u.clone().normalize());put(m,new T.CylinderGeometry(r2,r,u.length(),n).applyQuaternion(q),V(a).lerp(V(b),.5).toArray())}
export function tor(m,p,r,s,axis='z',n=44,d=8){put(m,new T.TorusGeometry(r,s,d,n),p,axis==='z'?null:axis==='x'?[0,pi/2,0]:axis==='y'?[pi/2,0,0]:axis)}
export function line(m,pts,r=.02,n,closed=false,d=7){let path=new T.CatmullRomCurve3(pts.map(V),closed,'catmullrom',.43);put(m,new T.TubeGeometry(path,n||Math.max(8,pts.length*2),r,d,closed))}
export function grid(m,nu,nv,fn,flip=false){let p=[],idx=[],uv=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){let u=i/nu,v=j/nv;p.push(...fn(u,v));uv.push(u,v)
 if(i<nu&&j<nv){let a=j*(nu+1)+i,b=a+1,c=a+nu+1,e=c+1;idx.push(...(flip?[a,c,b,b,c,e]:[a,b,c,b,e,c]))}}
 let b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('uv',new T.Float32BufferAttribute(uv,2));b.setIndex(idx);b.computeVertexNormals();put(m,b)}
export function belt(m,a,b,n=36,s=3){grid(m,n,s,(u,v)=>a(u).map((q,i)=>mix(q,b(u)[i],v)))}
export function badge(x,y,z,w,dir=1,tilt=0){
 const f=(u,v,offset=0)=>[x+u*w,y+v*w,z+dir*(offset-v*w*tilt)]
 ball(piano,[x,y,z],[.512*w,.406*w,.07*w],[dir*-Math.atan(tilt),0,0])
 line(chrome,sample(47,t=>f(.496*cos(t*tau*47/48),.391*sin(t*tau*47/48),.048*w)),.044*w,64,true)
 line(chrome,[[-.48,.166],[-.29,.104],[-.112,-.03],[0,-.183],[.112,-.03],[.29,.104],[.48,.166]].map(a=>f(...a,.083*w)),.054*w,32)
}

