"""Per-group static review from bl-check.cjs --json and the BL ESI archive."""
import csv
import html
import hashlib
import io
import json
from collections import defaultdict, Counter
from pathlib import Path
import re
import subprocess
import sys
import zipfile

here = Path(__file__).resolve().parent
root = here.parent
report = json.loads(Path(sys.argv[1]).read_text())
archive = zipfile.ZipFile(sys.argv[2])
members = set(archive.namelist())
refs, tested, parents = (defaultdict(set) for _ in range(3))
items = report["inventory"]
metrics = report["metrics"]
assert set(items) == set(metrics)

def link(group, path, detail=""):
    assert group in items, group
    name = path.split("#")[0]
    if name not in members:
        raise ValueError(path)
    refs[group].add(path.removeprefix("esicont/").replace("srvc/html/", "").replace(".html", "") + detail)

def article(code):
    return "esicont/srvc/html/id" + code + ".html"

# Context only. These links specify the applicable assembly, never certification
# of an estimated stamp, fastener, motor's dimensions or a model's XYZ coordinates.
context=json.loads((root / "src/bl/review-links.json").read_text())
for code,groups in context.items():
    for group in groups.split():
        link(group, article(code), " (assembly)")
for row in csv.DictReader((here / 'esi-rows.csv').open()):
    for k in filter(None,row["ids"].split("+")):
        link(k, article(row["article"][2:]), " " + row["figure"] + "/" + row["number"] + " " + row["status"])
rear_rows=list(csv.DictReader((here/'esi-rear-brakes.csv').open()))
for row in rear_rows:
    for k in filter(None,row["ids"].split("+")):
        link(k,article(row["article"][2:])," "+row["figure"]+"/"+row["number"]+" "+row["status"])
rear_totals=Counter(r["status"] for r in rear_rows)
assert len(rear_rows)==27 and not rear_totals["open"]
assert {r["figure"] for r in rear_rows if r["ids"]=="parkCable" and r["status"]=="direct" and r["number"]=="1"}=={"am3zzw00007512","am3uuw00003135"}
for row in csv.DictReader((here / 'esi-articles.csv').open()):
    for k in filter(None,row["context_only_ids"].split("+")):
        link(k, article(row["article"][2:]), " (context)")
for pos, (_, groups, layers) in enumerate(json.loads((root / "src/bl/sheetmetal.json").read_text()), 1):
    for k in groups.split():
        link(k, article("098007739700"), " 5HB #" + str(pos) + " stock " + "/".join(a.split()[-1] for a in layers) + " mm")
for k, obj in metrics.items():
    doc = obj.get("source","")
    if "/esicont/" in doc:
        link(k, "esicont/" + doc.split("/esicont/")[1])
    if "mazdausa.com" in doc or "mediaroom.com" in doc:
        refs[k].add(doc)
for i in ("FL","FR","RL","RR"):
    for part in ("wheel","tyre"):
        refs[part+i].add("Mazda USA Owner Manual 2013, Specifications")
# Extra ESI references outside the fixed 450-row baseline. Check the MPS legend
# itself. The first bonnet illustration belongs to a different trim.
def check_figures(code, *names):
    source=archive.read(article(code)).decode("utf-8")
    for name in names:
        assert name in source and "esicont/srvc/html/images/"+name+".png" in members
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ",source)).split())

bonnet=check_figures("091000899800","am3uuw00005967").split("am3uuw00005967",1)[1]
assert "5 Charge air cooler duct 6" in bonnet and "9 Charge air cooler duct cover 10" in bonnet and "11 Bonnet component" in bonnet
link("scoop",article("091000899800")," am3uuw00005967/9 MPS outer cover")
link("hood",article("091000899800")," am3uuw00005967/11 MPS bonnet")
wells=check_figures("098008742800","am3zzb00000055","am3zzb00000057")
assert wells.index("Shallow tire well") < wells.index("am3zzb00000055") < wells.index("Deep tire well") < wells.index("am3zzb00000057")
for name in ("spare","cargo"):
    link(name,article("098008742800")," am3zzb00000055 / am3zzb00000057 depth undecided")
refs["displayPlate"].add("No isolated ESI part matched. Front 3 MPS display accessory.")
check_figures("0116f3800200","am3zzw00008316")
for name in ("canisterBL","vapourLine","purge","evapHose2","checkV","evapHose3","tankVapourSnap"):
    link(name,article("0116f3800200")," am3zzw00008316 vapour circuit")
chain=("canisterBL","tankVapourSnap","vapourLine","purge","evapHose2","checkV","evapHose3","inlet")
for a,b in zip(chain,chain[1:]):
    assert b in items[a]["contacts"]
    tested[a].add("EVAP contact with "+b+" only, terminal detail open")
# Non-empty rows are taken from the actual archive, independently of pcm.json.
# Five-door washer service views and LHD steering line installation.
for code,figure,keys,note in [
 ('091900801700','am3zzw00011656','washer washStay','Tank without level sensor. Hook 6 to EHPAS sub-tank.'),
 ('091900805000','am3uuw00003027','washPump washPlug washSeal washFA washRA','5HB dual outlet pump, connector and grommet.'),
 ('091900805100','am3zzw00011341','washPump washPlug wire_sys11 wire_sysWashB','Polarity reversal on the same motor for rear wash.'),
 ('091900802100','am3zzw00011339','washFA washFB washFV washFC washFD','Front A to B, valve and C to right jet. D continues to left jet.'),
 ('091900801600','am3zzw00011334','washRA washRB washRC washRV washRD','A to the headliner. B to hatch. C and D joined by valve. Figures 11334 through 11338.'),
 ('091900802000','am3uuw00004520','washJetR washJetL','Both nozzles meet the cowl.'),
 ('091900802200','am3uuw00003285','washJetRear','Nozzle meets the upper hatch.'),
 ('0614008070d3','am3uuw00004825','ps psPressure psReturn','LHD rack and pump. Separate rigid feed and return.'),
 ('061400805000','am3uuw00006911','ps psReturn','Suction 6 from sub-tank and flexible return 7 at pump side.')
]:
    assert figure in archive.read(article(code)).decode('utf8'),(code,figure)
    for k in keys.split():
        link(k,article(code),' '+figure)
        tested[k].add(note+' Coordinates estimated.')
