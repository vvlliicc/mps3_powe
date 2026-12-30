import {parts} from '../js/car.js'
// Additional serviceable groups in the assembled bay and engine-only views.
// The optional hardpoints are available from the drawing index only.
const details=Object.keys(parts).filter(k=>parts[k].serviceDetail&&!parts[k].alternative&&!parts[k].spare)
const engineDetails=details.filter(k=>/^(genBL(?!Output)|startBL(?!Feed)|pcv|sealBolts|dipSeal|ocvBolt|thermoSeal|pumpOSeal|injSeat|purgeStay|joint)/.test(k))
const bayDetails=details.filter(k=>parts[k].file==='base'||/^(damperF|rackScreen|jointClip|shaftLockF|hidBallast)/.test(k))
// Figure coordinates in the Mazda USA 2013 LHD owner's manual and
// corresponding local presentation points on the reconstructed parts.
export const service=[
 ['coolant','Coolant reservoir',171,207,[-5.656,7.685,1.084]],
 ['oilCap','Oil filler',330,204,[-3.645,7.77,-.32]],
 ['bmc','Brake and clutch reservoir',813,133,[1.982,8.061,-2.134]],
 ['battery','Battery',971,173,[4.16,7.485,-1.186]],
 ['fusebox','Fuse box',1185,298,[6.138,7.555,2.514]],
 ['washer','Windshield washer',75,358,[-5.862,7.51,3.891]],
 ['ps','Power steering reservoir',145,318,[-5.235,7.231,4.112]],
 ['dip','Oil dipstick',465,488,[-1.787,6.77,4.216]]
]
export const bayPoints={...Object.fromEntries(service.map(([id,,,,pt])=>[id,pt])),shroud:[-.94,8.18,.43],tmic:[-.927,7.885,.42],coolCap:[-5.655,7.72,1.084],airbox:[4.7,7.263,3.732]}
export const serviceParts='evaporator txv drier acLines acLow acLiquid clutchMaster slave clutchPipe clutchSupply gearBracket selectCable shiftCable reverse gearBond1 gearBond2 masterPrimary masterSecondary psPressure psReturn'.split(' ')
export const coolingParts='heaterCore heaterA heaterB hoses hoseLower waterNeck waterRail tbWaterA tbWaterB bottleVent bottleReturn bottleLower oilThermo oilPipe waterFeed waterBack coolant coolCap radiator thermo coolPump oilHX turbo egr throttle'.split(' ')
export const engineParts=[...new Set([...engineDetails,...coolingParts,...('timingChain crankGear oilDrive oilDriven oilChain guide tensionArm tensioner oilGuide oilTension vvt frontSeal rearSeal headGasket block sump head cover oilCap dip gearbox clutchDisc pilotBearing clutchBoot clutchFork flywheel pressurePlate releaseBearing diffSealL diffSealR gearOil neutralPlug reversePlug belt crankLock crankPulley pumpPulley beltIdler1 beltIdler2 beltAuto tpSensor alternator starterMotor acComp fuelrail coil1 coil2 coil3 coil4 plug1 plug2 plug3 plug4 inj1 inj2 inj3 inj4 rail hpfp inlet throttle manifold turbo actuator tmic shroud boostPipe airPipe maf filter airbox downpipe fresh1 fresh2 fresh3 element bpv bpvHose chamber vacHose vAct checkV evapHose2 evapHose3 vacSwirl pcv wgHose wgReturn oilReturn oilFeed waterFeed waterBack turboStay waterBolt coolPump thermo oilHX oilF oilP oilS oilPump fuelQuick wastegate swirl coldPipe mafHose tmicStay breather manLower manUpper manSeal boxLid').split(' ')])]
export const bayLayout=[...bayDetails,...engineParts,...serviceParts,...('preCat catStay catShield gasketA fenderL fenderR frontLinerL frontLinerR lightL lightR smile bumperF fogL fogR frontBadge cowl windshield wipers dash strutTower bulk aprons firewall condenser acLines upperTie radiator hoses fan washer washStay washSeal washPump washPlug washFA washFB washFC washFD washFV washJetR washJetL bmc ps abs battery batteryLid fusebox pcm coolant coolCap heatshield starter ac mainRelay pumpSpeed pumpRelay injectorRelay swirlSwitch egr af purge ckp ect1 ect2 cmp map neutral knock ocv ground rack tieEndFL tieEndFR ballJointFL ballJointFR subF strutFL strutFR springFL springFR armFL armFR shaftFL shaftFR linkFL linkFR swayF bl8 bl12 bl13 bl14 bl15 bl16 bl20 bl23 bl24 bl25').split(' ')]
export const bayFit=['bulk','strutTower','upperTie','aprons']
export const bayLook=[0,1,.948]
