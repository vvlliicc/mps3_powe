import {mazda} from './bodybook.js'
import {parts} from './kit.js'
import cat from './catalog.json'
export const jobs={},menu=[],procedures={},places={intake:{name:'Intake',now:'Cone filter · model variant',options:{stock:'Factory airbox'}}}
export const booklet='https://www.mazdausa.com/siteassets/pdf/owners-optimized/2013/mazdaspeed3/2013-mazda3-owners-manual.pdf'
export const spec='https://filecache.mediaroom.com/mr5mr_mazdaca/177329/download/2013%20MAZDASPEED3%20Specs%2C%20Features.pdf'
const urls={hpfp:569,tmic:592,shroud:592,coil1:1327,coolant:500,turbo:608,gearbox:1403,brakeFL:1958,belt:628,maf:706,inj1:551}
for(let [id,n] of Object.entries(urls))parts[id].doc=cat.items[n].url
const workshop=k=>mazda+'esicont/srvc/html/id'+k+'.html'
parts.bmc.doc=workshop('0411008013p3')
parts.abs.doc=workshop('041500801000')
for(const side of ['FL','FR']){
 parts['caliper'+side].doc=workshop('0411008009p3')
 parts['caliper'+side].manual=workshop('0411008010p3')
}
for(const side of ['RL','RR']){
 parts['caliper'+side].doc=workshop('041100800500')
 parts['caliper'+side].manual=workshop('041100800600')
 parts['brake'+side].doc=workshop('041100800400')
}
for(let [id,p] of Object.entries(parts)){
 if('coolant oilCap bmc battery fusebox washer ps dip coolCap'.split(' ').includes(id))p.manual=booklet+'#page=484'
 if(id.startsWith('tyre'))p.doc=booklet+'#page=596'
 if(/^(brake|wheel|caliper)/.test(id))p.doc??=spec+'#page=5'
 if(id==='fuelTank'||id==='block')p.doc=booklet+'#page=588'
 if(p.pins)p.specs=[['PCM',p.pins.join(' · ')]]
}
const head=(area,name,steps,manual)=>{
 const i=Object.keys(jobs).length,id='guide'+i,group=menu.find(m=>m[0]===area)||[area,[]];if(!group[1].length)menu.push(group);group[1].push(id)
 const path=steps.map(raw=>{
  const [id,what,drop,zone='bay']=raw
  const p=parts[id];if(!p)throw Error(id)
  let dir=zone==='under'?[.15,-1,.1]:zone==='cabin'?[.76,.44,-.31]:zone==='rear'?[.76,.51,-.81]:[.36,1,.594]
  return {part:id,do:what,area:zone,view:{fit:[id],look:dir,margin:zone==='under'?.7:.49,wide:true},...(drop?{removes:[id],motion:{kind:'pull',out:[[0,1.5,0],[0,2.4,.45]]}}:{})}
 })
 procedures[id]={name,steps:path};jobs[id]={name,area:path[0].area,part:path[0].part,parts:[],files:[...new Set(path.map(s=>parts[s.part].file))],procedures:[id],why:'Explore the 3D-model. These steps illustrate the layout. For removal, installation and testing use the workshop manual.',manual:manual||parts[path[0].part].doc||parts[path[0].part].manual||cat.exact_manual}
}
const cover=['shroud','See how the shroud covers the core. The next step hides the cover.',true],cooler=['tmic','The coils sit beneath the intercooler. Hide it in the 3D-view.',true]
head('Engine bay','Access the coils and spark plugs',[cover,cooler,['cover','Valve cover. Note the four plug wells.'],['coil1','Cylinder one coil. Lifted in this view, to show the plug.',true],['plug1','Spark plug under the first coil.']],parts.coil1.doc)
head('Engine bay','Fuel · HPFP and fuel pressure sensor',[['hpfp','HPFP. Open the pump details, to inspect its connections PCM.'],['fuelrail','Follow the steel feed line to the rail.'],['rail','Fuel pressure sensor. Open Wiring for the signal path 2K, 2P and 2R.'],['inj1','First of four injectors.']])
head('Engine bay','Intake and boost',[['filter','Air enters here. Change the filter type in the engine bay «BL model».'],['maf','Airflow and temperature sensor IAT.'],['airPipe','Intake hose to the turbo.'],['turbo','Turbocharger next to the firewall.'],['tmic','The top-mount intercooler cools the charge.'],['throttle','Throttle body at the manifold inlet.']],parts.tmic.doc)
head('Engine bay','Cooling circuit',[['coolant','Coolant reservoir.'],['hoses','Upper hose from radiator to head outlet.'],['hoseLower','Lower radiator hose to thermostat.'],['tbWaterA','First throttle heater hose.'],['tbWaterB','Second throttle heater hose.'],['bottleVent','Radiator vent line.'],['radiator','Radiator behind the front crossmember.'],['fan','Fans and control module.'],['ect1','Sensor ECT No. 1. Signal at terminal 2AH.']])
head('Engine bay','Power and charging',[['battery','Battery and terminals.'],['fusebox','Engine bay relay box. Relay locations are approximate.'],['alternator','Alternator at the accessory drive.'],['belt','Drive belt. Belt routing is approximate.']],parts.belt.doc)
head('Transmission and chassis','Shift mechanism 6MT',[['shifter','Gear lever and two cables.',false,'cabin'],['gearbox','Six-speed manual gearbox.'],['clutchDisc','Clutch and flywheel location.'],['shaftFL','Left front drive shaft.',false,'under']],parts.gearbox.doc)
head('Transmission and chassis','Front suspension and brakes',[['brakeFL','Front brake disc. Nominal diameter 320 mm.',false,'under'],['caliperFL','Caliper straddling the edge of the rotor.',false,'under'],['armFL','Lower control arm between the subframe and knuckle.',false,'under'],['linkFL','Front anti-roll bar link.',false,'under'],['strutFL','Upper strut mount.']])
head('Transmission and chassis','Exhaust from the turbo',[['turbo','Hot side of the turbo.'],['downpipe','Downpipe to the front section.',false,'under'],['exhaust','Center section and resonator.',false,'under'],['muffler','Rear muffler and twin outlets.',false,'under']],parts.turbo.doc)
head('Transmission and chassis','Power steering',[['ps','Electrohydraulic pump and tank.'],['rack','Steering rack and tie rods.',false,'under'],['column','Intermediate shaft.',false,'cabin'],['wheelSteer','Left-hand drive, as configured.',false,'cabin']],cat.items.find(m=>m.title==='Electronic Power Steering (2013)').url)
const dims=[['Wheelbase',2640,[9.91,3.19,0],[9.91,3.19,-26.4],[1,.12,.07]],['Length',4510,[10.2,1.42,9.7],[10.2,1.42,-35.4],[1,.16,.04]],['Width without mirrors',1770,[-8.85,4.11,10.95],[8.85,4.11,10.95],[.02,.18,1]],['Height',1460,[9.55,0,-12],[9.55,14.6,-12],[.43,.15,1]],['Front track',1535,[-7.675,.14,0],[7.675,.14,0],[.02,-.39,1]],['Rear track',1525,[-7.625,.14,-26.4],[7.625,.14,-26.4],[.02,-.39,-1]]]
menu.push(['Factory dimensions',['dimensions']])
procedures.dimensions={name:'Dimensions · Mazdaspeed3',steps:dims.map(([name,mm,from,to,look])=>({part:'pan',area:'car',do:name+' · '+mm.toLocaleString('en-US')+' mm. Factory five-door car 2.3 DISI Turbo, page 10-7. Line shows the measurement direction.',measure:{from,to},view:{fit:['bumperF','bumperR','frontDoorL','rearDoorR','roof','tyreFL','tyreRR'],look,margin:.71,wide:true},measureText:name+' · '+mm+' mm'}))}
jobs.dimensions={name:'Dimensions and track · 6 measurements',part:'pan',area:'car',parts:[],files:['body','chassis'],procedures:['dimensions'],why:'Stock vehicle dimensions Mazdaspeed3.  Reference dimensions, body alignment points BL unconfirmed.',manual:booklet+'#page=591'}