for k in ['wire_sysWashB','wire_sys11','washPlug']:
    link(k,'esicont/srvc/pdf/elwiring.pdf#page=329',' 0919-203 washer, AU 0919-2b')
    tested[k].add('AU reference. 3A orange and 3C white. Check US variant.')
pcm = archive.read(article("0140e5802500")).decode("utf-8","replace")
rows = [' '.join(html.unescape(re.sub('<[^>]+>',' ',row)).split()) for row in re.findall('<tr.*?</tr>',pcm,re.S|re.I)]
pcm_rows = {r.split()[0]:r for r in rows if re.match(r"^[12][A-Z]+ ",r)}
terminals = report["terminals"]
for k, ends in terminals.items():
    for end in ends:
        host = end["host"]
        assert end["surface"] and host in items[k]["contacts"]
        tested[k].add(f"{host} hit, route anchor to surface {end['centerToSurfaceMM']:g} mm")
        parents[host].add(k)
    pin = re.fullmatch(r"wire_(.+)_([12][A-Z]+)",k)
    if pin:
        target, number = pin.groups()
        assert number in pcm_rows, number
        mismatch = pcm_rows[number].startswith(number + " —")
        assert mismatch == (number in {"1N","1AG","1AS","2AP"}),number
        if mismatch:
            tested[k].add("MARKET CHECK. AU ESI terminal row unused. US applicability requires separate evidence.")
            tested[target].add("Resolve US/AU PCM conflict for " + number)
        for group in (target,k):
            link(group, article("0140e5802500"), " PCM " + number)
        if number == "2X":
            tested[k].add("Screen on paired jacket, no extra sensor pin")
    elif not refs[k]:
        for end in ends:
            refs[k].update(r+" (host only)" for r in refs[end["host"]] if r.startswith("id") and "host only" not in r)
# 5866-1A-11H printed p.122, diagram 0140-7d. Read the terminal
# view from the harness side per section 00R, printed p.7.
ewd="esicont/srvc/pdf/elwiring.pdf"
if hashlib.sha256(archive.read(ewd)).hexdigest()!="3419bbccb3521ba37eff76ec889525f07ef1f008ffe0abd3607b56a86159224b":
    raise ValueError("Recheck BL 0140-712 against the changed EWD edition")
throttle_pins=[("2A","V"),("2B","L"),("2AJ","SB"),("2AL","P"),("2AO","BR"),("2AK","LG")]
for pin,color in throttle_pins+[("2X","B")]:
    k="wire_throttle_"+pin
    assert [e["host"] for e in terminals[k]]==["pcm","wire_throttle_2AK" if pin=="2X" else "throttle"]
    link(k,ewd+"#page=147"," 0140-7d")
    if pin!="2X":
        tested[k].add("0140-712 harness side · "+color+" to PCM "+pin)
    else:
        tested[k].add("0140-7d common screen · B, no cavity on 0140-712")
link("pcm",ewd+"#page=157"," 0140-7i / 0140-701A and B")
link("gndG09",ewd+"#page=71"," 00G-6 instrument panel harness")
tested["gndG09"].add("00G-6 B and GY at the panel loom. Check keyless equipment and side. The visible loom is a routing reference only.")
assert "Variable swirl shutter valve monitor" in pcm_rows["2AE"]
tested["pcm"].add("0140-7i · 2 × 60 cavities. Four marked unused and one starred cavity have model variants. Check vehicle equipment.")
for k in ("wire_swirlSwitch_2AE","swirlSwitch"):
    tested[k].add("Variant check · 2AE in the terminal table, unused on the 0140-701B face in 0140-7i")
    link(k,ewd+"#page=157"," 0140-7i / 0140-701B variant")
link("throttle",ewd+"#page=147"," 0140-7d / 0140-712")
tested["throttle"].add("Harness side, latch up · V L SB P BR LG. Check the installed market and harness before use.")
for k in ("ground", "cv","ignition","ectGround","injectorRelay","mainRelay","pumpSpeed","swirlSwitch","pumpRelay","can"):
    link(k,article("0140e5802500")," (circuit)")
for k in ("ac","wire_sys18","wire_sysAcF4","acComp"):
    link(k,"esicont/srvc/pdf/elwiring.pdf#page=221"," 0740-3")
for k in ("fuseCabin","wire_sysReverseBcm","wire_sysBackupSwitch","reverse","bcm"):
    link(k,"esicont/srvc/pdf/elwiring.pdf#page=305"," 0918-6a")
for k in ("gndG13","gndG14","gndG15","gndG16","wire_sysHatchBond","wire_sysRearBond"):
    link(k,ewd+"#page=73"," 00G-7 rear harness")
    link(k,ewd+"#page=74"," 00G-7 locations")
for k in ("brake","wire_sysStopF23","wire_brake_1AB"):
    link(k,ewd+"#page=309"," 0918-7 system")
    link(k,article("041100801900")," brake switch")
link("reversePlug",article("091800800300")," A26M-R switch continuity")
tested["wire_brake_1AB"].add("US 0918-701 G at C-06 B via C-02 AC to PCM 1AB. No other solid contact.")
tested["gndG14"].add("Front floor. OEM harness location and secondary description disagree on seat side. Placement is estimated.")
tested["gndG16"].add("Two black ring ends at the upper left liftgate entry. The hinge plate is a representative seat.")
for side,turn,lamp,rev,exit,colour,ret in [('L','504','301','602','5E','GY','G13'),('R','505','302','603','5C','Y','G14 / G15')]:
    tested["wire_sys"+("29" if side=="L" else "21")].add("US 0940-01E "+exit+" to 0918-"+turn+" "+colour)
    tested["wire_sysReverse"+side].add("US 0918-"+rev+" B and W/R. AU connector number differs.")
    for stem,num,signal,page in [("TurnGround",turn,"B",303),("Stop",lamp,"G",309),("StopGround",lamp,"B",309),("Tail",lamp,"O",297)]:
        k="wire_sys"+stem+side
        link(k,ewd+"#page="+str(page)," 0918 system")
        tested[k].add("US 0918-"+num+" "+signal+". Earth "+ret+". Geometry estimated.")
for k in ("tailR","tailL","gndG16","wire_sysReverseR","wire_sysReverseL","wire_sysReGroundR","wire_sysReGroundL"):
    link(k,"esicont/srvc/pdf/elwiring.pdf#page=307"," 0918-6b 5HB")
