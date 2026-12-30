# 2013 Mazdaspeed3 BL · independent review

**Open.** The [group ledger](bl-review.csv) contains 848 distinct selectable groups. The [source ledger](esi-rows.csv) samples 450 drawing positions. Of those, 346 have direct identities, 99 have an assembly match, 0 still lack an identified part and 5 belong to an excluded variant. A group can combine several parts. A reference to a section alone establishes no manufacturing dimension.

The modeled car is a left-hand-drive five-door with the 2.3 DISI Turbo, A26M-R manual gearbox and front-wheel drive. The source archive is [Mazda3 ESI d9e3-1a-22c v17](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/index.html). It covers several markets and powertrains. The target US vehicle's VIN, production changes, options and installed modifications remain unknown.

## What the ledger measures

| Highest type of check recorded | Groups |
| --- | ---: |
| Branch contact | 157 |
| Display accessory | 1 |
| Option or reference | 7 |
| Selected measurements | 349 |
| Static scan and reference | 276 |
| Wire host contact | 58 |

All rows include the mesh triangle count and its axis-aligned bounding dimensions in millimetres. These dimensions can include fittings, hardware and attached leads. Each stock row includes its contact count. The [complete pair list](bl-contacts.csv) covers 4,346 surface contacts found among 353,220 possible pairs of 841 stock groups. A hit may indicate an intended seat or an interference. An enclosing solid may have no surface hit. These counts alone cannot establish fit.

The only unmatched display item in the stock sweep is displayPlate, the decorative front “3 MPS” plaque. It cannot stand in for a rear plate lamp or registration bracket. The 2010 comparison shell, cone filter, custom downpipe and four equipment alternatives are outside the stock sweep. The [engine report](ENGINE.md) explains how the A13 measurement ranges apply across families of cylinders, bearings and valves. The [body review](esi-review.md) covers 1952 sampled gap and offset measurements over 18 specifications. The [static fit report](BL.md) records 203 other selected separations. None of these establishes full suspension travel, thermal clearance or load performance.

## Newly linked positions in v0.3.6

The [per-position review](bl-positions-036.csv) includes the source article, drawing hash, inspection view and unresolved limits for each row. The [frozen list](../src/bl/esi-targets.json) accounts for 124 positions on 39 drawings and 119 new selectable groups. The two grouped rows, am3uuw00006094 positions 1 and 2, open the rotor group (3–6) and stator group (7–11) respectively. The other 122 link to named groups. A position can cover several pieces and the same item can recur in several procedures. Four selections are shown only when requested. Vehicle equipment is unresolved.

The [detail checks](esi-detail.cjs) require 77 mounting or connection contacts in addition to verifying the legend links. The parking brake cable uses three continuous runs to the equalizer and two separate caliper ends. The checks also reject the earlier CKP pair crossing at the first injector fork, the wire crossing at the fuel filter rim and a brake switch plug touching the clevis pin.

