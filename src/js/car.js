import {parts,models,finish} from '../bl/kit.js'
import '../bl/skin.js'
import '../bl/study.js'
import '../bl/wheels.js'
import '../bl/inside.js'
import '../bl/detail.js'
import '../bl/induction.js'
import '../bl/body.js'
import '../bl/systems.js'
import '../bl/bay.js'
import {circuits,colors} from '../bl/wiring.js'
import '../bl/grounds.js'
import '../bl/cooling.js'
import {jobs,menu,procedures,places} from '../bl/tasks.js'
import '../bl/labels.js'
import '../bl/mechanism.js'
import '../bl/service-wiring.js'
import '../bl/verification.js'
import '../bl/esi-body.js'
import '../bl/esi-electric.js'
import '../bl/esi-service.js'
import '../bl/family.js'
for(const p of Object.values(parts))if(p.serviceDetail&&(p.alternative||p.spare===true))p.alternative=p.spare=true
finish()
export {parts,models,jobs,menu,procedures,places,circuits,colors}
export const shown={id:'ms3bl',name:'2013 Mazda 3 MPS BL',at:'mazda/'},cars=[shown],prefix='ms3bl~',show=()=>{},car={...shown,saveCar:true,driver:'left'}
export const sideName=s=>s==='passenger'?'right':'left',checks={},toolbox={},safety={},pathsFile='',insideFile=''
const area=(name,from,at,reach,turn=0)=>({name,view:{from,at,wide:true},light:{at,reach,turn}})
export const areas={car:area('Car',[35.6,16.23,35.5],[0,6.4,-12],25,16),bay:area('Engine bay',[2,26,15],[0,5.9,1.45],11),cabin:area('Cabin',[20,16,-12],[0,6.8,-14],16),rear:area('Rear axle',[14,7,-41],[0,4,-26.4],14,175),under:area('Underbody',[8,-32,-2],[0,3,-12],24)}
export const first=['body','chassis','base','cabin','electro']
export const files=Object.fromEntries(first.map((k,i)=>[k,{model:k,shell:!i,name:['Body','Chassis','Engine','Cabin','Wiring'][i],area:['car','car','bay','cabin','car'][i]}]))
export const hood={file:'body',parts:['hood','scoop'],pose:{pivot:[0,9.71,-4.024],axis:[1,0,0],deg:-55}}
export const together=[],bodyPanels=[],isWiring=p=>!!p?.colors

