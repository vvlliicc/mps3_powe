# BL fuel and intake follow-up

**Review remains open.** The previous stock scan flagged 20 fuel pairs and 23 intake pairs. The same [43 pairs](bl-route-baseline.json) now show 39 static separations and four retained contacts. The full [inventory](bl-contacts.csv) also includes electrical overlays, connected parts and unrelated contacts.

Use the [BL check commands](BL.md#reproduce-the-checks) to regenerate these results. In the JSON, each retained pair includes the bounding coordinates of its contact in scene units. Run `node qa/bl-check.cjs --routes wgReturn ventFuel` to inspect any group. That diagnostic also includes optional geometry. The tables here use the stock configuration.

Source keys refer to the BL workshop archive d9e3-1a-22c v17, section `esicont/srvc/html`. The short numbers 05758 and 08464 stand for `am3uuw00005758` and `am3uuw00008464`. The others use the prefix `am3zzw000`. The drawings identify parts and routing relationships. Body reliefs, clearances and exact coordinates remain estimates. No Mazda acceptance limit is assigned to the separations below.

## Steering pump and washer branches

The two rigid steering runs are counted in the line tests. The suction and return hoses (6 and 7 in am3uuw00006911) belong to the pump group. The [pump test](bl-pumps.cjs) checks the pressure bolt and its two sealing washers separately. The eight windscreen and rear washer hose sections are also separate from the main line count. See [drawings and inspection views](../docs/fluids.md).

## Fuel and EVAP

| Model pair | Gap (mm) | ESI figure and positions | Interpretation |
| --- | ---: | --- | --- |
| `bl44/filler` | 59.35 | 12203 #16 | Filler neck follows the arch. Body clearance estimated. |
| `bl77/filler` | 211.99 | 12203 #16 | Filler neck follows the arch. Body clearance estimated. |
| `bl77/joinFuel` | 300.35 | 12203 #5 | Short coupling at the tank. Body clearance estimated. |
| `bl80/filler` | 65.25 | 12203 #16 | Filler neck follows the arch. Body clearance estimated. |
| `bl80/joinFuel` | 61.37 | 12203 #5 | Short coupling at the tank. Body clearance estimated. |
| `bl81/filler` | 82.29 | 12203 #16 | Filler neck follows the arch. Body clearance estimated. |
| `bl81/joinFuel` | 54.78 | 12203 #5 | Short coupling at the tank. Body clearance estimated. |
| `bl83/filler` | 114.21 | 12203 #16 | Filler neck follows the arch. Body clearance estimated. |
| `bl83/joinFuel` | 95.20 | 12203 #5 | Short coupling at the tank. Body clearance estimated. |
| `cargo/filler` | 159.76 | 12203 #16 | Filler neck follows the arch. Body clearance estimated. |
| `cargo/joinFuel` | 241.67 | 12203 #5 | Short coupling at the tank. Body clearance estimated. |
| `filler/fillerCap` | Contact | 12203 #12, 16 | Cap at the outer end of the filler neck. |
| `filler/fuelTank` | 12.20 | 12070 #5–7 | Rubber joint spans the gap between pipe and tank. |
| `filler/rearBody` | 65.90 | 12203 #16 | Filler neck follows the arch. Body clearance estimated. |
| `filler/rearLinerL` | 89.70 | 12203 #16 | Filler neck follows the arch. Body clearance estimated. |
| `filler/refuel` | 44.04 | 12070 #3, 5–7 | Non-return valve inside the tank per id0114d9815300. |
| `joinFuel/refuel` | 11.95 | 12070 #3, 5–7 | Non-return valve inside the tank per id0114d9815300. |
| `joinFuel/ventFuel` | 47.00 | 12203 #5–6 | Separate filler and breather stubs. |
| `rearBody/ventFuel` | 233.17 | 12203 #6 | Short breather coupling to the integral metal pipe. |
| `rearLinerL/ventFuel` | 240.61 | 12203 #6 | Short breather coupling to the integral metal pipe. |

## Air, boost and vacuum

| Model pair | Gap (mm) | ESI figure and positions | Interpretation |
| --- | ---: | --- | --- |
| `airbox/fresh2` | 47.59 | 12023 #6, 8–9 | Duct 3 joins duct 2 to the lower airbox. |
| `aprons/fresh2` | 133.36 | 12023 #8 | Flexible duct between sections 1 and 3. Passage estimated. |
| `aprons/fresh3` | 33.58 | 12023 #9 | Lower elbow into the airbox. Passage estimated. |
| `bl25/fresh1` | 39.05 | 12023 #7 | Intake mouth above the support. Passage estimated. |
| `bl25/fresh2` | 57.00 | 12023 #8 | Flexible duct between sections 1 and 3. Passage estimated. |
| `boostPipe/bulk` | 3.38 | 12023 #11, 24–25 | Turbo to intercooler. Shield and cowl relief estimated. |
| `boostPipe/heatshield` | 2.06 | 12023 #11, 24–25 | Turbo to intercooler. Shield and cowl relief estimated. |
| `boostPipe/shroud` | 1.89 | 12023 #11, 24–25 | Turbo to intercooler. Shield and cowl relief estimated. |
| `bpv/coldPipe` | 118.12 | 08464, 12023 #11, 14, 16 | Bypass valve seated on the intercooler boss. |
| `bpvHose/inlet` | Contact | 08464, 12023 #13–14 | Small intake-manifold pressure reference to the bypass valve. The large return goes to the inlet duct. |
| `coldPipe/shroud` | 5.80 | 12023 #10–11, 16–17 | Intercooler outlet to throttle body below the shroud. |
| `fan/fresh2` | 89.97 | 12023 #8 | Flexible duct between sections 1 and 3. Passage estimated. |
| `fresh1/radiator` | 40.40 | 12023 #7 | Intake mouth above the support. Passage estimated. |
| `fresh1/tieFront` | 37.41 | 12023 #7 | Intake mouth above the support. Passage estimated. |
| `fresh1/upperTie` | Contact | 12023 #7 | Intake tabs on the upper support. Contact location inferred from the illustrated mounting hardware. |
| `fresh2/radMount` | 73.92 | 12023 #8 | Flexible duct between sections 1 and 3. Passage estimated. |
| `fresh2/radiator` | 64.53 | 12023 #8 | Flexible duct between sections 1 and 3. Passage estimated. |
| `fresh2/tieFront` | 56.30 | 12023 #8 | Flexible duct between sections 1 and 3. Passage estimated. |
| `fresh2/upperTie` | 4.56 | 12023 #8 | Flexible duct between sections 1 and 3. Passage estimated. |
| `fresh3/upperTie` | 25.46 | 12023 #9 | Lower elbow into the airbox. Passage estimated. |
| `inlet/vacSwirl` | 17.00 | 05758, 12023 #19–21 | The actuator line ends at the solenoid and actuator. |
| `swirl/vacHose` | Contact | 05758, 12023 #19–20 | Swirl solenoid supply from the vacuum chamber. |
| `vacHose/vacSwirl` | 19.57 | 05758, 12023 #19–20 | Solenoid separates the two vacuum lines. |

## Connection corrections

- The two swirl hoses share item 19 on `am3zzw00012023`. The wastegate solenoid now has a separate inlet-duct return at item 22 and an actuator hose at item 32. The purge check valve and both adjacent hose runs follow `am3zzw00012147` and `am3zzw00008552`.
- The bypass valve sits on the intercooler. Its smaller reference line and larger recirculation hose remain one selectable group. The metal breather pipe belongs to the filler neck. The tank breather hose and filler joint are separate sleeved connections.
- A schematic fuel feed connects the pump and high-pressure pump through the represented connectors. The EVAP line reaches the purge solenoid from the canister. Connector internals and actual hose bore continuity still require inspection.

## Hose and pipe ends

Each row below checks both ends of the original tube mesh before group merging. The last column shows how many longitudinal segments the test examined at each end. The two sleeved fuel connections use the inner lips at both ends and check each lip against the hose wall. All 84 ends touch their nominated surfaces. A patch touching its host cannot establish insertion depth, sealing or continuous flow. The PCV hose now ends closer to the manifold wall. The short MAF sleeve follows the intake duct.

| Group and tube | First host | Last host | End segments / total |
| --- | --- | --- | --- |
| `servoVac` · 1 | `inlet` | `bmc` | 8 / 208 |
| `parkCable` · 1 | `parkAdjust` | Same assembly, separate primitive | 8 / 22 |
| `parkCable` · 2 | Same assembly, separate primitive | `caliperRR` | 4 / 112 |
| `parkCable` · 3 | Same assembly, separate primitive | `caliperRL` | 4 / 112 |
| `pcv` · 1 | Same assembly, separate primitive | `inlet` | 8 / 22 |
| `evapHose2` · 1 | `checkV` | `purge` | 7 / 22 |
| `evapHose3` · 1 | `checkV` | `inlet` | 8 / 22 |
| `filler` · 1 | `joinFuel` | `fillerCap` | 5 / 72 |
| `filler` · 2 | `ventFuel` | Same assembly, separate primitive | 5 / 58 |
| `fuelLine` · 1 | `fuelpump` | `hpfp` | 3 / 162 |
| `ventFuel` · 1 | `fuelTank` | `filler` | Inner lips |
| `joinFuel` · 1 | `fuelTank` | `filler` | Inner lips |
| `vapourLine` · 1 | `tankVapourSnap` | `purge` | 3 / 221 |
| `airPipe` · 1 | `turbo` | `mafHose` | 7 / 69 |
| `mafHose` · 1 | `airPipe` | `maf` | 8 / 23 |
| `mafHose` · 2 | `airPipe` | `airPipe` | 5 / 15 |
| `breather` · 1 | `cover` | `airPipe` | 6 / 22 |
| `boostPipe` · 1 | `turbo` | `tmic` | 4 / 26 |
| `coldPipe` · 1 | `tmic` | `throttle` | 6 / 38 |
| `bpvHose` · 1 | `bpv` | `inlet` | 8 / 42 |
| `bpvHose` · 2 | `bpv` | `airPipe` | 3 / 26 |
| `vacHose` · 1 | `swirl` | `chamber` | 8 / 22 |
| `vacHose` · 2 | `chamber` | `inlet` | 8 / 22 |
| `vacSwirl` · 1 | `swirl` | `vAct` | 4 / 22 |
| `wgHose` · 1 | `actuator` | `wastegate` | 8 / 22 |
| `wgReturn` · 1 | `wastegate` | `airPipe` | 8 / 22 |
| `oilFeed` · 1 | `turbo` | `block` | 3 / 22 |
| `oilReturn` · 1 | `turbo` | `sump` | 6 / 22 |
| `brakePipeFL` · 1 | `abs` | `brakeHoseFL` | 8 / 116 |
| `brakeHoseFL` · 1 | `brakePipeFL` | `caliperFL` | 7 / 62 |
| `brakePipeFR` · 1 | `abs` | `brakeHoseFR` | 6 / 190 |
| `brakeHoseFR` · 1 | `brakePipeFR` | `caliperFR` | 7 / 62 |
| `brakePipeRL` · 1 | `abs` | `brakeHoseRL` | 4 / 220 |
| `brakeHoseRL` · 1 | `brakePipeRL` | `caliperRL` | 12 / 51 |
| `brakePipeRR` · 1 | `abs` | `brakeHoseRR` | 3 / 220 |
| `brakeHoseRR` · 1 | `brakePipeRR` | `caliperRR` | 12 / 51 |
| `psPressure` · 1 | `ps` | `rack` | 6 / 132 |
| `psReturn` · 1 | `ps` | `rack` | 7 / 132 |
| `masterPrimary` · 1 | `bmc` | `abs` | 9 / 62 |
| `masterSecondary` · 1 | `bmc` | `abs` | 15 / 62 |
| `fresh2` · 1 | `fresh1` | `fresh3` | 12 / 36 |
| `fresh3` · 1 | `fresh2` | `airbox` | 12 / 36 |

## Axial installation measurements

The check measures the original model surfaces before merging. Each stop is the bead face nearest the hose. The two breather dimensions use the band edge. The filler dimensions use the band center. The filler reference is applied at both ends as a modeling assumption. Nominal values below have no added factory tolerance.

| Figure | Measured feature | Model (mm) | Drawing (mm) |
| --- | --- | ---: | ---: |
| `am3uuw00007306` | Breather hose, tank stop to hose edge | 14 | ≤ 15 |
| `am3uuw00007306` | Breather hose, tank stop to first band edge | 20 | 20 |
| `am3uuw00007307` | Breather hose, neck stop to hose edge | 0.6 | ≤ 1 |
| `am3uuw00007307` | Breather hose, neck edge to band edge | 6 | 6 |
| `am3zzw00012204` | Joint hose, tank stop to hose edge | 3 | ≤ 5 |
| `am3zzw00012204` | Joint hose, tank stop to band center | 13 | 13 |
| `am3zzw00012204` | Joint hose, neck stop to hose edge | 1.8 | ≤ 5 |
| `am3zzw00012204` | Joint hose, neck stop to band center | 13 | 13 |
| `am3zzw00007712` | Pilot bearing recess from crankshaft end | 4.5 | 4.0–5.0 |
| `am3zzw00008761` | Left drive shaft clip outside diameter, opening up | 33.2 | 33.2 |
| `am3uuw00006183` | Joint shaft clip outside diameter, opening up | 31.2 | ≤ 31.2 |

The 8–12 mm detail and 30° orientation marks in view A of `am3zzw00012204` have not been validated. Clamp ears, torque, hose stiffness, pressure integrity and insertion under load remain open.

## Other regression checks

The test requires exactly these solid contacts in the assembled pose. A listed contact checks the modeled connection. It does not measure bearing load, oil level, steering travel, spring travel, actual belt wrap or hydraulic pressure.

| Part | Expected solid contacts |
| --- | --- |
| `servoVac` | `inlet`, `bmc` |
| `parkCable` | `parkAdjust`, `parkNuts`, `caliperRR`, `caliperRL`, `rearBody` |
| `rackScreen` | `rack` |
| `interlockPlug` | `interlock` |
| `cableClip` | `shiftCable`, `selectCable` |
| `cableBoot` | `firewall`, `bl63`, `shiftCable`, `selectCable` |
| `jointCarrier` | `block`, `jointBearing`, `jointDustL`, `jointDustR` |
| `jointClip` | `jointShaft`, `shaftFR` |
| `pcvRing` | `pcvSeparator`, `pcv` |
| `pumpOSeal` | `block`, `coolPump` |
| `dipSeal` | `dip`, `block` |
| `ocvBolt` | `ocv`, `head`, `cover` |
| `flywheel` | `clutchDisc`, `pressurePlate`, `crankshaft` |
| `pilotBearing` | `crankshaft` |
| `clutchDisc` | `flywheel`, `pressurePlate` |
| `pressurePlate` | `clutchDisc`, `flywheel`, `releaseBearing` |
| `releaseBearing` | `clutchFork`, `pressurePlate` |
| `clutchFork` | `releaseBearing`, `slave`, `clutchBoot` |
| `diffSealL` | `gearbox`, `shaftFL` |
| `diffSealR` | `gearbox`, `jointShaft` |
| `shaftFL` | `hubFL`, `shaftClipFL`, `gearbox`, `diffSealL`, `shaftLockFL` |
| `shaftFR` | `hubFR`, `jointShaft`, `jointClip`, `shaftLockFR` |
| `jointShaft` | `shaftFR`, `gearbox`, `diffSealR`, `jointClip`, `jointBearing`, `jointDustR`, `jointDustL` |
| `shaftClipFL` | `shaftFL`, `gearbox` |
| `pcv` | `inlet`, `pcvSeparator`, `pcvRing` |
| `pcvSeparator` | `block`, `pcv`, `pcvRing` |
| `actuator` | `turbo`, `wgHose` |
| `wastegate` | `turbo`, `wgHose`, `wgReturn` |
| `mount3` | `bl15`, `timingCover` |
| `neutralPlug` | `neutral` |
| `reversePlug` | `reverse` |
| `clutchPlug` | `clutch` |
| `clutch` | `clutchPedal`, `clutchPlug` |
| `clutchPedal` | `clutch`, `clutchMaster`, `interlock` |
| `tpSensor` | `throttle` |
| `belt` | `crankPulley`, `acComp`, `alternator`, `pumpPulley`, `beltIdler1`, `beltIdler2`, `beltAuto` |
| `crankLock` | `crankPulley` |
| `crankPulley` | `crankshaft`, `belt`, `crankLock` |
| `pumpPulley` | `coolPump`, `belt` |
| `alternator` | `belt`, `genBLRotor` |
| `genBLFront` | `genBLBearing`, `genBLStator`, `genBLRear`, `timingCover` |
| `beltIdler1` | `belt`, `timingCover` |
| `beltIdler2` | `belt`, `timingCover` |
| `beltAuto` | `belt`, `timingCover` |
| `hubFL` | `armFL`, `shaftFL`, `brakeFL`, `wheelFL`, `shaftLockFL` |
| `ballJointFL` | `armFL` |
| `tieEndFL` | `armFL`, `rack` |
| `linkFL` | `strutFL`, `swayF`, `damperFL` |
| `brakePipeFL` | `abs`, `brakeClipFL`, `brakeHoseFL` |
| `brakeClipFL` | `brakePipeFL`, `brakeHoseFL` |
| `brakeHoseFL` | `brakePipeFL`, `brakeClipFL`, `caliperFL`, `strutFL` |
| `caliperFL` | `armFL`, `brakeHoseFL` |
| `hubFR` | `armFR`, `shaftFR`, `brakeFR`, `wheelFR`, `shaftLockFR` |
| `ballJointFR` | `armFR` |
| `tieEndFR` | `armFR`, `rack` |
| `linkFR` | `strutFR`, `swayF`, `damperFR` |
| `brakePipeFR` | `abs`, `brakeClipFR`, `brakeHoseFR` |
| `brakeClipFR` | `brakePipeFR`, `brakeHoseFR` |
| `brakeHoseFR` | `brakePipeFR`, `brakeClipFR`, `caliperFR`, `strutFR` |
| `caliperFR` | `armFR`, `brakeHoseFR` |
| `hubRL` | `armRL`, `brakeRL`, `wheelRL` |
| `brakePipeRL` | `abs`, `brakeClipRL`, `brakeHoseRL` |
| `brakeClipRL` | `brakePipeRL`, `brakeHoseRL` |
| `brakeHoseRL` | `brakePipeRL`, `brakeClipRL`, `caliperRL` |
| `caliperRL` | `armRL`, `brakeHoseRL`, `parkCable` |
| `hubRR` | `armRR`, `brakeRR`, `wheelRR` |
| `brakePipeRR` | `abs`, `brakeClipRR`, `brakeHoseRR` |
| `brakeClipRR` | `brakePipeRR`, `brakeHoseRR` |
| `brakeHoseRR` | `brakePipeRR`, `brakeClipRR`, `caliperRR` |
| `caliperRR` | `armRR`, `brakeHoseRR`, `parkCable` |
| `psPressure` | `ps`, `rack` |
| `psReturn` | `ps`, `rack` |
| `masterPrimary` | `bmc`, `abs` |
| `masterSecondary` | `bmc`, `abs` |

Referenced drawings include `am3zzw00008404` for the clutch, `am3zzw00005931` and `am3zzw00013321` for the A26M-R, `am3uuw00005749` for front brake hoses and `am3zzw00008594` and `am3zzw00021083` for the drive system. The brake liner openings and seven-pulley belt geometry are estimates. The detailed transmission fluid reference is illustrative.
