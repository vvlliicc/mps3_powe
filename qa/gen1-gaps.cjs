// Cross-sections of the finished, merged paint. Coordinates in decimetres.
// BK five-door D-D and GG A-A. Numbers identify the individual workshop plates.
const assert=require('node:assert/strict')
const {models,parts}=require('../check.cjs')
const {figures}=require('../src/mps/workshop.json')
function cut(id,z,axis=2) {
 const points=[]
 for(const {geometry,material} of models.body.getObjectByName(id).children){
  if(!material.isMeshPhysicalMaterial)continue
  const p=geometry.attributes.position.array,ix=geometry.index.array
  for(let i=0;i<ix.length;i+=3){
   for(let j=0;j<3;j++){
    const a=ix[i+j]*3,b=ix[i+(j+1)%3]*3
    if(p[a+axis]===p[b+axis]||(p[a+axis]-z)*(p[b+axis]-z)>0)continue
    const t=(z-p[a+axis])/(p[b+axis]-p[a+axis])
    points.push([0,1,2].map(k=>p[a+k]+t*(p[b+k]-p[a+k])))
   }
  }
 }
 return points
}
function edge(points,s,inner){
 // Rank transverse extremes and take the upper lip over the folded return.
 const candidates=points.filter(([x,y])=>s*x>4&&y>6)
 assert(candidates.length)
 const limit=Math.max(...candidates.map(([x])=>x*s*inner))
 return candidates.filter(([x])=>limit-x*s*inner<.0001).sort((a,b)=>b[1]-a[1])[0]
}
for(const [c,key,fig,stations] of [
 ['bk','hood','903173003',[-3,-2.5,-2,-1.5,-1,-.5,0,.5,1,1.5,2,2.5,3]],
 ['gg','hood','681105762',[-4,-3.5,-3,-2.5,-2,-1.5,-1,-.5,0,.5,1,1.5,2,2.5,3]],
 ['gg','boot','683457049',[-31,-31.5,-32,-32.5,-33,-33.5,-34,-34.5,-35]]
]){
 const id=c+'_'+key, widths=[],steps=[]
 assert(figures[c][parts[id].section].includes(fig))
 for(const z of stations){
  const panel=cut(id,z),body=cut(c+'MPS',z)
  for(const s of [1,-1]){
   const a=edge(panel,s,1),b=edge(body,s,-1)
   const width=(b[0]-a[0])*s*100,step=(a[1]-b[1])*100
   widths.push(width)
   if(key==='boot')steps.push(step)
   if(s===1&&process.argv.includes('--trace'))console.log(c,key,z,width.toFixed(3),step.toFixed(3))
  }
 }
 const range=arr=>[Math.min(...arr),Math.max(...arr)].map(n=>n.toFixed(3)).join('–')
 console.log(c,key,fig,widths.length,'gaps',range(widths),'mm',steps.length?steps.length+' steps '+range(steps)+' mm':'')
 assert(widths.every(w=>w>=2.5&&w<=4.5),id+' transverse gap')
 assert(steps.every(h=>h>=-1&&h<=1),id+' height difference')
}
// Door Adjustment. Compare longitudinal cuts on the flat and the upper
// shoulder. Never substitute the rocker trim for a door or the arch for
// the fixed quarter. Station registration to the drawing is approximate.
for(const c of ['bk','gg']){
 const bk=c==='bk', widths=[], offsets=[], failures=[]
 for(const side of ['L','R']){
  const s=side==='L'?1:-1,front=c+'_doorF'+side,rear=c+'_doorR'+side
  assert.deepEqual(figures[c][parts[front].section],[bk?'898528867':'678238423'])
  assert.deepEqual(figures[c][parts[rear].section],[bk?'898539223':'678238423'])
  for(const y of [3.9,4.35,5.8,6.3,7.05,7.35,7.55]){
   const skin=id=>cut(id,y,1).filter(p=>s*p[0]>7.5)
   const wing=skin(c+'MPS'),f=skin(front),r=skin(rear)
   const a=arr=>arr.reduce((p,q)=>q[2]>p[2]?q:p)
   const b=arr=>arr.reduce((p,q)=>q[2]<p[2]?q:p)
   function compare(j,x,z,lo,hi){
    const gap=(x[2]-z[2])*100,step=(z[0]-x[0])*100*s
    widths.push(gap)
    offsets.push(step)
    if(process.argv.includes('--trace')&&s===1)console.log(c,j,y,gap.toFixed(3),step.toFixed(3))
    if(gap<(bk?2.7:2.5)||gap>(bk?4.7:4.5)||step<lo||step>hi)failures.push([c,side,j,y,gap,step])
   }
   const upper=y>=5.8
   compare('front',b(wing.filter(p=>p[2]>-9)),a(f),...(bk?(upper?[-1,1]:[-.3,1.3]):upper?[-.8,1.2]:[-.3,1.7]))
   compare('middle',b(f),a(r),...(bk||upper?[-1,1]:[-.5,1.5]))
   if(y>=7)compare('quarter',b(r),a(wing.filter(p=>p[2]<-22)),-1,1)
  }
 }
 const range=ns=>[Math.min(...ns),Math.max(...ns)].map(x=>x.toFixed(3)).join(' to ')
 console.log(c,widths.length,'door gaps',range(widths),'mm and',offsets.length,'steps',range(offsets),'mm')
 assert.deepEqual(failures,[])
}
