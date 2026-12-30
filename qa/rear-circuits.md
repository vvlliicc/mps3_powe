# Rear wiring · v0.3.16

[Inspect the three lamp backs](../docs/rear-lamps.md#wires-at-the-plugs--v0316) · [BL reverse](https://api.mps.powe.pro/garage/#reverse) · [GG rear wiring](https://api.mps.powe.pro/garage/#gg-rearwire)

The drawings below identify electrical branches and terminal colours. A line on the drawing does not specify the length, bend radius, clip position or clearance of the loom. The model estimates those features. LH and RH refer to the vehicle. Plug rows use the harness convention in the drawing. Looking into the mating part reverses the view.

## 2013 BL · US five-door, L3 turbo, manual transmission

Use the [US VIN identification sheet](https://workshop-manuals.com/mazda/3_bl_2011_2013/electrical/wiring_diagrams/oem_wiring_system/general_information/reading_wiring_diagrams/vehicle_identification_number_vin_code/) for the 2013 selection. Cross-check the wiring book 5866-1A-11H on pages 73–74, 297, 303, 305, 307 and 309. The AU book uses different reference numbers. The viewer follows the US five-door for the lamp IDs.

| Drawing | Harness row or branch | What the viewer represents |
| --- | --- | --- |
| [0918-3 · tail](https://workshop-manuals.com/mazda/3_bl_2011_2013/electrical/wiring_diagrams/oem_wiring_system/body_accessories/lighting_systems/license_plate_light_parking_light_taillight/) | 301 LH and 302 RH, yellow, vacant / B / G / O | F35 TAIL 15 A and R13 TNS via C-04 W to the orange feed. The green brake wire uses a separate cavity. |
| [0918-5 · indicators](https://workshop-manuals.com/mazda/3_bl_2011_2013/electrical/wiring_diagrams/oem_wiring_system/body_accessories/lighting_systems/turn_and_hazard_warning_light/) | 504 LH, grey, vacant / B / GY. 505 RH, grey, vacant / B / Y | BCM 0940-01E positions 5E and 5C respectively. |
| [0918-6 · reverse](https://workshop-manuals.com/mazda/3_bl_2011_2013/electrical/wiring_diagrams/oem_wiring_system/body_accessories/lighting_systems/back_up_light/) | US 602 LH and 603 RH, both B / W/R. AU 603 LH and 604 RH | F-02 METER 15 A, US owner slot 11, AU F50. Y and W use separate contacts at gearbox switch 0918-601. W reaches BCM 0940-01A 1Q. After C-20 C the feed to the lamps is W/R. No direct reverse-switch line to the PCM. |
| [0918-7 · brake](https://workshop-manuals.com/mazda/3_bl_2011_2013/electrical/wiring_diagrams/oem_wiring_system/body_accessories/lighting_systems/brake_light_high_mount_brake_light/) | STOP F23 15 A, LG via C-06 C to 0918-701. G via C-06 B | One brake signal branches via C-02 AC to PCM 0140-701A 1AB and via C-04 N to the rear. See also id0140e5802500 for the PCM. |
| [00G · grounds](https://workshop-manuals.com/mazda/3_bl_2011_2013/electrical/wiring_diagrams/oem_wiring_system/power_ground_common_connector/ground_point/) | G13 LH, shared G14/G15 RH, C-20 N to G16 at liftgate | The right turn lead uses G15 and the right stop/tail uses G14 to represent the shared return. The G16 lugs sit at the upper left hinge in the model. |

The gearbox switch installation reference is id091800800300. Terminal pitch and A/B viewing orientation at this switch still need a physical check. G14 location descriptions differ between the component index and outline. Its stud position, the G16 fastening and the passages under the dashboard remain estimates. The high stop lamp 0918-702 and condenser 703 on the brake sheet, and the plate lamp branch 303 on the tail sheet, still need electrical coverage. The visible spoiler lamp alone cannot demonstrate a working circuit.

## 2007 BK and 2006 GG · US drawings

The [service drawings and connector face IDs](README.md#rear-lamp-fittings-in-v0315) cover the bodies and sockets. The model represents the short leads between the plug and the local sleeve. The remaining run to the body harness and its ground points is outside these lamp views.

| Vehicle | Outer lamp · R | Inboard lamp · R2 |
| --- | --- | --- |
| BK five-door | 0918-3 and 0918-7 at 303/304 use O/W and O for tail, R/O and R/G for brake. 0918-5 at 504/505 uses L and L/R. LH uses G13, RH shares G12/G13. | 0918-6 at 603 RH uses G/O, via C-22 with G15 return. The continental red insert on the left has no assigned US pinout. |
| GG turbo sedan | 301/302 use G/Y brake, LG/B tail and B return. 501/502 use G/O and G/W turn feeds. | 308/309 use LG/B for tail. 601/602 use R/Y for reverse. R2 passes through C-21. G14 is the common ground. See 00C-5 figure 785499444 and 0918-9 figure 226809232. |

The [GG fuel and defroster comparison](gen1-manual.md#gg-rear-wiring) also checks the sender series link, separate BCM inputs, C-06, shared pump grounds 12 and 13 and the independent heated glass return at 24. The glass grid is illustrative.

## Reproducible limits

- Run `node qa/rear-visibility.cjs`. On BK and GG, 30 leads meet their intended terminal and seven local sleeve branches. The same test covers 14 sockets, 16 nuts and eight clamp feet. On BL it checks 20 branches, 40 local end contacts and 14 lamp positions on six plugs. The local search windows are software checks, not Mazda tolerances.
- Run `node qa/bl-check.cjs --json` and follow the [BL contact review](BL.md). The 156 electrical branches in v0.3.16 have local contacts at both assigned groups. A housing contact within the 60 mm search area cannot prove a pin assignment. The focused rear checks test the occupied lamp positions and the two distinct switch leads separately. The 124 line ends in the BL installation report are a different test from the [124 drawing positions](bl-positions-036.csv).
- Run `node qa/gg-fuel-oil.cjs` for the ten additional GG paths and their 20 mating points, then `node qa/fit-check.cjs --strict --snapshot --motion` to include the assembled BK and GG fit review. These tests use mesh coordinates. They do not measure electrical continuity, operating clearance, resistance or the routing on a specific VIN.
