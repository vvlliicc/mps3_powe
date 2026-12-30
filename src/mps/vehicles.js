import workshop from './workshop.json'

// Market specifications. Keep the US service references separate from the
// European dimensions. A chapter reference never establishes part fitment.
export const vehicles={
 bk:{year:2007,title:'Mazda 3 MPS · BK',type:'5-door hatchback',drive:'FWD',gear:'A26M-R',
  dimensions:[4435,1765,1465,2640],track:[1535,1525],brakes:[320,280],tyre:'215/45 R18',
  specification:'https://autocatalogarchive.com/wp-content/uploads/2023/01/Mazda-3-MPS-2007-UK.pdf#page=11',
  suspension:'MacPherson struts',outlets:1,
  notes:{tank:'Tank · fourth drawing',wiring:'00G-a and 00G-b · connectors and routing',bumper:'Mazdaspeed3 · fourth drawing',backBumper:'Mazdaspeed3 · third drawing',trans:'A26M-R',cooling:'L3 with TC',exhaust:'L3 with TC',front:'Front suspension · rows 1–6',rear:'Rear suspension · rows 1–9'}},
 gg:{year:2006,title:'Mazda 6 MPS · GG',type:'4-door sedan',drive:'AWD',gear:'A26MX-R',
  dimensions:[4765,1780,1430,2675],track:[1540,1540],brakes:[320,314],tyre:'215/45 R18',
  specification:'https://rx8nl.com/mwf/attach/97/5097/persbericht_MPS2006.pdf#page=18',
  suspension:'Double wishbones',outlets:2,
  notes:{wiring:'00G-a to 00G-c · routing views',bumper:'L3 with TC',backBumper:'L3 with TC',trans:'A26MX-R · third drawing',rear:'AWD · skip the 2WD drawing',front:'Upper arm and separate lower links',exhaust:'L3 with TC',diff:'Rear differential and seals',awd:'AWD coupling and oil temperature sensor',cooling:'Water pump · L3 with TC',transfer:'Transfer unit · oil seal, cooler and case'}}
}
export const titles={
 washerFrontMotor:'Front washer motor',
 washerRearMotor:'Rear washer motor',
 batteryService:'Battery cover and tray',
 washerTank:'Washer tank and motors',
 washerLocations:'Washer component index · L3 turbo, third drawing',washerLevel:'Washer fluid level sensor',
 washerNozzle:'Windscreen washer nozzle',cowlGrille:'Cowl grille and weatherstrip',
 washerHose:'Windscreen washer hose',washerMotor:'Windscreen washer motor',steeringGear:'Steering rack pipe connections',
 hoodLatch:'Bonnet latch',
 wgActuatorCheck:'Wastegate actuator inspection',
 wgSolenoidCheck:'Wastegate solenoid inspection',
 boostLayout:'Boost control system',
 valveFit:'Valve and guide inspection',
 tappetFit:'Tappet inspection',
 bcmLoc:'Body control module · location index',
 fuseMap:'F-01 · main fuse box',
 turboOil:'Turbocharger mounting and oil pipes',
 fuelModule:'Fuel pump cap and service cover',
 pumpParts:'Fuel pump module internals',
 evapCircuit:'EVAP system · L3 with TC',
 evapService:'Purge valve and canister',
 rearScreen:'Rear window defroster · 0912-1',
 frontRear:'Front to rear harness · 00C-2',
 senderCircuit:'Fuel gauge sender · 0114-2 routing',
 rearSeat:'Mazdaspeed6 rear seat installation',
 rearFrame:'Rear seat frame',
 acUnit:'A/C unit assembly',
 acValve:'Expansion valve',
 blower:'Blower assembly',
 clutchMaster:'Clutch master cylinder · A26MX-R',
 clutchSlave:'Release cylinder · A26MX-R',
 fluidLevel:'Brake fluid level switch',
 fuelCircuit:'Fuel delivery · 0114-2',
 startCircuit:'Starting · 0119-1',
 chargeCircuit:'Charging · 0117',
 oxygenCircuit:'Oxygen sensors · 0140-3c',
 neutralCircuit:'Neutral switch · 0140-3j',
 wgCircuit:'Wastegate · 0140-3k',
 frontLight:'Front combination lamp',rearLight:'Outer rear combination lamp',innerLight:'Inboard rear lamp',fogLight:'Front fog lamp',
 boostServo:'Power brake unit',master:'Master cylinder',powerSteering:'Power steering pump',mount:'Engine installation',absHydraulic:'DSC hydraulic unit',vacuumHose:'Power brake vacuum hose',
 ignition:'Ignition coils and plugs',charge:'Battery and alternator',starter:'Starter motor',hpfp:'High-pressure pump and unions',
 mechanism:'Cylinder block I · crankshaft, pistons and rods',lower:'Cylinder block II · covers and sump',
 head:'Cylinder head I · valves',valves:'Cylinder head II · camshafts',timing:'Timing chain drive',
 frontDoor:'Front door adjustment',rearDoor:'Rear door adjustment',hoodGap:'Bonnet to fender adjustment',lidGap:'Rear closure adjustment',wheels:'Wheels and tyres',
 egrWiring:'Engine controls · EGR connector 0140-316',oilFilter:'Filter cartridge and cover',oilCooler:'Oil cooler and cartridge',egr:'Exhaust gas recirculation valve',pistons:'Piston inspection',crank:'Crankshaft inspection',lubrication:'Lubrication system',turboMount:'Intake and turbo removal',
 fan:'Dual cooling fans',thermo:'Thermostat and housing',bottle:'Coolant reservoir',pump:'Water pump',
 bumper:'Front bumper',backBumper:'Rear bumper',front:'Front suspension',rear:'Rear suspension',
 frontShaft:'Front drive shafts',axle:'Front axle',backAxle:'Rear axle',trans:'Manual transaxle',steering:'Steering gear',brakes:'Brakes',
 awdRoute:'AWD harness layout · 0318',awdCircuit:'AWD electrical circuit · 0318',awdModule:'AWD module installation',
 transfer:'Transfer unit',propshaft:'Propeller shaft',diff:'Rear differential',rearShaft:'Rear drive shafts',awd:'AWD system',
 tank:'Fuel tank and straps',turbo:'Intake air system and turbocharger',engine:'Engine',radiator:'Radiator',wiring:'Grounding points',
 exhaust:'Exhaust',intake:'Intake manifold',intercooler:'Intercooler',cooling:'Cooling',hvac:'Heating and A/C',fuel:'Fuel system'
}
export function source(car,key){
 if(key==='spec')return vehicles[car].specification
 if(key && !workshop.pages[car]?.[key])throw Error('Unknown workshop section '+car+' '+key)
 return workshop.base[car]+(key?workshop.pages[car][key]:'')
}
export const sections=car=>Object.keys(titles).filter(key=>workshop.pages[car][key])
export const familyIds=(parts,code,filter=()=>true)=>Object.keys(parts).filter(k=>parts[k].vehicle===code&&filter(parts[k]))
