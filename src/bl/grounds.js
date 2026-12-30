// US Mazdaspeed3, left-hand drive 5-door. The codes and general locations
// are indexed by zone. No per-pin association follows from visual proximity.
import {T,V,mat,part,parts,line,tor,rod,cyl,box} from './kit.js'
import {strands} from './wiring.js'
import {pdf} from './bodybook.js'
export const distribution='https://portal-diagnostov.com/en/2020/07/22/all-wiring-diagrams-for-mazda-3-mazdaspeed-2013-model/#:~:text=Ground%20Distribution'
const rows=[
 ['01','Behind left headlight',[6.406,6.322,4.917],64],
 ['02','Behind left headlight · lower',[6.335,5.431,5.062],64],
 ['03','Behind right headlight',[-6.385,6.235,4.882],64],
 ['06','Left side of engine, near firewall',[1.406,5.998,-.765],66],
 ['07','Rear top of engine',[-.641,6.777,-.69],66],
 ['08','Under left end of dash',[6.42,5.772,-6.182],72],
 ['09','Under left dash',[4.11,5.964,-6.514],72],
 ['10','Below center of dash',[.512,5.419,-6.49],72],
 ['11','Under center of dash · second mount',[-.429,5.244,-6.718],72],
 ['12','Under center console',[.25,3.091,-10.497],74],
 ['13','Left rear body harness',[6.347,7.745,-27.765],74],
 ['14','Front seat floor · shared G14 / G15 return',[-5.801,2.401,-12.119],74],
 ['15','Near right rear pillar',[-6.347,7.745,-27.765],74],
 ['16','Left liftgate header · 5HB',[3.72,12.786,-29.36],74],
 ['21','Right side of engine',[-3.338,5.98,.384],66],
 ['22','Front of engine',[-2.424,5.849,2.815],66],
 ['29','Right side of engine · 2.3 Turbo',[-3.442,5.478,-.491],66]
]
const jacket=mat(0x171b21,.089,.38),sheath=mat(0x323942,.13,.438),brass=mat(0xc5a360,.67,.312),plate=mat(0xa1a4a8,.66,.326),hex=mat(0x71757b,.71,.31)
const curves=Object.entries(strands).filter(([id])=>!id.endsWith('_2X')).map(([id,pts])=>{
 const c=new T.CatmullRomCurve3(pts.map(V),false,'catmullrom',.43)
 return [id,c.getPoints(Math.max(16,pts.length*(id.startsWith('wire_sys')?7:4)))]
})
const zones={64:'Engine bay',66:'Engine',72:'Instrument cluster',74:'Cabin and trunk'}
export const grounds=rows.map(([num,location,seat,page])=>{
 const code='G'+num,id='gnd'+code,zone=zones[page]
 const title=code+' · '+location
 const note='Ground point. '+location+'. Left and right refer to the direction of travel. Location and branch are approximate. The path in 3D cannot establish continuity.'
 part(id,title,note,'electro',{colors:['emB'],groundPoint:true,doc:pdf(page),manual:distribution,search:code+' G-'+num+' G'+Number(num)+' ground '+Number(num)+' ground earth negative '+location+' '+zone})
 // 00G-6, printed 48-20/21. G09 is on the instrument panel
 // harness. Use its path to the centre stack as a visual carrier only.
 if(code==='G09'){
  const p=parts[id]
  p.does+=' G09 follows the instrument panel harness in 00G-6. The visible branch represents the B and GY eyelet. The second eyelet depends on keyless equipment. Check steering side and market.'
  p.colors=['emB','emGY']
 }
 const mount=V(seat),bolt=mount.clone().add(new T.Vector3(0,.095,0))
 // Join to a point on the visible bundle, not an arbitrary end in space.
 const bend=code==='G06'?V([1.929,6.291,-.683]):code==='G12'?V([-.347,3.797,-7.523]):null
 // The rear distribution sheet defines actual return branches. Never
 // connect a light to a nearby PCM conductor by spatial proximity.
 const rear={G13:'wire_sysTurnGroundL',G14:'wire_sysStopGroundR',G15:'wire_sysTurnGroundR',G16:'wire_sysReGroundL'}[code]
 let best=Infinity,near,loom
 if(rear){near=mount.clone();loom=rear}
 else
 for(const [key,pts] of curves)for(let i=0;i<pts.length;i++){
  // Keep G09 on the body loom passing under the dash. A denser sample
  // on a nearby pedal-switch tail must not move this schematic junction.
  if(code==='G09'&&key!=='wire_sys16')continue
  const p=pts[i],d=p.distanceTo(bend||mount)
  if(d<best&&p.distanceTo(mount)>.719){best=d;near=p;loom=key}
 }
 const aim=(bend||near).clone().sub(bolt);aim.y=0
 if(aim.length()<.3)aim.x=mount.x>0?-1:1
 aim.normalize()
 const at=d=>bolt.clone().addScaledVector(aim,d).toArray()
 const tip=at(.474),mid=V(tip).lerp(bend||near,.47);mid.y+=.084
 const pts=[near.toArray(),...(bend?[bend.toArray()]:[]),...(code==='G12'?[[-.456,3.406,-8.539]]:[]),mid.toArray(),tip,at(.331)]
 if(!rear){
  if(code==='G09'){
   for(const side of [-1,1]){
    const path=pts.map(([x,y,z],i)=>[x,y,z+(i===0?.012:.019)*side])
    line(side<0?jacket:hex,path,.018,36,false,10)
   }
  }else line(jacket,pts,.052,36,false,12)
  const lead=near.clone().lerp(V(pts[1]),.2)
  rod(sheath,near.toArray(),near.clone().addScaledVector(lead.sub(near).normalize(),.118).toArray(),.079,16)
  rod(jacket,at(.247),at(.489),.073,18)
  rod(brass,at(.139),at(.295),.079,18)
  rod(plate,at(.102),at(.198),.083,14)
  rod(sheath,at(.317),at(.342),.078,18)
 }
 const [x,y,z]=seat
 box(sheath,[x,y-.011,z],[.376,.069,.336],.034)
 cyl(plate,[x,y+.047,z],.154,.058,'y',26)
 tor(brass,bolt.toArray(),.122,.033,'y',30)
 if(code==='G16')tor(brass,[x,y+.154,z],.125,.027,'y',30)
 cyl(plate,[x,y+.128,z],.111,.057,'y',25)
 cyl(hex,[x,y+.181,z],.096,.087,'y',6)
 cyl(plate,[x,y+.226,z],.058,.021,'y',18)
 return {id,code,zone,location,seat,visualJoin:pts[0],bundle:loom,page,source:distribution,reference:pdf(page)}
})
