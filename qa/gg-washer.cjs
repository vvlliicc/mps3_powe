// GG L3 turbo washer detail. Invoked by gen1-manual.cjs after mesh merging.
// The independent shell and contact checks run there as well. All coordinates
// locate the modelled features, not original production tolerances.
'use strict'
const assert=require('node:assert/strict')
module.exports=({T,obj,grille,hood,screen,shells,bounds,touch,mm})=>{
 const groups=obj.children.flatMap(m=>shells(m.geometry))
 const by=(label,p,span,e=.005)=>{
  const hits=groups.filter(g=>{
   const b=bounds(g),c=b.getCenter(new T.Vector3()),d=b.getSize(new T.Vector3())
   return c.distanceTo(new T.Vector3(...p))<e && d.distanceTo(new T.Vector3(...span))<e
  })
  assert.equal(hits.length,1,label+' geometry')
  return hits[0]
 }
 const hits=(target,p,d,max)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,max).intersectObjects(target.children)
 const cap=groups.find(g=>{
  const b=bounds(g),size=b.getSize(new T.Vector3())
  return b.min.z>4.8 && b.max.y>7 && Math.abs(size.x-.514)<.001
 })
 assert(cap,'right filler cap')
 const tank=by('777497464 tank',[-6.055,4.78,5.196],[.86,1.304,.899])
 const grommet=by('243939631 seal 3',[-5.887,4.337,4.781],[.242,.242,.132])
 const sender=by('243939631 sensor 2',[-5.887,4.337,4.651],[.158,.158,.199])
 const connector=by('243939631 connector 1',[-5.488,4.307,4.303],[.17,.117,.139])
 assert(touch(grommet,tank)&&touch(sender,grommet),'sender not seated at tank')
 assert(groups.some(g=>bounds(g).min.z<4.35 && bounds(g).max.z>4.5 && touch(g,connector)),'missing sensor pigtail')
 const delivery=groups.find(g=>bounds(g).min.x<-6 && bounds(g).max.x<-6 && bounds(g).min.z<-3.49 && bounds(g).max.z>4.6)
 assert(delivery,'776706245 pump-to-cowl hose')
 for(const p of [[-6.324,6.927,3.606],[-6.528,7.891,-2.107]]){
  const ring=by('776706245 clip',p,[.118,.118,.032])
  assert(touch(delivery,ring),'clip misses hose')
 }
 const joint=by('776706245 joint 2',[-6.526,8.013,-3.614],[.138,.138,.266])
 assert(touch(delivery,joint),'feed misses joint')
 const feed=groups.find(g=>bounds(g).min.x<-6.5 && bounds(g).max.x>-3.7 && bounds(g).min.z<-3.6)
 const across=groups.find(g=>bounds(g).min.x<-3.8 && bounds(g).max.x>3 && bounds(g).max.z<-3.2)
 assert(feed&&across&&touch(feed,joint),'incomplete scuttle feed')
 // Estimated branch, not an identified OEM tee. Check continuity only.
 assert(touch(feed,across)||groups.some(g=>touch(g,feed)&&touch(g,across)),'missing common branch')
 for(const x of [-3.48,3.48]){
  assert(!hits(grille,[x,8.48,-3.569],[0,-1,0],.8).length,'blocked cowl slot '+x)
  const elbow=groups.find(g=>{
   const b=bounds(g),c=b.getCenter(new T.Vector3())
   return Math.abs(c.x-(x-.08))<.002&&Math.abs(c.z+3.569)<.002&&Math.abs(b.max.x-b.min.x-.208)<.002
  })
  assert(elbow&&touch(elbow,x<0?feed:across),'hose misses nozzle inlet '+x)
  for(const side of [-1,1]){
   const tab=by('777662831 snap tab',[x+side*.082,8.333,-3.569],[.037,.029,.094],.009)
   assert(grille.children.some(m=>touch(tab,m.geometry)),'clip misses cowl '+x+' '+side)
   const axis=[0,Math.sin(.512),-Math.cos(.512)]
   const seat=[x+side*.051,8.479,-3.569]
   const aim=offset=>[seat[0]+side*offset,seat[1]+.5*axis[1],seat[2]+.5*axis[2]]
   const direction=axis.map(q=>-q)
   const center=hits(obj,aim(0),direction,.51)[0],rim=hits(obj,aim(.024),direction,.51)[0]
   assert(center&&rim&&center.distance-rim.distance>.018,'filled spray recess '+x+' '+side)
   assert(!hits(grille,aim(0),direction,center.distance).length,'cowl in front of outlet')
   // Cast from just outside the recessed rim. The first intersection
   // must be the windscreen, even with the bonnet and wipers installed.
   const ray=new T.Raycaster(new T.Vector3(...seat),new T.Vector3(...axis),.102,12)
   const contact=ray.intersectObjects([obj,grille,hood,screen])[0]
   assert(contact&&contact.object.parent===screen&&contact.object.material.transparent&&contact.point.z<-6.8,
    'blocked nozzle '+x+'/'+side+' by '+contact?.object.parent.name+' at '+contact?.point.toArray())
  }
 }
 return mm(bounds(cap).getCenter(new T.Vector3()).x)
}
