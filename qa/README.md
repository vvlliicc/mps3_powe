# Technical review · v0.3.0

**Open on all three vehicles.** The software checks below cover specific geometry, source links and measurements. The current sources and model do not establish factory fit for every part. Do not use this preview to set a clearance, choose a fastener or decide how to connect a hose or electrical terminal.

| Reference vehicle | Model groups | With a workshop link | Fit review | Manual sign-off |
| --- | ---: | ---: | --- | --- |
| 2007 Mazdaspeed3 · BK | 117 | 91 | [24 route ends, 86 adjacent pairs](FIT.md) · 77 additional contacts open | Open |
| 2013 Mazdaspeed3 · BL | 640 | 457 | [40 service line ends](BL.md) · [engine geometry](ENGINE.md) · [all flagged pairs](bl-contacts.csv) | Open |
| 2006 Mazdaspeed6 · GG | 143 | 117 | [40 route ends, 115 adjacent pairs](FIT.md) · 88 additional contacts open | Open |

One selectable group can contain multiple physical pieces. Some groups show alternative equipment. The [coverage report](COVERAGE.md) records links for all 900 groups. A link may point to a chapter or an assembly. It cannot establish an individual part number. The US service indexes, European dimensions and multi-market BL service book require separate checks for market, steering side, production date and options.

## Review the evidence

- [BK and GG](FIT.md) · The [pair ledger](fit-review.json) tracks the original 206 additional contacts. The latest model separates 41 priority pairs, including rotors and calipers, fan hubs and supports, and exhaust outlets and trim. Of the 165 remaining contacts, 50 could be mounting interfaces, 59 involve overlapping panels or trim and 56 need a section view or a measurement.
- [BL](BL.md) · The 637 stock groups produce 202,566 distinct pairs in the static screen. The [contact inventory](bl-contacts.csv) includes joints, grouped components and schematic wires. A wire drawn across another one is not evidence of an electrical splice. The inventory does not count faults.
- [BL engine](ENGINE.md) · The tests compare 29 selected standard-size intervals to values from engine book A13. They measure the model at one-degree crank steps. The installed engine, valve timing, loaded fits and thermal expansion require independent evidence.
- [Manual inventory](coverage.json) · The source index includes diagnostics and other configurations. The [BL review queue](esi.md) identifies 209 candidate service articles without a numbered drawing match in the selected sample. It also lists the priority illustration IDs and wiring sections. The [BK and GG index](../src/mps/workshop.json) identifies the workshop pages used by each model.

## What remains unverified

| Area | Evidence still needed |
| --- | --- |
| Parts and body | Reconcile each applicable illustration position, subpart, fastener, clip and seal with a separate model reference. Confirm datums, gaps and the correct catalog entry by build specification. |
| Fluids and air | Identify both ports, intermediate junctions, clips and heat protection for each route on each car. Check routing, bend radii, engagement and clearance at operating temperature. This includes oil, fuel, vacuum, cooling, HVAC, braking and clutch lines. |
| Engine and driveline | Check bearing and seal fits, axial play, valve and piston motion, shaft articulation, suspension travel, steering lock and the applicable test conditions. |
| Electrical | Verify each connector face, cavity, conductor, splice, supply and ground against the applicable electrical manual. Trace complete harnesses for BK and GG separately. |
| Acceptance | Record the applicable vehicle, source edition, figure and position, test condition, factory limit with units, observed value, method and reviewer. Leave a check open when a limit or measurement is unavailable. |

Run `npm run verify` from the project root for the software checks. Each linked report describes its source-dependent checks. The release manifest, coverage snapshot, preview badge and this report must agree on the review state. A successful build never changes the review state.