The four equipment alternatives were checked independently against 841 stock groups each. Each only met its own support. The bracket under the front crossmember (am3zzw00010887 #13) clears the return tube and pressure pipe. The ring at the ignition switch clears the stalk, and the manual level wheel meets the dash (am3zzw00010320 #8 and #1). All three optional PCM set bolts meet cover No. 1 (am3zzw00012318 #7–8) without crossing the wires. The [position ledger](bl-positions-036.csv) reports mesh distances for this fit study. These measurements do not establish Mazda tolerances or vehicle equipment.

The CKP illustration follows the twentieth tooth reference in am3zzw00011803. The sensor and pulley are 1 mm apart in this pose. ESI id0140e5800500 specifies 0.5–1.5 mm. Each of the 58 modeled teeth was brought to the pickup individually. The sampled range is 1.000–1.000 mm. Installed runout, vehicle timing and harness routing are unverified. The joint shaft clip measures 31.2 mm OD with its split facing up (am3uuw00006183, maximum 31.2 mm). The LH drive shaft uses its own clip and specification.

## Additional drawing checks

- MPS bonnet figure am3uuw00005967 places the visible scoop cover at 9 and the bonnet at 11. The separate underside duct at 5, grommet, seals and fasteners still need a fit check. This MPS legend is outside the original 450 rows.
- Figures am3zzb00000055 and am3zzb00000057 show two different rear floor pressings. The duplicate cylinders were replaced by one floor aperture, a ribbed shallow well and a bracket. Depth, vehicle-specific floor variant and weld pattern remain unresolved. The `spare` group represents the pressing only. Its sole surface contact in the stock pose is the cargo deck. It clears the muffler by 48.85 mm, centre pipe by 110.00 mm and nearer heat shield by 15.20 mm.
- The centre pipe passes beneath the relieved rear crossmembers and anti-roll bar. The raised floor clears the springs, tank, canister and vapour fitting. The two exhaust outlets now pass through openings in the insert. The smallest measured muffler-to-insert separation is 5.97 mm. Crossmember bends, heat-shield offsets, tank channel and bracket locations are estimates. No workshop minimum or evidence of hot or moving clearance was found for those interfaces.
- The canister line represents the upstream connection at position 2 of am3zzw00012147 at assembly level. EVAP hose No. 2 at position 3 joins the solenoid to the check valve. No. 3 at position 6 joins the check valve to the intake. The test witnesses both ends of each of the two separate tube meshes and checks that the valve itself clears the solenoid and manifold. Hose bores, clamps, valve flow direction and sealing are unverified.
- The mirror strips and front lamp housings correspond to positions 2 and 4 of am3zzw00011637. Halogen versus discharge remains unresolved. The front roof light and its branch are labeled as the map light, position 6 in am3zzw00010320. Its internal switches remain unmodeled. A separate central dome light at 3 remains open.

## Hydraulic and mechanical corrections

- The previous battery tray reinforcement crossed both transmission switches. The replacement uses folded 2.00 mm stock from the 5HB body schedule, item 8. The measured clearances are 51.05 mm at the neutral switch and 28.56 mm at the reverse switch. The fold profile remains an estimate.
- The rack and stabilizer now meet their respective mounts. The stabilizer clears the rack by 4.37 mm and the rack clears engine mount No. 1 by 2.11 mm. The left pinion and paired lines follow the layout of figures am3uuw00002291, am3uuw00005740 and am3uuw00004825. The pressure and return runs are 4.25 mm apart at their closest surfaces.
- Each of the six pipes runs to the DSC block with its own union, following am3uuw00002730. Viewed from the pump end, the four upper ports are secondary, LF, RF and primary from left to right. The motor face carries RR and LR. The connector sits on the inboard edge (am3zzw00007239). The block and connector group clears the strut tower by 1.00 mm. Connector pin assignments and internal hydraulic passages are outside these checks.
- The five schematic DSC branches clear all six rigid pipes in the stock pose. Of the 30 pairs, the closest is `wire_sys8/brakePipeRR` at 2.61 mm. The front sensor branches use the liner openings and meet just the controller, their own sensor and upright among solid groups. Inner loom contacts, rear harness conflicts and suspension movement remain open.
- The 280 mm rear disc selects id0411001904h5. Its figure am3zzw00007511 identifies the fixed pipe, clip and flexible hose. Both rear calipers now have hose connections. The modeled right rear pipe clears the firewall by 4.05 mm and the fuel feed by 9.79 mm. Tube paths, clip seating angles, port coordinates and bracket profiles are estimates.
- The [line review](bl-routes.md) checks 84 end sections of distinct tube meshes in addition to 40 separate connector tests on 20 tagged service runs. The end checks use actual model surfaces. They do not establish pressure integrity, flow direction, bend radius, seal fit or factory clip placement.
- The MZR 2.3 DISI Turbo tables in id0212008001d1 and id0212008001b2 specify 114.3 mm PCD, 52.5 mm inset, 18 × 7½J and 225/40R18. The test measures five studs on each of four hubs at the specified PCD. The actual inset and tire carcass remain unverified.
- Front rotor surfaces measure 320 × 25 mm and rear surfaces 280 × 11 mm. The [Mazda Canada specification, page 5](https://filecache.mediaroom.com/mr5mr_mazdaca/177329/download/2013%20MAZDASPEED3%20Specs%2C%20Features.pdf#page=5) identifies the diameters and ventilated or solid type. The [CAMS 3-11-002 BL homologation, page 6](https://motorsport.org.au/wpblob0fe832abcb/wp-content/uploads/docs/default-source/sporting-technical/group-3e/3-11-002-mazda-3-mps-bl.pdf#page=6) supplies nominal new thickness. Mazda ESI id045000800100 lists separate wear limits.

### Front brakes and master cylinder

- The turbo detail at position 8 in am3zzw00010298 and the half-shaft illustration am3uuw00008416 put each front caliper ahead of its axle. The two front hoses now reach the inboard fittings there. In the assembled pose the left and right hoses each clear the wheel by 30.50 mm or more. Steering lock, suspension travel and hose twist are untested.
- The caliper follows am3uuw00005750, am3uuw00005751 and am3uuw00005672. Both assemblies include a single cup piston, an inner seal, a dust boot, two pad backings and linings, a carrier, guide hardware, a spring and a capped bleeder. The 57 mm piston diameter comes from the replacement catalogues [Budweg 343842](https://budweg-catalog.com/product/?article=343842&car=27764&product-tab=compatible-applications) and [Japanparts CAL1191RJM](https://japanparts.it/en/app/src-cod/?src=CAL1191RJM). Original equipment identity, seal fit and hydraulic performance remain open.
- The [brake check](bl-caliper.cjs) turns each complete front wheel in one-degree steps through a full revolution and tests its triangles against the caliper and hose. In the static pose both front calipers clear the spokes by at least 6.12 mm. The projected pad-to-disc gap of 0.30 mm per face is a display choice. Each modelled front lining measures 9.6 mm. The 2.0 mm figure in id045000800100 is a wear limit. These comparisons do not establish new pad thickness or in-service clearance.
- For the LHD master cylinder (am3uuw00005754), two tank necks now meet independent grommets and seats. The model includes the bracket, heat shield, mounting nuts and external level switch connector. Recessing the cowl lip and moving the adjacent outer loom gives 13.15 mm between the two groups. Reservoir dimensions, level wiring, booster vacuum line and bracket fit still need confirmation.

### Rear brake supports and hoses

- The [supplementary rear brake ledger](esi-rear-brakes.csv) covers 27 callouts across four drawings outside the 450-row baseline. It has 11 direct mappings, 16 grouped mappings and 0 open references. Both cable callouts share the lever drawing’s control cable. The equalizer and both branches meet their endpoints in this pose. Clip spacing and wheel travel remain open.
- The 280 mm hose layout in am3zzw00007511 uses the 16-inch brake procedure, independent of the 18-inch road wheel. The two fixed supports now meet their own uprights at two points each. The minimum static separation from the rotating hubs is 1.55 mm. Support shapes and bolt locations follow the layout in am3uuw00003135 without factory coordinates.
- The guides, clip, boots, backings, piston, dust seal and capped bleeder are grouped with each rear caliper. The modelled rear linings measure 8.5 mm. The 2 mm value in id041100800400 is a wear limit. Pad thickness, piston diameter and the released pose are estimates.
- Each rear wheel cleared its caliper and hose at 360 sampled angles. The smaller static distance to the rim is 7.87 mm for the caliper and 11.97 mm for the hose. At all four corners, the hose starts where the rigid pipe ends and reaches its own inlet. The spigot and fitting are the only caliper surfaces touching that hose group. These checks exclude suspension travel and hydraulic performance.

## Wiring and carriers

The 124 numbered body and chassis branches have individual references into Mazda wiring book 5866-1A-11H. These locate the relevant circuits by PDF file page. Grouping window motors, mirrors, washer, blower and other equipment at the BCM omits intermediate switches, relays or controllers. Those drawn branches cannot be used as direct wiring instructions. Audio, air conditioning and access-system variants have separate references pending equipment identification.

The audit checks 157 modeled branches at both ends, including five common-screen paths. A terminal must intersect its declared host within 60 mm of its displayed anchor. This test radius accommodates components drawn as solid enclosures. It is a software check and has no status as a connector tolerance. The route anchor distances in the CSV can include depth inside a housing. The five 2X screens meet their paired cable jackets. No spare sensor pin is implied.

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
- On the five-door car, the two reverse lamp feeds, G16 returns, BCM branch, latch and rear window heater have separate solid contact checks. The feeds follow the left sill and liftgate header. Their smallest modelled distances to the rear glass and battery are 16.33 mm and 3.30 mm respectively. The battery gap needs physical comparison. The dashboard has estimated underside openings for these branches. Clip locations, loom wrap, gaiter flex, abrasion and continuity remain open.
- **Market conflict remains open.** The AU PCM table id0140e5802500 leaves 1N, 1AG, 1AS and 2AP unused. The model retains and flags these four US-layout entries. The US connector drawing and equipment-specific vehicle data are needed before accepting the pinout. No continuity, wire gauge, ground resistance or connector keying has been certified.

The hardware was separated from the painted or lamp surface for these tests. All measurements refer to a closed car in its static pose.

| Hardware / outer surface | Minimum separation, mm |
| --- | ---: |
| frontDoorL/frontDoorL | 6.89 |
| frontDoorR/frontDoorR | 6.89 |
| hatch/hatch | 9.34 |
| rearDoorL/rearDoorL | 20.11 |
| rearDoorR/rearDoorR | 20.11 |
| tailL/bumperR | 15.89 |
| tailL/hatch | 11.03 |
| tailL/quarterL | 12.00 |
| tailL/tailL | 11.14 |
| tailR/bumperR | 15.89 |
| tailR/hatch | 11.03 |
| tailR/quarterR | 12.00 |
| tailR/tailR | 11.14 |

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
