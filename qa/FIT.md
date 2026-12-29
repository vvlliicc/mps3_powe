# BK and GG static fit review

**Open.** These checks cannot sign off a car for assembly or repair. They apply to the rendered BK and GG meshes and the US service illustrations linked in [the source index](../src/mps/workshop.json). The European specification, market, steering side and a particular vehicle's equipment need separate confirmation.

Run `node qa/fit-check.cjs --all` from the repository root for the endpoint table, separated assembly pairs, additional contacts and pairs within 3 mm. Use `--review` to print each reviewed pair and its current category. Use `--trace` for intersection samples in millimetres. Use `--strict` to fail on a separated expected pair, a missing endpoint contact, a priority intersection or a new unclassified pair. A successful process exit covers only those assertions.

| Static review | BK | GG |
| --- | ---: | ---: |
| Selectable groups at review | 117 | 143 |
| Distinct group pairs screened | 6,786 | 10,153 |
| Declared route ends checked locally | 24 | 40 |
| Expected adjacent pairs checked | 86 | 115 |
| Front and rear suspension rows mapped | 6 + 9 | 9 + 8 |

The scan uses the same merged Three.js geometry as the viewer. Bounding boxes exclude distant pairs. Candidate meshes are split into triangle clusters. The narrow test measures edge crossings, face-to-vertex distances and interior edge-to-edge distances. Endpoint checks restrict each mesh to triangles reaching within 120 mm of the indicated port. The 120 mm region, 3 mm screening band and 0.01 mm numerical contact threshold are software choices. None is a Mazda tolerance.

The reviewed scene had no separated expected pairs or open route ends in the static scan. The test rejects any extra mesh contact involving the upper or lower radiator hose, reservoir vent hose, compressor outlet, cold-side charge pipe or air cleaner duct. It checks their endpoint names independently. The six named ducts are checked on each vehicle. The same geometric test also covers modeled exhaust and driveline interfaces, and two GG electrical branches. The endpoint count does not describe every physical line in a car.

## Additional contact ledger · v0.3.0

[The versioned ledger](fit-review.json) records all 206 original pairs by model and part key, including the initial intersection sample when available and an individual classification. The `criteria` entries explain why a pair was flagged or left open. The `references` entries identify selected drawings in the US source index. They establish assembly identity and layout only. Body seam and clearance judgments here are observations of the model.

| Classification | BK | GG | Both |
| --- | ---: | ---: | ---: |
| Original extra contacts | 92 | 114 | 206 |
| Priority geometry conflicts separated on rescan | 15 | 26 | 41 |
| Possible mounting or mating interface | 20 | 30 | 50 |
| Overlaid panels, glass and trim | 30 | 29 | 59 |
| Uncertain fit requiring a section or measurement | 27 | 29 | 56 |
| All contacts still open | 77 | 88 | 165 |

The rescan found no remaining intersections among the 41 priority pairs. These comprised eight rotor and caliper conflicts, three impeller hubs touching supports, twelve exhaust outlet and rear trim conflicts, four front stabilizer and arm conflicts, two oil cap and cooler conflicts, three BK dash crossings and nine GG-specific conflicts across the front suspension and AWD wiring. The test treats their recurrence as a regression. A separated pair records only a change in geometry.

For example, the first BK left-front caliper intersection lay at (793.4, 279.9, −153.4) mm. The initial GG left upper arm crossed the damper at (600.0, 541.4, −1.6) mm. The scene uses the front axle as the longitudinal origin, with positive X to the vehicle's left, Y up and positive Z toward the nose. Samples identify one crossing, not a penetration depth. A null sample means the minimum distance met the numerical threshold without a unique edge crossing.

Open items include tank and rail clearances, rear shock tower openings, shield stand-off, seal seating, GG cable boots through the floor and moving glass at the mirror feet. The apparent panel joins use coincident surfaces and cannot establish factory shut lines. Review a new or changed contact manually before updating the ledger.

## Drawing checks

- Suspension rows are checked against named groups on both sides. The GG rear reference is the AWD figure 589369528. Damper and coil entries share a front assembly. BK and GG use distinct front drive shaft references.
- BK transmission figure 275443908 and GG figure 235344775 identify the cases, output seals and neutral switches. The BK illustration also identifies the shift mechanism. Lubricants have no solid mesh.
- GG transfer, rear differential and AWD figures 543701616, 528531902 and 209687907 identify the added seals, cooler, oil temperature sensor, solenoid, controller and coupling. Diagram 0318 and the routing view support the two functional electrical branches. Clip positions, intermediate connectors, power supply, network, grounds, internal conductors and pin-level continuity remain unverified.
- Tests found separated bell housings and rear suspension mounts, wheel and shaft intersections, and a GG carrier crossing the tunnel shield. The revised model includes rear mounting brackets, two GG propeller shaft supports and changes to the rack, rails and linkage. An endpoint can touch a housing without proving that the correct port is used.

## Still open

The ledger assigns review categories without certifying any open contact. Static surface tests do not prove containment, thread engagement, sealing depth, free rotation, hot clearances, suspension travel, wheel lock, tolerances or factory routing. Components combined in one mesh and omitted components cannot be independently checked. Vehicle-specific hose and harness measurements, HVAC and fuel routing, complete part inventories and service standards remain open. See [coverage](COVERAGE.md).
