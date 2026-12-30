# Technical review · v0.3.4

**Open on all three vehicles.** The software checks below cover specific geometry, source links and measurements. The current sources and model do not establish factory fit for every part. Do not use this preview to set a clearance, choose a fastener or decide how to connect a hose or electrical terminal.

| Reference vehicle | Model groups | With a workshop link | Fit review | Manual sign-off |
| --- | ---: | ---: | --- | --- |
| 2007 Mazdaspeed3 · BK | 211 | 192 | [82 route ends, 199 adjacent pairs](FIT.md) · 65 additional contacts open | Open |
| 2013 Mazdaspeed3 · BL | 699 | 592 | [116 line ends](BL.md) · [engine geometry](ENGINE.md) · [all flagged pairs](bl-contacts.csv) | Open |
| 2006 Mazdaspeed6 · GG | 249 | 230 | [120 route ends, 253 adjacent pairs](FIT.md) · 76 additional contacts open | Open |

One selectable group can contain multiple physical pieces. Some groups show alternative equipment. The [coverage report](COVERAGE.md) records links for all 1,159 groups. A link may point to a chapter or an assembly. It cannot establish an individual part number. The US service indexes, European dimensions and multi-market BL service book require separate checks for market, steering side, production date and options.

## Group records

| Model | Inspection notes | Machine-readable register | Checks to follow up |
| --- | --- | --- | --- |
| BK | [Hatchback](bk-review.md) | [211 rows](bk-review.csv) | Wheel circuits, DSC connector and harness |
| BL | [Hatchback](bl-review.md) | [699 rows](bl-review.csv) | 141 open illustration positions and market-specific PCM assignments |
| GG | [AWD sedan](gg-review.md) | [249 rows](gg-review.csv) | EGR and oil cooler ports, transfer case and rear drive |

The build matches each record to one viewer ID and displays it in **Workshop review**. Use `python3 qa/registers.py` to reject missing or duplicated IDs. The [panel tests](gen1-gaps.cjs) use the actual finished meshes, and the [dimensional checks](bk-dimensions.cjs) sample the internals and running gear on both Gen 1 models. The BK and GG tests sample 260 gaps and offsets including the lower rear doors. A separate check covers 96 wheel arch joins. Parts of the hatch and the door opening arcs still require inspection.

## Review the evidence

- [BK and GG](FIT.md) · The [pair ledger](fit-review.json) covers 334 observations, including 128 added during the Gen 1 comparison. 193 pairs now show separation. Of the remaining 141, 80 are possible mechanical interfaces, 51 involve trim or glazing and 10 remain unresolved. Check the narrow battery and power steering gaps against physical measurements. [The binary export test](glb-section.cjs) measures 721 poses of the animated cutaway on each car.
- [BL](BL.md) · 696 stock groups yield 241,860 pairs. The [contact inventory](bl-contacts.csv) lists 5,399 contacts, including 1,007 unclassified ones, 104 involving moving parts and 4,079 involving wiring. This is a geometric review queue. Wire crossings cannot establish continuity.
- [BL installation and drawings](esi-review.md) · 188 gap and offset samples across 18 ranges, selected clutch surfaces and a [450-row source comparison](esi-rows.csv). The comparison has 224 direct mappings, 80 group mappings, 141 open entries and five excluded variants. Its scope overlaps the app drawings. Do not add these inventories together.
- [BL hose and fuel review](bl-routes.md) · 76 additional ends on 38 paths supplement the original 40 ends. Revisit the 43 flagged pairs and the contacts retained at four interfaces.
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
