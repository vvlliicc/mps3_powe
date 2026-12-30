"""Re-read every service article in the BL v0.3.0 review baseline.

No source images or manual prose are emitted. The map is a hand review of the
illustrations, their shared legends and the BL scene IDs. Unnumbered context
is kept out of the position list. Run from the repository with the local ZIP.
"""
import argparse
from collections import Counter
import csv
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
from zipfile import ZipFile

from esi import PICKS, SRVC, ROOT, plain, require

# Each line is an independent transcription of position order, with short
# in-house names. ~ marks a host or group, - an open item, ! wrong variant.
# A figure reference in brackets identifies a shared legend after other views.
# In the A26M-R clutch index, the first four items are on the separate pedal
# picture. Keep the original numbering on the second image.
PLATES = """
0110d9800400 13310 turbo Engine supports|batteryBracket ~mount1+subF mount4 mount3 ~block+gearbox|Tray support;Front isolator and cradle;Mount 4;Mount 3;Powertrain
0110d9800500 01771 turbo Belt hardware|beltAuto beltIdler2|Automatic tensioner;Idler
0110d9800800 06011 turbo Crank nose|crankLock crankPulley frontSeal|Locking screw;Belt pulley;Front crank seal
0110d9800900 02276 turbo Crank flange|- rearSeal|Seal fastener;Output seal
0110d9801300 06061 turbo Oil control|- ocv|Valve fastener;OCV
011106800200 06077 turbo Oil pan|~dip - sump|Gauge tube;Tube seal;Sump
011106800600 21096 turbo Oil drive|oilS oilGuide oilTension oilChain oilDriven oilPump|Pickup;Guide;Tensioner;Chain;Driven gear;Pump
011209800700 02303 turbo Water pump|pumpPulley coolPump -|Pump drive wheel;Pump body;Pump seal
011209801000 06088 turbo Expansion tank|bottleVent+bottleReturn+bottleLower coolant|Reservoir hoses;Expansion vessel
011209801200 02305 turbo Thermostat|~oilThermo hoseLower thermo -|Small branch;Lower radiator hose;Housing;Thermostat seal
011209801600 08616 turbo Fan|~wire_sys4 fan|Fan motor plug;Fan module
0113d7801400 12027 turbo Accelerator|~app app|APP plug;Pedal assembly
0114d9800600 16446 turbo Direct injection|~hpfp fuelrail - inj1+inj2+inj3+inj4|Pump delivery tube;Rail;Injector retainer;Four injectors
0114d9800900 05778 turbo Petrol pump|fuelCouple pumpRing fuelpump pumpSeal|Tank coupling;Lock ring;Pump module;Pump seal
0114d9801000 12073 turbo Pump breakdown|- - - ~fuelpump -|Pressure filter;Regulator;Pickup filter;Pump insert;Level sender
0114d9801600 12203 turbo Fuel tank|tankFeedSnap tankVapourSnap evapSnap tankStraps joinFuel ventFuel fuelLine pumpRing fuelpump pumpSeal fuelTank fillerCap neckProtector neckDust fillerShield filler|Supply fitting;Vapour fitting;Canister fitting;Tank bands;Neck coupling;Breather;Short fuel hose;Retainer;Pump module;Pump seal;Tank;Filler cap;Neck guard;Dust boot;Optional pipe shield;Filler pipe
0116f3096400 12221 turbo Evaporation|~rollValve evapSnap canisterBL -|Vapour hose;Coupling;Carbon canister;Mount
0116f3801000 12143 turbo EGR|~waterBack egr|Coolant branch;Recirculation valve
0116f3804300 12147 turbo Purge|~wire_purge_2AB ~vapourLine evapHose2 purge - evapHose3 checkV|Valve plug;Vapour line 1;Vapour line 2;Purge valve;Solenoid bracket;Vapour line 3;One-way valve
0116f3819800 12149 turbo Ventilation|~pcv - - pcv|Vent hose;Oil separator;PCV retainer;PCV valve
0116f3832300 08601 turbo Vent filter|~evapFilter evapFilter|Filter hose;Canister filter
011709800200 06092 turbo Charging|- - - ~wire_alternator_1AW+wire_alternator_1AX alternator|Cooling duct;Harness mount;B lead;Control plug;Alternator
011709800400 06094 turbo Generator internals|- - alternator - - - - - - - -|Rotor group;Stator group;Drive pulley;Rotor;Front bearing;Front housing;Insulation;Stator;Rectifier;Regulator;Rear housing
011709800500 12318 turbo Power supply|batteryLid ~wire_sys1 ~wire_sys0 ~battery ~battery battery - - ~pcm - ~battery+pcm|Battery lid;Negative lead;Positive lead;Enclosure;Hold-down;Battery;PCM set bolts;PCM guard 1;PCM plugs;Loom support;Tray and PCM
011806800200 06104 turbo Ignition|~wire_coil1_2BA+wire_coil2_2AW+wire_coil3_2AX+wire_coil4_2AT coil1+coil2+coil3+coil4|Coil plugs;Four coils
011910104500 15598 turbo Starter breakdown|starterMotor - - - - - - - - - - -|Solenoid;Shim;Rear housing;Brush assembly;Armature;Yoke;Planet set;Nose housing;Lever;Pinion;Ring gear;Shaft
011910800200 06108 turbo Starting|- ~waterRail - ~wire_sys2 starterMotor|Loom and support;Heater pipe;B lead;S plug;Starter motor
0140e5802400 11789 non-UK PCM|- pcm -|PCM guard 2;Controller;Controller mount
0213008004d8 05740 turbo Roll control|linkFL+linkFR ~swayF ~swayF swayF|Links;Brackets;Bushes;Front bar
0213008010e1 10887 turbo Engine cradle|~wire_sys25+wire_sys33 brakeClipFL+brakeClipFR tieEndFL+tieEndFR ~linkFL+linkFR ballJointFL+ballJointFR ~psPressure+psReturn subBracket ~subF mount1 swayF rack armFL+armFR - subF|Front speed plugs;Hose clip;Steering joint;Link nut;Arm joint;Fluid lines;Cradle supports;Cradle assembly;Mount 1;Roll bar;Rack;Lower arms;Optional bracket;Crossmember
031300800100 11419 shared Shafts|jointShaft shaftFL+shaftFR|Intermediate shaft;Half-shafts
0313008009l1 11421 turbo Intermediate shaft removal|~wire_sys25 tieEndFR ~linkFR - ballJointFR jointShaft -|Speed plug;Rod end;Link nut;Damper;Arm joint;Intermediate shaft;Clip
0313008010k7 08299 turbo Intermediate shaft breakdown|~jointShaft - - jointShaft - -|Shaft group;Bearing;Left seal;Shaft;Right seal;Support
0313008011k7 05947 turbo Intermediate shaft assembly|- - - - jointShaft|Support;Right seal;Bearing;Left seal;Shaft
031300801900 08416 shared Half-shafts|speedFL+speedFR - tieEndFL+tieEndFR ~linkFL+linkFR - brakeClipFL+brakeClipFR ballJointFL+ballJointFR shaftFL+shaftFR shaftClipFL -|Wheel sensors;Hub nut;Rod end;Link nut;Damper;Brake hose clip;Arm joint;Half-shafts;Shaft clip;Intermediate clip
0411001903p3 05749 turbo Front brake hose|brakePipeFL+brakePipeFR brakeClipFL+brakeClipFR brakeHoseFL+brakeHoseFR|Fixed brake line;Retainer;Flexible hose
041100800100 10298 LHD Hydraulic brakes|- - ~bmc ~bmc ~brake brake ~brakeRL+brakeRR+caliperRL+caliperRR ~brakeFL+brakeFR+caliperFL+caliperFR ! ! !|Vacuum line;Brake fluid;Master cylinder;Servo;Brake pedal;Stop switch;Rear brakes;Turbo front brakes;Other front brakes;Diesel pump;Stop-start sensor
0411008007p3 05750 turbo Front pad service|brakeClipFL+brakeClipFR ~caliperFL+caliperFR ~caliperFL+caliperFR ~caliperFL+caliperFR caliperFL+caliperFR ~caliperFL+caliperFR|Hose clip;Spring clip;Cap;Bolt;Calipers;Pads
0411008009p3 05751 turbo Front calipers|brakeHoseFL+brakeHoseFR ~caliperFL+caliperFR ~caliperFL+caliperFR ~caliperFL+caliperFR caliperFL+caliperFR ~caliperFL+caliperFR ~caliperFL+caliperFR ~caliperFL+caliperFR ~caliperFL+caliperFR brakeFL+brakeFR|Flex hose;Spring clip;Cap;Slider bolt;Calipers;Pads;Boot;Carrier bolt;Carrier;Front rotors
0411008010p3 05672 turbo Caliper internals|~caliperFL+caliperFR ~caliperFL+caliperFR ~caliperFL+caliperFR ~caliperFL+caliperFR ~caliperFL+caliperFR ~caliperFL+caliperFR|Bleeder cap;Bleeder;Piston;Dust boot;Hydraulic seal;Body
0411008013p3 05754 LHD-turbo Master cylinder|~bmc ~bmc ~bmc ~clutchSupply ~masterPrimary+masterSecondary ~bmc ~bmc ~bmc ~bmc ~bmc ~bmc|Outer nut;Insulator;Fluid switch plug;Reservoir hose;Brake lines;Flange nut;Insulator mount;Master assembly;Cap;Reservoir;Hydraulic cylinder
0411008037p3 08587 LHD-turbo Brake booster|- - - ~bmc -|Vacuum hose;Pushrod pin;Nut;Servo;Gasket
0412008017f4 05759 turbo Parking brake|- - - - - -|Switch plug;Adjuster;Bolt;Handbrake lever;Nut;Control cable
041500801000 07239 shared DSC unit|~wire_sys8 ~masterPrimary+masterSecondary+brakePipeFL+brakePipeFR+brakePipeRL+brakePipeRR - ~abs - abs|DSC plug;Hard lines;Bolt;Unit and mount;Bracket;Hydraulic controller
041500802100 10295 LHD Stability control|- speedRL+speedRR speedFL+speedFR abs -|DSC button;Rear sensors;Front sensors;Controller;Internal pressure sensor
0510008003c4 08404 A26-turbo Clutch|clutchBoot releaseBearing clutchFork pressurePlate clutchDisc pilotBearing flywheel|Fork boot;Release bearing;Fork;Pressure cover;Disc;Pilot bearing;Flywheel
051000800400 07962[07331] LHD Pedal index|~bmc clutchMaster ! clutchPedal|Brake reservoir;Clutch master;Stop-start stroke sensor;Clutch pedal
051000800400 07331 A26 Clutch index|slave ~flywheel+pressurePlate+clutchDisc flywheel pilotBearing clutchDisc pressurePlate releaseBearing|Slave cylinder;Clutch group;Flywheel;Pilot bearing;Disc;Cover;Release bearing
051000801200 06225[05511] LHD Pedal|clutchPlug clutch - interlock pedalNut clutchPedal clutchMaster ~clutchPedal|CPP plug;Position switch;Interlock plug;Interlock;Nuts;Pedal assembly;Hydraulic master;Pedal rubber
0515l1800500 05931 A26 Transaxle|gearbox diffSealL+diffSealR reverse neutral gearOil|Six-speed gearbox;Differential seals;Reverse switch;Neutral switch;Gear oil
051600800100 05937[09831] A26 Gear control|~shiftCable+selectCable+shifter|Remote shift group
051600800200 05940 A26 Shift controls|- - shiftCable selectCable shifter|Retainer;Bulkhead grommet;Shift cable;Selector cable;Lever
0614008009d3 02291 LHD Steering|- rack|Rack insulator;Steering rack
061400805000 06911 shared EHPAS|~wire_sys5 ~psPressure+psReturn ~ps ~ps - ~ps ~psReturn ~ps|Pump plug;Pressure lines;Reservoir;Pump and lines;Mounts;Suction hose;Return hose;Pump
071100360100 10956[10957] LHD Cabin filtration|- - ~filterCabin ~filterCabin|Screw;Access cover;Filter 2;Filter 1
071100800900 04009 shared Rear heating|- ~rearHeat ~rearHeat ~rearHeat|Fastener;Duct 1;Duct 2;Duct 3
091000800400 08337 MPS Front fascia|- - - - - - - - ~smile - ~bumperF - ~smile ~fogL+fogR frontBadge bumperF|Screw A;Guard;Fastener B;Screw C;Inlet guide;Screw D;Seal panel;Screw E;Rear mesh;Screw F;Lower lip;Fastener G;Front mesh;Fog surrounds;Emblem;Fascia
091000800800 05464 shared Rear fascia|- - - reflectorL+reflectorR bumperR|Fastener A;Side mount;Screw B;Reflectors;Fascia
091100520000 10331 5HB Side doors and hatch|frontDoorL+frontDoorR - - - - - - - rearDoorL+rearDoorR - - hatch|Front doors;Front carrier;Rear check;Rear hinge;Front pad;Front check;Front hinge;Rear carrier;Rear doors;Gas stays;Hatch hinges;Liftgate
091800800100 11637 5HB Exterior lights|- ~mirrorL+mirrorR reverse ~lightL+lightR fogL+fogR - ~spoiler - ~tailL+tailR ~tailL+tailR -|Automatic light sensor;Repeater;Reverse switch;Front combination lamp (halogen or discharge);Fog lamps;HID controller;Upper brake lamp;Plate lamp;Hatch lamps;Outer rear lights;Level sensor
091800800100 10320 5HB Interior lights|- - - - - ~lamp - - - - - - - ! -|Level switch;AFS button;Dome;Ambient;Mirror lamp;Reading lamp;Hazard switch;Lock lighting;AFS controller;Glovebox lamp;Light stalk;Angle sensor;Column switch;Sedan boot lamp;Hatch cargo lamp
"""

