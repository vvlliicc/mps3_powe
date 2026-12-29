"""Rebuild the BL drawing index from a local Mazda ESI d9e3-1a-22c v17 ZIP.
Usage: python3 verify-esi.py /path/to/mazdabl-esi.zip [--check]
The output contains cross-references, not a copy of the manual.
"""
from pathlib import Path
import json, html, re, sys, zipfile, hashlib
archive=zipfile.ZipFile(sys.argv[1])
pages={Path(n).stem:n for n in archive.namelist() if n.startswith('esicont/srvc/html/') and n.endswith('.html')}
def plain(s):return ' '.join(html.unescape(re.sub(r'<[^>]*>',' ',s)).split())
def read(k):return archive.read(pages[k]).decode("utf8","replace")
rows=[]
def plate(k,fig,name,keys,labels=None,rhd=None):
    raw=read(k)
    title=plain(raw.split('</title>')[0])
    if k.startswith(('id01','id0411')) or k in ['id0515l18006l4','id0510008013c4','id0510008003c4']:
        assert 'MZR 2.3 DISI Turbo' in title,(k,title)
    if k.startswith('id0515') or k in ['id0510008013c4','id0510008003c4']:assert 'A26M-R' in title
    if k=='id071100803000':
        before=plain(raw.split('images/'+fig)[0])
        assert 'MZR 2.3 DISI Turbo' in before[-1450:]
    assert 'images/'+fig in raw and 'esicont/srvc/html/images/'+fig+'.png' in archive.namelist(),fig
    if rhd:assert 'L.H.D.' in plain(raw.split('images/'+fig)[0])[-50:] and 'images/'+rhd in raw
    table=raw.split('images/'+(rhd or fig),1)[1].split('<img ',1)[0]
    fields=[plain(t).split(' (See')[0].strip() for t in re.findall(r'<tr\b.*?</tr>',table,re.S|re.I) if re.match(r'^\d+ ',plain(t))]
    assert len(fields)==len(keys.split()),(k,fig,fields,keys)
    links=[]
    for i,(field,ids) in enumerate(zip(fields,keys.split()),1):
        idx,item=field.split(' ',1)
        assert int(idx)==i,(fig,i,idx)
        if labels and i in labels:assert item.lower().startswith(labels[i]),(fig,i,item)
        links.append({"n":i,"ids":[] if ids=='-' else ids.lstrip('~').split('+'),"group":ids.startswith('~'),"digest":hashlib.sha256(item.lower().encode()).hexdigest()[:16]})
    rows.append(dict(k=k,fig=fig,name=name,items=links))
