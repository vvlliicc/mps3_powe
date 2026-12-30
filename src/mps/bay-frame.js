// Bound the cowl and the radiator support in the space above the view buttons.
// Both shroud states use the same fixed parts, including the rear battery box.
export const bayLook={bk:[.001,1,.557],gg:[.001,1,.49]}
export function swapsShroud(previous,next){
 const car=next.photo
 if((car!=='bk'&&car!=='gg')||previous?.photo!==car)return false
 const cover=car+'_icCover'
 return previous.fit.includes(cover)!==next.fit.includes(cover)
}
export function frameBay(car,axis,fov,width,height,covered,box,badge){
 const gg=car==='gg',aim=axis.clone().set(0,7.24,gg?2.14:2.06)
 const right=axis.clone().set(0,1,0).cross(axis).normalize()
 const up=axis.clone().cross(right)
 const slope=Math.tan(fov*Math.PI/360)
 const top=slope*(1-2*Math.min(.04,8/height))
 const bottom=slope*(1-2*Math.min(.48,(covered+10)/height))
 const side=slope*width/height*.989
 let upper=-Infinity,lower=Infinity
 const points=[]
 // Keep the old close framing when there is room, particularly in portrait.
 let distance=Math.max(gg?11.82:11.32,15.98*height/width)/(2*slope)
 const point=aim.clone()
 for(const key of ['battery','bulkhead','aprons','upperPanel']){
  const b=box(car+'_'+key)
  if(b.isEmpty())continue
  for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
   point.set(x,y,z).sub(aim)
   const h=point.dot(up),depth=point.dot(axis),across=point.dot(right)
   if(badge)points.push({x:across,h,depth})
   // At distance d, the vertical shift must lie between
   // upper - d * top and lower + d * bottom for all eight corners.
   upper=Math.max(upper,h+depth*top)
   lower=Math.min(lower,h-depth*bottom)
   distance=Math.max(distance,depth+Math.abs(across)/side)
  }
 }
 distance=Math.max(distance,(upper-lower)/(top+bottom))
 let shift=Math.max(upper-distance*top,Math.min(0,lower+distance*bottom))
 // Leave room for the top-left model label only when the bay reaches it.
 if(badge){
  const leftSlope=(2*(badge.right+5)-width)*slope/height
  const under=slope*(1-2*Math.min(.38,(badge.bottom+5)/height))
  const hits=points.some(({x,h,depth})=>x<(distance-depth)*leftSlope&&h-shift>(distance-depth)*under)
  if(hits){
   const limit=Math.max(...points.map(({h,depth})=>h+depth*under))
   distance=Math.max(distance,(limit-lower)/(under+bottom))
   shift=Math.max(shift,limit-distance*under)
  }
 }
 aim.addScaledVector(up,shift)
 return [aim.clone().addScaledVector(axis,distance),aim]
}