def digest(name):
    return hashlib.sha256(name.lower().encode()).hexdigest()[:16]


def image(z, raw, suffix):
    names = set(re.findall(r'<img src="images/(\w+)\.png"', raw))
    names = [n for n in names if n.endswith(suffix)]
    require(len(names) == 1, (names, suffix))
    fig = names[0]
    require(z.read(SRVC+'images/'+fig+'.png').startswith(b'\x89PNG\r\n\x1a\n'), fig)
    return fig


def record(k, fig, n, scope, title, label, key, name, ids):
    state = {'-':'open','!':'excluded','~':'group'}.get(key[0], 'direct')
    keys = '' if state in ('open','excluded') else key.lstrip('~')
    if keys:
        require(set(keys.split('+')) <= ids, (k, n, keys))
    return ['id'+k, fig, n, scope, title, label, state, keys, digest(name)]


# Separate audit: these shared rear brake pages are outside the frozen
# set of 209 articles. Do not merge their repeated callouts into the baseline.
REAR_BRAKES = """
0411001904h5 07511 16-inch Rear hose|brakePipeRL+brakePipeRR brakeClipRL+brakeClipRR brakeHoseRL+brakeHoseRR|Pipe;Wheelhouse clip;Flexible hose
041100800300 07512 shared Rear pad service|- ~caliperRL+caliperRR ~caliperRL+caliperRR ~caliperRL+caliperRR caliperRL+caliperRR ~caliperRL+caliperRR|Parking brake cable;Spring clip;Guide cap;Slider bolt;Caliper;Pad pair
041100800500 03135 shared Rear brake mounting|- brakePipeRL+brakePipeRR brakeClipRL+brakeClipRR ~caliperRL+caliperRR ~caliperRL+caliperRR ~caliperRL+caliperRR ~caliperRL+caliperRR+brakeHoseRL+brakeHoseRR ~caliperRL+caliperRR brakeHoseRL+brakeHoseRR caliperRL+caliperRR ~caliperRL+caliperRR ~caliperRL+caliperRR ~caliperRL+caliperRR brakeRL+brakeRR|Parking brake cable;Pipe;Wheelhouse clip;Spring clip;Guide cap;Slider bolt;Caliper and attached hose;Guide boot;Flexible hose;Caliper;Pad pair;Carrier bolt;Fixed carrier;Rotor
041100800600 03136 shared Rear caliper housing|~caliperRL+caliperRR ~caliperRL+caliperRR ~caliperRL+caliperRR ~caliperRL+caliperRR|Piston dust seal;Bleeder cap;Bleeder;Casting
"""


