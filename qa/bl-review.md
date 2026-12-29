# 2013 Mazdaspeed3 BL · independent review

**Open.** The [group ledger](bl-review.csv) contains 699 distinct selectable groups. The [source ledger](esi-rows.csv) samples 450 drawing positions. Of those, 224 have direct identities, 80 have an assembly match, 141 still lack an identified part and 5 belong to an excluded variant. A group can combine several parts. A reference to a section alone establishes no manufacturing dimension.

The modeled car is a left-hand-drive five-door with the 2.3 DISI Turbo, A26M-R manual gearbox and front-wheel drive. The source archive is [Mazda3 ESI d9e3-1a-22c v17](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/index.html). It covers several markets and powertrains. The target US vehicle's VIN, production changes, options and installed modifications remain unknown.

## What the ledger measures

| Highest type of check recorded | Groups |
| --- | ---: |
| Branch contact | 145 |
| Display accessory | 1 |
| Option or reference | 3 |
| Selected measurements | 266 |
| Static scan and reference | 221 |
| Wire host contact | 63 |

All rows include the mesh triangle count and its axis-aligned bounding dimensions in millimetres. These dimensions can include fittings, hardware and attached leads. Each stock row includes its contact count. The [complete pair list](bl-contacts.csv) covers 5,399 surface contacts found among 241,860 possible pairs of 696 stock groups. A hit may indicate an intended seat or an interference. An enclosing solid may have no surface hit. These counts alone cannot establish fit.

The only unmatched display item in the stock sweep is displayPlate, the decorative front “3 MPS” plaque. It cannot stand in for a rear plate lamp or registration bracket. The separate 2010 comparison shell, optional cone filter and custom downpipe are outside the stock sweep. The [engine report](ENGINE.md) explains how the A13 measurement ranges apply across families of cylinders, bearings and valves. The [body review](esi-review.md) covers 188 sampled gap and offset measurements over 18 specifications. The [static fit report](BL.md) records 103 other selected separations. None of these establishes full suspension travel, thermal clearance or load performance.

## Additional drawing checks

- MPS bonnet figure am3uuw00005967 places the visible scoop cover at 9 and the bonnet at 11. The separate underside duct at 5, grommet, seals and fasteners still need a fit check. This MPS legend is outside the original 450 rows.
- Figures am3zzb00000055 and am3zzb00000057 show two different rear floor pressings. The duplicate cylinders were replaced by one floor aperture, a ribbed shallow well and a bracket. Depth, vehicle-specific floor variant and weld pattern remain unresolved. The `spare` group represents the pressing only. Its sole surface contact in the stock pose is the cargo deck. It clears the muffler by 48.85 mm, centre pipe by 110.00 mm and nearer heat shield by 15.20 mm.
- The centre pipe passes beneath the relieved rear crossmembers and anti-roll bar. The raised floor clears the springs, tank, canister and vapour fitting. The two exhaust outlets now pass through openings in the insert. The smallest measured muffler-to-insert separation is 7.46 mm. Crossmember bends, heat-shield offsets, tank channel and bracket locations are estimates. No workshop minimum or evidence of hot or moving clearance was found for those interfaces.
- The canister line represents the upstream connection at position 2 of am3zzw00012147 at assembly level. EVAP hose No. 2 at position 3 joins the solenoid to the check valve. No. 3 at position 6 joins the check valve to the intake. The test witnesses both ends of each of the two separate tube meshes and checks that the valve itself clears the solenoid and manifold. Hose bores, clamps, valve flow direction and sealing are unverified.
- The mirror strips and front lamp housings correspond to positions 2 and 4 of am3zzw00011637. Halogen versus discharge remains unresolved. The front roof light and its branch are labeled as the map light, position 6 in am3zzw00010320. Its internal switches remain unmodeled. A separate central dome light at 3 remains open.

## Hydraulic and mechanical corrections

