# Technical review · v0.3.2

**Open on all three vehicles.** The software checks below cover specific geometry, source links and measurements. The current sources and model do not establish factory fit for every part. Do not use this preview to set a clearance, choose a fastener or decide how to connect a hose or electrical terminal.

| Reference vehicle | Model groups | With a workshop link | Fit review | Manual sign-off |
| --- | ---: | ---: | --- | --- |
| 2007 Mazdaspeed3 · BK | 184 | 155 | [58 route ends, 155 adjacent pairs](FIT.md) · 67 additional contacts open | Open |
| 2013 Mazdaspeed3 · BL | 683 | 495 | [98 line ends](BL.md) · [engine geometry](ENGINE.md) · [all flagged pairs](bl-contacts.csv) | Open |
| 2006 Mazdaspeed6 · GG | 234 | 205 | [106 route ends, 227 adjacent pairs](FIT.md) · 78 additional contacts open | Open |

One selectable group can contain multiple physical pieces. Some groups show alternative equipment. The [coverage report](COVERAGE.md) records links for all 1,101 groups. A link may point to a chapter or an assembly. It cannot establish an individual part number. The US service indexes, European dimensions and multi-market BL service book require separate checks for market, steering side, production date and options.

## Review the evidence

- [BK and GG](FIT.md) · The [pair ledger](fit-review.json) covers 334 observations, including 128 added during the Gen 1 comparison. 189 pairs now show separation. Of the remaining 145, 80 are possible mechanical interfaces, 55 involve trim or glazing and 10 remain unresolved. Check the narrow battery and power steering gaps against physical measurements. [The binary export test](glb-section.cjs) measures 721 poses of the animated cutaway on each car.
- [BL](BL.md) · 680 stock groups yield 230,860 pairs. The [contact inventory](bl-contacts.csv) lists 5,573 contacts, including 1,076 unclassified ones, 104 involving moving parts and 4,217 involving wiring. This is a geometric review queue. Wire crossings cannot establish continuity.
- [BL installation and drawings](esi-review.md) · 188 gap and offset samples across 18 ranges, selected clutch surfaces and a [450-row source comparison](esi-rows.csv). The comparison has 221 direct mappings, 69 group mappings, 155 open entries and five excluded variants. Its scope overlaps the app drawings. Do not add these inventories together.
- [BL hose and fuel review](bl-routes.md) · 58 additional ends on 29 paths supplement the original 40 ends. Revisit the 43 flagged pairs and the contacts retained at four interfaces.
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