def positions(z, pages, ids, plates=PLATES):
    result = []
    for spec in plates.strip().splitlines():
        head, keys, labels = spec.split('|')
        k, code, scope, topic = head.split(' ',3)
        raw = pages[k]
        first, _, shared = code.rstrip(']').partition('[')
        fig = image(z, raw, first)
        legend = image(z, raw, shared) if shared else fig
        before = plain(raw.split('<img src="images/'+fig)[0])
        if scope in ('turbo','LHD-turbo','A26-turbo'):
            require('MZR 2.3 DISI Turbo' in plain(raw.split('</title>')[0]), k)
        if 'A26' in scope:
            require('A26M-R' in before and ('B76M-R' not in before or before.rfind('B76M-R') < before.rfind('A26M-R')), k)
        if scope.startswith('LHD') and first!='07962':
            require('L.H.D.' in before and before.rfind('L.H.D.') > before.rfind('R.H.D.'), k)
        if scope == '16-inch':
            require('16-inch brakes (rear disc plate outer diameter is 280 mm' in before, k)
        if scope == 'MPS':
            require('MPS Type' in before, k)
        if scope == 'non-UK':
            require(before.endswith('Except for U.K. specs.'), k)
        if shared:
            require(raw.index(fig) < raw.index(legend), k)
        after = raw.split('images/'+legend,1)[1].split('<img ',1)[0]
        cells = [plain(tr).split(' (See')[0] for tr in re.findall(r'<tr\b.*?</tr>', after, re.S) if re.match(r'^\d+ ',plain(tr))]
        require(len(cells) == (11 if k=='051000800400' else len(keys.split())), (k,cells))
        for n, pair in enumerate(zip(keys.split(),labels.split(';'),strict=True),5 if first=='07331' else 1):
            key, label = pair
            number, name = cells[n-1].split(' ',1)
            require(int(number) == n, (k,n))
            result.append(record(k,fig,n,scope,topic,label,key,name,ids))
    return result


