# BL fit review

**Status — open.** The target is a 2013 left-hand-drive Mazdaspeed3. The workshop archive identifies Mazda AU Mazda3, August 2011 to August 2013, edition d9e3-1a-22c v17. Selected MZR 2.3 DISI Turbo and A26M-R chapters apply at the powertrain level. Region, steering side, build date, optional equipment and aftermarket fitment still need confirmation on the car.

## Reproduce the checks

Run these commands from the repository root after installing project dependencies.

```sh
python3 verify-esi.py /path/to/mazdabl-esi.zip --check
node check-clearance.cjs
node qa/engine-check.cjs
node qa/bl-check.cjs
node qa/bl-check.cjs --json > /tmp/bl-review.json
node qa/bl-contacts.cjs /tmp/bl-review.json --check
```

Omit `--check` from the last command to regenerate the CSV and the marked section below after a model edit. The JSON lists all BL groups, their contact neighbours, every selected drawing row, both ends of the 20 routed service lines and contact flags. Use `--wire`, `--locate` or `--pairs mirrorCab/windshield` for interference coordinates in scene units. Use `--nearest hoseLower oilThermo` for the closest points within 5 mm. These are model coordinates, with 100 mm per scene unit.

## Surface test

A previous battery-to-steering-shaft result changed when the two meshes were exchanged. All four reported triangle hits in one order and six in the other involved a face with repeated vertices and zero area. The old routine could also return the scene origin as a placeholder for coplanar contact.

The test now uses the BVH to find candidates, drops zero-area faces and clips the edges of each triangle against the other triangle in both directions. Coplanar edges are clipped to the shared region. The numeric tolerance is 10⁻⁸ mm. Both the inventory and `--pairs` use this test. The check rejects contact coordinates outside either group and exercises the battery and shaft in both orders. The regression fixtures also cover disjoint, overlapping, degenerate, edge and point contacts.

## Evidence

- The workshop index covers 214 positions across 25 selected figures, including 18 grouped positions. The drawing labels identify parts. They do not establish the precise port, bend radius or installation angle.
- The check tracks port primitives separately before merging meshes. All 40 hose, pipe and cable ends contact the generated port and that port touches the original host. All 190 line pairs were compared. The smallest static gap measured 0.696 mm between the lower radiator hose and an oil cooler hose. No Mazda minimum for that pair has been established.
- The only additional contacts on these 20 lines are the inlet pipe bolt and the two cable retainer contacts. The test also checks selected air, oil and fuel links for contact with their intended assemblies. The table below separates listed interfaces from other contacts with these routes.
- All four spark gaps measured 0.650 mm between electrode meshes. The new-plug reference range in Mazda ESI `esicont/srvc/html/id011806800500.html` is 0.60–0.70 mm. This checks the displayed stock reference, not the condition or fitment of installed plugs.
- The battery touches its bracket, both rear reflectors touch the rear bumper, the cabin mirror touches the windshield and each of the four ring groups touches the cylinder block.
- No static piston surface crossed any of the 16 valves, four wrist pins, four connecting rods or four big-end groups in 112 comparisons. The four pin-to-rod checks also found no crossings. The pin and piston clearances are intentional. The engine check separately measures selected dimensions.

<!-- BEGIN BL CONTACTS -->
## Static contact inventory

The [contact list](bl-contacts.csv) records one row per touching pair. The stock pass includes 637 of 640 groups. It excludes the comparison body, cone filter and modified downpipe. Bounds overlapped for 21,619 of 202,566 pairs. Triangle tests found 5,606 contacts, including intentional joints and schematic wiring.

| System | Groups | Within system | Other systems | No surface contact |
| --- | ---: | ---: | ---: | ---: |
| Air and boost | 34 | 49 | 270 | 0 |
| Cabin | 7 | 2 | 86 | 0 |
| Chassis | 52 | 76 | 194 | 0 |
| Electrical devices | 32 | 12 | 433 | 0 |
| Engine | 88 | 151 | 173 | 11 |
| Exhaust | 22 | 19 | 76 | 0 |
| Exterior | 56 | 130 | 110 | 0 |
| Fuel and EVAP | 24 | 27 | 130 | 0 |
| HVAC | 13 | 11 | 43 | 0 |
| Oil and cooling | 33 | 30 | 103 | 0 |
| Structure | 92 | 305 | 564 | 0 |
| Transmission | 24 | 28 | 83 | 0 |
| Wiring | 160 | 3050 | 1167 | 0 |

