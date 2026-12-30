// Rear-harness service branches, 2007 Mazdaspeed3 five-door and 2006 Mazdaspeed6, US EWD.
// 0918-3, -5, -6 and -7 give the connector views and signal paths.
// Positions of breakouts and tape, wire lengths and bends are illustrative.
// The terminals follow the connector view, even on the mirrored assembly.
// The continental LH insert is not the US backup light. Keep it unassigned.
import {T,mat,rod,grid,line,cyl,tau} from '../bl/kit.js'
import {carrierLayout} from './rear-carriers.js'

export const bkRearEwd={
 '303':{circuits:['0918-3','0918-7'],system:'Rear harness R',ground:'G13',tails:'O/W',stop:'R/O'},
 '304':{circuits:['0918-3','0918-7'],system:'Rear harness R',ground:'G12 / G13 as shown in the 5-door diagram',tails:'O',stop:'R/G'},
 '504':{circuits:['0918-5'],system:'Rear harness R',ground:'G13',turn:'L'},
 '505':{circuits:['0918-5'],system:'Rear harness R',ground:'G12 / G13 as shown in the 5-door diagram',turn:'L/R'},
 '603':{circuits:['0918-6'],system:'Rear No.2 harness R2 via C-22',ground:'G15',reverse:'G/O'}
}

const quarter='Rear harness R',lid='Rear No.2 harness R2 via C-21'
export const ggRearEwd={
 '301':{circuits:['0918-7a','0918-3b'],system:quarter,ground:'G14',stop:'G/Y',tails:'LG/B'},
 '302':{circuits:['0918-7a','0918-3b'],system:quarter,ground:'G14',stop:'G/Y',tails:'LG/B'},
 '308':{circuits:['0918-3b'],system:lid,ground:'G14',tails:'LG/B'},
 '309':{circuits:['0918-3b'],system:lid,ground:'G14',tails:'LG/B'},
 '501':{circuits:['0918-5a'],system:quarter,ground:'G14',turn:'G/O'},
 '502':{circuits:['0918-5a'],system:quarter,ground:'G14',turn:'G/W'},
 '601':{circuits:['0918-6'],system:lid,ground:'G14',reverse:'R/Y'},
 '602':{circuits:['0918-6'],system:lid,ground:'G14',reverse:'R/Y'}
}