def panels(z, pages, ids):
    k = '098007739700'
    raw = pages[k]
    fig = image(z, raw, '00068')
    before, section, other = raw.split('images/'+fig+'.png')
    require(plain(before).endswith('5HB European (L.H.D. U.K.) specs. <img src="'), k)
    sheets = json.loads((ROOT/'src/bl/sheetmetal.json').read_text())
    names, layers = [], []
    for tr in re.findall(r'<tr\b.*?</tr>',section.split('</tbody>')[0],re.S):
        cells = [plain(cell) for cell in re.findall(r'<td\b.*?</td>',tr,re.S)]
        if not cells:
            continue
        if cells[0].isdigit():
            require(int(cells[0]) == len(names)+1, cells)
            names.append([])
            layers.append([])
        names[-1].append(plain(tr))
        layers[-1].append(''.join(cells[-4:-1])+' '+cells[-1].split()[0])
    require(len(layers)==86 and sum(map(len,layers))==93, 'Unexpected 5HB material schedule')
    out = []
    for n, ((label, targets, expected), actual, name) in enumerate(zip(sheets,layers,names,strict=True),1):
        require(actual==expected,(n,label,expected,actual))
        out.append(record(k,fig,n,'EU-5HB','Sheet metal',label,targets.replace(' ','+'),' '.join(name),ids))
    return out


def csv_text(rows):
    stream = io.StringIO()
    writer = csv.writer(stream,lineterminator='\n')
    writer.writerow('article figure number scope topic label status ids digest'.split())
    writer.writerows(rows)
    return stream.getvalue()



