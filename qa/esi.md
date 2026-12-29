# BL workshop article review queue

**Open for manual review.** This comparison checks [the BL service index](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/index.html) against [the numbered figure map](../src/bl/verified.json). An article without a numbered match can already have model geometry, a section link, a separate body datum or an engineering test. One mapped figure does not close the rest of its chapter.

Of 4,595 service articles, this selection covers **230 candidates**. The 25 mapped figures belong to 21 distinct articles. **209 articles have no numbered figure match**, including 132 installation, layout or replacement candidates and 77 other review items. Those counts describe articles, never unique parts.

The scope includes 170 titles naming the turbo variant, 7 additional A26M-R articles and 53 selected common articles. Explicit diesel gearbox variants, turbo exclusions and right-hand-drive-only articles were excluded. The title filter also set aside 165 diagnostic, precaution and tool entries. Confirm LHD, five-door body, electronics and installed options in each shared article. The A13 engine book is [audited separately](ENGINE.md).

## Start with these figures

Each image identifier was resolved in the named article and checked against the local archive. These are review targets. A figure can show only a single fitting or operation. Multi-variant chapters require additional review.

| Section | Review target | Service article | Figure |
| --- | --- | --- | --- |
| 01-12 | Pump and seal | `id011209800700` | `am6xuw00002303` |
| 01-13 | Vacuum branches | `id0113d7800300` | `am3uuw00005758` |
| 01-13 | Boost path | `id0113d7801600` | `am3uuw00008464` |
| 01-14 | Fuel path | `id0114d9800200` | `am3zzw00012071` |
| 01-14 | Injectors and rail | `id0114d9800600` | `am3zzw00016446` |
| 01-14 | Tank pump | `id0114d9800900` | `am3uuw00005778` |
| 01-14 | High-pressure pump detail | `id0114d9801400` | `am3uuw00005787` |
| 01-14 | Tank fittings and lines | `id0114d9801600` | `am3zzw00012203` |
| 01-14 | Fuel coupler | `id0114d9801700` | `am3uuw00005845` |
| 01-16 | Vapour routes | `id0116f3800200` | `am3zzw00008316` |
| 01-16 | Crankcase vent | `id0116f3819800` | `am3zzw00012149` |
| 04-11 | Front flexible brake line | `id0411001903p3` | `am3uuw00005749` |
| 04-11 | LHD booster vacuum branch | `id0411008016p3` | `am3zzw00010584` |
| 05-10 | Clutch stack | `id0510008003c4` | `am3zzw00008404` |
| 05-10 | Clutch layout, A26M-R | `id051000800400` | `am3zzw00007331` |
| 05-10 | LHD pedal | `id051000801200` | `am3zzw00006225` |
| 05-15 | A26M-R ports and switches | `id0515l1800500` | `am3zzw00005931` |
| 05-15 | Neutral signal | `id0515l1800700` | `am3zzw00008744` |
| 05-15 | Reverse signal | `id0515l1800800` | `am3zzw00008745` |
| 05-16 | A26M-R selector layout | `id051600800100` | `am3zzw00005937` |
| 05-16 | A26M-R cable ends | `id051600800200` | `am3zzw00005940` |
| 07-11 | LHD cabin unit | `id071100800200` | `am3zzw00010959` |
| 07-11 | Expansion valve fittings | `id071100800400` | `am3zzw00010964` |
| 07-11 | Compressor on the shared 2.5 / 2.3 Turbo plate | `id071100801000` | `am3zzw00010965` |
| 09-10 | Front fascia attachment | `id091000800300` | `am3uuw00003619` |
| 09-10 | Hatchback rear fascia | `id091000800700` | `am3uuw00003903` |
| 09-10 | Front wing attachment | `id091000801000` | `am3uuw00003909` |
| 09-18 | Hatchback lamp attachment | `id091800801000` | `am3uuw00007120` |
| 09-21 | Main fuse connection | `id092100801500` | `am3uuw00002596` |

## Unmatched article IDs by chapter

The first ID column prioritizes fitting, location, replacement, routing and body dimension articles. The other column includes inspections, measurements and supporting material. Use the article ID under `esicont/srvc/html/` with the `.html` extension. A dagger marks selected common articles whose title alone cannot establish applicability.

