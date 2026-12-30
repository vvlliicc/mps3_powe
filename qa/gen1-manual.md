# BK and GG manual cross-check

**Open for both vehicles.** The [mesh report](gen1-manual.tsv) covers the selectable groups in the two models. A group can represent several manual items. Parts absent from the scene require a separate drawing inventory. The [source list](gen1-manual.sources.tsv) records the publications used and the figure IDs on each service page.

| Current check | 2007 Mazda 3 MPS BK | 2006 Mazda 6 MPS GG |
| --- | ---: | ---: |
| Registered groups with a mesh and a recorded limit | 221 | 348 |
| Groups with a service page as primary evidence | 203 | 341 |
| Groups with a specification, press or owner PDF as primary evidence | 18 | 7 |
| Service pages in this sample, including the inboard rear lights | 63 | 111 |
| Manufacturer PDFs | 4 | 3 |
| Declared routes with a continuous static surface path | 47 of 47 | 101 of 101 |
| Declared endpoints | 94 | 202 |
| Minimum distance between the two rear lamp covers per side | 6.89 mm | 7.09 mm |

The lamp measurements describe the viewer geometry. No Mazda shut-line tolerance for this lens split was established. Sources combine US Mazdaspeed workshop procedures with market-specific factory literature. Confirm the actual vehicle, market, trim and build date before interpreting parts or wiring.

## GG fluid reservoirs

The [mesh test](gen1-manual.cjs) checks the two washer mounts, cowl joint and two reconstructed tabs on the fan carrier. It also checks every crossing of the steering hoses and recovery line and requires one connected surface path through each assembly.

- **Washer.** 777497464 shows the two bolts, plug, hose and tank. 776973384 identifies a two-terminal motor. The L3 turbo index 244098090 identifies the motor, separate level sensor and two cowl jets. The [washer test](gg-washer.cjs) follows the grommet and sensor lead (243939631), two clips and the joint (776706245), then checks both nozzle elbows, snap tabs and four recessed outlets (777662831) in the grille (671920770). The branch location and fitting shape are estimates. Wiring, spray pattern, support dimensions and clip coordinates remain open.
  The closed-bonnet reconstruction uses a 56 mm setback at the centre and a 19 mm rise at the nozzle pads in model space. The side-gap samples are unchanged. Each of the four straight rays must hit the glass first. These values describe the mesh only. Factory panel tolerance, wiper sweep and actual spray aim are unverified.
- **Coolant.** The owner book 8-11 distinguishes the recovery tank and radiator filler. 385630767 identifies hose 5 and the fan assembly 6. Tab count, shape, retention and tank capacity are estimates.
- **Steering.** 573170842 shows clips 7, pump-mounted reservoir 8 and O-ring 9. 576909530 and 576934327 place pressure pipe 5 and return 6 at the steering input. The US left-hand-drive model traces the long cross-car return shown on 578738395. The valve body, detailed bends, joints, running clearances and pressure switch are unresolved.

## GG rear wiring

Use **Rear wiring** for the ten traced sections. The [terminal tests](gg-fuel-oil.cjs) check 20 local contacts, the conductor colours and the separation between adjacent wires.

