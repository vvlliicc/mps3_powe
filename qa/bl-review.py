"""Per-group static review from bl-check.cjs --json and the BL ESI archive."""
import csv
import html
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
for k in ("ground", "cv","ignition","ectGround","injectorRelay","mainRelay","pumpSpeed","swirlSwitch","pumpRelay","can"):
    link(k,article("0140e5802500")," (circuit)")
for k in ("ac","wire_sys18","wire_sysAcF4","acComp"):
    link(k,"esicont/srvc/pdf/elwiring.pdf#page=221"," 0740-3")
for k in ("fuseCabin","wire_sysReverseBcm","wire_sysBackupSwitch","reverse","bcm"):
    link(k,"esicont/srvc/pdf/elwiring.pdf#page=305"," 0918-6a")
for k in ("tailR","tailL","gndG16","wire_sysReverseR","wire_sysReverseL","wire_sysReGroundR","wire_sysReGroundL"):
    link(k,"esicont/srvc/pdf/elwiring.pdf#page=307"," 0918-6b 5HB")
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
    ("21 29", "0918-3 taillights", (297,)),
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
tested["shaftClipFL"].add(f"OD {checks['shaftClipMM']} mm, opening up")
for table in ("solidInterfaces","serviceInterfaces"):
    for k,hosts in checks[table].items():
        tested[k].add("tested contact set " + " ".join(hosts))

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
        limit="Outside stock pair sweep. No factory approval."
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
    note=" | ".join(sorted(tested[k])) or ("Touches "+", ".join(sample) if sample else "No surface hit")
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
print(dict(buckets))
print("Models without a source reference", [k for k in items if not refs[k]])

legend=Counter(row['status'] for row in csv.DictReader((here/'esi-rows.csv').open()))
gaps=checks["surfaceGapsMM"]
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

The only unmatched display item in the stock sweep is {pending}, the decorative front “3 MPS” plaque. It cannot stand in for a rear plate lamp or registration bracket. The separate 2010 comparison shell, optional cone filter and custom downpipe are outside the stock sweep. The [engine report](ENGINE.md) explains how the A13 measurement ranges apply across families of cylinders, bearings and valves. The [body review](esi-review.md) covers {sum(a[0] for a in sections.values())} sampled gap and offset measurements over {len(sections)} specifications. The [static fit report](BL.md) records {len(gaps)} other selected separations. None of these establishes full suspension travel, thermal clearance or load performance.

## Additional drawing checks

- MPS bonnet figure am3uuw00005967 places the visible scoop cover at 9 and the bonnet at 11. The separate underside duct at 5, grommet, seals and fasteners still need a fit check. This MPS legend is outside the original 450 rows.
- Figures am3zzb00000055 and am3zzb00000057 show two different rear floor pressings. The duplicate cylinders were replaced by one floor aperture, a ribbed shallow well and a bracket. Depth, vehicle-specific floor variant and weld pattern remain unresolved. The `spare` group represents the pressing only. Its sole surface contact in the stock pose is the cargo deck. It clears the muffler by {gaps["spare/muffler"]:.2f} mm, centre pipe by {gaps["spare/exhaust"]:.2f} mm and nearer heat shield by {min(gaps["spare/shield1"],gaps["spare/shield2"]):.2f} mm.
- The centre pipe passes beneath the relieved rear crossmembers and anti-roll bar. The raised floor clears the springs, tank, canister and vapour fitting. The two exhaust outlets now pass through openings in the insert. The smallest measured muffler-to-insert separation is {gaps["muffler/diffuser"]:.2f} mm. Crossmember bends, heat-shield offsets, tank channel and bracket locations are estimates. No workshop minimum or evidence of hot or moving clearance was found for those interfaces.
- The canister line represents the upstream connection at position 2 of am3zzw00012147 at assembly level. EVAP hose No. 2 at position 3 joins the solenoid to the check valve. No. 3 at position 6 joins the check valve to the intake. The test witnesses both ends of each of the two separate tube meshes and checks that the valve itself clears the solenoid and manifold. Hose bores, clamps, valve flow direction and sealing are unverified.
- The mirror strips and front lamp housings correspond to positions 2 and 4 of am3zzw00011637. Halogen versus discharge remains unresolved. The front roof light and its branch are labeled as the map light, position 6 in am3zzw00010320. Its internal switches remain unmodeled. A separate central dome light at 3 remains open.

