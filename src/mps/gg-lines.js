// Keep the electrical routes separate from BL. This is an installation
// study. Connector views and circuit continuity have not been established.
import {T,V,S,box,cyl,tor,rod,line,plastic,black,red,alloy,mat} from '../bl/kit.js'
const sheath=mat(0x212427,.05,.67),tape=mat(0x0e1012,.15,.39),nickel=mat(0xabaaa0,.57,.33)
const copper=mat(0xc49453,.65,.34)
function sleeve(curve,r,lo,hi,pitch=.05){
 const n=Math.floor(curve.getLength()*(hi-lo)/pitch)
 for(let i=0;i<n;i++){
  const a=lo+(hi-lo)*i/n,b=a+(hi-lo)*.58/n
  rod(black,curve.getPointAt(a).toArray(),curve.getPointAt(b).toArray(),r*1.121,12)
 }
}
function harness(piece,key,name,ref,start,end,points,r,wrap=[.12,.84]){
 piece(key,name,'electrics',ref,'Outer loom with estimated routing. No conductor colours, splices or pin assignments.',{
  connects:[start,end],ends:[points[0],points.at(-1)],bayBranch:true
 })
 const curve=new T.CatmullRomCurve3(points.map(V),false,'catmullrom',.43)
 line(sheath,points,r,Math.max(36,points.length*9),false,12)
 sleeve(curve,r,...wrap,Math.max(.044,r*.72))
 for(const t of [.084,.914]){
  const dt=Math.min(.067,.053/curve.getLength())
  rod(tape,curve.getPointAt(t-dt).toArray(),curve.getPointAt(t+dt).toArray(),r*1.168,16)
 }
}
function plug(x,y,z,w=.29){
 box(black,[x,y,z],[w,.224,.296],.042)
 box(plastic,[x,y+.11,z],[w*.57,.063,.163],.014)
 for(const s of S)box(tape,[x+s*w*.418,y+.013,z],[.027,.202,.305],.011)
 box(nickel,[x,y+.141,z+.034],[w*.415,.018,.03],.004)
}
export function ggBranches({piece}){
 const wire=(...a)=>harness(piece,...a)
 wire('batteryLead','Positive terminal to fuse box','charge','battery','relay',
  [[3.697,7.708,-1.361],[3.928,7.708,-1.361],[4.144,7.655,-.852],[4.196,7.491,-.462],[4.149,7.281,.388],[4.217,7.168,1.367],[4.42,7.121,1.858],[4.896,7.119,1.866]],.074)
 rod(red,[3.662,7.708,-1.361],[3.908,7.708,-1.361],.095,16)
 wire('batteryEarth','Battery earth to inner wing','wiring','battery','aprons',
  [[3.444,7.708,-3.109],[3.669,7.789,-3.138],[4.059,7.831,-3.24],[4.71,7.538,-3.138],[5.492,7.161,-2.761],[5.807,7.034,-2.625]],.057,[.18,.38])
 tor(copper,[5.831,7.03,-2.617],.086,.034,'y')
 cyl(alloy,[5.831,7.049,-2.617],.07,.114,'y',6)
}

export function ggEngineLoom({piece}){
 const wire=(...a)=>harness(piece,...a)
 wire('engineFeed','Engine loom at the firewall','wiring','bulkhead','coilLoom',
  [[1.115,7.21,-3.707],[1.115,7.188,-3.079],[1.393,7.112,-2.763],[1.569,7.312,-1.959],[2.194,7.284,-1.136],[2.472,7.331,-.436],[2.466,7.247,.303],[2.413,7.152,.458]],.073)
 cyl(tape,[1.115,7.227,-3.64],.151,.174,'z')
 wire('injectorSpine','Injector harness across the fuel rail','fuel','engineFeed','fuelSensor',
  [[2.466,7.276,.253],[2.669,7.472,.418],[2.823,7.638,1.135],[2.927,7.677,1.85],[2.633,7.447,2.591],[1.757,6.852,2.865],[1.214,6.863,3.217],[-.491,6.863,3.218],[-2.435,6.863,3.226],[-2.787,6.842,3.442],[-3.154,6.675,3.361],[-3.143,6.432,3.013]],.058)
 plug(-3.143,6.436,3.107,.25)
 for(let j=0;j<4;j++){
  const u=-.876+(j-1.5)*1.019
  wire('injectorTail'+(j+1),'Injector connector '+(j+1),'fuel','injectorSpine','injector'+(j+1),
    [[u,6.862,3.212],[u+.027,6.778,3.184],[u+.017,6.677,3.143],[u,6.542,3.02]],.033,[.15,.66])
  box(black,[u,6.62,3.062],[.153,.173,.13],.025)
 }
 wire('mafLead','MAF sensor connector and loom','turbo','relay','maf',
  [[4.915,7.093,2.635],[4.822,7.108,2.734],[4.631,7.31,2.775],[4.495,7.21,3.124]],.044)
 plug(4.519,7.309,2.991,.213)
 wire('throttleLead','Electronic throttle branch','intake','injectorSpine','tb',
  [[1.012,6.862,3.209],[1.371,6.791,3.438],[1.61,6.533,3.725],[1.647,6.36,4.229],[1.522,5.921,4.354],[1.499,5.448,4.187],[1.645,5.177,3.763]],.048)
 plug(1.665,5.239,3.811,.226)
 wire('dscLoom','DSC plug and right apron loom','absHydraulic','bulkhead','dsc',
  [[-5.956,7.487,-3.643],[-6.351,7.65,-2.884],[-7.154,7.95,-1.683],[-7.232,7.997,.437],[-6.831,7.838,1.654],[-6.344,7.239,2.525],[-6.144,7.104,3.461],[-6.157,6.856,4.11],[-6.022,6.476,4.432]],.069)
 plug(-6.021,6.431,4.443,.254)
 wire('fanHarness','Radiator fan harness','fan','dscLoom','fanMotor0',
  [[-6.138,6.902,4.034],[-6.033,6.904,4.392],[-5.59,6.653,4.904],[-5.414,6.697,5.562],[-4.516,6.676,5.845],[-3.278,6.681,5.849],[-2.634,6.507,5.841],[-2.487,5.933,6.569],[-2.441,4.498,6.574],[-2.333,4.607,6.728]],.051)
 plug(-2.333,4.607,6.528,.233)
 wire('fanBridge','Second fan motor branch','fan','fanMotor0','fanMotor1',
  [[-2.163,4.286,6.714],[-1.863,4.459,6.573],[.009,4.483,6.555],[1.862,4.467,6.563],[2.178,4.273,6.716]],.039)
 plug(2.257,4.273,6.524,.236)
}