// One material per connector and colour allows the contact test to
// distinguish the two filaments and the tracer on each branch.
function harnessTools(car,bands){
 const finish=(name,color,metal=.04,rough=.61)=>mat(color,metal,rough,{name:car+' rear '+name})
 const tape=finish('loom wrap',0x161a21),band=finish('tape edge',0x33363b)
 const boot=finish('loom sleeve',0x252931)
 const palette={B:0x171923,G:0x339057,L:0x1a65bb,LG:0x89c865,Y:0xf5c62b,R:0xb22a23,O:0xe78928,W:0xdad7c8}
 const colours=new Map()
 function shade(id,code,stripe=false){
  const key=id+' '+code+(stripe?' stripe':'')
  if(!colours.has(key))colours.set(key,finish(key,palette[code.split('/')[stripe?1:0]]))
  return colours.get(key)
 }

 function lead(id,code,points){
  const tracer=code.includes('/')
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'catmullrom',.41)
  const steps=34
  const {normals,binormals}=path.computeFrenetFrames(steps,false)
  const centres=path.getSpacedPoints(steps)
  const coat=(m,lo,hi,n)=>grid(m,steps,n,(u,v)=>{
   const i=Math.round(u*steps),a=tau*(lo+(hi-lo)*v)
   return centres[i].clone().addScaledVector(normals[i],.0108*Math.cos(a))
    .addScaledVector(binormals[i],.0108*Math.sin(a)).toArray()
  })
  coat(shade(id,code),0,tracer?.75:1,tracer?6:8)
  if(tracer)coat(shade(id,code,true),.75,1,2)
 }
 function wrap(path,r){
  line(tape,path,r,Math.max(22,path.length*6),false,12)
  const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)),false,'catmullrom',.43)
  for(const x of bands){
   const half=.016/curve.getLength()
   rod(band,curve.getPointAt(x-half).toArray(),curve.getPointAt(x+half).toArray(),r+.005,12)
  }
 }
 function clip(g,s,x,y,end){
  // The visible run ends where the bundle disappears into the body-side
  // sleeve. It is a routing boundary, not an additional electrical plug.
  const p=g.end(-1,s*x,y,-.004)
  rod(boot,p,end,.041,16,.067)
  cyl(band,end,.079,.054,'z',18)
 }
 return {lead,wrap,clip}
}
const bk=harnessTools('BK',[.035,.386,.77]),gg=harnessTools('GG',[.089,.404,.797])
export function bkRearWiring(at,s,g){
 const {lead,wrap,clip}=bk
 const p=(x,y,z)=>[s*x,y,z]
 const wires=carrierLayout(true,s>0).filter(t=>t[4])
 for(const [x,y,role,id,row] of wires){
  const [a,b,c]=at(x,y,.036)
  const z=c+(x>.85?.43:.315)+.347
  const used=row.filter(Boolean)
  row.forEach((code,i)=>{
   if(!code)return
   const j=used.indexOf(code)-(used.length-1)/2
   const xx=a+(i-(row.length-1)/2)*.062
   const dx=.031*j
   const start=[[xx,b,z-.003],[xx,b,z+.069],[xx,b+(id==='603'?.085:-.085),z+.139]]
   const tail=id==='603'?
    [[-4.496+dx,8.317,-33.014],[-4.482+dx,8.483,-33.029],[-4.46+dx,8.579,-33.061]]:
    role==='turn'?
    [[6.406*s+dx,7.725,-32.285],[6.418*s+dx,7.53,-32.274],[6.439*s+dx,7.41,-32.263]]:
    [[7.209*s+dx,8.041,-31.617],[7.19*s+dx,7.894,-31.636],[7.16*s+dx,7.791,-31.674]]
   lead('0918-'+id,code,start.concat(tail))
  })
 }
 // R: the indicator and combined stop/tail sections share a rear-harness
 // wrap. R2: the liftgate lamp takes a separate path up the hatch.
 const join=p(6.748,7.269,-32.132)
 wrap([p(6.407,7.593,-32.28),p(6.429,7.442,-32.266),p(6.523,7.325,-32.224),join],.036)
 wrap([p(7.198,7.951,-31.626),p(7.16,7.796,-31.674),p(7.037,7.563,-31.797),p(6.896,7.372,-31.962),join],.05)
 const end=p(6.297,7.246,-32.68)
 wrap([p(6.78,7.286,-32.134),join,p(6.567,7.159,-32.37),end],.065)
 clip(g,s,.752,7.246,end)
 if(s<0){
  const lift=p(4.127,8.789,-33.528)
  wrap([p(4.489,8.414,-33.021),p(4.46,8.579,-33.064),p(4.333,8.764,-33.249),lift],.038)
  clip(g,s,.504,8.789,lift)
 }
}
export function ggRearWiring(at,s,g){
 const {lead,wrap,clip}=gg
 const p=(x,y,z)=>[s*x,y,z]
 for(const [x,y,role,id,row] of carrierLayout(false,s>0)){
  const [a,b,c]=at(x,y,.036)
  const z=c+(x>.85?.43:.315)+.347
  const used=row.filter(Boolean)
  row.forEach((code,i)=>{
   if(!code)return
   const j=used.indexOf(code)-(used.length-1)/2
   const xx=a+(i-(row.length-1)/2)*.062
   const dx=.031*j
   const start=[[xx,b,z-.003],[xx,b,z+.078],[xx,b+(x<.7?.088:-.088),z+.149]]
   const end=role==='inboard tail'?
    [[4.535*s+dx,8.169,-35.779],[4.563*s+dx,8.257,-35.786],[4.575*s+dx,8.351,-35.797]]:
    role==='reverse'?
    [[5.267*s+dx,8.017,-35.575],[5.252*s+dx,8.14,-35.590],[5.231*s+dx,8.232,-35.607]]:
    role==='turn'?
    [[6.578*s+dx,7.554,-34.933],[6.592*s+dx,7.428,-34.934],[6.612*s+dx,7.306,-34.943]]:
    [[7.403*s+dx,7.749,-34.110],[7.384*s+dx,7.599,-34.124],[7.362*s+dx,7.504,-34.150]]
   lead('0918-'+id,code,start.concat(end))
  })
 }
 // Separate branches in the quarter and the opening boot lid.
 const q=p(6.874,7.20,-34.729),r=p(6.70,7.149,-35.016)
 wrap([p(6.588,7.459,-34.933),p(6.612,7.306,-34.943),p(6.742,7.198,-34.894),q],.036)
 wrap([p(7.397,7.685,-34.111),p(7.384,7.599,-34.124),p(7.362,7.504,-34.150),p(7.315,7.439,-34.221),p(7.168,7.331,-34.452),q],.054)
 wrap([p(6.925,7.218,-34.699),q,p(6.768,7.153,-34.836),r],.066)
 clip(g,s,.806,7.164,r)
 const t=p(4.861,8.563,-35.801),u=p(4.604,8.707,-35.955)
 wrap([p(4.55,8.218,-35.783),p(4.575,8.351,-35.797),p(4.671,8.495,-35.818),t],.036)
 wrap([p(5.264,8.088,-35.587),p(5.231,8.232,-35.607),p(5.107,8.418,-35.692),t],.036)
 wrap([p(4.893,8.554,-35.788),t,p(4.779,8.634,-35.861),u],.057)
 clip(g,s,.557,8.698,u)
}