for k in ('tailL','tailR'):
    for code,figures in [('091800801000',('am3uuw00007120','am3uuw00007121')),
                         ('091800806100',('am3zzw00013495','am3uuw00007850'))]:
        path=article(code)
        body=archive.read(path).decode('utf-8','ignore')
        for fig in figures:
            assert fig+'.png' in body
            link(k,path,' '+fig+' 5HB housing')
    link(k,article('091800806000'),' inboard bulb variants')
    for page,section in [(297,'0918-3'),(303,'0918-5b'),(309,'0918-7')]:
        link(k,ewd+'#page='+str(page),' '+section+' system')
    tested[k].add('5HB without rear fog. Separate stop, tail, turn and reverse paths with ground returns. Lamp contours and collar depths estimated.')
# One-based PDF pages checked against 5866-1A-11H bookmarks and alphabetical
# component index. A page anchor locates a system, not an end-to-end circuit.
systems = [
    ("0 9", "00F supply and fuses", (29,)),
    ("1", "00G grounds", (49,)),
    ("2", "0119-2 manual starter", (95,97)),
    ("3", "0114-4 turbo fuel pump", (85,)),
    ("4", "0112-1 fan control", (81,)),
    ("5", "0614 EHPAS", (205,)),
    ("6", "0922-1 instrument cluster", (377,)),
    ("7", "00D diagnostic connector", (75,)),
    ("8 25 26 33 34", "0415 DSC", (183,)),
    ("10", "0919-2 front wiper", (327,)),
    ("11", "0919-2 washer motor", (329,)),
    ("12", "0914 liftgate lock by keyless option", (253,279)),
    ("13", "0912-1 defroster", (231,)),
    ("14", "0922-2 horn", (393,)),
    ("15", "0918-8 map and interior lights", (311,)),
    ("16", "0920 audio by Bose option", (337,347)),
    ("17", "0740 blower by HVAC option", (207,213)),
    ("18", "0740-3 magnetic clutch", (221,)),
    ("19 27", "0918-1 combination lamps", (289,)),
    ("20 28", "0918-4 front fog lamps", (299,)),
    ("21 29", "0918-5b turn lamps", (303,)),
    ("22 30", "0912-3 power mirrors", (239,)),
    ("23 24 31 32", "0912-2 window motors", (235,237)),
]
seen=set()
for numbers, desc, pages in systems:
    for n in numbers.split():
        k="wire_sys"+n
        assert k in terminals and k not in seen
        seen.add(k)
        # Replace inferred host-only citations with the applicable EWD system.
        refs[k]={r for r in refs[k] if "(host only)" not in r}
        for page in pages:
            link(k,"esicont/srvc/pdf/elwiring.pdf#page="+str(page)," "+desc+" (system)")
        if any(e["host"]=="bcm" for e in terminals[k]):
            tested[k].add("BCM grouping is schematic. Check intermediate switch and relay paths.")
assert seen=={k for k in terminals if re.fullmatch("wire_sys[0-9]+",k)}
for k in ("rack","swayF","bl8","fuseCabin","wire_sysAcF4","wire_sysBackupSwitch","wire_sysReverseBcm"):
    tested[k].add({
        "rack":"LHD pinion, two hoses and both tie rods meet the rack",
        "swayF":"Bushed retainers at subframe, both end links seated",
        "bl8":"2.00 mm folded sheet, switches clear",
        "fuseCabin":"US left block slot 11 METER 15 A, EWD F-02/F50",
        "wire_sysAcF4":"F4 7.5 A to R10 LG",
        "wire_sysBackupSwitch":"F-02 to 0918-601 Y",
        "wire_sysReverseBcm":"0918-601 to 0940-01A pin 1Q W"
    }[k])
for i in ("L","R"):
    tested["wire_sysReverse"+i].add("C-20 C W to W/R after gaiter, 5HB")
    tested["wire_sysReGround"+i].add("5HB black return to G16")
for seat in report["seats"]:
    k,host = seat["line"],seat["host"]
    tested[k].add(f"{host} spigot and hose each touch, {seat['sleeveToPort']} mm")
    tested[host].add("seated "+k)
for end in report["tubeEnds"]:
    tested[end["id"]].add(f"tube {end['run']}.{end['end']} to {end['target']} {end['gapMM']:g} mm")
checks=report["staticChecks"]
for k,row in checks["rotors"].items():
    refs[k].add("CAMS 3-11-002 p6 g4/g5")
    tested[k].add(f"disc {row['diameterMM']} × {row['thicknessMM']} mm")
check_figures("041500801000","am3zzw00007239","am3uuw00002730")
assert metrics["abs"]["source"].endswith(article("041500801000"))
for key in ("abs","masterPrimary","masterSecondary","brakePipeFL","brakePipeFR","brakePipeRL","brakePipeRR"):
    link(key,article("041500801000")," am3uuw00002730 pump face")
    tested[key].add("DSC union and continuous tube seated on the indicated face. Six-port order checked.")
technical=check_figures("045000800100")
assert "Minimum front disc pad thickness 2.0 mm" in technical
for code,fig in [("0411008007p3","am3uuw00005750"),("0411008009p3","am3uuw00005751"),
                 ("0411008010p3","am3uuw00005672"),("0411008013p3","am3uuw00005754")]:
    assert "MZR 2.3 DISI Turbo" in check_figures(code,fig)
rear_hose=check_figures("0411001904h5","am3zzw00007511")
assert "16-inch brakes (rear disc plate outer diameter is 280 mm" in rear_hose
assert "MZR 2.3 DISI Turbo" in check_figures("041100800300","am3zzw00007512")
assert "13 Mounting support 14 Disc plate" in check_figures("041100800500","am3uuw00003135","am3uuw00004722")
assert "2 Bleeder cap 3 Bleeder screw 4 Caliper body" in check_figures("041100800600","am3uuw00003136")
assert "Minimum rear disc pat thickness 2.0 mm" in check_figures("041100800400","am3uuw00001767")
assert set(checks["rearCalipers"])=={"caliperRL","caliperRR"}
assert set(checks["frontCalipers"])=={"caliperFL","caliperFR"}
for k,row in {**checks["rearCalipers"],**checks["frontCalipers"]}.items():
    assert row["carrierArms"]==2 and row["hoseSeats"]==2 and row["wheelSamples"]==360
    assert len(row["padThicknessMM"])==2 and min(row["padThicknessMM"])>2
    tested[k].add("Two carrier arms touch the upright. Hose meets the spigot and fitting only. Wheel checked at 360 angles.")
    if k.startswith("caliperR"):
        link(k,article("041100800400")," lining wear limit")
        link(k,article("041100800500")," am3uuw00004722 retaining clip")
        assert metrics[k]["source"].endswith(article("041100800500"))
        tested[k].add("Trailing caliper, return spring and dust seal. Parking brake cable meets the actuator.")
