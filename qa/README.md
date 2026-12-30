# Technical review · v0.3.21

**Open on all three vehicles.** The software checks below cover specific geometry, source links and measurements. The current sources and model do not establish factory fit for every part. Do not use this preview to set a clearance, choose a fastener or decide how to connect a hose or electrical terminal.

| Reference vehicle | Model groups | With a workshop link | Fit review | Manual sign-off |
| --- | ---: | ---: | --- | --- |
| 2007 Mazdaspeed3 · BK | 221 | 207 | [94 route ends, 226 adjacent pairs](FIT.md) · 65 additional contacts open | Open |
| 2013 Mazdaspeed3 · BL | 848 | 782 | [124 line ends](BL.md) · [engine geometry](ENGINE.md) · [all flagged pairs](bl-contacts.csv) | Open |
| 2006 Mazdaspeed6 · GG | 348 | 334 | [202 route ends, 408 adjacent pairs](FIT.md) · 76 additional contacts open | Open |

One selectable group can contain multiple physical pieces. Some groups show alternative equipment. The [coverage report](COVERAGE.md) records links for all 1,417 groups. A link may point to a chapter or an assembly. It cannot establish an individual part number. The US service indexes, European dimensions and multi-market BL service book require separate checks for market, steering side, production date and options.

## Group records

| Model | Inspection notes | Machine-readable register | Checks to follow up |
| --- | --- | --- | --- |
| BK | [Hatchback](bk-review.md) | [221 rows](bk-review.csv) | Hose travel, DSC connector and harness |
| BL | [Hatchback](bl-review.md) | [848 rows](bl-review.csv) | Assembly-only references, wiring routes and market-specific PCM assignments |
| GG | [AWD sedan](gg-review.md) | [348 rows](gg-review.csv) | EGR and oil cooler ports, transfer case and rear drive |

The build matches each record to one viewer ID and displays it in **Workshop review**. Use `python3 qa/registers.py` to reject missing or duplicated IDs. The [panel tests](gen1-gaps.cjs) use the actual finished meshes, and the [dimensional checks](bk-dimensions.cjs) sample the internals and running gear on both Gen 1 models. The BK and GG tests sample 1,248 gaps and offsets including the lower rear doors. A separate check covers 96 wheel arch joins. Parts of the hatch and the door opening arcs still require inspection.

## Exterior checks