- The previous battery tray reinforcement crossed both transmission switches. The replacement uses folded 2.00 mm stock from the 5HB body schedule, item 8. The measured clearances are 51.05 mm at the neutral switch and 28.56 mm at the reverse switch. The fold profile remains an estimate.
- The rack and stabilizer now meet their respective mounts. The stabilizer clears the rack by 4.37 mm and the rack clears engine mount No. 1 by 2.11 mm. The left pinion and paired lines follow the layout of figures am3uuw00002291, am3uuw00005740 and am3uuw00004825. The pressure and return runs are 4.36 mm apart at their closest surfaces.
- The DSC block has two master-cylinder feeds, two front outlets and two rear outlets following am3uuw00002730. The 280 mm rear disc selects id0411001904h5. Its figure am3zzw00007511 identifies the fixed pipe, clip and flexible hose. Both rear calipers now have hose connections. The modeled right rear pipe clears the firewall by 4.05 mm and the fuel feed by 9.79 mm. Tube paths, clip seating angles, port coordinates and bracket profiles are estimates.
- The [line review](bl-routes.md) checks 76 end sections of distinct tube meshes in addition to 40 separate connector tests on 20 tagged service runs. The end checks use actual model surfaces. They do not establish pressure integrity, flow direction, bend radius, seal fit or factory clip placement.
- The MZR 2.3 DISI Turbo tables in id0212008001d1 and id0212008001b2 specify 114.3 mm PCD, 52.5 mm inset, 18 × 7½J and 225/40R18. The test measures five studs on each of four hubs at the specified PCD. The actual inset and tire carcass remain unverified.
- Front rotor surfaces measure 320 × 25 mm and rear surfaces 280 × 11 mm. The [Mazda Canada specification, page 5](https://filecache.mediaroom.com/mr5mr_mazdaca/177329/download/2013%20MAZDASPEED3%20Specs%2C%20Features.pdf#page=5) identifies the diameters and ventilated or solid type. The [CAMS 3-11-002 BL homologation, page 6](https://motorsport.org.au/wpblob0fe832abcb/wp-content/uploads/docs/default-source/sporting-technical/group-3e/3-11-002-mazda-3-mps-bl.pdf#page=6) supplies nominal new thickness. Mazda ESI id045000800100 lists separate wear limits.

## Wiring and carriers

The 35 numbered body and chassis branches have individual references into Mazda wiring book 5866-1A-11H. These locate the relevant circuits by PDF file page. Grouping window motors, mirrors, washer, blower and other equipment at the BCM omits intermediate switches, relays or controllers. Those drawn branches cannot be used as direct wiring instructions. Audio, air conditioning and access-system variants have separate references pending equipment identification.

The audit checks 145 modeled branches at both ends, including five common-screen paths. A terminal must intersect its declared host within 60 mm of its displayed anchor. This test radius accommodates components drawn as solid enclosures. It is a software check and has no status as a connector tolerance. The route anchor distances in the CSV can include depth inside a housing. The five 2X screens meet their paired cable jackets. No spare sensor pin is implied.

- The washer, cluster, blower, body module, power steering and ABS branches now end near their connector surfaces. The left-hand-drive wiper linkage, window regulator drives and latch follow figures am3zzw00009752, am3uuw00005136, am3uuw00005137 and am3uuw00002984.
- EWD 5866-1A-11H page 221, 0740-3, gives F4 A/C MAG 7.5 A to relay R10 in light green. Pages 305 and 307, 0918-6a/b, give the non-SKYACTIV manual reverse circuit. The left cabin block F-02 uses METER 15 A, EWD F50 and [US owner manual slot 11](https://www.mazdausa.com/siteassets/global-resources/vehicle-resources/owner-manuals/2013/mazda3/2013-mazda3-owners-manual.pdf#page=528). The signal reaches BCM 0940-01A pin 1Q and both 5HB lamps. The hatch feed changes to W/R after C-20. The return reaches G16.
- **Market conflict remains open.** The AU PCM table id0140e5802500 leaves 1N, 1AG, 1AS and 2AP unused. The model retains and flags these four US-layout entries. The US connector drawing and equipment-specific vehicle data are needed before accepting the pinout. No continuity, wire gauge, ground resistance or connector keying has been certified.

The hardware was separated from the painted or lamp surface for these tests. All measurements refer to a closed car in its static pose.

| Hardware / outer surface | Minimum separation, mm |
| --- | ---: |
| frontDoorL/frontDoorL | 6.89 |
| frontDoorR/frontDoorR | 6.89 |
| hatch/hatch | 11.71 |
| rearDoorL/rearDoorL | 18.83 |
| rearDoorR/rearDoorR | 18.83 |
| tailL/bumperR | 24.54 |
| tailL/hatch | 10.03 |
| tailL/quarterL | 12.00 |
| tailL/tailL | 9.38 |
| tailR/bumperR | 24.54 |
| tailR/hatch | 10.03 |
| tailR/quarterR | 12.00 |
| tailR/tailR | 9.38 |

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