## Hydraulic and mechanical corrections

- The previous battery tray reinforcement crossed both transmission switches. The replacement uses folded 2.00 mm stock from the 5HB body schedule, item 8. The measured clearances are {gaps['bl8/neutral']:.2f} mm at the neutral switch and {gaps['bl8/reverse']:.2f} mm at the reverse switch. The fold profile remains an estimate.
- The rack and stabilizer now meet their respective mounts. The stabilizer clears the rack by {gaps['rack/swayF']:.2f} mm and the rack clears engine mount No. 1 by {gaps['rack/mount1']:.2f} mm. The left pinion and paired lines follow the layout of figures am3uuw00002291, am3uuw00005740 and am3uuw00004825. The pressure and return runs are {gaps['psPressure/psReturn']:.2f} mm apart at their closest surfaces.
- The DSC block has two master-cylinder feeds, two front outlets and two rear outlets following am3uuw00002730. The 280 mm rear disc selects id0411001904h5. Its figure am3zzw00007511 identifies the fixed pipe, clip and flexible hose. Both rear calipers now have hose connections. The modeled right rear pipe clears the firewall by {gaps['brakePipeRR/firewall']:.2f} mm and the fuel feed by {gaps['brakePipeRR/fuelLine']:.2f} mm. Tube paths, clip seating angles, port coordinates and bracket profiles are estimates.
- The [line review](bl-routes.md) checks {len(report['tubeEnds'])} end sections of distinct tube meshes in addition to {len(report['seats'])} separate connector tests on {len(report['links'])} tagged service runs. The end checks use actual model surfaces. They do not establish pressure integrity, flow direction, bend radius, seal fit or factory clip placement.
- The MZR 2.3 DISI Turbo tables in id0212008001d1 and id0212008001b2 specify 114.3 mm PCD, 52.5 mm inset, 18 × 7½J and 225/40R18. The test measures five studs on each of four hubs at the specified PCD. The actual inset and tire carcass remain unverified.
- Front rotor surfaces measure 320 × 25 mm and rear surfaces 280 × 11 mm. The [Mazda Canada specification, page 5](https://filecache.mediaroom.com/mr5mr_mazdaca/177329/download/2013%20MAZDASPEED3%20Specs%2C%20Features.pdf#page=5) identifies the diameters and ventilated or solid type. The [CAMS 3-11-002 BL homologation, page 6](https://motorsport.org.au/wpblob0fe832abcb/wp-content/uploads/docs/default-source/sporting-technical/group-3e/3-11-002-mazda-3-mps-bl.pdf#page=6) supplies nominal new thickness. Mazda ESI id045000800100 lists separate wear limits.

## Wiring and carriers

The {len(seen)} numbered body and chassis branches have individual references into Mazda wiring book 5866-1A-11H. These locate the relevant circuits by PDF file page. Grouping window motors, mirrors, washer, blower and other equipment at the BCM omits intermediate switches, relays or controllers. Those drawn branches cannot be used as direct wiring instructions. Audio, air conditioning and access-system variants have separate references pending equipment identification.

The audit checks {len(terminals)} modeled branches at both ends, including five common-screen paths. A terminal must intersect its declared host within 60 mm of its displayed anchor. This test radius accommodates components drawn as solid enclosures. It is a software check and has no status as a connector tolerance. The route anchor distances in the CSV can include depth inside a housing. The five 2X screens meet their paired cable jackets. No spare sensor pin is implied.

- The washer, cluster, blower, body module, power steering and ABS branches now end near their connector surfaces. The left-hand-drive wiper linkage, window regulator drives and latch follow figures am3zzw00009752, am3uuw00005136, am3uuw00005137 and am3uuw00002984.
- EWD 5866-1A-11H page 221, 0740-3, gives F4 A/C MAG 7.5 A to relay R10 in light green. Pages 305 and 307, 0918-6a/b, give the non-SKYACTIV manual reverse circuit. The left cabin block F-02 uses METER 15 A, EWD F50 and [US owner manual slot 11](https://www.mazdausa.com/siteassets/global-resources/vehicle-resources/owner-manuals/2013/mazda3/2013-mazda3-owners-manual.pdf#page=528). The signal reaches BCM 0940-01A pin 1Q and both 5HB lamps. The hatch feed changes to W/R after C-20. The return reaches G16.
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