for k,row in checks["frontCalipers"].items():
    link(k,article("045000800100")," lining wear limit")
    link(k,article("041100800100")," am3zzw00010298/8")
    refs[k].add("Budweg 343842 and Japanparts CAL1191RJM, replacement data")
    assert row["pistonMM"]==57
    tested[k].add("Leading caliper, 57 mm replacement piston reference, both pads and seals grouped.")
tested["bmc"].add("Two reservoir necks meet separate grommets and seats on the cylinder. Fluid level connector has no circuit.")
for k,pcd in checks["hubPCD"].items():
    link(k,article("0212008001d1")," MZR 2.3 DISI Turbo")
    tested[k].add(f"{len(pcd)} studs on {pcd[0]} mm PCD")
for pair,gap in checks["carrierGapsMM"].items():
    a,b=pair.split("/")
    tested[a].add(f"internal carrier to {b} skin {gap:g} mm")
# Check the turbo row within each market table (other engines use other rims).
for code in ("0212008001d1","0212008001b2"):
    source=html.unescape(archive.read(article(code)).decode("utf8","replace"))
    text=" ".join(re.sub(r"<[^>]+>"," ",source).split()).split("[MZR 2.3 DISI Turbo]",1)[1][:375]
    assert all(term in text for term in ("18 ×7 1/2J","52.5","114.3","225/40R18 88Y"))
body = subprocess.check_output(["node","qa/esi-gaps.cjs"],cwd=root,text=True)
sections = {a:(int(n),lo,hi) for a,n,lo,hi in re.findall(r"^(\d+\.[a-z]) (\d+) (-?[.\d]+) (-?[.\d]+)$",body,re.M)}
panels = {
    "07964.ab":"fenderL fenderR frontDoorL frontDoorR", "07964.cd":"frontDoorL frontDoorR rearDoorL rearDoorR",
    "07964.ef":"rearDoorL rearDoorR quarterL quarterR", "11661.a":"hood bumperF",
    "11661.bc":"hood fenderL fenderR","11660.ab":"hood fenderL fenderR",
    "07974.ab":"roof hatch","07974.cd":"hatch quarterL quarterR","07974.efg":"hatch bumperR"}
for code,ids in panels.items():
    fig,marks=code.split(".")
    for mark in marks:
        key=fig+"."+mark
        count,lo,hi=sections[key]
        for k in ids.split():
            tested[k].add(f"panel sections {key} range {lo} to {hi} mm ({count} stations across model)")
assert len(sections)==18

for pair,mm in checks["surfaceGapsMM"].items():
    a,b=pair.split("/")
    for k,other in ((a,b),(b,a)):
        tested[k].add(f"{other} gap {mm:g} mm")
for d in checks["clampDimensions"]:
    tested["ventFuel" if "Breather" in d["label"] else "joinFuel"].add(f"{d['label']} {d['mm']:g} mm")
for i,v in enumerate(report["sparkGapMM"],1):
    tested["plug"+str(i)].add(f"electrode gap {v:g} mm (0.60–0.70)")
tested["pilotBearing"].add(f"recess {checks['pilotRecessMM']} mm (4–5)")
source=check_figures("0313008009l1","am3zzw00011421","am3uuw00006183")
assert '31.2 mm' in source and 'clip opening facing upward' in source
tested["jointClip"].add(f"OD {checks['jointClipMM']} mm, opening up, maximum 31.2 mm")
tested["shaftClipFL"].add(f"OD {checks['shaftClipMM']} mm, opening up")
for table in ("solidInterfaces","serviceInterfaces"):
    for k,hosts in checks[table].items():
        tested[k].add("tested contact set " + " ".join(hosts))

detail=report["serviceReview"]
assert (detail["positions"],detail["figures"],detail["groups"])==(124,39,119)
assert detail["assemblies"]==["am3uuw00006094:1","am3uuw00006094:2"]
assert detail["equalizerLegs"]==3
for k,neighbors in detail["seats"].items():
    tested[k].add("seated against " + neighbors)
# A missing entry in the stock sweep says nothing about an optional
# assembly. Each is installed separately for comparison with every host.
assert set(detail["optionTests"])==set(detail["options"])
for k,result in detail["optionTests"].items():
    assert not items[k]["stock"] and not items[k]["contacts"]
    assert result["pairs"]==sum(m["stock"] for m in items.values())
    host=result["host"]
    assert items[host]["stock"]
    tested[k].add(f"Optional fit check · only {host} touches in {result['pairs']} comparisons")
    for name,mm in result["gaps"].items():
        assert mm>0
        tested[k].add(f"{name} model gap {mm:g} mm")
tested["parkCable"].add("all three cable ends reach the equalizer")
tested["dscPressure"].add("bounds inside DSC unit")
ckp=check_figures("0140e5800600","am3zzw00011801","am3zzw00011803","am3zzw00011804")
assert "twentieth tooth" in ckp and "counterclockwise from the empty space" in ckp
gap_source=check_figures("0140e5800500","am3zzw00011777")
assert 'Air gap 0.5—1.5 mm' in gap_source
assert detail['ckpToothCount']==58 and all(.5<=v<=1.5 for v in detail['ckpToothRangeMM'])
for k in ("ckp","crankPulley"):
    link(k,article("0140e5800500")," am3zzw00011777 air gap")
    link(k,article("0140e5800600")," am3zzw00011803 CKP reference")
    tested[k].add(f"static separation {detail['ckpGapMM']:g} mm between pulley and sensor, 0.5–1.5 mm ESI")

