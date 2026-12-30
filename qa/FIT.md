# BK and GG static fit review

**Open.** These checks cannot sign off a car for assembly or repair. They apply to the rendered BK and GG meshes and the US service illustrations linked in [the source index](../src/mps/workshop.json). The European specification, market, steering side and a particular vehicle's equipment need separate confirmation.

Run `node qa/fit-check.cjs --all` from the repository root for the endpoint table, separated assembly pairs, additional contacts and pairs within 3 mm. Use `--review` to print each reviewed pair and its current category. Use `--motion` to sample the internal section meshes every 90 degrees across a 720-degree cycle. Use `--trace` for intersection samples in millimetres. Add `--gaps` to recompute minimum surface distances for every ledger row without a distance cutoff. Use `--strict` to fail on a separated expected pair, a missing endpoint contact, a priority intersection or a new unclassified pair. To check whether the report is still current, run `node qa/fit-check.cjs --strict --snapshot --motion`. The snapshot compares status and recorded distances with a 0.001 mm rounding allowance. A successful process exit covers only those assertions.

| Static review | BK | GG |
| --- | ---: | ---: |
| Groups in assembled scene | 208 | 335 |
| Groups in separate engine section | 13 | 13 |
| Distinct assembled group pairs screened | 21,528 | 55,945 |
| Distinct section pairs per sampled position | 78 | 78 |
| Declared route ends checked locally | 94 | 202 |
| Expected assembled adjacencies checked | 226 | 408 |
| Front and rear suspension rows mapped | 6 + 9 | 9 + 8 |

The scan uses the same merged Three.js geometry as the viewer. Bounding boxes exclude distant pairs. Candidate meshes are split into triangle clusters. The narrow test measures edge crossings, face-to-vertex distances and interior edge-to-edge distances. Endpoint checks restrict each mesh to triangles reaching within 120 mm of the indicated port by default. The local radius is 8 mm for the two metal brake feeds and DSC outlets, 12 mm for caliper fittings and 24 mm for the remaining hydraulic and booster routes. GG harness branches and HVAC routes use a 15 mm radius. Both pairs of brake port regions must stay disjoint. These radii, the 3 mm screening band and 0.01 mm numerical contact threshold are software choices. None is a Mazda tolerance.

