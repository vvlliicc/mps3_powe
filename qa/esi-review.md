# BL service evidence and panel fit

**Review remains open.** This pass covers the 209 articles without a numbered drawing in the original 25-figure BL index. The target is a left-hand-drive European five-door Mazda3 MPS with the 2.3 DISI Turbo and A26M-R. The source is [Mazda3 ESI d9e3-1a-22c v17](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/index.html), service HTML under `esicont/srvc/html/`. Vehicle options, as-built equipment and VIN fit remain unconfirmed.

## Article and drawing results

[The article ledger](esi-articles.csv) records all 209 source IDs, hashes, short descriptions and 623 article/image pairs. Each referenced PNG was present in the archive. The article SHA-256 and sorted image-set SHA-256 detect revisions to either the text or the drawings. The 78 HTML tables with a first numbered entry of 1 break down into 61 relevant legends, 12 other variant tables, one second-market five-door material table and four diagnostic or measurement tables. These counts describe the baseline. [The current app queue](esi.md) shrinks as links enter the app.

[The row ledger](esi-rows.csv) identifies 450 positions across 60 articles and 62 figures. The clutch pedal and clutch pack illustrations share one legend. In the other 149 articles there was no corresponding numbered parts table. Their context IDs are search hints only. Unnumbered callouts, attachment drawings, service instructions and wiring diagrams still need individual checks.

| Position status | Service figures | 5HB European materials | Total |
| --- | ---: | ---: | ---: |
| Direct model identity | 260 | 86 | 346 |
| Related assembly only | 99 | 0 | 99 |
| Unlinked in this sample | 0 | 0 | 0 |
| Variant excluded | 5 | 0 | 5 |
| Total | 364 | 86 | 450 |

The [rear brake supplement](esi-rear-brakes.csv) covers four further figures, separate from the 450 positions above. Of the 27 callouts, 11 identify model groups directly and 16 are represented within an assembly. Two identify the same parking brake cable as the lever illustration. The check reads the 280 mm version of the rear hose drawing (am3zzw00007511) and shared pad, mounting and caliper figures am3zzw00007512, am3uuw00003135 and am3uuw00003136.

The [brake review](bl-review.md) adds 19 assembly matches. The two front calipers include the retaining spring, guide caps and bolts in am3uuw00005750 (2–4) and am3uuw00005751 (2–4), plus the guide boot, support bolts and carrier in am3uuw00005751 (7–9). Each caliper includes the bleeder, cap, piston, dust boot and hydraulic seal in am3uuw00005672 (1–5). The LHD master cylinder group includes both sets of nuts, the shield, its bracket and the fluid level plug in am3uuw00005754 (1–3 and 6–7). Repeated callouts count once per illustration, even when two illustrations refer to the same component. No new individually selectable IDs are claimed.

The earlier BL review added three direct identities and eleven grouped positions to the original row mapping. The LH shaft retaining clip is position 9 of am3uuw00008416. Position 10 now identifies the intermediate shaft clip. Battery clamp 5 in am3zzw00012318 shares its model with the battery. PCM set bolts at 7 are an equipment alternative. Purge hoses No. 2 and No. 3 are individual model groups at positions 3 and 6 of am3zzw00012147. The canister line, mirror repeaters, combination lights and front map light have only assembly-level matches. The stabilizer bushings and brackets share the anti-roll bar assembly. Each front pad view points to the caliper assembly. The suction and return hoses use the pump and return-line groups. The master-cylinder tube pair, steering line pair and ignition coil connectors now point to the corresponding line or lead groups. Individual geometry and mounting details remain open.

A direct match identifies a named model object with indexed triangles. It leaves location, routing, contact, material and function open unless separately measured. A group identifies a likely host. An open row can represent a missing part or a detail that cannot be distinguished inside an assembly. The body table independently matches the steel flags and nominal thickness fields of all 93 layers in [the sheet schedule](../src/bl/sheetmetal.json). Physical thickness was not measured. Figure positions are local to each illustration. They cannot be used as orderable part numbers.