# Run actual measured A13 ranges, rather than duplicating the model constants.
engine = subprocess.check_output(["node","qa/engine-check.cjs","--values"],cwd=root,text=True)
values={a:f"{b}–{c} mm" for a,b,c in re.findall(r"^(\w+) \d+ ([.\d]+) ([.\d]+)$",engine,re.M)}
for stem, measurements in {
    "piston":"skirt pistonFit pistonBoss bossFit","block":"bore pistonFit",
    "pin":"wristPin smallEndFit bossFit","rod":"centres smallEnd smallEndFit",
    "crankshaft":"mainJournal crankPin","bigEnd":"bigEndShell bigEndOil bigEndSide",
    "mainBearing":"mainUpper mainLower mainOil","rings":"groove1 groove2 groove3 gap1 gap2 gap3",
    "valveex":"valveEx stemEx","valvein":"valveIn stemIn","tappetex":"tappet",
    "tappetin":"tappet","camin":"camJournal","camex":"camJournal"
}.items():
    for k in items:
        if re.fullmatch(stem+r"\d*",k):
            link(k,"esicont/engine/A13/html/id015000800100.html")
            tested[k].add("family range "+", ".join(n+" "+values[n] for n in measurements.split()))
output=io.StringIO()
writer=csv.writer(output,lineterminator="\n")
writer.writerow(["id","name","layer","scope","evidence","measured_or_observed","harness_contacts","triangles","width_mm","height_mm","length_mm","stock_surface_hits","example_surface_hits","open_review"])
buckets=Counter()
for k in sorted(items):
    meta, geom=items[k],metrics[k]
    assert geom["triangles"]>0 and all(v>0 for v in geom["sizeMM"])
    if not meta["stock"]:
        status="option or reference"
        limit=("Static optional geometry only. Verify equipment, clearance and movement on the vehicle."
               if k in detail["options"] else "Outside stock pair sweep. No factory approval.")
    elif k in terminals:
        status="branch contact"
        limit="Check pin cavities, splices and exact loom path on vehicle."
    elif k=="displayPlate":
        status="display accessory"
        limit="Decorative plaque. No factory plate bracket claim."
    elif tested[k]:
        status="selected measurements"
        limit="Remaining dimensions, installation and motion unverified."
    elif parents[k]:
        status="wire host contact"
        limit="No pin, routing or component fit approval."
    elif refs[k] and not any("No isolated" in ref for ref in refs[k]):
        status="static scan and reference"
        limit="Source context only. Check shape and neighbouring interfaces."
    else:
        status="static scan only"
        limit="Unmatched. Requires applicable drawing."
    buckets[status]+=1
    neighbors=meta["contacts"]
    # Keep a concise list here. bl-contacts.csv contains every detected pair.
    sample=sorted(neighbors,key=lambda n:(n.startswith("wire_"),n))[:5]
    note=" | ".join(sorted(tested[k])) or ("Touches "+", ".join(sample) if sample else "No surface hit" if meta["stock"] else "Excluded from stock scan")
    # Prefer precise figure citations over a repeated bare article ID.
    for citation in tuple(refs[k]):
        code=citation.split(" ",1)[0]
        if citation in (code, code+" (assembly)", code+" (context)") and any(ref.startswith(code+" am3") for ref in refs[k]):
            refs[k].discard(citation)
    writer.writerow([k,geom["name"],meta["layer"],status," | ".join(sorted(refs[k])),note,
                     " ".join(sorted(parents[k])),geom["triangles"],*geom["sizeMM"],len(neighbors) if meta["stock"] else "", " ".join(sample),limit])
def save(name,s):
    path=here/name
    if "--check" in sys.argv:
        if path.read_text()!=s:
            raise ValueError("Regenerate "+str(path))
    else:
        path.write_text(s)
save("bl-review.csv",output.getvalue())
# One row per *source position*, including repetitions. Reuse the actual
# group ledger rather than inferring engineering verification from a URL.
cards={r["id"]:r for r in csv.DictReader(io.StringIO(output.getvalue()))}
targets=json.loads((root/'src/bl/esi-targets.json').read_text())
positions=io.StringIO()
position_writer=csv.writer(positions,lineterminator="\n")
position_writer.writerow(["article","figure","number","label","scope","link_type","groups","viewer_fragment","other_viewer_fragments",
                          "check","limits","legend_digest","figure_sha256"])
seen=set()
images={}
for row in [*csv.DictReader((here/'esi-rows.csv').open()),*rear_rows]:
    figure=row["figure"]
    key=figure+":"+row["number"]
    if key not in targets:
        continue
    assert key not in seen and targets[key]==[row["article"],row["topic"],row["digest"]]
    seen.add(key)
    if figure not in images:
        png=archive.read("esicont/srvc/html/images/"+figure+".png")
        assert png.startswith(bytes.fromhex("89504e470d0a1a0a"))
        images[figure]=hashlib.sha256(png).hexdigest()
    ids=row["ids"].split("+")
    assert all(cards[k]["triangles"] and int(cards[k]["triangles"])>0 for k in ids)
    # Use the two open faces defined by the generator drawing's dashed outlines.
    # Give each direct host its own URL, including the opposite wheel.
    if row["status"]=="group":
        assert key in {"am3uuw00006094:1","am3uuw00006094:2"}
        target={"am3uuw00006094:1":"genBLRotor","am3uuw00006094:2":"genBLStator"}[key]
        assert target in ids
        fragments=["#assembly-"+target]
    else:
        assert row["status"]=="direct"
        fragments=["#assembly-"+name for name in ids]
    extra="Equipment alternative. " if any(k in detail["options"] for k in ids) else ""
    limits=" ".join(dict.fromkeys(cards[k]["open_review"] for k in ids))
    observations=" / ".join(k+" · "+cards[k]["measured_or_observed"] for k in ids)
    position_writer.writerow([row["article"],figure,row["number"],row["label"],row["scope"],row["status"],
                              row["ids"],fragments[0]," ".join(fragments[1:]),observations,extra+limits,row["digest"],images[figure]])
assert seen==set(targets) and len(images)==detail['figures']
save("bl-positions-036.csv",positions.getvalue())
print(dict(buckets))
print("Models without a source reference", [k for k in items if not refs[k]])

legend=Counter(row['status'] for row in csv.DictReader((here/'esi-rows.csv').open()))
gaps=checks["surfaceGapsMM"]
dsc_pairs=[f"wire_sys{n}/{line}" for n in (8,25,26,33,34)
           for line in ("masterPrimary","masterSecondary","brakePipeFL","brakePipeFR","brakePipeRL","brakePipeRR")]
