# Factory references and front panel changes

[Open the comparison slider locally](compare.html?pair=previous) · [Technical review](../qa/README.md) · [Garage](../index.html)

The photographs linked below show production MPS cars. Each pair of images on this page is a render of the exported GLB files with the same camera, lighting and paint for both versions. The studio renderer uses the model triangles. Reflections and glass differ from the WebGL viewer. The side camera uses a long focal length to reduce perspective distortion. The photos and the models have different camera positions, so compare landmarks relative to the wheel centres.

## Mazda 3 MPS · BK

[Launch photographs](https://www.netcarshow.com/mazda/2006-3_mps/) · [Mazda Austria release](https://www.ots.at/presseaussendung/OTS_20061002_OTS0133/mazda3-mps-stilvolles-temperamentbuendel) · [2007 Mazdaspeed3, p. 5](https://news.mazdausa.com/download/2007-MAZDASPEED3.pdf#page=5)

Follow the two press lines from the grille towards the windscreen. Mazda describes a 20 mm central bonnet rise and an intercooler supplied through the upper grille. The revised mesh carries the closed bonnet farther over the lamps and changes the outline of the lower intake. The photographs show the European launch car. The US workshop reference covers the 2007 five-door.

| v0.3.9 | v0.3.10 |
| --- | --- |
| ![BK three-quarter previous](images/stock/bk-039.jpg) | ![BK three-quarter updated](images/stock/bk.jpg) |
| ![BK front previous](images/stock/bk-front-039.jpg) | ![BK front updated](images/stock/bk-front.jpg) |
| ![BK profile previous](images/stock/bk-side-039.jpg) | ![BK profile updated](images/stock/bk-side.jpg) |

## Mazda 3 MPS · BL

[2013 photographs](https://www.netcarshow.com/mazda/2013-3_mps/) · [2013 Mazda media page](https://news.mazdausa.com/vehicles-2013-mazdapeed3) · [Mazdaspeed3 exterior description, 2012](https://news.mazdausa.com/download/2012-MAZDASPEED3-Overview.pdf)

Look along the top edge of the headlamp and follow the reflection towards the arch. Both wings now have a smoother transition around the lens. The scoop has a lower lip. The air guide and mounting screws sit behind the fascia. The 2012 US release documents the shared BL features. Use the 2013 photographs to check the later trim.

| v0.3.9 | v0.3.10 |
| --- | --- |
| ![BL three-quarter previous](images/stock/bl-039.jpg) | ![BL three-quarter updated](images/stock/bl.jpg) |
| ![BL front previous](images/stock/bl-front-039.jpg) | ![BL front updated](images/stock/bl-front.jpg) |
| ![BL profile previous](images/stock/bl-side-039.jpg) | ![BL profile updated](images/stock/bl-side.jpg) |

## Mazda 6 MPS · GG

[Launch photographs](https://www.netcarshow.com/mazda/2006-6_mps/) · [Mazda6 MPS launch information, 2006](https://rx8nl.com/mwf/attach/97/5097/persbericht_MPS2006.pdf)

The launch material compares the bonnet with the standard Mazda6 and gives a 40 mm increase. The model uses that figure as a guide for the raised central area. Check the long creases leading to the A-pillars, the painted bridge below the lower intake, the round fog lights and the twin washer jets under each headlamp.

| v0.3.9 | v0.3.10 |
| --- | --- |
| ![GG three-quarter previous](images/stock/gg-039.jpg) | ![GG three-quarter updated](images/stock/gg.jpg) |
| ![GG front previous](images/stock/gg-front-039.jpg) | ![GG front updated](images/stock/gg-front.jpg) |
| ![GG profile previous](images/stock/gg-side-039.jpg) | ![GG profile updated](images/stock/gg-side.jpg) |

## Measurements

The [profile test](../qa/body-finish.cjs) measures the rearmost point of each headlamp group ahead of the front axle, divided by wheelbase. The photo readings are estimates. The permitted difference of one percentage point is a visual regression threshold in this project.

| Model | Side photograph, approximate | Mesh | Maximum bonnet span in the model |
| --- | ---: | ---: | ---: |
| BK | 14.3% | 14.42% | 1,492.8 mm |
| BL | 7% | 7.49% | 1,428.6 mm |
| GG | 15% | 14.47% | 1,492.7 mm |

The [Gen 1 cuts](../qa/gen1-gaps.cjs) and [BL cuts](../qa/esi-gaps.cjs) intersect the final painted triangles at 2.5 mm intervals over selected sections. All values below are in mm. Section locations are estimated from the workshop drawings. Decimal places describe the calculation.

| Workshop drawing | Joint | Sample count | Measured range | Workshop interval |
| --- | --- | ---: | ---: | ---: |
| [BK 903173003 D–D](../qa/bk-review.md) | Bonnet to wing | 482 | 3.798–3.804 | 2.5–4.5 |
| [BL 11661 a](../qa/esi-review.md) | Bonnet to bumper | 217 | 4.390–4.401 | 3–6 |
| BL 11661 b | Bonnet to wing near lamp | 242 | 3.699–4.709 | 1.9–5.1 |
| BL 11661 c | Bonnet to wing farther back | 562 | 3.698–3.724 | 2.5–4.9 |
| [GG 681105762 A–A](../qa/gg-review.md) | Bonnet to wing | 562 | 3.498–3.505 | 2.5–4.5 |

All 2,065 selected gaps and 804 additional BL height differences fall inside the referenced intervals. The GG bonnet height sections, full panel outlines, market-specific equipment and operating clearances still require independent verification. These checks cannot certify body repair dimensions.