| Chapter | Open | Installation and layout | Other review |
| --- | ---: | --- | --- |
| 01-10 Engine and timing | 15 | `id0110d9800400` `id0110d9800500` `id0110d9800800` `id0110d9800900` `id0110d9801100` `id0110d9801300` `id0110d9801600` | `id0110d9800300` `id0110d9800600` `id0110d9801200` `id0110d9801400` `id0110d9801500` `id0110d9801700` `id0110d9803300` `id0110d9803400` |
| 01-11 Oil circuit | 6 | `id011106800200` `id011106800400` `id011106800600` `id011106800700` | `id011106800300` `id011106800500` |
| 01-12 Cooling | 12 | `id011209800600` `id011209800700` `id011209801000` `id011209801200` `id011209801600` `id011209802100` | `id011209050100` `id011209800300` `id011209800400` `id011209800500` `id011209801300` `id011209801500` |
| 01-13 Air and boost | 14 | `id0113d7800200` `id0113d7800300` `id0113d7801400` `id0113d7801600` | `id0113d7800500` `id0113d7800600` `id0113d7800700` `id0113d7800800` `id0113d7800900` `id0113d7801000` `id0113d7801100` `id0113d7801200` `id0113d7801500` `id0113d7802600` |
| 01-14 Fuel | 16 | `id0114d9800200` `id0114d9800600` `id0114d9800900` `id0114d9801000` `id0114d9801200` `id0114d9801400` `id0114d9801600` `id0114d9801700` `id0114d9803000` | `id0114d9800500` `id0114d9800700` `id0114d9801100` `id0114d9801300` `id0114d9801500` `id0114d9803200` `id0114d9815300` |
| 01-15 Exhaust | 1 | — | `id0115d5800100` |
| 01-16 Vents and emissions | 18 | `id0116f3096400` `id0116f3099700` `id0116f3800200` `id0116f3801000` `id0116f3804300` `id0116f3804600` `id0116f3805500` `id0116f3810000` `id0116f3819800` `id0116f3832300` | `id0116f3093700` `id0116f3736400` `id0116f3800400` `id0116f3800500` `id0116f3800900` `id0116f3801100` `id0116f3801400` `id0116f3804500` |
| 01-17 Charging | 7 | `id011709800200` `id011709800400` `id011709800500` `id011709800800` | `id011709800300` `id011709800600` `id011709800700` |
| 01-18 Ignition | 4 | `id011806800200` `id011806800400` | `id011806800300` `id011806800500` |
| 01-19 Starting | 4 | `id011910104500` `id011910800200` | `id011910104200` `id011910800300` |
| 01-20 Cruise | 1 | — | `id0120e2800100` |
| 01-40 Engine controls | 33 | `id0140e5800300` `id0140e5800400` `id0140e5800600` `id0140e5801000` `id0140e5801200` `id0140e5801500` `id0140e5801900` `id0140e5802400` `id0140e5802900` `id0140e5804000` `id0140e5805100` `id0140e5805500` `id0140e5805600` `id0140e5877800` `id0140e5899700` | `id0140e5800500` `id0140e5800700` `id0140e5800800` `id0140e5800900` `id0140e5801300` `id0140e5801400` `id0140e5801600` `id0140e5802000` `id0140e5802200` `id0140e5802300` `id0140e5802500` `id0140e5802600` `id0140e5802700` `id0140e5802800` `id0140e5803200` `id0140e5899600` `id0140e5900200` `id0140e5992000` |
| 01-50 Engine specifications | 1 | — | `id0150d7800100` |
| 02-13 Front suspension | 2 | `id0213008004d8` `id0213008010e1` | — |
| 03-13 Drive shafts | 5 | `id031300800100`† `id0313008009l1` `id0313008010k7` `id0313008011k7` `id031300801900`† | — |
| 04-11 Hydraulic brakes | 9 | `id0411001903p3` `id041100800100`† `id0411008007p3` `id0411008009p3` `id0411008010p3` `id0411008013p3` `id0411008016p3` `id0411008037p3` | `id0411008015q8` |
| 04-12 Parking brake | 1 | `id0412008017f4` | — |
| 04-15 Stability control | 4 | `id041500800100`† `id041500800300`† `id041500801000`† `id041500802100`† | — |
| 05-10 Clutch | 8 | `id0510008003c4` `id051000800400`† `id051000801200`† | `id0510008001c4` `id0510008002c4` `id0510008008c4` `id0510008009c4` `id0510008010c4` |
| 05-15 Transaxle | 7 | `id0515l1800100` `id0515l1800200` `id0515l1800300` `id0515l1800500` `id0515l1800700` `id0515l1800800` | `id0515l1800000` |
| 05-16 Gear selection | 2 | `id051600800100`† `id051600800200`† | — |
| 06-14 Steering | 2 | `id0614008009d3`† `id061400805000`† | — |
| 07-11 Heating and A/C | 8 | `id071100360100`† `id071100800200`† `id071100800400`† `id071100800900`† `id071100801000`† `id071100801200`† `id071100801400`† `id071100801800`† | — |
| 09-10 Exterior panels | 9 | `id091000407200`† `id091000800300`† `id091000800400`† `id091000800600`† `id091000800700`† `id091000800800`† `id091000800900`† `id091000801000`† `id091000888900`† | — |
| 09-11 Doors and liftgate | 3 | `id091100520000`† `id091100521200`† `id091100521300`† | — |
| 09-18 Lamps | 4 | `id091800800100`† `id091800800700`† `id091800801000`† `id091800802100`† | — |
| 09-19 Washer lines | 2 | `id091900801600`† `id091900802100`† | — |
| 09-21 Power distribution | 2 | `id0921004186a2`† `id092100801500`† | — |
| 09-80 Body datums | 9 | `id098010990000`† `id098010990100`† `id098010990200`† `id098010990400`† `id098010990500`† `id098010990600`† `id098010990700`† `id098010990800`† | `id098007739700`† |

## Wiring checks outside the numbered figure map

These are selected PDF bookmark ranges in the BL ESI wiring book. Numbers are one-based file pages, not the printed sheet numbers. The ranges point reviewers to supply, connector and earth diagrams. They cannot confirm that harness routing or pin assignments match a particular LHD vehicle.

| Bookmark | Scope | PDF pages |
| --- | --- | ---: |
| 00F | Fuse locations | 29–36 |
| 00C | Connector families | 37–48 |
| 00G | Earth connections | 49–74 |
| 00D | Diagnostic plug | 75–80 |
| 0112-1 | Fans | 81–82 |
| 0114-4 | Turbo fuel supply | 85–86 |
| 0117-1 | Charging | 87–88 |
| 0119-2 | Manual starter interlock | 95–98 |
| 0140-7 | Turbo engine management | 141–158 |
| 0415 | Stability control | 183–186 |
| 0614 | Steering pump | 205–206 |
| 0740-3 | Compressor control | 221–222 |
| 0918-1 | Headlamps | 287–294 |
| 0918-6 | Reverse lamps | 305–308 |
| 0918-7 | Stop lamps | 309–310 |
| 0940 | Body module | 405–408 |

Regenerate using [esi.py](esi.py) and the same local ZIP as [the coverage check](COVERAGE.md). No manual images are stored here.