dsc_min=min(dsc_pairs,key=gaps.__getitem__)
assert min(gaps[pair] for pair in dsc_pairs)>0
rear_feeds=[f"wire_sysReverse{side}/{part}" for side in 'LR' for part in ('battery','backWindow','strutRL','filler','brakePipeRR')]
assert min(gaps[k] for k in rear_feeds)>0
skin=checks["carrierGapsMM"]
pending=", ".join(sorted(k for k,v in refs.items() if any("No isolated" in x for x in v)))
actual=len(items)-len(report["stockExcluded"])
levels="\n".join(f"| {k.capitalize()} | {n} |" for k,n in sorted(buckets.items()))
rows="\n".join(f"| {key} | {mm:.2f} |" for key,mm in sorted(skin.items()))
evidence=f"""# 2013 Mazdaspeed3 BL · independent review

**Open.** The [group ledger](bl-review.csv) contains {len(items)} distinct selectable groups. The [source ledger](esi-rows.csv) samples {sum(legend.values())} drawing positions. Of those, {legend['direct']} have direct identities, {legend['group']} have an assembly match, {legend['open']} still lack an identified part and {legend['excluded']} belong to an excluded variant. A group can combine several parts. A reference to a section alone establishes no manufacturing dimension.

The modeled car is a left-hand-drive five-door with the 2.3 DISI Turbo, A26M-R manual gearbox and front-wheel drive. The source archive is [Mazda3 ESI d9e3-1a-22c v17](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/index.html). It covers several markets and powertrains. The target US vehicle's VIN, production changes, options and installed modifications remain unknown.

## What the ledger measures

| Highest type of check recorded | Groups |
| --- | ---: |
{levels}

All rows include the mesh triangle count and its axis-aligned bounding dimensions in millimetres. These dimensions can include fittings, hardware and attached leads. Each stock row includes its contact count. The [complete pair list](bl-contacts.csv) covers {report['contacts']:,} surface contacts found among {report['pairs']:,} possible pairs of {actual} stock groups. A hit may indicate an intended seat or an interference. An enclosing solid may have no surface hit. These counts alone cannot establish fit.

The only unmatched display item in the stock sweep is {pending}, the decorative front “3 MPS” plaque. It cannot stand in for a rear plate lamp or registration bracket. The 2010 comparison shell, cone filter, custom downpipe and four equipment alternatives are outside the stock sweep. The [engine report](ENGINE.md) explains how the A13 measurement ranges apply across families of cylinders, bearings and valves. The [body review](esi-review.md) covers {sum(a[0] for a in sections.values())} sampled gap and offset measurements over {len(sections)} specifications. The [static fit report](BL.md) records {len(gaps)} other selected separations. None of these establishes full suspension travel, thermal clearance or load performance.

## Newly linked positions in v0.3.6

The [per-position review](bl-positions-036.csv) includes the source article, drawing hash, inspection view and unresolved limits for each row. The [frozen list](../src/bl/esi-targets.json) accounts for {detail['positions']} positions on {detail['figures']} drawings and {detail['groups']} new selectable groups. The two grouped rows, am3uuw00006094 positions 1 and 2, open the rotor group (3–6) and stator group (7–11) respectively. The other 122 link to named groups. A position can cover several pieces and the same item can recur in several procedures. Four selections are shown only when requested. Vehicle equipment is unresolved.

The [detail checks](esi-detail.cjs) require {detail['seatCount']} mounting or connection contacts in addition to verifying the legend links. The parking brake cable uses three continuous runs to the equalizer and two separate caliper ends. The checks also reject the earlier CKP pair crossing at the first injector fork, the wire crossing at the fuel filter rim and a brake switch plug touching the clevis pin.

The four equipment alternatives were checked independently against {actual} stock groups each. Each only met its own support. The bracket under the front crossmember (am3zzw00010887 #13) clears the return tube and pressure pipe. The ring at the ignition switch clears the stalk, and the manual level wheel meets the dash (am3zzw00010320 #8 and #1). All three optional PCM set bolts meet cover No. 1 (am3zzw00012318 #7–8) without crossing the wires. The [position ledger](bl-positions-036.csv) reports mesh distances for this fit study. These measurements do not establish Mazda tolerances or vehicle equipment.

The CKP illustration follows the twentieth tooth reference in am3zzw00011803. The sensor and pulley are {detail['ckpGapMM']:g} mm apart in this pose. ESI id0140e5800500 specifies 0.5–1.5 mm. Each of the {detail['ckpToothCount']} modeled teeth was brought to the pickup individually. The sampled range is {detail['ckpToothRangeMM'][0]:.3f}–{detail['ckpToothRangeMM'][1]:.3f} mm. Installed runout, vehicle timing and harness routing are unverified. The joint shaft clip measures {checks['jointClipMM']:g} mm OD with its split facing up (am3uuw00006183, maximum 31.2 mm). The LH drive shaft uses its own clip and specification.

## Additional drawing checks

- MPS bonnet figure am3uuw00005967 places the visible scoop cover at 9 and the bonnet at 11. The separate underside duct at 5, grommet, seals and fasteners still need a fit check. This MPS legend is outside the original 450 rows.
- Figures am3zzb00000055 and am3zzb00000057 show two different rear floor pressings. The duplicate cylinders were replaced by one floor aperture, a ribbed shallow well and a bracket. Depth, vehicle-specific floor variant and weld pattern remain unresolved. The `spare` group represents the pressing only. Its sole surface contact in the stock pose is the cargo deck. It clears the muffler by {gaps["spare/muffler"]:.2f} mm, centre pipe by {gaps["spare/exhaust"]:.2f} mm and nearer heat shield by {min(gaps["spare/shield1"],gaps["spare/shield2"]):.2f} mm.
- The centre pipe passes beneath the relieved rear crossmembers and anti-roll bar. The raised floor clears the springs, tank, canister and vapour fitting. The two exhaust outlets now pass through openings in the insert. The smallest measured muffler-to-insert separation is {gaps["muffler/diffuser"]:.2f} mm. Crossmember bends, heat-shield offsets, tank channel and bracket locations are estimates. No workshop minimum or evidence of hot or moving clearance was found for those interfaces.
- The canister line represents the upstream connection at position 2 of am3zzw00012147 at assembly level. EVAP hose No. 2 at position 3 joins the solenoid to the check valve. No. 3 at position 6 joins the check valve to the intake. The test witnesses both ends of each of the two separate tube meshes and checks that the valve itself clears the solenoid and manifold. Hose bores, clamps, valve flow direction and sealing are unverified.
- The mirror strips and front lamp housings correspond to positions 2 and 4 of am3zzw00011637. Halogen versus discharge remains unresolved. The front roof light and its branch are labeled as the map light, position 6 in am3zzw00010320. Its internal switches remain unmodeled. A separate central dome light at 3 remains open.

## Hydraulic and mechanical corrections

- The previous battery tray reinforcement crossed both transmission switches. The replacement uses folded 2.00 mm stock from the 5HB body schedule, item 8. The measured clearances are {gaps['bl8/neutral']:.2f} mm at the neutral switch and {gaps['bl8/reverse']:.2f} mm at the reverse switch. The fold profile remains an estimate.
- The rack and stabilizer now meet their respective mounts. The stabilizer clears the rack by {gaps['rack/swayF']:.2f} mm and the rack clears engine mount No. 1 by {gaps['rack/mount1']:.2f} mm. The left pinion and paired lines follow the layout of figures am3uuw00002291, am3uuw00005740 and am3uuw00004825. The pressure and return runs are {gaps['psPressure/psReturn']:.2f} mm apart at their closest surfaces.
- Each of the six pipes runs to the DSC block with its own union, following am3uuw00002730. Viewed from the pump end, the four upper ports are secondary, LF, RF and primary from left to right. The motor face carries RR and LR. The connector sits on the inboard edge (am3zzw00007239). The block and connector group clears the strut tower by {gaps['abs/strutTower']:.2f} mm. Connector pin assignments and internal hydraulic passages are outside these checks.
- The five schematic DSC branches clear all six rigid pipes in the stock pose. Of the 30 pairs, the closest is `{dsc_min}` at {gaps[dsc_min]:.2f} mm. The front sensor branches use the liner openings and meet just the controller, their own sensor and upright among solid groups. Inner loom contacts, rear harness conflicts and suspension movement remain open.
- The 280 mm rear disc selects id0411001904h5. Its figure am3zzw00007511 identifies the fixed pipe, clip and flexible hose. Both rear calipers now have hose connections. The modeled right rear pipe clears the firewall by {gaps['brakePipeRR/firewall']:.2f} mm and the fuel feed by {gaps['brakePipeRR/fuelLine']:.2f} mm. Tube paths, clip seating angles, port coordinates and bracket profiles are estimates.
- The [line review](bl-routes.md) checks {len(report['tubeEnds'])} end sections of distinct tube meshes in addition to {len(report['seats'])} separate connector tests on {len(report['links'])} tagged service runs. The end checks use actual model surfaces. They do not establish pressure integrity, flow direction, bend radius, seal fit or factory clip placement.
- The MZR 2.3 DISI Turbo tables in id0212008001d1 and id0212008001b2 specify 114.3 mm PCD, 52.5 mm inset, 18 × 7½J and 225/40R18. The test measures five studs on each of four hubs at the specified PCD. The actual inset and tire carcass remain unverified.
- Front rotor surfaces measure 320 × 25 mm and rear surfaces 280 × 11 mm. The [Mazda Canada specification, page 5](https://filecache.mediaroom.com/mr5mr_mazdaca/177329/download/2013%20MAZDASPEED3%20Specs%2C%20Features.pdf#page=5) identifies the diameters and ventilated or solid type. The [CAMS 3-11-002 BL homologation, page 6](https://motorsport.org.au/wpblob0fe832abcb/wp-content/uploads/docs/default-source/sporting-technical/group-3e/3-11-002-mazda-3-mps-bl.pdf#page=6) supplies nominal new thickness. Mazda ESI id045000800100 lists separate wear limits.

### Front brakes and master cylinder

- The turbo detail at position 8 in am3zzw00010298 and the half-shaft illustration am3uuw00008416 put each front caliper ahead of its axle. The two front hoses now reach the inboard fittings there. In the assembled pose the left and right hoses each clear the wheel by {min(gaps['brakeHoseFL/wheelFL'],gaps['brakeHoseFR/wheelFR']):.2f} mm or more. Steering lock, suspension travel and hose twist are untested.
- The caliper follows am3uuw00005750, am3uuw00005751 and am3uuw00005672. Both assemblies include a single cup piston, an inner seal, a dust boot, two pad backings and linings, a carrier, guide hardware, a spring and a capped bleeder. The 57 mm piston diameter comes from the replacement catalogues [Budweg 343842](https://budweg-catalog.com/product/?article=343842&car=27764&product-tab=compatible-applications) and [Japanparts CAL1191RJM](https://japanparts.it/en/app/src-cod/?src=CAL1191RJM). Original equipment identity, seal fit and hydraulic performance remain open.
- The [brake check](bl-caliper.cjs) turns each complete front wheel in one-degree steps through a full revolution and tests its triangles against the caliper and hose. In the static pose both front calipers clear the spokes by at least {min(gaps['caliperFL/wheelFL'],gaps['caliperFR/wheelFR']):.2f} mm. The projected pad-to-disc gap of {checks["frontCalipers"]["caliperFL"]["releasedGapsMM"][0]:.2f} mm per face is a display choice. Each modelled front lining measures {checks["frontCalipers"]["caliperFL"]["padThicknessMM"][0]:.1f} mm. The 2.0 mm figure in id045000800100 is a wear limit. These comparisons do not establish new pad thickness or in-service clearance.
- For the LHD master cylinder (am3uuw00005754), two tank necks now meet independent grommets and seats. The model includes the bracket, heat shield, mounting nuts and external level switch connector. Recessing the cowl lip and moving the adjacent outer loom gives {gaps["bmc/bulk"]:.2f} mm between the two groups. Reservoir dimensions, level wiring, booster vacuum line and bracket fit still need confirmation.

### Rear brake supports and hoses

- The [supplementary rear brake ledger](esi-rear-brakes.csv) covers 27 callouts across four drawings outside the 450-row baseline. It has {rear_totals["direct"]} direct mappings, {rear_totals["group"]} grouped mappings and {rear_totals["open"]} open references. Both cable callouts share the lever drawing’s control cable. The equalizer and both branches meet their endpoints in this pose. Clip spacing and wheel travel remain open.
- The 280 mm hose layout in am3zzw00007511 uses the 16-inch brake procedure, independent of the 18-inch road wheel. The two fixed supports now meet their own uprights at two points each. The minimum static separation from the rotating hubs is {min(gaps['caliperRL/hubRL'],gaps['caliperRR/hubRR']):.2f} mm. Support shapes and bolt locations follow the layout in am3uuw00003135 without factory coordinates.
- The guides, clip, boots, backings, piston, dust seal and capped bleeder are grouped with each rear caliper. The modelled rear linings measure {checks['rearCalipers']['caliperRL']['padThicknessMM'][0]:.1f} mm. The 2 mm value in id041100800400 is a wear limit. Pad thickness, piston diameter and the released pose are estimates.
- Each rear wheel cleared its caliper and hose at 360 sampled angles. The smaller static distance to the rim is {min(gaps['caliperRL/wheelRL'],gaps['caliperRR/wheelRR']):.2f} mm for the caliper and {min(gaps['brakeHoseRL/wheelRL'],gaps['brakeHoseRR/wheelRR']):.2f} mm for the hose. At all four corners, the hose starts where the rigid pipe ends and reaches its own inlet. The spigot and fitting are the only caliper surfaces touching that hose group. These checks exclude suspension travel and hydraulic performance.

## Wiring and carriers

The {len(seen)} numbered body and chassis branches have individual references into Mazda wiring book 5866-1A-11H. These locate the relevant circuits by PDF file page. Grouping window motors, mirrors, washer, blower and other equipment at the BCM omits intermediate switches, relays or controllers. Those drawn branches cannot be used as direct wiring instructions. Audio, air conditioning and access-system variants have separate references pending equipment identification.

The audit checks {len(terminals)} modeled branches at both ends, including five common-screen paths. A terminal must intersect its declared host within 60 mm of its displayed anchor. This test radius accommodates components drawn as solid enclosures. It is a software check and has no status as a connector tolerance. The route anchor distances in the CSV can include depth inside a housing. The five 2X screens meet their paired cable jackets. No spare sensor pin is implied.

- For the BL turbo throttle, compare 5866-1A-11H printed page 122, 0140-7d, with the harness-side convention on printed page 7. The [electrical check](electric-positions.cjs) compares the six terminal positions against the indexed meshes and tests the shield drain separately. It screens each lead against solid parts, including the stock airbox, its alternative, hoses, controller guards, generator output and fan. Overlaps with other displayed wire bundles at the PCM remain open. Geometry alone cannot confirm calibration, insulation, vehicle pinout or electrical continuity.

| 0140-712, harness side from left with latch up | PCM | Diagram colour |
| --- | --- | --- |
| Motor positive | 2A | V |
| Motor negative | 2B | L |
| Sensor ground | 2AJ | SB |
| Position 2 | 2AL | P |
| Reference | 2AO | BR |
| Position 1 | 2AK | LG |

The two grey PCM connectors 0140-701A and 0140-701B follow 0140-7i (printed p. 132). Each shows four rows of 15 on the harness side. The figure gives 87 terminals with a colour and no exclusion mark. It marks 1N, 1AG, 1AS and 2AP unused despite the printed colours. The table id0140e5802500 lists 2AE for the swirl switch, whereas the connector drawing stars it as unused. The model retains those five positions as alternatives and uses a single terminal per shared number. It does not establish market fitment or the physical location of any splice.

The black 2X lead represents the common screen. The six positions above describe the view, without assigning new terminal numbers. Use the installed harness diagram for vehicle work.

- The washer, cluster, blower, body module, power steering and ABS branches now end near their connector surfaces. The left-hand-drive wiper linkage, window regulator drives and latch follow figures am3zzw00009752, am3uuw00005136, am3uuw00005137 and am3uuw00002984.
- EWD 5866-1A-11H page 221, 0740-3, gives F4 A/C MAG 7.5 A to relay R10 in light green. Pages 305 and 307, 0918-6a/b, give the non-SKYACTIV manual reverse circuit. The left cabin block F-02 uses METER 15 A, EWD F50 and [US owner manual slot 11](https://www.mazdausa.com/siteassets/global-resources/vehicle-resources/owner-manuals/2013/mazda3/2013-mazda3-owners-manual.pdf#page=528). The signal reaches BCM 0940-01A pin 1Q and both 5HB lamps. The [US MY2013 drawings](rear-circuits.md) identify 602 LH and 603 RH. The AU sheet numbers these 603 and 604. The hatch feed changes to W/R after C-20. The return reaches G16.
- On the five-door car, the two reverse lamp feeds, G16 returns, BCM branch, latch and rear window heater have separate solid contact checks. The feeds follow the left sill and liftgate header. Their smallest modelled distances to the rear glass and battery are {min(gaps['wire_sysReverse'+s+'/backWindow'] for s in 'LR'):.2f} mm and {min(gaps['wire_sysReverse'+s+'/battery'] for s in 'LR'):.2f} mm respectively. The battery gap needs physical comparison. The dashboard has estimated underside openings for these branches. Clip locations, loom wrap, gaiter flex, abrasion and continuity remain open.
- **Market conflict remains open.** The AU PCM table id0140e5802500 leaves 1N, 1AG, 1AS and 2AP unused. The model retains and flags these four US-layout entries. The US connector drawing and equipment-specific vehicle data are needed before accepting the pinout. No continuity, wire gauge, ground resistance or connector keying has been certified.

The hardware was separated from the painted or lamp surface for these tests. All measurements refer to a closed car in its static pose.

| Hardware / outer surface | Minimum separation, mm |
| --- | ---: |
{rows}

## Reproduce

Run the checks from the repository root. The ESI scripts require a local copy of the workshop archive and PyMuPDF. The ledgers contain original measurements and article references. They do not embed service illustrations.

    python3 verify-esi.py /path/to/mazdabl-esi.zip --check
    python3 qa/esi-review.py /path/to/mazdabl-esi.zip --check
    python3 qa/engine-source.py /path/to/mazdabl-esi.zip
    node qa/esi-clutch.cjs
    node qa/bl-check.cjs --json > /tmp/bl-review.json
    node qa/bl-contacts.cjs /tmp/bl-review.json --check
    python3 qa/bl-review.py /tmp/bl-review.json /path/to/mazdabl-esi.zip --check

The last command reruns the panel sections and engine measurements. Omit --check from the final two commands to regenerate the contact and group ledgers after an edit.
"""
save("bl-review.md",evidence)