- [0114-2](https://charm.li/Mazda/2006/Mazdaspeed6%20L4-2.3L%20Turbo/Repair%20and%20Diagnosis/Diagrams/Electrical%20Diagrams/Instrument%20Panel%2C%20Gauges%20and%20Warning%20Indicators/Fuel%20Gauge%20Sender/) shows the V/W series link between 0114-203 and 0114-204. Y/G goes to BCM 2B and R/Y to 2A. The G/R load leaves the circuit relay, separate from the pump speed relay.
- [00C-2](https://charm.li/Mazda/2006/Mazdaspeed6%20L4-2.3L%20Turbo/Repair%20and%20Diagnosis/Diagrams/Connector%20Views/C06%20to%20C08/) places B/Y above G/R at C-06. Only these two positions are traced in the coupling.
- [00G-c](https://charm.li/Mazda/2006/Mazdaspeed6%20L4-2.3L%20Turbo/Repair%20and%20Diagnosis/Power%20and%20Ground%20Distribution/Grounding%20Point/Diagrams/Electrical%20Diagrams/) shows a shared black return to points 12 and 13 for the turbo sedan. Point 24 has its own short cord.
- [0912-1](https://charm.li/Mazda/2006/Mazdaspeed6%20L4-2.3L%20Turbo/Repair%20and%20Diagnosis/Body%20and%20Frame/Mirrors/Diagrams/Electrical%20Diagrams/Rear%20Window%20Defroster/) shows the Sport Sedan defroster load from 0912-101 through C-06 to 0912-102. The two model bus strips meet all twelve illustrative rows. Neither the number nor the pitch of the printed filaments has been established.

Relay inputs, mirror heating, other C-06 circuits, instrument cluster links, harness clips, exact lug coordinates and circuit operation are outside this comparison.

## Roof and headlamps · v0.3.11

The [side elevations and headlamp views](../docs/roof-lamps.md) register the two body styles against their own wheel centres. Both lamps on each car must meet the bumper skin and clear the upper duct, support, apron, radiator, bonnet, wing and high-pressure refrigerant line. These contact tests use the closed mesh. The service plates locate the assemblies but do not supply the exterior surface coordinates.

## Front panels · v0.3.10

The [reference gallery](../docs/front-panels.md) separates the estimated contours from the manual checks. The bonnet and front wings share a leading profile across each grille. The radiator support turns inboard at the lamps. The [gap test](gen1-gaps.cjs) now cuts both sides of the painted shells every 2.5 mm over the selected sections. The [exterior test](body-finish.cjs) compares lamp position in profile and bonnet span. These two visual checks use model targets, independent of the service intervals.

## Bodywork · v0.3.9

The BK quarter window now follows a straighter line in side elevation. The rear plate surround follows the bumper surface. The GG quarter panel and bumper share a rising lower edge. Both cars have shorter exhaust finishers with rolled edges. For each of the three outlets, eight sight lines pass through the trim and pipe joint. Eight radial probes check that the bore still has an inner wall. These contours come from photographs. The sixteen changed separations in the [pair ledger](fit-review.json) remain positive in the static model.

On both sides of each car, [the exterior test](body-finish.cjs) casts 12 rays through the fog lamp towards the carrier and 15 through the front and rear doors towards the inner rail. All 108 rays reach both surfaces in the expected order. The same test follows eight bumper joints to the lamp seals and wheel openings. These checks catch visual defects. The [sampled panel sections](gen1-gaps.cjs) use separate limits from the workshop drawings.

## Local inspection · v0.3.7

- **Both Gen 1 engines.** The [boost test](gen1-boost.cjs) checks the compressor signal to the actuator, its second connection to the solenoid and the return to the inlet. It measures each clip from the hose lip. BK 555509635 and GG 465643780 supply distinct reference drawings.
- **Compressor inlet.** The mouth and hose sleeve are open. The test casts rays at 48 points plus the shaft and counts six full and six splitter blade edges. The [881](https://catalog.turboideal.com/item/turbo-oe-k04422-881.html) and [882](https://catalog.turboideal.com/item/turbo-oe-k04422-882.html) component catalogues list a common 6/6 wheel. These are aftermarket references outside the workshop count. Sweep, shroud, bearing fit and the actual turbo identification are unverified.
- **BK oil and coolant.** The [oil and water check](bk-review.md#turbo-lubrication) verifies five routes, including a lower oil drain and a side water connection. The upper feed route is estimated. Exact casting ports and coolant flow need separate evidence.
- **BK under the bonnet.** Two washer motors meet the tank. A mounting tab joins the apron. The test also checks the latch on the upper panel and four battery cover hooks. The motors still need their complete wiring and hoses.
- **GG fuel and oil.** The [joint test](gg-fuel-oil.cjs) checks both seats of 19 paths, six populated terminal positions and two vacant cavities. It scans contact locations along the lines, with an exception for the feed pipe support at the block. Oil port coordinates and pickup routing remain open.
- **GG heater, clutch and electrics.** The [cabin checks](gg-cabin-detail.cjs) follow the bulkhead crossings. The [bay circuit checks](gg-loom-detail.cjs) inspect selected branches, relay positions and connector cavities. Connector fit, the complete circuit and loaded clearances need further comparison.
- **GG engine section.** The [measurement test](gg-engine-detail.cjs) samples four bores in two directions, compares the four piston skirts and checks all 16 stationary valve assemblies. The raised camshaft positions are illustrative. This view cannot establish cam timing or moving clearance.

## Earlier comparisons

- **BK turbo coolant.** Drawing 375026126 puts a banjo fitting and two sealing washers at the turbo. The rigid pipe now runs from that eye to a hose stop. A flexible hose continues to an estimated connection on the engine. The previous model put the flexible hose directly on the turbo. The drawing does not locate the other end of the hose. Support bracket, clocking and actual flow remain open.
- **Throttle coolant.** Both models had a spigot inside the rigid return pipe with a surface break between them. A flare joins the two surfaces. The throttle removal note establishes a water connection. The remote junctions still need an applicable coolant diagram. GG transfer cooler drawing 543925945 item 1 identifies two hoses but ends before their remote junctions. The five rows previously pointing to unavailable dealer pages now link to these limited service sources. No VIN-specific part number was established.
- **Turbo outlet.** The compressor hose screw was inside the bore on the vertical section of each car. The screw now seats on the band perpendicular to the local radial direction. Charge hose routing and clamp dimensions still require measurements.
- **Rear lamps.** BK 1088218696 and 1088225127, GG 770757445 and 770786954 show removable outer and inboard lamps. Each side now has two distinct housings and covers within one selectable group. Socket fit, fasteners, trim-specific optics, seals, wiring and closure travel remain open.
- **Front lamps.** BK 1062146796 items 8 and 9 identify a Mazdaspeed3 bolt and bracket. The model includes a folded tab and fastener at the inner edge. The tab dimensions are estimated. BK 1049708874 and GG 763674576 give fog-light service views. The bumper illustrations alone identify only the covers.

## Other checks and limitations

The [BK register](bk-review.csv) and [GG register](gg-review.csv) retain the manual comparison and an open issue per group. Each source key in the mesh report resolves to a row of the source list. The first key identifies the primary source. Additional keys cover separate lamp assemblies or brake-wheel locations. A source key can be shared by multiple groups. It is a lookup key, never an OEM number.

| Subject | Evidence sampled | Remaining checks |
| --- | --- | --- |
| Brake lines | BK 629776309 and 214916776, GG 189602507 and 558960200. Four wheel routes on each car, GG rear pipe unions, leading front calipers and different rear clocking. | Master end identity, internal passages, flare seats, clips and full steering and suspension travel. |
| Suspension and drive | BK 696845020 and 696804284 show the strut layout and rear links. GG 589192908 and 589369528 show split front lower arms and the AWD rear assembly. GG 543701616 and 533707444 locate the transfer and propeller shaft. | Factory suspension coordinates, shaft plunge, operating angles, bushings and alignment. |
| Fuel and engine | BK 189758091 and GG 205183674 place the four injectors, rail and high-pressure pump. GG owner page 8-11 supports the broad ordering of visible engine bay equipment. | BK low-pressure fuel delivery and oil port positions, both cars’ actual port details, circuit completeness, valve motion and operating clearances. |
| HVAC and cooling | BK 716355930, 412746963 and GG 593118482, 385630767 distinguish cabin components, heater and refrigerant paths and fan layouts. | BK stops at the bulkhead. The GG heater and evaporator extend into the cabin. Ducts, seals and flow remain open. |
| Wastegate and electrics | BK 375031176 and GG 334971277 distinguish the two hose clips at the solenoid and actuator. The GG EGR harness and plug housing are separate components. | Verify installed hose bends, service access, harness clips, splices and grounds on each car. |

## Reproduce

Run from the project root after installing the existing dependencies.

```sh
python3 qa/gen1-manual.py
node qa/gen1-boost.cjs
node qa/gg-fuel-oil.cjs
node qa/gg-loom-detail.cjs
node qa/gg-cabin-detail.cjs
node qa/gg-engine-detail.cjs
node qa/body-finish.cjs
node qa/gen1-wheel-lines.cjs
node qa/fit-check.cjs --all --motion --snapshot --strict
```

The first command rebuilds BK and GG independently of BL. It validates the group register, axes, named neighbors, geometry, selected relative positions, lens separation and source records. Coordinate bounds are in model millimetres. Positive X points to vehicle left, Y up and Z forward. Reported station orders are comparisons of mesh bounding-box centers. They detect gross changes, including swapped groups. They are not Mazda installation coordinates.

For the route check, each material mesh is split into indexed triangle components. Coincident seam and cap vertices share a 0.001 mm rounding grid. Actual triangle intersections join components. At least one component must reach both declared neighbors without routing through another assembly. The GG EGR housing is tested separately from the wire branch. A surface connection cannot verify a seal, hydraulic flow, electrical continuity or freedom from interference under motion.

To check documents again, pass `--cache` followed by one or more private source directories. The script reads local workshop HTML with intact breadcrumbs and the named PDFs below. Keep originals outside the repository. The default run compares the recorded evidence and model without downloading documents. Use `--update` only after reviewing differences. The service-page digest covers normalized text and the ordered list of image IDs. It does not hash the image bytes. A figure ID indicates page membership only. The targeted comparisons above do not establish review of every callout on those pages.

| Local PDF name | Publication |
| --- | --- |
| BK.pdf | UK Mazda 3 MPS brochure, page 11 |
| bk_spoiler.pdf | 2007 Mazdaspeed3 US launch release |
| bk_interior.pdf | 2007 Mazdaspeed3 Canadian specifications, page 2 |
| GG.pdf | European Mazda 6 MPS press specifications, page 17 |
| gg_stabilizerF.pdf | US Mazdaspeed6 launch release, page 4 |
| bk_filler.pdf | Mazda3 US owner manual, page 8-17, lower turbocharged layout |
| gg_filler.pdf | Mazdaspeed6 owner manual, printed page 8-11 |