# The other 149 articles in the original 209-article queue. These are search
# hints only. In particular a switch is not evidence for the sensor circuit,
# and a tank is not evidence for a valve or filter inside it.
CONTEXT = """
0110d9800300 block Compression
0110d9800600 pcm Idle settings
0110d9801100 vvt Cam phaser fit
0110d9801200 vvt Cam phaser check
0110d9801400 ocv VVT solenoid
0110d9801500 belt Belt condition
0110d9801600 belt Belt routing
0110d9801700 beltAuto Tensioner movement
0110d9803300 camin+camex Valve shims
0110d9803400 camin+camex Cold valve clearance
011106800300 oilP Lubrication pressure
011106800400 sump Oil fill
011106800500 dip Oil gauge
011106800700 oilF Filter mounting
011209050100 fan Fan electrical test
011209800300 coolant Coolant fill level
011209800400 coolant Freeze protection
011209800500 radiator Coolant pressure test
011209800600 coolant Coolant fill
011209801300 thermo Thermostat lift
011209801500 coolCap Relief pressure
011209802100 radiator Drain fitting not separate
0113d7800200 element Filter fit
0113d7800300 swirl+checkV+pcv+vAct+purge Vacuum branches need endpoint tracing
0113d7800500 bpv Bypass operation
0113d7800600 wastegate Boost control solenoid
0113d7800700 actuator Wastegate stroke
0113d7800800 element Filter condition
0113d7800900 tmic Intercooler condition
0113d7801000 turbo Turbo condition
0113d7801100 swirl Swirl control
0113d7801200 vAct Swirl actuator
0113d7801500 inlet Manifold pressure
0113d7801600 airbox+turbo+actuator+wastegate+tmic+throttle+bpv Boost circuit and bypass require port tracing
0113d7802600 throttle Throttle condition
0114d9800200 fuelpump+fuelLine+hpfp+fuelrail Regulator and in-tank filters unresolved
0114d9800500 fuelLine Supply pressure retention
0114d9800700 inj1+inj2+inj3+inj4 Injector resistance
0114d9801100 fuelpump Pump condition
0114d9801200 fuelR Resistor location
0114d9801300 fuelR Resistor measurement
0114d9801400 hpfp High-pressure connection and spill valve
0114d9801500 hpfp High-pressure performance
0114d9801700 fuelQuick+fuelCouple+tankFeedSnap Fitting types A to D require identification
0114d9803000 fuelpump High-pressure filter unresolved
0114d9803200 fuelTank Tank condition
0114d9815300 refuel Tank check valve
0115d5800100 exhaust Exhaust condition
0116f3093700 - Two-way check not identified
0116f3099700 - Two-way check fit
0116f3736400 evapFilter Canister filter condition
0116f3800200 fillerCap+rollValve+canisterBL+evapFilter+purge+pcv+egr EVAP hoses unverified
0116f3800400 pcv Vent valve condition
0116f3800500 canisterBL Canister inspection
0116f3800900 purge Purge test
0116f3801100 egr EGR test
0116f3801400 checkV One-way check
0116f3804500 rollValve Rollover test
0116f3804600 rollValve Rollover fit
0116f3805500 evapSnap Vapour fitting
0116f3810000 egr EGR pipe needs tracing
011709800300 alternator Charging test
011709800600 battery Battery condition
011709800700 battery Charge rates
011709800800 wire_sys1 Negative lead
011806800300 coil1+coil2+coil3+coil4 Coil condition
011806800400 plug1+plug2+plug3+plug4 Plug fit
011806800500 plug1+plug2+plug3+plug4 Electrode gap
011910104200 interlock Starting interlock
011910800300 starterMotor Starter measurements
0120e2800100 cruise Cruise contacts
0140e5800300 pcm Control architecture
0140e5800400 pcm PCM circuit sheet
0140e5800500 ckp+crankPulley Pulse wheel to CKP air gap
0140e5800600 ckp+crankPulley Crank sensor fit and index tooth
0140e5800700 maf Airflow check
0140e5800800 neutral Neutral contacts
0140e5800900 map MAP check
0140e5801000 map MAP and boost temperature
0140e5801200 rail Rail pressure sensor fit
0140e5801300 rail Rail pressure sensor test
0140e5801400 cmp Cam sensor test
0140e5801500 cmp Cam sensor fit
0140e5801600 clutch Clutch position contacts
0140e5801900 ect1+ect2 Coolant sensors
0140e5802000 ect1+ect2 Coolant resistance curve
0140e5802200 maf Intake temperature
0140e5802300 o2 Oxygen sensor test
0140e5802500 pcm Terminal tests
0140e5802600 pcm Controller setup
0140e5802700 tpSensor Angle sensing
0140e5802800 knock Detonation sensor test
0140e5802900 knock Detonation sensor fit
0140e5803200 app Pedal sensing
0140e5804000 o2 Oxygen sensor fit
0140e5805100 tpSensor Throttle sensor fit
0140e5805500 maf MAF and intake temperature
0140e5805600 pcm Atmospheric pressure
0140e5877800 app Pedal sensor fit
0140e5899600 af Mixture sensor test
0140e5899700 af Mixture sensor fit
0140e5900200 map Boost air temperature
0140e5992000 pcm Barometric reading
0150d7800100 block Engine limits
0411008015q8 bmc+servoVac Booster vacuum line
0411008016p3 bmc+servoVac Booster vacuum clamp and hose
041500800100 speedRL+speedRR Rear speed sensor fit
041500800300 speedFL+speedFR Front speed sensor fit
0510008001c4 flywheel Flywheel inspection
0510008002c4 pilotBearing Pilot bearing check
0510008008c4 pressurePlate Cover wear
0510008009c4 clutchDisc Lining wear and runout
0510008010c4 releaseBearing Release bearing condition
0515l1800000 gearOil Oil level
0515l1800100 gearOil Fluid specification
0515l1800200 diffSealL+diffSealR Seal installation
0515l1800300 gearbox Post-installation tests
0515l1800700 neutral+neutralPlug+wire_neutral_1S Neutral switch seal requires separate review
0515l1800800 reverse+reversePlug+wire_sysBackupSwitch Reverse switch seal requires separate review
071100800200 blower+modeDoor Fan and actuators require LHD and option checks
071100800400 evaporator+txv Four O-rings and foam pad not separate
071100801000 acComp+acLines+acLow High and low ports and seal seating unresolved
071100801200 condenser Condenser fit
071100801400 drier Receiver fit
071100801800 modeDoor Air mode linkage
091000407200 hood Hood mounting
091000800300 bumperF+frontLinerL+frontLinerR Wheel arch screw and clip not isolated
091000800600 frontBeam Front impact bar
091000800700 bumperR Rear clip and screw not isolated
091000800900 rearBody Rear impact bar
091000801000 fenderL+fenderR Wing attachment bolts not isolated
091000888900 bumperF Lower stiffener not isolated
091100521200 hatch Liftgate mounting
091100521300 hatch Hinge not isolated
091800800700 lightL+lightR Headlamp fit
091800801000 tailL+tailR Lamp nuts and connectors need checks
091800802100 fogL+fogR Fog lamp fit
091900801600 washer Rear fluid hose missing
091900802100 washer Front fluid hose missing
0921004186a2 starter Starter cut relay variant unresolved
092100801500 fusebox Fuse post nuts not isolated
098010990000 pan Floor datums
098010990100 aprons Front datums
098010990200 frontBeam Front structural datums
098010990400 bl42 Side frame datums
098010990500 bl65 Cabin front
098010990600 bl34 Cabin mid
098010990700 bl70 Cabin rear
098010990800 rearBody Rear openings
"""