The review compares common figure, number, source-label digest, IDs and group flag against [the app](../src/bl/verified.json). The first four integrated illustrations account for **31 overlapping positions**. Count each position once, even when a component occurs in several views. The 16-character digest uses the app convention for service rows. A sheet digest covers the source cells of all layers of that position.

## The 124 positions added in v0.3.6

Use `#review-new` to browse all 39 affected figures. The [position key list](../src/bl/esi-targets.json) stores the original article ID and label digest. Every entry is reconciled with the archive before attaching its model IDs. Of the 124 former gaps, 122 now lead to named groups and two identify larger assemblies. The rotor and stator assemblies occupy positions 1 and 2 of am3uuw00006094. The [drive end](../index.html#assembly-genBLRotor) shows 3–6, and the [stator side](../index.html#assembly-genBLStator) shows 7–11. A separate control opens the complete generator from either record. The pulley at 3 remains a separate selection. The [electrical geometry check](electric-positions.cjs) projects every stator triangle into the bearing plane and compares its nearest radius with the largest rotor radius. The two envelopes in this model have at least 1.961 mm of radial separation. This is a geometric bound. The source drawing supplies no running clearance for that comparison. The geometry adds 119 selectable groups in total. In v0.3.7 the [inspection test](bl-position-links.cjs) resolves 130 group targets across the 124 rows. It also checks that each selected part belongs to its inspection view.

- [Powertrain, controls and fittings](esi-detail.cjs) checks host contact, the three equalizer branches and prohibited wire crossings. [Measurements and limitations](bl-review.md) distinguish fitted model values from service limits.
- [Starting and charging](electric-positions.cjs) checks the starter, generator, PCM mounting and power leads.
- [Body and lamps](body-positions.cjs) checks 39 positions, including separate door and fascia supports. Lighting options and brackets need VIN-specific evidence.

## Priorities and gaps

Of the original 29 priority figures, 12 had numbered legends. They cover 71 positions including the shared clutch legend. Of these 64 have direct matches, six have only a host and one is a stop-start variant. In the clutch location index the pedal drawing contains positions 1–4. The A26M-R drawing begins at position 5. For the LHD pedal, shifter and cabin filter, the applicable legend appears after a later illustration.

| Figure | Position and remaining inspection |
| --- | --- |
| `am6xuw00002303` | 3, water pump seal compression |
| `am3zzw00016446` | 3, injector retainer orientation and preload |
| `am3zzw00012149` | 2 and 3, separator seal profile and keeper fit |
| `am3zzw00006225` | 3, interlock connector pinout |
| `am3zzw00005940` | 1 and 2, cable retainer engagement and grommet compression |
| `am3zzw00010584` | Vacuum hose path and clamp location on the LHD brake servo |
| `am3zzw00010964` | Expansion valve seals and insulation |
| `am3zzw00010965` | Compressor ports, seals and connector seating |
| `am3zzw00008744` and `am3zzw00008745` | Switch seals, connector fit and independent circuit tracing |

The last four rows are unnumbered features outside the 71 numbered positions. Other open areas include parking brake travel, internal caliper passages, individual vapour hoses, filter media dimensions, washer lines, charging and starter internals. The selector cables reverse their numbering between the shift-control and transaxle installation sheets. The cable identities were kept distinct. The tank pipe shield is optional.

## BL exterior sections

The bonnet, doors and liftgate adjustment references are additional pages linked from the baseline articles. Data checks cover all 18 published intervals on four diagrams. [The geometry test](esi-gaps.cjs) samples 1,952 projected readings for all 18 intervals by cutting indexed painted triangles at fixed planes. Door readings use longitudinal spacing and outward step at six heights on each side. Bonnet readings use the front vertical step, side spacing and height difference. The liftgate test covers the roof edge, the upper and lower side joints, and the lower opening above the bumper. It resolves the oblique B–B opening and side offsets against local tangents on the painted quarter and bumper. Station choices are estimates from the schematics. They cannot certify a full seam, edge roll, hinge sweep or moving clearance. The door sketch uses a saloon outline in the shared door adjustment article.

| Service article | Figure and callout | Source interval in mm | Sample range in mm |
| --- | --- | ---: | ---: |
| `id091100521100` | `am3uuw00007964` a, c, e | 2.5 to 4.5 | 3.435 to 3.513 |
| `id091100521100` | `am3uuw00007964` b, d, f | −1 to 1 | −0.279 to 0.226 |
| `id091000407300` | `am3zzw00011661` a | 3 to 6 | 4.390 to 4.401 |
| `id091000407300` | `am3zzw00011661` b | 1.9 to 5.1 | 3.699 to 4.709 |
| `id091000407300` | `am3zzw00011661` c | 2.5 to 4.9 | 3.698 to 3.724 |
| `id091000407300` | `am3zzw00011660` a | −2.8 to 0.8 | −1.185 to 0.000 |
| `id091000407300` | `am3zzw00011660` b | −1.2 to 1.2 | −0.009 to 0.001 |
| `id091100521400` | `am3uuw00007974` a | 5 to 7 | 6.000 to 6.007 |
| `id091100521400` | `am3uuw00007974` b | −2 to 0 | −1.000 to −0.998 |
| `id091100521400` | `am3uuw00007974` c | 3 to 6 | 4.685 to 4.952 |
| `id091100521400` | `am3uuw00007974` d | −1.4 to 1.6 | −0.084 to −0.055 |
| `id091100521400` | `am3uuw00007974` e | 2.5 to 6.5 | 4.144 to 4.364 |
| `id091100521400` | `am3uuw00007974` f | −0.9 to 3 | −0.053 to 0.023 |
| `id091100521400` | `am3uuw00007974` g | 4 to 8 | 5.999 to 6.001 |

The liftgate surfaces now end at their shut lines. The glass ends inside a new metal return. Seal compression and panel movement remain untested. The test also rejects reversed projected triangles on both main rear quarter surfaces.

## A26M-R clutch

[The static clutch check](esi-clutch.cjs) measures the indexed surfaces around the pilot bearing axis. After correction of a 1.25 mm overlap at the spring tips, the three static contacts between the flywheel, disc, pressure plate and release bearing have zero axial separation within Float32 precision. Contact is the chosen display pose. Pedal travel, bearing preload, loaded deformation and finger wear are open.

| Service article | Static comparison | Model | Source criterion |
| --- | --- | ---: | ---: |
| `id0510008009c4` | Remaining lining at 12 rivets, both faces | 0.700 mm | ≥ 0.3 mm |
| `id0510008009c4` | Axial spread on the two disc faces, 48 angular stations | 0 mm | Runout ≤ 0.7 mm |
| `id0510008008c4` | Contact annulus, 48 stations | 0 mm | Flatness ≤ 0.3 mm |
| `id0510008008c4` | Height spread across 18 spring fingers | 0 mm | ≤ 1.0 mm |

These values come from flat synthetic surfaces. A physical runout test requires rotating hardware, fixturing and a gauge. For the separate pilot bearing recess check see [BL geometry](BL.md).

## Reproduction

Install the repository's Node dependencies and PyMuPDF in the Python environment. From the repository root run

```sh
python3 -B qa/esi-review.py /path/to/mazdabl-esi.zip --check
node qa/esi-gaps.cjs
node qa/esi-clutch.cjs
```

The Python check rebuilds scene IDs in memory and compares four CSV files. [The standards ledger](esi-standards.csv) lists 53 additional reference values or designations from selected inspection and specification articles. Each value and unit was located in the indicated article or articles. A successful source check does not measure a working vehicle, certify an assembly torque, or verify a dynamic operating limit. For the separate internal-engine tests see [the A13 review](ENGINE.md). Regenerate the CSV files by omitting `--check` only after investigating differences.