The reviewed scene had no separated expected pairs or open route ends in the static scan. The model tests compare named routes against separately declared endpoint pairs. They include radiator and throttle heater circuits, charge air, bypass, breather, wastegate control, high-pressure fuel delivery, battery feed, brake pipes, brake assist and power steering. The bypass valve must also meet the cold-side charge pipe. The test rejects extra intersections along these routes. The same geometric test also covers modeled exhaust and driveline interfaces, and GG electrical branches, including the [rear harness](gen1-manual.md#gg-rear-wiring). The endpoint count does not describe every physical line in a car.

The [per-group comparison](gen1-manual.md) now checks that each of the 47 BK and 101 GG routes has a connected path between its two seated ends. These checks use the rendered meshes, including the throttle coolant fittings.

## Exterior measurements

The [side skin test](gen1-gaps.cjs) cuts the mesh after merging. Each door has its own outer panel, handle and rub strip. Both cars have seven paired sections at the front and centre and three at the upper rear edge. Another four cuts per side on each chassis sample the fixed strip between the rear door and the arch. That brings the door total to 84 widths and 84 offsets. A separate regression samples both ends of every wheel arch at six heights, 96 positions in all. The two grids must agree within 0.001 mm at each join. This is a mesh continuity test. Another 56 widths sample both bonnets. The GG boot adds 18 widths and 18 offsets. See [BK](bk-review.md) and [GG](gg-review.md) for drawing links, measured ranges and missing sections.

The rear wheel housings have an inboard wall on both sides. The GG left return curves around the filler hose. The strict test checks the following distances from the body surface in the displayed pose. Suspension travel, tyre deflection and movement of the filler hose are outside this test.

| Static separation in the model (mm) | BK | GG |
| --- | ---: | ---: |
| Rear damper, left / right | 6.305 / 6.305 | 11.452 / 11.452 |
| Rear tyre, left / right | 7.215 / 7.215 | 12.566 / 14.715 |
| Filler pipe | — | 9.373 |
| Filler joint hose | — | 8.843 |

### Rear outlets

The [mesh test](body-finish.cjs) traces eight rays through each outlet into the connecting pipe. Another eight rays per outlet must hit the inside of the pipe. This catches a solid end cap and a missing inner wall. The [distance test](fit-check.cjs) measures the closest approach to the surrounding panels in the displayed pose.

| Static separation (mm) | BK left | GG left | GG right |
| --- | ---: | ---: | ---: |
| Finisher to lower valance | 20.196 | 18.866 | 18.866 |
| Finisher to bumper cover | 24.365 | 22.731 | 22.731 |
| Tailpipe to lower valance | 30.055 | 30.071 | 30.071 |
| Tailpipe to bumper cover | 44.487 | 47.023 | 47.023 |

These are distances in the reconstructed mesh. The tests do not cover thermal expansion, movement of the exhaust mounts or trim differences between markets.

## Fender crowns and scuttle

The wing crowns now belong to the body. Lifting the bonnet leaves both sides of the engine opening in place. The minimum measured separation from the screen and wiper group is 17.791 mm on BK and 13.270 mm on GG. These are static mesh distances. The 30 mm search window in the regression test is a software bound. Neither value is a factory gap. The BK hood-to-cabin and body-to-bulkhead samples were measured again after the split.

## GG engine compartment · v0.3.2

The [Mazda US overview, page 8-11](https://www.mazdausa.com/siteassets/pdf/owners-optimized/2006/mazdaspeed6/2006-mazdaspeed6-owners-manual.pdf#page=263) shows separate coolant reservoir and pressure caps. Compare the [factory photo](https://news.mazdausa.com/download/2006_MAZDASPEED6-1.jpg) for the battery strap, intake, air guide and position of the DSC block by the right washer filler. The DSC mount check now targets the apron bracket. The BK keeps its own checks.

[HVAC drawing 593118482](https://charm.li/Mazda/2006/Mazdaspeed6%20L4-2.3L%20Turbo/Repair%20and%20Diagnosis/Heating%20and%20Air%20Conditioning/Locations/) identifies the unit, compressor, condenser, heater hoses and refrigerant lines at positions 3, 5, 6, 7 and 8. The original two bulkhead connections have been extended through the bulkhead to the GG heater and evaporator in v0.3.7. Bends and engine-side junctions are estimates. The local viewer now includes eleven GG HVAC runs. The cabin test checks these and both clutch lines. Injector wiring includes four separate legs. The loom is an installation study. Display colours distinguish branches only. They cannot establish a wire colour, pin or electrical continuity.

## Follow-up measurements · v0.3.7

The [ledger](fit-review.json) contains the original 206 contacts and an additional 128 Gen 1 pairs first seen during this review. 191 pairs now have positive static distance. The [BK mounting test](gen1-boost.cjs) and [GG mounting test](gen1-manual.cjs) restrict washer contact with the apron to the attachment ear. The 141 remaining contacts are unresolved. Neither a surface change nor a proposed interface constitutes manual sign-off.

| Review status | BK | GG | Both |
| --- | ---: | ---: | ---: |
| Original observations | 92 | 114 | 206 |
| Added Gen 1 observations | 68 | 60 | 128 |
| All reviewed pairs | 160 | 174 | 334 |
| Separated in current geometry | 94 | 97 | 191 |
| Washer tab at its mount | 1 | 1 | 2 |
| Possible mating or mounting surfaces | 35 | 45 | 80 |
| Panel, glass and trim overlays | 26 | 25 | 51 |
| Other uncertain contacts | 4 | 6 | 10 |
| All contacts still open | 65 | 76 | 141 |

The ledger retains the 0.3.0 observation and records the 0.3.21 status and minimum triangle separation for every row. Reported precision describes the calculation only. A zero includes both intended contact and penetration. An open pair must be inspected even when its location is plausible. The differential seals now meet both the final drive and the case. The two new case contacts are explicitly tested.

| Static separation in the scene, mm | BK | GG |
| --- | ---: | ---: |
| Rear lower arm to damper, each side | 26.707 | 26.659 |
| Rear lower arm to trailing arm | 11.081 | 11.080 |
| Lateral link to trailing arm | 17.751 | 17.751 |
| Rear damper body to floor | 21.874 | 21.881 |
| Final drive to engine block | 12.550 | 12.550 |
| Final drive to sump | 10.245 | 10.100 |
| Floor to tank | 17.655 | 17.652 |
| Reinforcement to tank | 18.490 | 18.277 |
| Front support to fan carrier | 8.727 | 8.727 |
| Rear bumper to floor | 45.318 | 29.583 |
| Throttle heating hose to bypass vacuum hose | 14.229 | 14.235 |
| Dipstick guide to cylinder head | 14.446 | 14.432 |
| Front apron to front tyre, each side | 46.791 | 48.898 |
| Relay enclosure to apron | 14.456 | 18.478 |
| Battery group to bulkhead | 0.600 | 12.400 |
| Brake pipe 1 to brake pipe 2 | 9.420 | 6.700 |
| Steering pressure line to return | 9.873 | 11.909 |
| Steering pressure line to accessory drive | 15.913 | 15.005 |
| Steering return to accessory drive | 50.730 | 42.292 |
| Steering suction hose to accessory drive | 12.348 | Pump-mounted tank |
| Brake vacuum hose to cold charge pipe | 44.287 | 47.571 |
| Turbo oil supply to oil drain | 59.482 | 59.381 |
| Turbo oil drain to steering rack | 14.486 | 11.653 |
| Turbo oil supply to exhaust manifold | 2.715 | 4.543 |
| Turbo coolant connection to steering rack | 7.993 | 3.424 |
| Turbo oil drain to turbo coolant connection | 9.744 | 30.528 |
| Turbo oil supply to EGR coolant hose | 23.909 | 9.599 |

The turbo coolant comparison uses the rigid water pipe on BK and the turbo side of the transfer cooler hose on GG. The BK upper oil line runs close to the exhaust manifold in this reconstruction. Its exact bends, thermal shielding and clearance under engine movement remain unverified. The test checks for static interference only.

Both suspension drawings distinguish the lower, trailing and lateral links. Their revised outer pickups still meet the knuckles. The floor turns up around each rear damper. For the body-only measurement the test includes triangles entirely below the upper 30 mm of the assembly and checks the upper mount separately for contact. The ten uncertain pairs consist of four tower interfaces, four mirror bases at the pillars and two GG cable boots. The source views do not dimension the exact openings. The GG wiring stays clear of the rail and tank. The BK rail clears the fan carrier by 41.549 mm.

## Hydraulic and booster routes

The brake booster, master cylinder, DSC bracket and steering pulley must contact their supports. The roof antenna attachment is also screened separately. In both models the two master-to-DSC pipes have separate entry regions. The model places the master assembly ahead of the firewall on the left-hand-drive side. The absolute DSC body position, clip layout and production pipe shapes remain unverified.

- BK figures 650940073, 650366650 and 629757814 with table 629768277 identify the booster at row 5, master and tank at 7–8, DSC assembly at 3 and its pipes at 2. Figure 651053310 associates the vacuum connection with the intake manifold. The L3 turbo procedure calls for a hose clip at the booster. The master cylinder reserve connection is separate.
- GG figures 558478826, 557614319 and 189586970 locate the booster at row 6, vacuum hose at 1, master at 5 and DSC at 4. The alternative non-DSC pipe in the master cylinder table is excluded. The reservoir supply hose now leads to the clutch master cylinder. Its routing and the clips still require verification.
- Drawings 629776309 and 189602507 show different port layouts. The mesh test reads both metal feed ends, checks two hexes per car at 10 mm across flats and probes all four wheel outlets at the DSC. All four outlets now lead to wheel fittings on each car. Figure 214916776 places BK front calipers ahead of the axle and rear calipers behind it (items 9 and 10). GG figure 558960200 places both pairs ahead of their axles (items 7 and 8) and shows the rear line joints at item 6. Exact pipe bends, production mounting positions and master-cylinder port identities remain open.
- BK figure 681712452 distinguishes a belt-driven pump at 5, separate tank at 6 and suction hose and bands at 4 and 3. The tank bracket must meet the inner panel. GG 573170842 shows the reservoir at 8 clipped to the pump with a seal. The test checks tank-to-pump contact on GG and rejects an extra BK-style suction hose.
- Run `node qa/gen1-wheel-lines.cjs` to check each caliper and hose against the rotating rim in one-degree increments (2,880 poses). The upright and carrier must touch. Run `node qa/body-finish.cjs` to check all eight bumper seams from arch to lamp seal. These are reconstruction checks. The tools cannot establish factory panel datums, optical compliance or dynamic clearance.
- Exact wheel hose travel, steering cooler or intermediate pipe detail, check valves, sensor wiring and pressure-switch continuity remain open. The pressure and return paths to the rack are schematic. Check the narrow 0.600 mm BK battery gap and approximately 2 mm steering-line spacing against physical brackets, movement and thermal expansion. Hose seating does not certify hydraulic function.

## Gen 1 section

The engine section replaces the external castings in the viewer. Its 13 groups are checked separately. The test verifies a nominal 87.5 mm ring envelope on both horizontal axes, 47 mm crank throw, 94 mm stroke, matching positions on piston pairs 1 and 4 and 2 and 3, wrist-pin closure and half-speed camshaft rotation. It evaluates 145 poses every five degrees including both ends of the cycle.

At eight sampled crank positions the mesh test checks the expected contacts between rods, pistons, crankshaft, camshafts, timing system and valve assembly. The smallest piston-to-valve distances were 0.034 mm for BK and 8.409 mm for GG at a dead centre. The intermediate quarter turns gave 54.551 and 62.926 mm respectively. GG uses full-length fixed valves with raised camshaft axes in the section. The valve springs, valves and chain are fixed in both displays. These numbers cannot establish working valve clearance, dynamic interference or correct timing. Section meshes are never compared with hidden external casting solids.

## Engine and route evidence

- [Mazda3 MPS UK specification](https://autocatalogarchive.com/wp-content/uploads/2023/01/Mazda-3-MPS-2007-UK.pdf#page=11) and [Mazda6 MPS Dutch press information](https://rx8nl.com/mwf/attach/97/5097/persbericht_MPS2006.pdf#page=18) identify a four-cylinder direct-injection turbo engine. Both give 87.5 mm bore, 94.0 mm stroke, 9.5 to 1 compression, 260 PS at 5,500 rpm and 380 Nm at 3,000 rpm. The GG table also records four valves per cylinder, a hydraulically tensioned chain and a coil per plug. The BK links its engine to a front-drive limited-slip transaxle. The GG uses a transfer and rear coupling.
- BK 345362680 and GG 353058768 locate the belt, tappet, engine, timing chain, head gasket, two oil seals, oil control valve and cam timing actuator in rows 1 through 9. Location indexes alone cannot establish bore fit, crank journal diameters or valve clearance.
- BK intake 374734827 and its table 374762280 place the charge cooler, bypass, throttle, inlet manifold, wastegate control and turbo in rows 9, 10, 13, 16, 17 and 18. GG 334911165 and 334935595 use rows 4, 5, 6, 8, 9 and 10. Check the model-specific connections independently. The BK procedure mentions a ventilation hose and purge and swirl controls. The GG procedure also identifies the intake air hose. Neither procedure alone establishes the length or bends.
- Cylinder block I, BK 386271209 and GG 364097396, identifies the crank at row 3, rods and their bearing or cap at rows 6, 11, 13 and 14, and piston assemblies at rows 7–10. Oil jets, main bearing detail, balancer and pilot bearing remain outside this test. Ignition, charge, fuel and starter index row checks distinguish four coil, plug and injector positions, the rail, pressure sensor, battery, generator and starter. The starter interlock is a separate entry.
- Both intake procedures call for coolant drainage before disconnecting the throttle hose. The displayed branch from the head outlet to the throttle and back via the bypass pipe to the thermostat has two flexible hoses and one rigid pipe. The remote junctions and routing are provisional. Head I figures 386394387 and 364217766 identify the outlet case at row 1. The BK cooling index locates the thermostat at row 4 and the GG housing service view at row 3. The reservoir drawing also requires further work beyond the single vent route. Coverage remains incomplete for turbo coolant, heater pipes, refrigerant, fuel, hydraulic and vacuum circuits. The 00G ground routing pages and GG 0318 diagrams cannot certify all engine, body and accessory wiring. No pin-to-pin or wire-colour sign-off was performed for BK or GG.

## Original additional contact ledger · v0.3.0

[The versioned ledger](fit-review.json) records all 206 original pairs by model and part key, including the initial intersection sample when available and an individual classification. The `criteria` entries explain why a pair was flagged or left open. The `references` entries identify selected drawings in the US source index. They establish assembly identity and layout only. Body seam and clearance judgments here are observations of the model.

| Classification | BK | GG | Both |
| --- | ---: | ---: | ---: |
| Original extra contacts | 92 | 114 | 206 |
| Priority geometry conflicts separated on rescan | 15 | 26 | 41 |
| Possible mounting or mating interface | 20 | 30 | 50 |
| Overlaid panels, glass and trim | 30 | 29 | 59 |
| Uncertain fit requiring a section or measurement | 27 | 29 | 56 |
| Contacts still open at v0.3.0 | 77 | 88 | 165 |

The rescan found no remaining intersections among the 41 priority pairs. These comprised eight rotor and caliper conflicts, three impeller hubs touching supports, twelve exhaust outlet and rear trim conflicts, four front stabilizer and arm conflicts, two oil cap and cooler conflicts, three BK dash crossings and nine GG-specific conflicts across the front suspension and AWD wiring. The test treats their recurrence as a regression. A separated pair records only a change in geometry.

For example, the first BK left-front caliper intersection lay at (793.4, 279.9, −153.4) mm. The initial GG left upper arm crossed the damper at (600.0, 541.4, −1.6) mm. The scene uses the front axle as the longitudinal origin, with positive X to the vehicle's left, Y up and positive Z toward the nose. Samples identify one crossing, not a penetration depth. A null sample means the minimum distance met the numerical threshold without a unique edge crossing.

Open items include measured tank and rail clearances, rear shock tower openings, shield stand-off, seal seating, GG cable boots through the floor and moving glass at the mirror feet. The apparent panel joins use coincident surfaces and cannot establish factory shut lines. Review a new or changed contact manually before updating the ledger.

## Drawing checks

- Suspension rows are checked against named groups on both sides. The GG rear reference is the AWD figure 589369528. Damper and coil entries share a front assembly. BK and GG use distinct front drive shaft references.
- BK transmission figure 275443908 and GG figure 235344775 identify the cases, output seals and neutral switches. The BK illustration also identifies the shift mechanism. Lubricants have no solid mesh.
- GG transfer, rear differential and AWD figures 543701616, 528531902 and 209687907 identify the added seals, cooler, oil temperature sensor, solenoid, controller and coupling. Diagram 0318 and the routing view support the two functional electrical branches. Clip positions, intermediate connectors, power supply, network, grounds, internal conductors and pin-level continuity remain unverified.
- Tests found separated bell housings and rear suspension mounts, wheel and shaft intersections, and a GG carrier crossing the tunnel shield. The revised model includes rear mounting brackets, two GG propeller shaft supports and changes to the rack, rails and linkage. An endpoint can touch a housing without proving that the correct port is used.

## Still open

The ledger assigns review categories without certifying any open contact. Static surface tests do not prove containment, thread engagement, sealing depth, free rotation, hot clearances, suspension travel, wheel lock, tolerances or factory routing. Components combined in one mesh and omitted components cannot be independently checked. Vehicle-specific hose and harness measurements, HVAC and fuel routing, complete part inventories and service standards remain open. See [coverage](COVERAGE.md).