def body_ranges(z):
    geometry = Path(__file__).with_name('esi-gaps.cjs').read_text()
    spans = json.loads(geometry.split('const ranges=',1)[1].split('\nconst readings=',1)[0])
    for suffix, k in [('07964','091100521100'),('07974','091100521400'),('11660','091000407300'),('11661','091000407300')]:
        raw = z.read(SRVC+'id'+k+'.html').decode()
        fig = image(z,raw,suffix)
        snippet = plain(raw.split('images/'+fig,1)[1].split('<img ',1)[0]).replace('–','-')
        match = re.findall(r'\b([a-g]): (-?\d+(?:\.\d+)?)[―—](-?\d+(?:\.\d+)?) mm',snippet)
        actual = {key:[float(a),float(b)] for key,a,b in match}
        require(actual == spans[suffix], (k,fig,actual))
    return sum(map(len,spans.values()))


def articles(z,pages,rows,context,ids):
    stream = io.StringIO()
    writer = csv.writer(stream,lineterminator='\n')
    writer.writerow('article topic figures legends positions priority_figure context_only_ids source_sha256 figure_set_sha256'.split())
    for k,raw in pages.items():
        mapped=[r for r in rows if r[0]=='id'+k]
        keys, topic = context.get(k,('', ' / '.join(dict.fromkeys(row[4] for row in mapped))))
        if keys == '-':
            keys=''
        require(not keys or set(keys.split('+'))<=ids,(k,keys))
        require(bool(mapped) != (k in context),k)
        pick=image(z,raw,PICKS[k][0]) if k in PICKS else ''
        if pick and mapped:
            require(pick in {r[1] for r in mapped},(k,pick))
        images = set(re.findall(r'<img[^>]+src="images/(\w+)\.png"',raw))
        fingerprints=[]
        for fig in sorted(images):
            data=z.read(SRVC+'images/'+fig+'.png')
            require(data[:8]==b'\x89PNG\r\n\x1a\n',fig)
            fingerprints.append(fig+' '+hashlib.sha256(data).hexdigest())
        image_digest=hashlib.sha256('\n'.join(fingerprints).encode()).hexdigest() if images else ''
        writer.writerow(['id'+k,topic,len(images),len({r[1] for r in mapped}),len(mapped),pick,keys,
                         hashlib.sha256(raw.encode()).hexdigest(),image_digest])
    return stream.getvalue()




