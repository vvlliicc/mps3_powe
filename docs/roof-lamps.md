# Roof profiles and headlamps

[Open the garage](https://api.mps.powe.pro/garage/) · [Interactive comparison in a local checkout](compare.html#gg-side) · [Earlier bonnet and bumper changes](front-panels.md)

Each pair uses the same camera, paint and lighting. The pictures are renders of the exported models. Glass and highlights can look different in the browser. On a phone, tap an image to inspect it at full size.

## Mazda 6 MPS · GG

[Side view in the garage](https://api.mps.powe.pro/garage/#gg-side) · [Production photographs](https://www.netcarshow.com/mazda/2006-6_mps/) · [Workshop checks](../qa/gg-review.md)

Look above the rear door. The old roof turned down near the centre pillar. The new roof stays flatter above the rear seats and meets a shorter rear window. The base of the aerial sits nearer the rear edge. The forward edge of the parcel shelf remains on the rear seat partition.

| v0.3.10 | v0.3.12 |
| --- | --- |
| ![GG earlier side](images/stock/gg-side.jpg) | ![GG sedan roof and rear screen](images/roof/gg-side.jpg) |
| ![GG earlier three-quarter](images/stock/gg.jpg) | ![GG recessed lamps and amber side marker](images/roof/gg.jpg) |
| ![GG earlier front](images/stock/gg-front.jpg) | ![GG outer projector and three inboard light units](images/roof/gg-front.jpg) |

## Mazda 3 MPS · BK

[Side view in the garage](https://api.mps.powe.pro/garage/#bk-side) · [Production photographs](https://www.netcarshow.com/mazda/2006-3_mps/) · [Mazda launch material](https://newsroom.mazda.com/en/publicity/release/2006/200606/060606.html) · [Workshop checks](../qa/bk-review.md)

The crest moved forward. The roof now slopes down gradually towards the hatch and its spoiler. Each lamp has a main reflector, a recessed projector and an amber indicator inside the swept cover. The right case has a shallow lower corner to clear the high-pressure A/C pipe.

| v0.3.10 | v0.3.12 |
| --- | --- |
| ![BK earlier side](images/stock/bk-side.jpg) | ![BK revised roof, quarter window and spoiler](images/roof/bk-side.jpg) |
| ![BK earlier three-quarter](images/stock/bk.jpg) | ![BK lamps inside the front wings](images/roof/bk.jpg) |
| ![BK earlier front](images/stock/bk-front.jpg) | ![BK projectors and narrower indicators](images/roof/bk-front.jpg) |

## Mazda 3 MPS · BL

[Side view in the garage](https://api.mps.powe.pro/garage/#side) · [Production photographs](https://www.netcarshow.com/mazda/2013-3_mps/) · [Mazda media gallery](https://news.mazdausa.com/vehicles-2013-mazdapeed3) · [Workshop checks](../qa/esi-review.md)

The windscreen meets the roof farther back. The roof falls more gradually towards a lower spoiler seat. The upper lamp edge dips towards the projector, and only the outer end carries a bright fluted reflector. The mirror shoe and light sensor follow the new windscreen angle.

| v0.3.10 | v0.3.12 |
| --- | --- |
| ![BL earlier side](images/stock/bl-side.jpg) | ![BL new roof, rear quarter and swept lens](images/roof/bl-side.jpg) |
| ![BL earlier three-quarter](images/stock/bl.jpg) | ![BL revised windscreen and lamp housings](images/roof/bl.jpg) |
| ![BL earlier front](images/stock/bl-front.jpg) | ![BL projector, main beam and indicator compartments](images/roof/bl-front.jpg) |

## Headlamps up close

The quarter views below use the same lens and lighting. Follow the bright ring around each projector. The projector sits in the outer section of the GG lamp, between the reflector and indicator on BK, and beneath the curved upper trim on BL.

| [Mazda 6 MPS · GG](https://api.mps.powe.pro/garage/#gg) | [Mazda 3 MPS · BK](https://api.mps.powe.pro/garage/#bk) | [Mazda 3 MPS · BL](https://api.mps.powe.pro/garage/#front) |
| --- | --- | --- |
| ![GG outer projector, indicator and two inner reflectors](images/roof/gg-lamp.jpg) | ![BK reflector, projector and indicator](images/roof/bk-lamp.jpg) | ![BL projector and fluted outer reflector](images/roof/bl-lamp.jpg) |

### What changed since v0.3.11

The old assembly check could miss a reflector cutting through the cover within one part. The [new test](../qa/fit-check.cjs) checks the two sides of the flange separately. Each segment on its outer edge must match the lens. Each segment on its inner edge must meet the housing. A second pass measures the distance from the cover to the nearest interior surface, excluding the flange.

| Lamp | Seated edges per cover | Left, mm | Right, mm | Projector rim visible per side |
| --- | ---: | ---: | ---: | ---: |
| GG | 204 | 0.993 | 0.993 | 96 of 96 rays |
| BK | 204 | 0.731 | 0.731 | 96 of 96 rays |
| BL | 198 | 1.273 | 1.273 | 96 of 96 rays |

These are mesh distances. Mazda's service drawings identify the assemblies but do not specify these internal gaps. The [visibility test](../qa/body-finish.cjs) looks through each cover from the gallery angle. It cannot establish beam alignment or light output.

The revised BL housings clear the bonnet, upper tie bar, radiator side panels, aprons and their reinforcements. [Both lamps](../qa/bl-review.csv) retain contact with the adjacent wing, bumper, HID ballast and wiring branch. This check addresses the closed model only.

## How to read the profile

The front axle is at 0% and the rear axle at 100%. The [profile test](../qa/body-finish.cjs) samples the centre of the roof and the top of the vehicle above the rear axle. On the GG that second point is on the rear glass. The percentages below describe the geometry. The comparison with photographs is approximate because the camera position and focal length vary.

| Model | Crest in v0.3.10 | Crest in v0.3.12 | Drop at rear axle in v0.3.10 | Drop at rear axle in v0.3.12 |
| --- | ---: | ---: | ---: | ---: |
| GG | 66% | 72% | 9.31% of wheelbase | 4.47% |
| BK | 75% | 67% | 1.00% | 2.35% |
| BL | 66% | 62% | 1.48% | 2.92% |

## Fit checks

- The [Gen 1 test](../qa/fit-check.cjs) checks both front lamps on both cars against their bumper seats, bonnets, wings, aprons, upper ducts, radiators, supports and high-pressure A/C lines. In this pose the BK right lamp clears the A/C hose by 3.53 mm. The washer reservoir touches the inner wing only at its mounting ear.
- The [BL roof test](../qa/bl-roof.cjs) samples 47,571 vertices. All six bows meet the two roof rails. The hinges clear the rear glass. The visor pivots clear the windscreen. The mirror and sensor contact the glass separately.
- The [BL liftgate checks](../qa/BL.md) keep the lock, heated rear window and both reversing-light routes clear of the gas springs. The [five-door ESI section 07974](../qa/esi-review.md) gives a 5–7 mm roof joint and a −2 to 0 mm step. Five cuts in the closed model give 6.000–6.007 mm and −1.000 to −0.998 mm respectively.
- The [GG boot check](../qa/gen1-gaps.cjs) samples 18 widths and 18 offsets after moving the rear glass. The widths are 2.813–2.965 mm and the offsets 0.553–0.730 mm.

These are static checks of selected areas. Exact lens moulds, body contours, hinge travel, wiring slack and unmodelled manual items still need verification. See the [open review](../qa/README.md) before using a measurement.