The [headlamp comparison](../docs/roof-lamps.md#headlamps-up-close) shows all three optics at close range. The [fit test](fit-check.cjs) checks 1,212 cover edges and their returns, plus separation from the rest of each lamp. The [visibility test](body-finish.cjs) probes 576 points around the six projector rings. The [BL scan](bl-check.cjs) checks each lamp against the bonnet, radiator, support metalwork and A/C lines. It also checks the connections with the corresponding harness and ballast. The model has ten fewer contact pairs than v0.3.11, all at the headlamps.

[Roof profiles and headlamps](../docs/roof-lamps.md) compares v0.3.10 with v0.3.12. The [profile check](body-finish.cjs) measures the roof crest and rear slope at fixed fractions of each wheelbase. It also checks both lamp tips against the front axle. These are visual estimates from photographs.

The [BL roof test](bl-roof.cjs) casts vertical rays through 47,571 upper vertices, checks the ends of six roof bows and checks both hinges, both gas springs, the sensor, mirror and visor mounts. It allows up to 0.1 mm at the modeled mounting faces. The closed mesh gives no information about load or the trajectory of the opening liftgate.

The 1,248 Gen 1 and 1,952 BL measurements give **3,200 sampled gaps and offsets**. Of these, 2,065 check bonnet gaps and 804 check BL bonnet height differences. [Front panel comparisons](../docs/front-panels.md) show the two releases from matched viewpoints. They cover the sections identified in each report. They do not describe a complete perimeter.

- [BK and GG](body-finish.cjs) use 108 sight lines through the fog surrounds and doors, plus 16 through the rear wheel housings. The test also follows eight bumper seams from the wheel openings to the lamp seals. [Static distances](FIT.md#exterior-measurements) include both rear dampers and tyres and the GG filler hose.
- [Rear outlets](FIT.md#rear-outlets) have 24 checks for a clear bore and 24 for the inner walls. The table lists the measured separations from the bumper cover and valance.
- [BL](body-positions.cjs) uses 106 sight lines to check that the hinges, brackets, beam and fasteners stay behind the outer surface. Both fog harnesses must reach their own lamp and stay clear of the bumper and impact beam. The lamp sockets and beam ends are reconstructed shapes. The test does not establish crash performance, connector pinout or harness slack.

### Gen 1 camera in v0.3.21

The [camera test](gen1-framing.cjs) projects the vertices of eleven groups, including the cowl, air cleaner and radiator support, at twelve screen sizes per car. It checks all four edges, the model label and the view selector. Run `BAY_FRAME_LOG=1 node qa/gen1-manual.cjs > /dev/null` to print the pixel bounds.

The [view test](gg-bay-views.cjs) follows direct links between BK and GG and checks that the selector is visible when the camera takes its measurements. In the viewer, rotate the car and zoom in. Switch between **Engine bay** and **Shroud off** on that car. Both views should retain the chosen angle and zoom until you select **View**.

The [geometry test](gen1-bay.cjs) samples twenty bridges and twenty openings on each grille in addition to the 525 sight lines. On BK it checks the eleven modelled reservoir ribs and tests the tank against the hood, two A/C lines, the steering feed and the shroud. The rib profile and spacing are visual estimates.

### Gen 1 engine bays in v0.3.20

The [side-by-side projections and Mazda references](../docs/gen1-bays.md) explain the BK and GG installations. The [source register](gen1-manual.tsv) covers 181 local reference records. Static surface paths reach both declared ends for 47 BK and 101 GG routes. They do not establish bend radii, individual wire colours or pin assignments.

- [Bay geometry](gen1-bay.cjs) checks for detached pieces, recessed fasteners and sight lines to the filler and dipstick. It casts 525 rays per grille to distinguish solid bars from openings with metal fins below.
- [Mounts](gen1-cooler-seats.cjs) checks three assemblies per car. Each foot contacts the cam cover at its centre and around the lower rim. Introducing a 0.2 mm gap or overlap on a test copy failed the check.
- [Oil cap](gen1-cap-lift.cjs) screens a rotation envelope and 65 mm of vertical travel. The distance is a modelling test chosen to expose interference with adjacent lines. Mazda does not specify this envelope in the cited drawings.
- [BK intake](bk-air-detail.cjs) and [GG intake](gg-air-detail.cjs) check the respective duct, battery and support details. [View controls](gg-bay-views.cjs) check the visible groups with and without the shroud.

| Model surface gap in mm | BK | GG |
| --- | ---: | ---: |
| Nearest cooler foot to cylinder head | 16.800 | 16.800 |
| Shroud to hot charge hose | 13.636 | 2.148 |
| Shroud to cold charge hose | 4.088 | 4.291 |

The checks use stationary meshes. Hose movement, compression of rubber supports and connector access under load remain open. The [BL test](bl-pumps.cjs) also checks the updated apron against the steering and coolant reservoirs.

### BL bottle and filler clearance in v0.3.19

The [same-camera comparison](../docs/fluids.md#bl-tank-clearance) shows the old and current exports. The [fitting test](bl-pumps.cjs) checks closed seams, three attachment paths, clear bolt heads and six static surface separations. The [whole-car check](bl-check.cjs) now expects exactly five groups to touch the tank assembly. The three panel pairs qualify as mounting interfaces because the separate bottle and filler tests exclude panel contact. The other two are the pump seal and steering sub-tank hook.

| Surface | Aprons | Front apron section 14 | Radiator side panel 18 |
| --- | ---: | ---: | ---: |
| Bottle, model mm | 4.708 | 24.036 | 2.065 |
| Filler, model mm | 11.184 | 7.766 | 143.683 |

Two previous contacts with the front apron envelope disappeared at the fan and steering pump. The right-hand support is a three-piece reconstruction. Its drop connects the stud to a bridge and a flange on section 14. Section 14 still intersects the steering and coolant reservoirs. Dimensions, capacity, hot movement and production tolerances remain open.

As a negative control, four changes were applied individually to a disposable copy. The [fitting test](bl-pumps.cjs) rejected each one at its corresponding assertion.

| Deliberate fault | Detected at |
| --- | --- |
| Extend the support drop through the moulding | Bottle wall contacts |
| Restore a straight lip across the filler | Neck contacts |
| Shorten the bridge until it misses the drop | Drop to bridge |
| Remove one triangle from the moulding | Open or reversed bottle seam |

### Washer and steering follow-up in v0.3.18

The [inspection gallery](../docs/fluids.md) links to individual circuits. The [navigation test](gg-bay-views.cjs) covers 96 branch addresses across BK and GG and checks the additional BL selections.

- **BK** · The [Gen 1 test](gen1-manual.cjs) checks the suction elbow, clamps, pressure eye and washers, and the two connections at the left steering input. The valve port order and full washer plumbing are unresolved.
- **BL** · The [fitting test](bl-pumps.cjs) checks tank hardware, three hose sleeves and the single inlet at the last front jet. The shell still intersects two adjacent body parts. The chosen five-door configuration omits the optional washer level switch and headlamp washers.
- **GG** · The [washer test](gg-washer.cjs) checks the sensor, hose seats, grille openings, jet retention and four outlet axes. The inferred branch and the straight rays do not establish spray performance or complete wiring.

### Steering and washer circuits in v0.3.17

[Inspection views and drawing references](../docs/fluids.md) cover the BK tank order, GG pump and cooler, and BL steering and washer circuits. The [BK and GG tests](fit-check.cjs) check the mounts and declared routes. The [BL pump test](bl-pumps.cjs) checks the two motor outlets, both plug terminals, the steering fittings and adjacent surfaces. The [BL contact scan](bl-check.cjs) separately checks the neighbours of the new washer parts. Physical hose lengths, electrical continuity and running clearances are open.

### Rear wiring in v0.3.16

Check the [three lamp backs](../docs/rear-lamps.md#wires-at-the-plugs--v0316) against the [drawing register](rear-circuits.md). The [mesh tests](rear-visibility.cjs) cover 12 BK and 18 GG leads from the local sleeve to the plug, plus 40 ends on the BL lamp circuits. The separate [GG rear harness test](gg-fuel-oil.cjs) covers the pump, both level senders and the rear defroster. The [BL scan](bl-check.cjs) also checks the 1AB brake signal and the under-dash passages.

### Rear lamp fittings in v0.3.15

The [lamp back views](../docs/rear-lamps.md#from-inside-the-car--v0315) isolate each side. The [test](rear-visibility.cjs) checks 14 sockets and their plugs, 16 nuts, eight clamp feet, eight outer seats and 30 occupied contacts. It tests the necks against the reflector meshes and the hardware against body and trim. The service openings use shared outline vertices. Dimensions, seals, stud drilling, latch travel and cable slack remain unverified.

| US workshop material | Housing and bracket drawings | Terminal face drawings, tail / turn / reverse / stop |
| --- | --- | --- |
| [BK five-door](https://charm.li/Mazda/2007/Mazdaspeed3%20L4-2.3L%20Turbo/Repair%20and%20Diagnosis/Lighting%20and%20Horns/Tail%20Lamp/Diagrams/Electrical%20Diagrams/) | 1088218696 items 1–4, 1088225127 items 1–5 and section A–A in 1088232932. Access covers 1088189134 and 1088192449. | 1084622972, 1055855743, 1031391784, 1036805499 |
| [GG sport sedan](https://charm.li/Mazda/2006/Mazdaspeed6%20L4-2.3L%20Turbo/Repair%20and%20Diagnosis/Lighting%20and%20Horns/Tail%20Lamp/Diagrams/Electrical%20Diagrams/) | 770757445 and 770786954 items 1–4, seating in 770796051. | 769650261, 764732581, 755774851, 758506884 |

The US diagrams assign 13 connector faces to this selection. The red left BK insert follows continental photographs and has no US pin labels in the model. Each lamp side remains one selectable group.

### Rear lamps in v0.3.14

[Three-car photo and render review](../docs/rear-lamps.md) · [Surface and layer checks](fit-check.cjs) · [Visibility test](rear-visibility.cjs)

The visibility test samples both sides from the rear, rear quarter and local surface normal. It checks for body or wiring obstructions between the observer and the first opaque surface. Twelve covers have 2,208 perimeter edges. Eighteen reflector seats are sampled at three radii from two cameras. On GG, the foreground cup masks part of the adjacent red optic in 32 of the 6,048 rays across all cars. The test limits this overlap to GG and the outer sample ring.

The BL [static scan](bl-check.cjs) checks that the four socket collars meet their carriers and case beds and avoid the flanges and covers. The carrier gap in the register measures the original electrical carrier to the skin, excluding the collars that bridge it. Each collar extends through an uncut sheet-metal envelope. Panel penetrations, grommets, actual mounting hardware and moving harness clearance remain open.

### Front lamp wiring in v0.3.13

BL ESI id091800800700 shows a rear connector in am3zzw00017068 and the discharge assembly in am3zzw00017071. Location index am3zzw00011637, item 4, identifies a shared assembly. EWD 0918-1 identifies the lighting circuit. The two branches in the viewer are schematic. The electrical pins, loom slack and individual grounding paths remain open.

The [left](https://api.mps.powe.pro/garage/#assembly-lightL) and [right](https://api.mps.powe.pro/garage/#assembly-lightR) branches each touch exactly two stock groups, the fuse box and their own lamp. In each lamp the plug touches only the rear socket. The [material check](fit-check.cjs) measures 6.950 mm to the nearest other lamp surface. The [visibility test](body-finish.cjs) checks 480 lines of sight per BL lamp with the loom in place. On GG the washer feet clear the lenses by at least 6.734 mm. These values describe the model.

The part cards and exported BL meshes share numbered references from the two review registers. An article, figure and position are combined only once per group. Assembly links retain their grouped status.

## Review the evidence

Use `#review-new` to inspect the 124 BL positions from v0.3.6. The [target test](bl-position-links.cjs) follows all 130 model links, including five corrected rows. The [per-position ledger](bl-positions-036.csv) pairs each drawing hash with its group checks and inspection view. Open `#review` in the local viewer for a searchable register. The **BL drawings** filter combines the 450-row baseline and the 27-row rear supplement. The build rejects duplicate article / figure / position keys and missing or cross-model references. The separate 245-position app diagrams overlap these sources and are excluded from the combined count.

- [BK and GG group comparison](gen1-manual.md) · 569 recorded checks and their limits. The [source register](gen1-manual.sources.tsv) identifies the manuals. The [group register](gen1-manual.tsv) records each scope. The connectivity check follows all 148 paths through the mesh.
- [BK and GG](FIT.md) · The [pair ledger](fit-review.json) covers 334 observations, including 128 added during the Gen 1 comparison. 191 pairs now show separation. Two pairs meet at the washer mounting tabs. Of the remaining 141, 80 are possible mechanical interfaces, 51 involve trim or glazing and 10 remain unresolved. Check the narrow battery and power steering gaps against physical measurements. [The binary export test](glb-section.cjs) measures 721 poses of the animated cutaway on each car.
- [BL](BL.md) · 841 stock groups yield 353,220 pairs. The [contact inventory](bl-contacts.csv) lists 4,342 contacts, including 1,083 unclassified ones, 104 involving moving parts and 2,831 involving wiring. This is a geometric review queue. Wire crossings cannot establish continuity.
- [BL throttle connector](bl-review.md#wiring-and-carriers) · The harness-side order follows 0140-712 in 5866-1A-11H. The [mesh test](electric-positions.cjs) checks the six coloured conductors and shared drain separately. The six leads meet the throttle and PCM. The 2X screen meets the jacket of 2AK and the shared drain at the PCM. There are also 85 other branch overlaps. The bends are illustrative.
- [PCM harness](electric-positions.cjs) · Compare the 120 cavities to 0140-7i. The model includes 87 positions shown in use, five variants and 28 empty positions. Shared pins account for the difference between 92 positions and 100 individual traces. Another line represents the CAN bundle. The static scan shows no wiring crossings on the two PCM guards, mounting rail, wire support or optional set bolts. It still flags intersections at other components. Wire meshes can meet within a shared route.
- [Optional BL parts](esi-detail.cjs) · The four alternative drawing groups each run against all 841 stock groups separately. All four see only their expected support. The 3,364 comparisons and selected distances are separate from the stock totals.
- [BL installation and drawings](esi-review.md) · 1,952 gap and offset samples across 18 ranges, selected clutch surfaces and a [450-row source comparison](esi-rows.csv). The comparison has 346 direct mappings, 99 group mappings and five excluded variants. A [rear brake supplement](esi-rear-brakes.csv) covers 27 positions in four additional drawings. The two parking brake references share a cable with the lever drawing. Its scope overlaps the app drawings. Do not add these inventories together.
- [BK and GG wheel circuits](gen1-wheel-lines.cjs) and [BL calipers](bl-caliper.cjs) · Each wheel was tested against its caliper and hose at 360 one-degree positions. Steering, suspension travel, hose flex and hydraulic operation remain open.
- [BL hose and fuel review](bl-routes.md) · 84 additional ends on 42 paths supplement the original 40 ends. Revisit the 43 flagged pairs and the contacts retained at four interfaces.
- [BL engine](ENGINE.md) · The tests compare 29 selected standard-size intervals to values from engine book A13. They measure the model at one-degree crank steps. The installed engine, valve timing, loaded fits and thermal expansion require independent evidence.
- [Manual inventory](coverage.json) · The source index includes diagnostics and other configurations. The [BL review queue](esi.md) identifies 205 candidate service articles without a numbered drawing match in the selected sample. It also lists the priority illustration IDs and wiring sections. The [BK and GG index](../src/mps/workshop.json) identifies the workshop pages used by each model.

## What remains unverified

| Area | Evidence still needed |
| --- | --- |
| Parts and body | Reconcile each applicable illustration position, subpart, fastener, clip and seal with a separate model reference. Confirm datums, gaps and the correct catalog entry by build specification. |
| Fluids and air | Identify both ports, intermediate junctions, clips and heat protection for each route on each car. Check routing, bend radii, engagement and clearance at operating temperature. This includes oil, fuel, vacuum, cooling, HVAC, braking and clutch lines. |
| Engine and driveline | Check bearing and seal fits, axial play, valve and piston motion, shaft articulation, suspension travel, steering lock and the applicable test conditions. |
| Electrical | Verify each connector face, cavity, conductor, splice, supply and ground against the applicable electrical manual. Trace complete harnesses for BK and GG separately. |
| Acceptance | Record the applicable vehicle, source edition, figure and position, test condition, factory limit with units, observed value, method and reviewer. Leave a check open when a limit or measurement is unavailable. |

Run `npm run verify` from the project root for the software checks. Each linked report describes its source-dependent checks. The release manifest, coverage snapshot, preview badge and this report must agree on the review state. A successful build never changes the review state.