# Cross-check selected numerical data and their units. The identifier after
# the first plus is an independent second service article where available.
# These are documentary checks. Physical tests and movement are separate.
LIMITS = """
0150d7800100+0110d9803400+0110d9803300|Cold intake lash|0.22—0.30 mm
0150d7800100+0110d9803400+0110d9803300|Cold exhaust lash|0.27—0.37 mm
0150d7800100+0110d9800300|Compression at 250 rpm|1,280 kPa
0150d7800100+0110d9800300|Compression minimum at 250 rpm|896 kPa
0150d7800100+0110d9800300|Maximum cylinder spread|196.1 kPa
0150d7800100+0110d9801400|OCV at 20 °C|6.9—7.9 ohms
0150d7800100|Head bolt shank|144.7—145.3 mm
0150d7800100|Head bolt length ceiling|146 mm
0150d7800100+0110d9800800|Front crank seal depth|0—0.5 mm
0150d7800100+011106800400|Approximate refill without filter|5.3 L
0150d7800100+011106800400|Approximate refill including filter|5.7 L
0150d7800100+011106800400|Approximate dry engine fill|6.4 L
0150d7800100+011106800300|Oil pressure reference at 100 °C and 3000 rpm|297—551 kPa
0150d7800100+011209800600|Nominal coolant capacity|7.5 L
0150d7800100+011209801500|Cap relief|135—155 kPa
011209800500|One-minute cooling system inspection|155 kPa
0150d7800100+011209801300|Thermostat begins opening|80—84 °C
0150d7800100+011209801300|Thermostat fully open|97 °C
0150d7800100+011209801300|Full lift must exceed|8.0 mm
0113d7800700|Wastegate actuator at 1.5 mm stroke|78.0—83.4 kPa
0150d7800100+0114d9800500|Fuel feed pressure|410—490 kPa
0150d7800100+0114d9800500|Minimum fuel pressure after five minutes|230 kPa
0150d7800100+0114d9800700|Injector at 20 °C|1.0—1.2 ohms
0114d9801300|Pump resistor at 20 °C|0.304—0.336 ohms
0150d7800100|Alternator B at idle and 20 °C|13—15 V
0150d7800100|Alternator rotor at 20 °C|1.8—2.2 ohms
0150d7800100|Generator brush length|22.5 mm
0150d7800100|Generator brush lower limit|5.0 mm
0150d7800100|Generator brush load|4.1—5.3 N
0150d7800100|Ignition sequence|1-3-4-2
0150d7800100+011806800500|Plug reference|SILTR6A7G
0150d7800100+011806800500|Service spark gap|0.60—0.80 mm
0150d7800100+011806800500|New plug spark gap reference|0.60—0.70 mm
0150d7800100|Spark plug at 25 °C|3.0—7.5 kilohms
0140e5800500|CKP sensor to pulse wheel|0.5—1.5 mm
0150d7800100|Starter pinion clearance|0.5—2.0 mm
0150d7800100|Maximum armature runout|0.1 mm
0150d7800100|Commutator diameter|29.4 mm
0150d7800100|Commutator minimum diameter|28.8 mm
0150d7800100|Starter brush length|12.3 mm
0150d7800100|Starter brush lower limit|5.5 mm
031300801900|Half-shaft retaining clip width for 2.3 Turbo|33.2 mm
0510008003c4|Pilot bearing inset from crank end|4.0—5.0 mm
0510008008c4|Diaphragm finger wear limit|0.6 mm
0510008008c4|Pressure face flatness limit|0.3 mm
0510008008c4|Finger height spread limit|1.0 mm
0510008009c4|Minimum lining over rivet|0.3 mm
0510008009c4|Disc runout ceiling|0.7 mm
0515l1800000+0515l1800100|A26M-R oil grade|GL-4
0515l1800000+0515l1800100|A26M-R viscosity|75W-80
0515l1800100|A26M-R approximate fill|2.4—2.6 L
0515l1800000+0515l1800100|A26M-R level plug|28—50 N·m
0515l1800700+0515l1800800|Neutral and reverse switches|29—52 N·m
"""


def standards(pages):
    stream = io.StringIO()
    writer = csv.writer(stream,lineterminator='\n')
    writer.writerow(['scope','condition','reference','sources','evidence'])
    for spec in LIMITS.strip().splitlines():
        keys,label,value=spec.split('|')
        sources=keys.split('+')
        for k in sources:
            page=plain(pages[k])
            require(re.search(r'(?<![\d.,—])'+re.escape(value)+r'(?![\dA-Za-z])',page), (k,label,value))
        if keys=='031300801900':
            require('MZR 2.3 DISI Turbo, MZR-CD 2.2: '+value in page, 'Wrong shaft clip variant')
        writer.writerow(['A26M-R' if keys.startswith('05') else '2.3 Turbo',label,value,
                         '+'.join('id'+k for k in sources),'source only'])
    return stream.getvalue()


def existing(rows):
    app = json.loads((ROOT/'src/bl/verified.json').read_text())
    references = {(plate['k'],plate['fig'],r['n']):r for plate in app for r in plate['items']}
    count=0
    for row in rows:
        key=tuple(row[:3])
        if key in references:
            old=references[key]
            require((row[7],row[8],row[6]=='group')==('+'.join(old['ids']),old['digest'],old['group']),key)
            count+=1
    require(count >= 31,'Previously linked service positions disappeared')
    print('BL app rows checked for agreement:',count)


