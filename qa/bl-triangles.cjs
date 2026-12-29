// Triangle witnesses in model coordinates. The stock BVH still locates candidate
// pairs. Its coplanar segment is an origin placeholder, and a collapsed triangle
// can produce a segment outside both meshes. Neither is evidence of a contact.
const assert=require('node:assert/strict')
module.exports=function makeCrossing(T){
  const eps=1e-10 // scene units, 1e-8 mm. Numerical tolerance only.
  const n1=new T.Vector3(),n2=new T.Vector3(),e=new T.Vector3()
  const inward=new T.Vector3(),d=new T.Vector3(),point=new T.Vector3()
  function separate(a,b,c,x,y,z){
    return Math.max(a,b,c)<Math.min(x,y,z)||Math.max(x,y,z)<Math.min(a,b,c)
  }
  function normal(t,n){
    n.subVectors(t.b,t.a).cross(e.subVectors(t.c,t.a))
    if(!n.lengthSq())return false
    n.normalize()
    return true
  }
  // Intersect one edge with the target plane. An edge in that plane
  // contributes the interval inside all three oriented half spaces.
  function edge(p,q,h,k,t,n,box,witness){
    if((h>eps&&k>eps)||(h< -eps&&k< -eps))return false
    let lo=0,hi=1
    if(Math.abs(h)>eps||Math.abs(k)>eps)lo=hi=Math.max(0,Math.min(1,h/(h-k)))
    let a=t.a,b=t.b
    for(let i=0;i<3;i++){
      inward.crossVectors(n,e.subVectors(b,a)).normalize()
      const u=inward.dot(d.subVectors(p,a)),v=inward.dot(d.subVectors(q,a))
      if(u< -eps&&v< -eps)return false
      if(u< -eps)lo=Math.max(lo,(-eps-u)/(v-u))
      if(v< -eps)hi=Math.min(hi,(-eps-u)/(v-u))
      if(lo>hi)return false
      a=b
      b=i===0?t.c:t.a
    }
    if(box||witness){
      point.lerpVectors(p,q,lo)
      if(box){
        box.expandByPoint(point)
        if(hi>lo)box.expandByPoint(point.lerpVectors(p,q,hi))
      }
      // distanceToTriangle only needs one point for a zero-length witness.
      if(witness)witness.set(point,point)
    }
    return true
  }
  function edges(t,u,n,box,witness){
    const a=n.dot(d.subVectors(t.a,u.a)),b=n.dot(d.subVectors(t.b,u.a)),c=n.dot(d.subVectors(t.c,u.a))
    if(Math.min(a,b,c)>eps||Math.max(a,b,c)< -eps)return false
    let hit=edge(t.a,t.b,a,b,u,n,box,witness)
    if(hit&&!box)return true
    hit=edge(t.b,t.c,b,c,u,n,box,witness)||hit
    if(hit&&!box)return true
    return edge(t.c,t.a,c,a,u,n,box,witness)||hit
  }
  function crossing(t,u,box,witness){
    const {a,b,c}=t,{a:x,b:y,c:z}=u
    if(separate(a.x,b.x,c.x,x.x,y.x,z.x)||separate(a.y,b.y,c.y,x.y,y.y,z.y)||
       separate(a.z,b.z,c.z,x.z,y.z,z.z))return false
    if(!normal(t,n1)||!normal(u,n2))return false
    const hit=edges(t,u,n2,box,witness)
    if(hit&&!box)return true
    return edges(u,t,n1,box,witness)||hit
  }
  // Exercise both traversal orders, including shared vertices and coplanar
  // triangles away from the origin. Coordinates must remain on both surfaces.
  const tri=(...xyz)=>new T.Triangle(...xyz.map(p=>new T.Vector3(...p)))
  const base=tri([5,5,8],[7,5,8],[5,7,8])
  for(const [other,expected] of [
    [tri([5,5,9],[7,5,9],[5,7,9]),[]],
    [tri([5,5,8],[6,6,8],[7,7,8]),[]],
    [tri([5,5,8],[5,5,8],[6,6,8]),[]],
    [tri([6.5,6.5,8],[7,6.5,8],[6.5,7,8]),[]],
    [tri([6,5,8],[8,5,8],[6,7,8]),[6,5,8,7,6,8]],
    [tri([7,5,8],[8,5,7],[8,5,9]),[7,5,8,7,5,8]],
    [tri([6,4,7],[6,4,9],[6,8,8]),[6,5,8,6,6,8]]
  ])for(const [t,u] of [[base,other],[other,base]]){
    const bounds=new T.Box3(),line=new T.Line3()
    assert.equal(crossing(t,u,bounds),!!expected.length)
    assert.equal(crossing(t,u,null,line),!!expected.length)
    assert.deepEqual(bounds.isEmpty()?[]:[...bounds.min,...bounds.max].map(x=>+x.toFixed(7)),expected)
    if(expected.length)for(const target of [t,u])
      assert(target.closestPointToPoint(line.start,d).distanceTo(line.start)<1e-8)
  }
  return crossing
}