Cross-system pairs appear once at each end of the table. Each CSV row has one review bucket. The buckets prioritize listed interfaces, wiring, fuel routes, intake routes and moving parts in that order. The remaining pairs need individual classification. Grouped details such as clips and attached wire sleeves share their host ID. A contact alone cannot establish interference or factory approval.

| Review bucket | Unique pairs |
| --- | ---: |
| `fuel-route` | 20 |
| `intake-route` | 23 |
| `listed-interface` | 86 |
| `loom-overlap` | 3,050 |
| `moving-part` | 107 |
| `other-contact` | 1,153 |
| `wiring-route` | 1,167 |

### Selected static separations

These are mesh surface gaps in the displayed pose. No Mazda acceptance limits have been established for these pairs.

| Pair | Gap (mm) |
| --- | ---: |
| `battery/column` | 162.61 |
| `battery/strutFL` | 1.70 |
| `battery/gearbox` | 22.27 |
| `battery/neutral` | 5.00 |
| `battery/reverse` | 5.64 |
| `batteryLid/strutFL` | 2.55 |
| `pan/tyreRR` | 29.83 |
| `pan/tyreRL` | 29.83 |
| `pan/filler` | 23.96 |
| `pan/ventFuel` | 34.51 |
| `pan/fuelTank` | 22.09 |
| `fuelTank/exhaust` | 11.03 |
| `rearSeats/tyreRL` | 72.16 |
| `rearSeats/tyreRR` | 72.16 |
| `rearSeats/filler` | 3.41 |
| `rearSeats/ventFuel` | 33.78 |
| `rearSeats/joinFuel` | 27.55 |
| `rearSeats/rollValve` | 43.98 |
| `rearSeats/evapSnap` | 40.09 |
| `rearSeats/canisterBL` | 23.50 |
| `rearSeats/evapFilter` | 41.79 |

### Fuel and intake review

The first four groups must touch exactly these solid groups. The test counts the schematic wiring overlay separately.

- `fuelLine` connects to `fuelpump`, `hpfp`, `fuelQuick`, `fuelCouple`.
- `airPipe` connects to `turbo`, `mafHose`, `bpvHose`, `breather`.
- `breather` connects to `cover`, `airPipe`.
- `mafHose` connects to `maf`, `airPipe`.

The middle column excludes the explicitly listed interfaces and wiring overlay. A shared bracket or assembly may account for a hit. Check the mesh before rerouting any part.

| Group | Other solid groups touching this route | Wiring groups |
| --- | --- | ---: |
| `fuelLine` | None detected | 9 |
| `breather` | None detected | 8 |
| `airPipe` | None detected | 8 |
| `mafHose` | None detected | 9 |
| `coldPipe` | `bpv`, `shroud` | 34 |
| `boostPipe` | `bulk`, `heatshield`, `shroud` | 4 |
| `bpvHose` | `inlet` | 7 |

Groups without a touching neighbour include `mainBearing2`, `mainBearing3`, `mainBearing4`, `pin1`, `pin2`, `pin3`, `pin4`, `piston1`, `piston2`, `piston3`, `piston4`. A running clearance may explain separation. Check bearing supports and enclosed parts individually.

<!-- END BL CONTACTS -->

## Open work

The remaining intake and fuel contact flags need inspection. Use `node qa/bl-check.cjs --pairs coldPipe/shroud boostPipe/bulk boostPipe/heatshield bpvHose/inlet` to locate selected hits. The measured separation of the fuel tank and exhaust does not establish thermal clearance.

One group wholly inside another can escape a surface test. A static test cannot validate valve timing or clearances across the running cycle.

Body cutouts, battery support relief, thermal shields, transfer pipes and cable bends are estimates. Connector pin continuity, seals, clamp loads, movement, thermal growth, hydraulic circuits, all remaining manual entries and all other factory clearances still need evidence. This model cannot be used for assembly, machining or repair sign-off.
