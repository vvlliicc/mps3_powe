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
python3 qa/bl-review.py /tmp/bl-review.json /path/to/mazdabl-esi.zip --check
```

Omit `--check` from the last two commands to regenerate the CSV, the [route follow-up](bl-routes.md) and the marked section below after a model edit. The JSON lists all BL groups, their contact neighbours, every selected drawing row, both ends of the 20 routed service lines and contact flags. Use `--routes fuelLine ventFuel`, `--wire`, `--locate` or `--pairs mirrorCab/windshield` for interference coordinates in scene units. Use `--nearest boostPipe shroud` for the closest points within 5 mm. These are model coordinates, with 100 mm per scene unit.

## Surface test

A previous battery-to-steering-shaft result changed when the two meshes were exchanged. All four reported triangle hits in one order and six in the other involved a face with repeated vertices and zero area. The old routine could also return the scene origin as a placeholder for coplanar contact.

The test now uses the BVH to find candidates, drops zero-area faces and clips the edges of each triangle against the other triangle in both directions. Coplanar edges are clipped to the shared region. The numeric tolerance is 10⁻⁸ mm. Both the inventory and `--pairs` use this test. The check rejects contact coordinates outside either group and exercises the battery and shaft in both orders. The regression fixtures also cover disjoint, overlapping, degenerate, edge and point contacts.

## Evidence

- The [independent BL review](bl-review.md) includes a [per-group audit](bl-review.csv), wheel and rotor measurements, lamp and door carrier gaps, and the four PCM positions requiring market confirmation.
- The workshop index covers 245 positions across 29 selected figures, involving 244 distinct BL groups. The display check compares all 124 numbered rows in the 12 linked workshop views against this index. Two broad callouts remain grouped. Engine item 1 points to the block and HVAC item 4 points to the heater core and evaporator. Direct links can include more than one physical instance, such as the 16 tappets. The drawing labels identify parts. They do not establish the precise port, bend radius or installation angle.
- The [fuel and intake follow-up](bl-routes.md) revisits 43 earlier flags and records 76 additional hose and pipe ends, measured clamp dimensions, pilot bearing depth and drive shaft clip diameter. The diagrams support component identification and selected dimensions. No full-vehicle workshop sign-off has been issued.
- The check tracks port primitives separately before merging meshes. All 40 hose, pipe and cable ends contact the generated port and that port touches the original host. All 190 line pairs were compared. The smallest static gap measured 5.397 mm between the lower radiator hose and an oil cooler hose. No Mazda minimum for that pair has been established.
- The only additional contacts on these 20 lines are the inlet pipe bolt and the two cable retainer contacts. The test also checks selected air, oil and fuel links for contact with their intended assemblies. The table below separates listed interfaces from other contacts with these routes.
- All four spark gaps measured 0.650 mm between electrode meshes. The new-plug reference range in Mazda ESI `esicont/srvc/html/id011806800500.html` is 0.60–0.70 mm. This check applies to the displayed stock reference. Installed plug fitment and condition remain unknown.
- The battery touches its bracket, both rear reflectors touch the rear bumper, the cabin mirror touches the windshield and each of the four ring groups touches the cylinder block.
- No static piston surface crossed any of the 16 valves, four wrist pins, four connecting rods or four big-end groups in 112 comparisons. The four pin-to-rod checks also found no crossings. The pin and piston clearances are intentional. The engine check separately measures selected dimensions.

<!-- BEGIN BL CONTACTS -->
## Static contact inventory

The [contact list](bl-contacts.csv) records one row per touching pair. The stock pass includes 696 of 699 groups. It excludes the comparison body, cone filter and modified downpipe. Bounds overlapped for 23,855 of 241,860 pairs. Triangle tests found 5,399 contacts, including intentional joints and schematic wiring.

| System | Groups | Within system | Other systems | No surface contact |
| --- | ---: | ---: | ---: | ---: |
| Air and boost | 35 | 44 | 248 | 0 |
| Cabin | 7 | 2 | 85 | 0 |
| Chassis | 76 | 108 | 146 | 0 |
| Electrical devices | 33 | 12 | 430 | 0 |
| Engine | 94 | 156 | 154 | 11 |
| Exhaust | 22 | 16 | 62 | 0 |
| Exterior | 56 | 135 | 126 | 0 |
| Fuel and EVAP | 36 | 39 | 125 | 0 |
| HVAC | 13 | 11 | 42 | 0 |
| Oil and cooling | 33 | 30 | 93 | 0 |
| Structure | 92 | 295 | 505 | 0 |
| Transmission | 38 | 43 | 43 | 0 |
| Wiring | 161 | 2878 | 1201 | 0 |

Cross-system pairs appear once at each end of the table. Each CSV row has one review bucket. The buckets prioritize listed interfaces, wiring, fuel routes, intake routes and moving parts in that order. The remaining pairs need individual classification. Grouped details such as clips and attached wire sleeves share their host ID. A contact alone cannot establish interference or factory approval.

| Review bucket | Unique pairs |
| --- | ---: |
| `listed-interface` | 209 |
| `loom-overlap` | 2,878 |
| `moving-part` | 104 |
| `other-contact` | 1,007 |
| `wiring-route` | 1,201 |

### Selected static separations

These are mesh surface gaps in the displayed pose. No Mazda acceptance limits have been established for these pairs.

| Pair | Gap (mm) |
| --- | ---: |
| `spare/exhaust` | 110.00 |
| `spare/muffler` | 48.85 |
| `spare/shield1` | 18.50 |
| `spare/shield2` | 15.20 |
| `spare/swayR` | 49.70 |
| `spare/subR` | 48.00 |
| `spare/bl77` | 23.37 |
| `cargo/exhaust` | 212.65 |
| `cargo/muffler` | 160.95 |
| `cargo/swayR` | 148.52 |
| `cargo/fuelTank` | 66.08 |
| `cargo/springRL` | 6.90 |
| `cargo/springRR` | 6.36 |
| `cargo/armRL` | 81.83 |
| `cargo/armRR` | 81.83 |
| `cargo/canisterBL` | 17.20 |
| `cargo/tankVapourSnap` | 7.10 |
| `cargo/evapFilter` | 28.70 |
| `cargo/rollValve` | 34.63 |
| `cargo/rearSeats` | 0.55 |
| `exhaust/shield1` | 74.07 |
| `exhaust/shield2` | 82.98 |
| `exhaust/shield3` | 31.99 |
| `exhaust/swayR` | 62.07 |
| `exhaust/subR` | 11.58 |
| `muffler/diffuser` | 7.46 |
| `muffler/shield1` | 14.64 |
| `muffler/shield2` | 47.84 |
| `muffler/subR` | 8.45 |
| `shield3/fuelTank` | 8.43 |
| `checkV/inlet` | 58.62 |
| `checkV/purge` | 127.89 |
| `evapHose2/evapHose3` | 27.00 |
| `ps/washer` | 15.18 |
| `psPressure/psReturn` | 4.36 |
| `psPressure/acLiquid` | 16.83 |
| `psPressure/subF` | 12.17 |
| `psReturn/acLiquid` | 38.68 |
| `psReturn/subF` | 7.09 |
| `masterPrimary/masterSecondary` | 8.84 |
| `masterPrimary/clutchSupply` | 42.79 |
| `masterSecondary/clutchSupply` | 20.42 |
| `brakePipeRR/fuelLine` | 9.79 |
| `brakePipeRR/vapourLine` | 11.75 |
| `brakePipeRR/brakePipeRL` | 51.13 |
| `brakePipeRR/firewall` | 4.05 |
| `brakeHoseRL/rearLinerL` | 10.23 |
| `brakeHoseRL/wheelRL` | 11.97 |
| `brakeHoseRR/rearLinerR` | 10.23 |
| `brakeHoseRR/wheelRR` | 11.97 |
| `bl8/neutral` | 51.05 |
| `bl8/reverse` | 28.56 |
| `bl8/springFL` | 30.55 |
| `bl8/gearbox` | 37.02 |
| `bl8/loomBracket` | 77.37 |
| `bl8/cableRubber` | 55.26 |
| `rack/swayF` | 4.37 |
| `rack/mount1` | 2.11 |
| `rack/bl7` | 5.75 |
| `rack/bl12` | 2.34 |
| `rack/bl22` | 0.91 |
| `rack/shaftFL` | 8.80 |
| `rack/shaftFR` | 17.63 |
| `rack/gearbox` | 1.91 |
| `rack/catStay` | 1.74 |
| `swayF/mount1` | 26.17 |
| `swayF/ps` | 270.19 |
| `swayF/armFR` | 3.52 |
| `swayF/armFL` | 3.52 |
| `swayF/shaftFR` | 1.47 |
| `swayF/shaftFL` | 4.31 |
| `actuator/preCat` | 7.72 |
| `mount3/coolant` | 14.75 |
| `mount3/strutTower` | 1.15 |
| `belt/acLiquid` | 5.16 |
| `belt/subF` | 8.02 |
| `belt/mount3` | 26.51 |
| `jointShaft/oilReturn` | 5.16 |
| `jointShaft/rack` | 26.93 |
| `jointShaft/clutchDisc` | 66.30 |
| `brakeHoseFL/frontLinerL` | 8.40 |
| `brakeHoseFR/frontLinerR` | 8.40 |
| `battery/column` | 164.11 |
| `battery/strutFL` | 1.70 |
| `battery/gearbox` | 21.40 |
| `battery/neutral` | 5.00 |
| `battery/reverse` | 5.64 |
| `batteryLid/strutFL` | 2.55 |
| `pan/tyreRR` | 29.83 |
| `pan/tyreRL` | 29.83 |
| `pan/filler` | 4.50 |
| `pan/ventFuel` | 28.30 |
| `pan/fuelTank` | 22.09 |
| `fuelTank/exhaust` | 38.33 |
| `rearSeats/tyreRL` | 72.16 |
| `rearSeats/tyreRR` | 72.16 |
| `rearSeats/filler` | 2.50 |
| `rearSeats/ventFuel` | 45.10 |
| `rearSeats/joinFuel` | 113.60 |
| `rearSeats/rollValve` | 43.98 |
| `rearSeats/evapSnap` | 40.09 |
| `rearSeats/canisterBL` | 23.50 |
| `rearSeats/evapFilter` | 41.79 |

### Fuel and intake review

The following groups must touch exactly the listed solid groups. The test counts the schematic wiring overlay separately.

- `fuelLine` connects to `fuelpump`, `hpfp`, `fuelQuick`, `fuelCouple`, `tankFeedSnap`.
- `airPipe` connects to `turbo`, `mafHose`, `bpvHose`, `breather`, `wgReturn`.
- `breather` connects to `cover`, `airPipe`.
- `mafHose` connects to `maf`, `airPipe`.
- `wgReturn` connects to `wastegate`, `airPipe`.
- `wgHose` connects to `wastegate`, `actuator`.
- `boostPipe` connects to `turbo`, `tmic`.
- `coldPipe` connects to `tmic`, `throttle`.
- `bpv` connects to `tmic`, `bpvHose`.
- `bpvHose` connects to `bpv`, `airPipe`, `inlet`.
- `vacHose` connects to `inlet`, `chamber`, `swirl`.
- `vacSwirl` connects to `swirl`, `vAct`.
- `checkV` connects to `evapHose2`, `evapHose3`.
- `evapHose2` connects to `checkV`, `purge`.
- `evapHose3` connects to `checkV`, `inlet`.
- `fresh1` connects to `upperTie`, `fresh2`.
- `fresh2` connects to `fresh1`, `fresh3`.
- `fresh3` connects to `fresh2`, `airbox`.
- `ventFuel` connects to `fuelTank`, `filler`.
- `joinFuel` connects to `fuelTank`, `filler`.
- `refuel` connects to `fuelTank`.
- `filler` connects to `joinFuel`, `ventFuel`, `fillerCap`, `neckProtector`, `fillerShield`.
- `tankVapourSnap` connects to `canisterBL`, `vapourLine`.
- `vapourLine` connects to `tankVapourSnap`, `purge`.

The middle column excludes the explicitly listed interfaces and wiring overlay. A shared bracket or assembly may account for a hit. Check the mesh before rerouting any part.

| Group | Other solid groups touching this route | Wiring groups |
| --- | --- | ---: |
| `fuelLine` | None detected | 9 |
| `airPipe` | None detected | 8 |
| `breather` | None detected | 8 |
| `mafHose` | None detected | 9 |
| `wgReturn` | None detected | 0 |
| `wgHose` | None detected | 0 |
| `boostPipe` | None detected | 5 |
| `coldPipe` | None detected | 34 |
| `bpv` | None detected | 21 |
| `bpvHose` | None detected | 7 |
| `vacHose` | None detected | 1 |
| `vacSwirl` | None detected | 5 |
| `checkV` | None detected | 0 |
| `evapHose2` | None detected | 1 |
| `evapHose3` | None detected | 0 |
| `fresh1` | None detected | 0 |
| `fresh2` | None detected | 0 |
| `fresh3` | None detected | 0 |
| `ventFuel` | None detected | 0 |
| `joinFuel` | None detected | 0 |
| `refuel` | None detected | 0 |
| `filler` | None detected | 2 |
| `tankVapourSnap` | None detected | 0 |
| `vapourLine` | None detected | 13 |

Groups without a touching neighbour include `mainBearing2`, `mainBearing3`, `mainBearing4`, `pin1`, `pin2`, `pin3`, `pin4`, `piston1`, `piston2`, `piston3`, `piston4`. A running clearance may explain separation. Check bearing supports and enclosed parts individually.

<!-- END BL CONTACTS -->

## Open work

The previous rack, stabilizer, lower mount and battery support intersections have positive static separations in this pose. Check moving clearances at the engine mounts and steering gear, particularly around the exhaust bracket and rail reinforcement. The warm-up catalyst area still needs a thermal review. The measured separation of the fuel tank and exhaust does not establish thermal clearance.

One group wholly inside another can escape a surface test. A static test cannot validate valve timing or clearances across the running cycle.

Body cutouts, battery support relief, thermal shields, transfer pipes and cable bends are estimates. Connector pin continuity, seals, clamp loads, movement, thermal growth, hydraulic circuits, all remaining manual entries and all other factory clearances still need evidence. This model cannot be used for assembly, machining or repair sign-off.
