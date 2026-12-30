// Cross-sections of the finished, merged paint. Coordinates in decimetres.
// BK five-door D-D and GG A-A. Numbers identify the individual workshop plates.
const assert=require('node:assert/strict')
const {models,parts}=require('../check.cjs')
const {figures}=require('../src/mps/workshop.json')
function cut(id,z,axis=2,segment=null) {
 const points=[]
 for(const {geometry,material} of models.body.getObjectByName(id).children){
  if(!material.isMeshPhysicalMaterial)continue
  const p=geometry.attributes.position.array,ix=geometry.index.array
  for(let i=0;i<ix.length;i+=3){
   const start=points.length
   for(let j=0;j<3;j++){
    const a=ix[i+j]*3,b=ix[i+(j+1)%3]*3
    if(p[a+axis]===p[b+axis]||(p[a+axis]-z)*(p[b+axis]-z)>0)continue
    const t=(z-p[a+axis])/(p[b+axis]-p[a+axis])
    points.push([0,1,2].map(k=>p[a+k]+t*(p[b+k]-p[a+k])))
   }
   // At a cut through a vertex the same endpoint may occur twice.
   if(segment)for(let a=start;a<points.length;a++)
    for(let b=a+1;b<points.length;b++)segment(points[a],points[b])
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
// Sample the selected sections every 2.5 mm, including both endpoints.
const stations25=(a,b)=>Array.from({length:(b-a)*40+1},(_,i)=>a+i/40)
for(const [c,key,fig,stations] of [
 ['bk','hood','903173003',stations25(-3,3)],
 ['gg','hood','681105762',stations25(-4,3)],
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

// Rear door to fixed quarter, Door Adjustment under workshop.json.
// BK C3U0911W002, lower C-C: a = 2.7–4.7, d = −0.5…+1.5 mm.
// GG A6E7714W025, F-F: a = 2.5–4.5, e = −0.5…+1.5 mm.
// Sections are horizontal. +Z points forward and +X to vehicle left.
// Positive step means the quarter sits outboard of the rear door.
// The drawing gives no absolute heights. These cuts probe the lower
// opening on both sides and do not establish the factory datum.
// A plain maximum over the body group can pick the wheel-arch bead
// when there is no quarter panel by the door. Find paint spans instead.
function lowerSkin(id,y,s){
 const segments=[]
 cut(id,y,1,(p,q)=>{
  if(Math.min(s*p[0],s*q[0])<7.5)return
  if(Math.abs(p[2]-q[2])<1e-10)return // transverse return
  segments.push(p[2]<q[2]?[p,q]:[q,p])
 })
 const spans=[]
 for(const [p,q] of segments.sort(([a],[b])=>a[2]-b[2])){
  const run=spans.at(-1)
  if(!run||p[2]>run[1][2]+.00001)spans.push([p,q])
  else if(q[2]>run[1][2])run[1]=q
 }
 // The arch ridge is about 6 mm across. This 12 mm support guard
 // distinguishes a panel from trim. It is not a factory dimension.
 return spans.filter(([p,q])=>q[2]-p[2]>.12)
}
const lowerFailures=[]
for(const c of ['bk','gg']){
 const bk=c==='bk',section=bk?'lower C-C':'F-F'
 const widths=[],steps=[]
 for(const [side,s] of [['L',1],['R',-1]])for(const y of [2.75,3.15,3.9,4.35]){
  const label=[c,side,section,'height mm',Math.round(y*100)]
  // The rear door skin spans the mid-door station. The forward edge
  // of the fixed quarter must be between there and the rear wheel axis.
  const panel=lowerSkin(c+'_doorR'+side,y,s).filter(([p,q])=>p[2]<-20&&q[2]>-20)
  const fixed=lowerSkin(c+'MPS',y,s).filter(([,q])=>q[2]<-20&&q[2]>(bk?-26.4:-26.75))
  if(panel.length!==1||fixed.length!==1){
   lowerFailures.push([...label,'door and quarter spans',panel.length,fixed.length])
   continue
  }
  const rear=panel[0][0],quarter=fixed[0][1]
  const gap=(rear[2]-quarter[2])*100,step=(quarter[0]-rear[0])*s*100
  widths.push(gap)
  steps.push(step)
  if(process.argv.includes('--trace'))console.log(...label,'rear/quarter Z mm',
    (rear[2]*100).toFixed(3),(quarter[2]*100).toFixed(3),'gap/step mm',gap.toFixed(3),step.toFixed(3))
  if(!(gap>=(bk?2.7:2.5)&&gap<=(bk?4.7:4.5)&&step>=-.5&&step<=1.5))
   lowerFailures.push([...label,'gap/step mm',gap,step])
 }
 const range=ns=>ns.length?[Math.min(...ns),Math.max(...ns)].map(x=>x.toFixed(3)).join(' to '):'unmeasurable'
 console.log(c,section,widths.length,'lower rear gap samples',range(widths),'mm, steps',range(steps),'mm')
}
assert.deepEqual(lowerFailures,[])

// At each longitudinal arch tangent the flank and crown use separate
// triangle grids. A Z-only interval test can miss an X discontinuity.
// Compare the outermost edge from each half-plane at the same height.
// The 0.001 mm threshold is a mesh continuity guard, not a body tolerance.
function archJoins(c,s,z,heights){
 const xs=heights.map(()=>[-Infinity,-Infinity])
 const ids=[c+'MPS',c+'_doorR'+(s===1?'L':'R')]
 for(const id of ids)for(const {geometry,material} of models.body.getObjectByName(id).children){
  if(!material.isMeshPhysicalMaterial)continue
  const p=geometry.attributes.position.array,ix=geometry.index.array
  for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){
   const a=ix[i+j]*3,b=ix[i+(j+1)%3]*3,d=ix[i+(j+2)%3]*3
   if(s*p[a]<7.5||s*p[b]<7.5||p[a+1]===p[b+1])continue
   if(Math.abs(p[a+2]-z)>.000005||Math.abs(p[b+2]-z)>.000005||Math.abs(p[d+2]-z)<.000005)continue
   const side=+(p[d+2]>z)
   for(const [k,height] of heights.entries()){
    const t=(height-p[a+1])/(p[b+1]-p[a+1])
    if(t<0||t>1)continue
    xs[k][side]=Math.max(xs[k][side],s*(p[a]+(p[b]-p[a])*t))
   }
  }
 }
 return xs.map(([a,b])=>Math.abs(a-b)*100)
}
for(const c of ['bk','gg']){
 const heights=[3.31,3.9,4.35,4.5,4.7,4.9],joins=[]
 for(const s of [1,-1])for(const axle of [0,c==='bk'?-26.4:-26.75])for(const t of [-1,1]){
  const z=axle+t*(c==='bk'?3.54:3.56)
  const deltas=archJoins(c,s,z,heights)
  for(const [i,delta] of deltas.entries()){
   assert(delta<=.001,[c,'arch tangent',s,z,'Y',heights[i],'mismatch mm',delta].join(' '))
   joins.push(delta)
  }
 }
 console.log(c,joins.length,'arch tangent samples, maximum mismatch',Math.max(...joins).toFixed(4),'mm')
}