tappets='+'.join('tappet'+side+str(i) for side in ('in','ex') for i in range(1,9))
plate('id0110d9800100','am3zzw00008594','Engine','~block belt ocv beltIdler2 vvt '+tappets+' headGasket rearSeal timingChain frontSeal beltAuto',{4:'drive belt idler pulley',6:'tappet',9:'timing chain',11:'drive belt auto tensioner'})
plate('id011106800100','am3zzw00010858','Lubrication','dip oilHX oilP oilF sump oilS oilPump',{5:'oil pan'})
plate('id011209800100','am3zzw00008613','Cooling','coolCap coolant fan radiator coolPump thermo',{1:'cooling system cap',2:'coolant reserve tank'})
plate('id0113d7800100','am3zzw00008691','Intake and boost','tmic app airbox bpv fresh1+fresh2+fresh3 inlet wastegate actuator turbo swirl vAct throttle',{4:'air bypass valve'})
plate('id0114d9800100','am3zzw00012069','Engine fuel system','inj1+inj2+inj3+inj4 fuelQuick hpfp fuelR fuelrail pumpSpeed pumpRelay')
plate('id0114d9800100','am3zzw00012070','Fuel tank','fuelCouple fuelpump refuel ventFuel filler joinFuel fuelTank')
plate('id0116f3803700','am3zzw00008552','EGR and crankcase ventilation','checkV purge egr pcv')
plate('id0116f3803700','am3zzw00012145','Catalytic converters','preCat mainCat')
plate('id0116f3803700','am3zzw00012146','Evaporative emissions','evapSnap rollValve fillerCap evapFilter canisterBL')
plate('id011709800100','am3uuw00006091','Charging','battery alternator')
plate('id011806800100','am3uuw00006103','Ignition','coil1+coil2+coil3+coil4 plug1+plug2+plug3+plug4',{1:'ignition coil',2:'spark plug'})
plate('id011910800100','am3uuw00006107','Starting','interlock starterMotor')
plate('id0140e5804100','am3zzw00011798','Engine management','map tpSensor o2 af clutch app rail knock ckp cmp ect1 maf pcm neutral',{2:'tp sensor'})
plate('id0110d9800700','am3zzw00010405','Cylinder head','ocv camin+camex head headGasket',{2:'camshaft'})
plate('id0110d9801000','am3zzw00021083','Timing drive','cover crankLock crankPulley pumpPulley beltIdler1 beltIdler2 mount3 frontSeal timingCover tensioner tensionArm guide timingChain oilTension oilGuide oilDriven oilChain crankGear oilDrive',{2:'crankshaft pulley lock bolt',3:'crankshaft pulley',4:'water pump pulley',5:'drive belt idler pulley',6:'drive belt idler pulley',13:'timing chain'})
plate('id011106800800','am3zzw00010857','Engine oil cooler','oilThermo+oilPipe oilHX oilSealHX')
plate('id011209801400','am3uuw00006089','Radiator','bottleVent hoseLower hoses radMount radiator',{2:'lower radiator hose',3:'upper radiator hose'})
plate('id0113d7800400','am3zzw00012023','Intake installation','maf breather boxLid mafHose element airbox fresh1 fresh2 fresh3 shroud tmic tmicStay bpvHose bpv airPipe coldPipe throttle chamber vacHose+vacSwirl swirl inlet wgReturn wastegate boostPipe heatshield oilReturn waterBack turboStay waterBolt oilFeed waterFeed wgHose turbo',{14:'air bypass valve',16:'charge air cooler air outlet hose',17:'throttle body',19:'vacuum hose',22:'vacuum hose',27:'water outlet pipe',31:'water inlet pipe',33:'turbocharger'})
plate('id0115d5800200','am3zzw00012216','Exhaust','muffler underTie exhaust gasketB mainCat gasketA o2 af manUpper catShield manLower catStay outerShield preCat turbo manifold manSeal')
plate('id0115d5800200','am3zzw00012217','Heat shields','shield1 shield2 shield3 shield4 shield5 shield6')
plate('id0510008013c4','am3zzw00008468','Clutch slave cylinder','clutchPipe slaveBolt slave',{3:'clutch release cylinder'})
plate('id0510008014n2','am3zzw00005522','Clutch · LHD','clutchSupply clutchPipe clutchPlug clutch pedalNut clutchPedal clutchMaster',{3:'clutch pedal position switch connector',6:'clutch pedal component',7:'clutch master cylinder'},rhd='am3zzw00006226')
plate('id0515l18006l4','am3zzw00013321','A26M-R manual transmission','neutralPlug reversePlug selectCable shiftCable cableRubber gearBond1 slave gearBond2 loomBracket gearboxBoltTop tieEndFL+tieEndFR linkFL+linkFR ballJointFL+ballJointFR mount1 subBracket subF shaftFL shaftFR jointShaft batteryBracket gearBracket mount4 mount4stay gearboxBoltBase gearbox',{1:'neutral switch connector',2:'back-up light switch connector',3:'selector cable',4:'shift cable',6:'gnd wiring harness',7:'clutch release cylinder',8:'gnd wiring harness',11:'tie-rod end ball joint',12:'stabilizer control link',13:'lower arm ball joint'})
plate('id071100801700','am3zzw00010972','Heating and air conditioning','condenser acComp acLines+acLow+acLiquid ~heaterCore+evaporator modeDoor rearHeat filterCabin drier')
plate('id071100803000','am3zzw00010980','Refrigerant lines · MZR 2.3','acLines acLow acLiquid',{1:'cooler hose (hi)',2:'cooler hose (lo)',3:'cooler pipe'})
plate('id0114d9801600','am3zzw00012203','Fuel tank installation','tankFeedSnap tankVapourSnap evapSnap tankStraps joinFuel ventFuel fuelLine pumpRing fuelpump pumpSeal fuelTank fillerCap neckProtector neckDust fillerShield filler',{4:'fuel tank strap',5:'joint hose',6:'breather hose',8:'set plate',10:'o-ring',15:'fuel-filler pipe protector'})
plate('id0411001903p3','am3uuw00005749','Front brake hose','brakePipeFL+brakePipeFR brakeClipFL+brakeClipFR brakeHoseFL+brakeHoseFR',{1:'brake pipe',2:'clip',3:'brake hose'})
plate('id0510008003c4','am3zzw00008404','Clutch unit','clutchBoot releaseBearing clutchFork pressurePlate clutchDisc pilotBearing flywheel',{2:'clutch release collar',4:'clutch cover',5:'clutch disc',6:'pilot bearing',7:'flywheel'})
plate('id0515l1800500','am3zzw00005931','A26M-R differential and switches','gearbox diffSealL+diffSealR reverse neutral gearOil',{2:'oil seal (differential)',5:'transaxle oil'})
for page,figures in [('id0113d7800300',['am3uuw00005758']),('id0113d7801600',['am3uuw00008464']),('id0114d9801600',['am3uuw00007306','am3uuw00007307','am3zzw00012204']),('id0510008003c4',['am3zzw00007712'])]:
    source=read(page)
    assert 'MZR 2.3 DISI Turbo' in plain(source.split('</title>')[0])
    for fig in figures: assert 'images/'+fig in source and 'esicont/srvc/html/images/'+fig+'.png' in archive.namelist(),fig
assert 'images/am3zzw00008761' in read('id031300801900')
for k,t in [('id031300801900','MZR 2.3 DISI Turbo, MZR-CD 2.2: 33.2 mm'),('id0114d9815300','non-return valve is integrated'),('id0510008003c4','4.0—5.0 mm'),('id011806800500','SILTR6A7G'),('id0110d9803400','crankshaft clockwise'),('id0110d9803400','No.1 piston'),('id0110d9800400','heater hose'),('id071100800200','heater hose')]:
    assert t.lower() in plain(read(k)).lower(),(k,t)
dest=Path('src/bl/verified.json')
if '--check' in sys.argv:assert rows==json.loads(dest.read_text())
else:dest.write_text(json.dumps(rows,ensure_ascii=False,indent=1))
print('Mazda ESI BL:',len(rows),'figures,',sum(len(x['items']) for x in rows),'positions')