def classify_tables(pages,rows):
    # A positional legend starts at 1. Some tables beginning with that
    # number are measurements or diagnostic steps. Account for those too.
    unrelated = {
        '051600800200': {'05938','02141','09832'},  # other gearboxes
        '0140e5802400': {'11788'},  # UK-only PCM
        '041100800100': {'10299'}, '0411008013p3': {'08585'},
        '041500802100': {'10296'},  # right-hand-drive
        '091000800400': {'11547','11662','08156'},  # other fascias
        '098007739700': {'00034'},  # saloon
    }
    other = {'0110d9800400':'03039','011709800300':'03267',
             '011709800600':'none','0140e5801300':'11782'}
    shared = {'05511':'06225','09831':'05937','10957':'10956'}
    used=set()
    counts=Counter()
    for k,raw in pages.items():
        for table in re.finditer(r'<table class="table-flame".*?</table>',raw,re.S):
            trs=re.findall(r'<tr\b.*?</tr>',table[0],re.S)
            if not any(re.match(r'^1 ',plain(t)) for t in trs):
                continue
            figs=re.findall(r'src="images/(\w+).png"',raw[:table.start()])
            code=figs[-1][-5:] if figs else 'none'
            if code in unrelated.get(k,set()):
                counts['other variant']+=1
            elif other.get(k)==code:
                counts['other data']+=1
            elif code=='00068' and k in used:
                counts['other market']+=1
            else:
                require(any(r[0]=='id'+k and r[1].endswith(shared.get(code,code)) for r in rows),(k,code))
                counts['mapped']+=1
                used.add(k)
    require(counts=={'mapped':61,'other market':1,'other variant':12,'other data':4},counts)
    print('BL numbered table classification:',dict(counts))



def run(z,check):
    index = z.read('index.html').decode()
    require('d9e3-1a-22c_ver17' in index, 'Wrong edition')
    context={k:(targets,name) for k,targets,name in (line.split(' ',2) for line in CONTEXT.strip().splitlines())}
    keys={line.split()[0] for line in PLATES.strip().splitlines()} | {'098007739700'} | set(context)
    require(len(keys)==209 and set(PICKS)<=keys,'Baseline changed')
    pages = {k:z.read(SRVC+'id'+k+'.html').decode() for k in sorted(keys)}
    for k in pages:
        require("href='esicont/srvc/html/id"+k+".html'" in index, k)
    # Inspect fresh source meshes, even when the release assets have not been rebuilt.
    extract = """
      const path=require('node:path'), es=require('esbuild')
      const js=es.buildSync({entryPoints:['src/bl/exportData.js'],bundle:true,
        platform:'node',format:'cjs',write:false,alias:{three:path.resolve('src/lib/three.module.min.js')}
      }).outputFiles[0].text
      const mod={}
      Function('module',js)(mod)
      const {parts,models,callouts}=mod.exports
      console.log(JSON.stringify({callouts,ids:Object.keys(parts).filter(k=>{
        const p=parts[k]
        if(p.vehicle)return false
        const o=models[p.file].getObjectByName(k)
        return o?.children.some(child=>child.geometry?.index?.count>=3)
      })}))
    """
    scene = json.loads(subprocess.check_output(['node','-e',extract],cwd=ROOT))
    ids=set(scene['ids'])
    # Re-read the original legends before applying specific, mesh-backed additions.
    # A reused shaft or cable can appear in several assembly procedures.
    mapped=set()
    def apply_links(rows):
        for row in rows:
            ref=row[1]+':'+str(row[2])
            link=scene["callouts"].get(ref)
            if not link:
                continue
            require(ref not in mapped and row[6]=='open',('Not an original open position',ref))
            require((link['article'],link['digest'])==(row[0],row[8]),('Changed legend',ref))
            keys=link['ids']
            require(keys and len(set(keys))==len(keys) and set(keys)<=ids,('Missing BL geometry',ref,keys))
            row[6:8]=['group' if link['group'] else 'direct','+'.join(keys)]
            mapped.add(ref)

    print('BL ESI body intervals:',body_ranges(z))
    rear_ids={line.split()[0] for line in REAR_BRAKES.strip().splitlines()}
    require(len(rear_ids)==4 and not rear_ids.intersection(keys),'Rear brake pages overlap the baseline')
    rear_pages={k:z.read(SRVC+'id'+k+'.html').decode() for k in sorted(rear_ids)}
    rear=positions(z,rear_pages,ids,REAR_BRAKES)
    apply_links(rear)
    require(len(rear)==27,'Unexpected rear brake legend')
    print('BL additional rear brake positions',len(rear),dict(Counter(row[6] for row in rear)))
    base = positions(z,pages,ids)
    apply_links(base)
    require(len(mapped)==124 and mapped==set(scene['callouts']),'Unmatched service callouts')
    rows = base + panels(z,pages,ids)
    require(len(set(tuple(row[:3]) for row in rows))==len(rows),'Duplicate position')
    classify_tables(pages,rows)
    existing(rows)
    for items in (base,rows):
        print('BL ESI',len(set(row[0] for row in items)),'articles,',len(set(row[1] for row in items)),'figures,',len(items),'positions',dict(Counter(row[6] for row in items)))
    for filename,data in [('esi-rear-brakes.csv',csv_text(rear)), ('esi-rows.csv',csv_text(rows)), ('esi-standards.csv',standards(pages)), ('esi-articles.csv', articles(z,pages,rows,context,ids))]:
        path=Path(__file__).with_name(filename)
        if check:
            require(path.read_text(encoding='utf8')==data,'Review changed evidence in '+filename)
        else:
            path.write_text(data,encoding='utf8')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('zip', type=Path)
    parser.add_argument('--check', action='store_true')
    args=parser.parse_args()
    with ZipFile(args.zip) as archive:
        run(archive,args.check)
