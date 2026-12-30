// Project the assembled parts through Three's camera, independently of the
// fitting equations. Heights here exclude the application header.
const assert=require('node:assert/strict')
module.exports=({T,models,bayLook,frameBay,swapsShroud})=>{
 // Canvas width, canvas height, reserved bottom space, badge right and bottom.
 const screens=[
  [1280,661,79,241,51],[1920,1021,69,241,51],[1024,709,79,241,51],
  [820,1121,121,241,51],[390,741,121,241,51],[360,538,121,241,51],
  [844,335,72,193,34],[568,242,72,193,34],[768,709,121,241,51],
  [320,466,121,241,51],[1024,421,79,241,51],[1440,841,79,241,51]
 ]
 for(const car of ['bk','gg']){
  const covered={photo:car,fit:[car+'_icCover']},open={photo:car,fit:[car+'_cooler']}
  assert(swapsShroud(covered,open)&&swapsShroud(open,covered))
  for(const v of [null,covered,{photo:true},{photo:car==='bk'?'gg':'bk',fit:[]}]){
   assert(!swapsShroud(v,covered))
  }
  const axis=new T.Vector3(...bayLook[car]).normalize()
  const part=id=>models.body.getObjectByName(id)
  const box=id=>new T.Box3().setFromObject(part(id))
  for(const [w,h,dock,right,bottom] of screens){
   const camera=new T.PerspectiveCamera(23,w/h,.05,650)
   const [eye,at]=frameBay(car,axis,camera.fov,w,h,dock,box,{right,bottom})
   camera.position.copy(eye)
   camera.lookAt(at)
   camera.updateMatrixWorld()
   const v=new T.Vector3()
   let x0=w,x1=0,y0=h,y1=0,badgeClearance=Infinity
   for(const key of ['battery','bulkhead','upperPanel','aprons','filler','dipstick','airbox','icCover','cooler','psBottle','expansion']){
    part(car+'_'+key).traverse(o=>{
     if(!o.isMesh)return
     const a=o.geometry.attributes.position
     for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).project(camera)
      const x=w*(1+v.x)/2,y=h*(1-v.y)/2
      x0=Math.min(x0,x);x1=Math.max(x1,x)
      y0=Math.min(y0,y);y1=Math.max(y1,y)
      if(x<=right)badgeClearance=Math.min(badgeClearance,y-bottom)
     }
    })
   }
   const reason=car+' '+w+'x'+h+' bay edges '+[x0,x1,y0,y1].map(x=>x.toFixed(1)).join(', ')
   assert(x0>0&&x1<w&&y0>0&&y1<=h-dock-8,reason)
   assert(badgeClearance>=4,reason+' label overlap '+badgeClearance)
   assert((x1-x0)/w>.87 || (y1-y0)/(h-dock-(y0>=bottom?bottom:0))>.84,reason+' underfilled')
   if(process.env.BAY_FRAME_LOG)console.error(reason,'dock at',h-dock)
  }
 }
}
