import {control,caveat,plug,wirelabel,pcmWarning} from './ewd.js'
// Search indexes alternate part names and technical abbreviations.
import {parts} from './kit.js'
import {circuits,colors} from './wiring.js'
import {terminals} from './contacts.js'
import cat from './catalog.json'
const data=`fuelLid Fuel door
bumperF Front bumper MPS
hood Hood MPS|Key O opens the hood with the scoop.
scoop Hood scoop|Directs air to the top mount.
smile Bumper grille and air intake
frontBadge Badge Mazda
roof Roof panel|Five-door roof panel. Bodyshop drawing am3uub00000068, position 71. The roof curvature is estimated from production photos.
windshield Windshield
backWindow Heated rear window
wipers Front wipers
cowl Cowl panel
bumperR Rear bumper
hatch Liftgate
diffuser Lower rear bumper insert
spoiler Rear spoiler
pan Floor and center tunnel
cargo Cargo floor
firewall Firewall
subF Front subframe
subR Rear subframe
swayF Front anti-roll bar
swayR Rear anti-roll bar
rack Steering rack
column Steering shaft
wheelSteer Steering wheel
dash Dashboard
cluster Instrument cluster
console Center console and armrest
shifter Shifter 6MT|Cable-operated shift mechanism.
seatR Front passenger seat
seatL Driver’s seat
rearSeats Rear seats
mirrorCab Rearview mirror
block Cylinder block · L3 Turbo|MZR 2.3 DISI Turbo, inline four. Nominal diameter 87.5 mm, piston stroke 94 mm. 
sump Oil pan
head Cylinder head|DOHC, four valves per cylinder.
cover Valve cover|Coils and spark plug wells sit under the intercooler.
oilCap Oil filler cap
dip Oil dipstick
gearbox Six-speed manual transmission · 6MT|Front-wheel drive. Gearbox and differential shown together.
clutchDisc Clutch disc
belt Drive belt
alternator Alternator|The belt drives this pulley. Show the assembly to see its bearing, shaft, rotor, stator, regulator and housing.
starterMotor Starter
acComp A/C compressor
fuelrail Fuel rail|Pressure sensor on the rail.
rail Fuel rail pressure sensor · FRP|To follow the signal between 2K, 2P and 2R select «Wiring» in the part details.
hpfp HPFP · HPFP|Cam-driven high-pressure fuel pump. 
inlet Intake manifold
throttle Electronic throttle body · TP|Two coolant fittings on the housing. Follow their hoses in the cooling view «Cooling».
manifold Exhaust manifold
turbo Turbocharger · K04|The model uses the factory turbo.
heatshield Turbo heat shield
tmic Top-mount intercooler · TMIC|Core above the engine. Outside air enters through the hood scoop.
shroud Intercooler shroud|The shroud directs air into the core.
boostPipe Turbo to intercooler hose
airPipe Turbo inlet hose
maf MAF / IAT · mass airflow sensor|Combined air temperature and flow sensor.
filter Cone filter · high-flow filter| Housing diameter MAF unconfirmed.
airbox Factory airbox
battery Battery · Battery|Location from overview diagram Mazda. 
fusebox Fuse and relay box|Relay positions are approximate.
pcm Powertrain control module · PCM|Pins from the terminal table PCM for MZR 2.3 DISI Turbo. Connector geometry and location are approximate.
coolant Coolant reservoir
washer Washer tank
ps Electrohydraulic power steering · EHPAS|Power steering pump and reservoir.
bmc Brake master cylinder and reservoir|LHD assembly with two tank mounts, a fluid level plug, a shield and its bracket. The electrical circuit and vacuum line are still open.
abs Hydraulic unit ABS / DSC|The four upper unions connect both master cylinder circuits and the two front wheels. The two rear lines join the motor face. Port order follows am3uuw00002730. Pipe bends and electrical routes are estimates.
radiator Radiator
upperTie Upper crossmember
hoses Upper radiator hose|Radiator and head outlet housing. In figure am3uuw00006089 this is item 3. Geometry is approximate.
fan Radiator fan
fuelTank Fuel tank|Nominal capacity 60 L.
fuelpump In-tank fuel pump
fuelLine Fuel supply line
downpipe Downpipe| Exact shape and catalyst fitment are unknown.
exhaust Center exhaust section|Pipe and resonator geometry are approximate.
muffler Rear muffler and tips
starter Starter relay
clutch Clutch switch · CPP
pumpRelay Fuel pump relay
ac A/C relay
tank Fuel tank pressure sensor
app Accelerator pedal · APP
neutral Neutral switch
cruise Cruise buttons
pumpSpeed Fuel pump speed relay
brake Brake pedal switch
can CAN · module network
cv Vent valve EVAP
mainRelay Main relay
ignition Ignition switch and relay
ground Engine and body ground
af Sensor A/F upstream of catalyst
o2 Oxygen sensor HO2S
map MAP / BAT · boost pressure and air temperature
ocv Oil control valve · OCV
cmp Camshaft position sensor · CMP
knock Knock sensor · KS
ckp Crankshaft position sensor · CKP|Twin-bolt pickup facing the crank pulley pulse wheel. The sensor aligns with tooth 20 in this view. The measured static gap is 1.0 mm. Mazda specifies 0.5–1.5 mm. Installed timing and runout remain unverified.
wastegate Boost control solenoid
purge Purge valve EVAP
swirlSwitch Swirl flap position sensor
ect1 Coolant temperature · ECT 1
egr Valve EGR
ect2 Coolant temperature · ECT 2
ectGround Ground ECT
swirl Intake swirl solenoid
injectorRelay Injector relay
bcm Body control module · BCM
blower Heater blower
horn Horn
audio Head unit
lamp Front map light`
function label(id,name,desc=parts[id]?.does||''){
 let p=parts[id];if(!p)throw Error(id);p.search=(p.search||'')+' '+p.name;p.name=name;p.does=desc
}
for(let row of data.split('\n')){
 let ix=row.indexOf(' ');label(row.slice(0,ix),...row.slice(ix+1).split('|'))
}
for(let i=1;i<=4;i++){label('coil'+i,'Ignition coil No. '+i);label('plug'+i,'Spark plug No. '+i);label('inj'+i,'Injector No. '+i,'Direct injection.')}
for(let side of ['L','R']){
 for(let [k,n] of Object.entries({quarter:'Rear quarter',frontDoor:'Front door',rearDoor:'Rear door',fender:'Front fender',frontLiner:'Front fender liner',rearLiner:'Rear fender liner',skirt:'Side skirt',fog:'Fog light',light:'Headlamp assembly',Cpillar:'Rear pillar',quarterGlass:'Quarter glass',frameR:'Rear door frame',doorGlassR:'Rear window',doorGlassF:'Front window',Bpillar:'Center pillar',mirrorBase:'Mirror mount',mirror:'Side mirror',reflector:'Rear reflector',tail:'Tail lamp'}))label(k+side,n+(side==='L'?' · left':' · right'))
 for(let axle of ['F','R']){
  let f=axle==='F',code=axle+side,more=' · '+code
  for(let [k,n] of Object.entries({tyre:'Tire 225/40 R18',brake:'Brake disc '+(f?320:280)+' mm',caliper:'Brake caliper',wheel:'Alloy wheel 18 × 7,5',strut:f?'Strut McPherson':'Shock absorber',spring:'Spring',arm:f?'Lower control arm':'Rear suspension arms',link:'Anti-roll bar link',speed:'Sensor ABS'}))label(k+code,n+more,(f?'Front axle':'Rear axle')+(side==='L'?', left side.':', right side.'))
  const brake=parts['caliper'+code]
  if(f){
   label('shaft'+code,'Front drive shaft'+more)
   brake.name='Front brake caliper'+more
   brake.does='Ahead of the axle. Two pads, one piston, a fixed carrier and two sliding guides. The seals, spring, bleeder and caps share this group. Shapes and running gaps are estimates.'
   brake.search+=' bleeder dust seal boot pads piston carrier retaining clip guide pin am3uuw00005750 am3uuw00005751 am3uuw00005672'
  }else{
   brake.name='Rear brake caliper'+more
   brake.does='Behind the axle. The fixed carrier holds a sliding caliper with two pads, a return spring and a bleeder. Each parking brake cable branch ends at its caliper lever. Shapes and running gaps are estimates.'
   brake.search+=' rear carrier support guides dust seal spring handbrake lever bleeder am3uuw00003135 am3uuw00003136 am3zzw00007511'
  }
 }
}
const phrases={'Power':'Power','Sensors':'Sensors','Fuel':'Fuel','Cooling':'Cooling','Ground':'Ground','Exhaust':'Exhaust','Engine':'Engine','Ignition':'Ignition','Boost':'Boost','Electrical system':'Electrical system','Lighting':'Lighting','Doors and mirrors':'Doors and mirrors','Chassis and ABS':'Chassis and ABS','Connectors':'Connectors','Wiring diagrams':'Wiring diagrams','Engine / manual transmission':'Engine / mechanical','Engine / control':'Engine / control','Suspension':'Suspension','Locations':'Locations','HVAC / heater':'Climate and heating','Brakes':'Brakes','Gearbox / clutch':'Transmission and clutch','Drive shafts / hubs':'Drive shafts and hubs','Steering':'Steering','Body / cabin':'Body and cabin'}
let names=['Main power','Battery ground','Engine start','Fuel pump','Engine cooling','Power steering pump','Instrument cluster','Data link CAN','ABS / DSC','Body electronics','Wiper','Washer','Hatch latch','Rear window defroster','Horn','Front map light','Audio system','HVAC','Air conditioning']
for(let [id,c] of Object.entries(circuits)){
 c.system=phrases[c.system]||c.system;c.search=(c.search||'')+' '+c.name
 if(id==='sys11')continue
 if(c.pins){
  c.name=parts[id].name;c.does='Pins at the PCM. Wire colors and paths are approximate. Check connector orientation before service.'
  if(control[id]){
   const ref=control[id];c.ewd=ref;c.does=ref.ref+(plug[id]?' · connector 0140-'+plug[id]:'')+'. '+caveat+(c.pins.includes('2X')?' 2X — shared shield, there is no individual terminal 2X at the sensor.':'')
   if(id==='throttle')c.does='6 terminals. '+c.does
   if(id==='wastegate')c.does+=' 2AA runs to the solenoid. The pneumatic actuator is hose-operated.'
  }
  if(c.pins.includes('2AE'))c.does+=' '+pcmWarning('2AE')
  c.links.forEach((w,j)=>{
   let pin=c.pins[j],desc=(c.ewd?wirelabel(pin)+' · ':'')+terminals[pin]+'. '+c.does
   label(w,'PCM '+pin+' · '+c.name,desc)
   if(c.ewd)parts[w].doc=c.ewd.url
   c.legs[0].path[j+1].name=pin+' · '+terminals[pin]
  })
 }else{
  let i=Number(id.slice(3)),a=c.legs[0].path
  c.name=names[i]||parts[a[2]].name
  if([17,18,23,24].includes(i)&&i>18)c.name+=' · power window'
  c.does='System overview. Route is schematic, intermediate connectors and pins omitted. Check vehicle options.'
  label(a[1],'Harness · '+c.name,c.does)
 }
}
for(let [i,c] of Object.values(colors).slice(0,8).entries())c[0]=['yellow','sky blue','red','green','purple','white','orange','teal'][i]
for(let a of cat.items){a.keywords+=' '+a.category;a.category=phrases[a.category]||a.category;a.scope=a.scope.includes('2.3')?'2.3 DISI / A26M-R':'BL · check version'}
for(let [k,v] of Object.entries(terminals))terminals[k]=v.replace('fuel pressure','fuel pressure').replace('Reference voltage','Reference voltage').replace('Ground','Ground').replace('Control','Control').replace('Power','Power').replace('ignition','ignition')

