# Steering and washer circuits · v0.3.19

[Open the garage](https://api.mps.powe.pro/garage/) · [Inspection results](../qa/README.md) · [Download the meshes](../dist/Models)

These pictures are direct projections of the exported 3D parts. Most bodywork is hidden so the connections are visible. Select a current view to open the corresponding area in the interactive garage. The service illustrations identify connections and installation order. The bends, clip coordinates and dimensions of the reconstructed fittings are estimates.

## Mazda 3 MPS BK · 2007

[![Coolant reservoir, steering reservoir and washer neck on the BK apron](images/fluids/bk-bottles.jpg)](https://api.mps.powe.pro/garage/#bk-bay)

Follow the bottles from the bulkhead to the bumper. The large coolant bottle sits behind the smaller steering reservoir. The yellow cap in front belongs to the washer filler. The revised model follows the lower, turbocharged illustration on [page 8-17 of the Mazda USA handbook](https://www.mazdausa.com/siteassets/pdf/owners-optimized/2007/mzdspeed3/2007-mazda3-owners-manual.pdf#page=291).

The model now includes the shared mounting point and two contacts at the apron. Five hose paths changed with the reservoirs. The [BK record](../qa/bk-review.md) and [source register](../qa/gen1-manual.sources.tsv) identify drawings 406110902, 406116525 and 681712452. The remote end of the second small vent still needs confirmation. The [fit check](../qa/FIT.md) covers 224 intended contacts and 94 endpoints on 47 routes.

| [Reservoir to pump](https://api.mps.powe.pro/garage/#bk-hydraulics-psFeed) | [Left rack input](https://api.mps.powe.pro/garage/#bk-hydraulics-psPressure) |
| --- | --- |
| [![Suction hose and clips beside the pressure fitting](images/fluids/bk-stud.jpg)](https://api.mps.powe.pro/garage/#bk-hydraulics-psFeed) | [![Two separate pipes at the steering gear](images/fluids/bk-rack.jpg)](https://api.mps.powe.pro/garage/#bk-hydraulics-psPressure) |

The suction elbow carries a hose with a spring clamp at each end. The [pressure line](https://api.mps.powe.pro/garage/#bk-hydraulics-psPressure) starts at the pump with one eye, a hollow bolt and a sealing washer on either side of the eye. At the other end, both pipes meet the steering gear at the vehicle's left. The [return](https://api.mps.powe.pro/garage/#bk-hydraulics-psReturn) passes through the cooler. The lines no longer cross a second time. See drawing 681712452 and the lower L3 WITH TC illustration in 270918167. The exact valve port order still needs confirmation.

The [washer view](https://api.mps.powe.pro/garage/#bk-washer) shows the two motors at the BK bottle. Their full hose and electrical routes remain open.

## Mazda 3 MPS BL · 2013

The selected configuration is a left-hand-drive five-door car without a washer level switch or headlamp washers. Check the equipment on the actual vehicle before using this configuration as a reference. The source is the Mazda AU Mazda3 workshop archive d9e3-1a-22c v17, August 2011 to August 2013.

| [Two outlets on one pump](https://api.mps.powe.pro/garage/#assembly-washPump) | [Front and rear hose routes](https://api.mps.powe.pro/garage/#assembly-washer) |
| --- | --- |
| [![Washer motor, two fluid outlets and two-pin plug](images/fluids/bl-wash.jpg)](https://api.mps.powe.pro/garage/#assembly-washPump) | [![Washer hoses from the front reservoir to the cowl and the liftgate](images/fluids/bl-wash-all.jpg)](https://api.mps.powe.pro/garage/#assembly-washer) |

| Area | Workshop illustration | What to inspect |
| --- | --- | --- |
| Reservoir | [am3zzw00011656](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/esicont/srvc/html/id091900801700.html) | Two bolts, a stud and nut, and a hook at the power steering sub-tank. |
| Reversible motor | [am3uuw00003027](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/esicont/srvc/html/id091900805000.html) and [am3zzw00011341](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/esicont/srvc/html/id091900805100.html) | One grommet, two outlets and a two-pin plug. Motor polarity determines which outlet supplies fluid. |
| Front | [am3zzw00011339–40](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/esicont/srvc/html/id091900802100.html) and [am3uuw00004520](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/esicont/srvc/html/id091900802000.html) | Sections A and B lead to the check valve. C feeds the right jet and D continues to the left jet. |
| Rear | [am3zzw00011334–38](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/esicont/srvc/html/id091900801600.html) and [am3uuw00003285](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/esicont/srvc/html/id091900802200.html) | A follows the right A-pillar, B runs along the headliner and C passes through the liftgate boot. The valve precedes D and the rear jet. |
| Motor wiring | [5866-1A-11H, 0919-2b, page 329](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/esicont/srvc/pdf/elwiring.pdf#page=329) | The white and orange traces follow 0940-01C positions 3C and 3A to 0919-203 A and B respectively. Colours and pin assignment come from the Australian drawing. US applicability is open. |

### BL tank clearance

[Inspect the tank in 3D](https://api.mps.powe.pro/garage/#assembly-washer-tank) · [Compare with the slider locally](compare.html?pair=washer) · [Read the six measurements](../qa/README.md#bl-bottle-and-filler-clearance-in-v0319)

Read across each row. The two exports use the same camera and lighting. In the lower row the red front apron used to cut through the bottle and the neck. The reshaped shoulder, filler bend and folded support now leave space for the moulding.

| v0.3.18 | v0.3.19 |
| --- | --- |
| ![Earlier rounded bottle and filler tube](images/fluids/bl-res-pre.jpg) | [![Stepped shoulder, pump, lower lug and steering sub-tank hook](images/fluids/bl-res.jpg)](https://api.mps.powe.pro/garage/#assembly-washer-tank) |
| ![Apron crossing the earlier neck and tank](images/fluids/bl-seat-pre.jpg) | [![Filler beside the revised flange, with the upper mounting bolt seated](images/fluids/bl-seat.jpg)](https://api.mps.powe.pro/garage/#assembly-washer-tank) |

The tested meshes clear all three adjacent panels. The closest pair for the bottle is the radiator side panel at 2.065 model mm. The closest pair for the neck is the front apron section at 7.766 model mm. The workshop illustration identifies the fixings and hook. It does not specify these gaps. The apron section still intersects the steering and coolant reservoirs.

Isolate the [front circuit](https://api.mps.powe.pro/garage/#assembly-washer-front) to follow the A–B sleeve and the final hose D to a single inlet below the left nozzle. The [rear circuit](https://api.mps.powe.pro/garage/#assembly-washer-rear) has sleeves at A–B and B–C. The lower lug below the motor has no bolt. Clip positions, tape and moving clearances at the liftgate need further review.

The rear edge of the bonnet moved by 53.4 model mm at the centre to expose the jets at the cowl. This adjustment is a visual reconstruction. No factory tolerance is implied.

### Electrohydraulic steering

[![BL electrohydraulic pump, pressure fitting, flexible hoses and loom](images/fluids/bl-pump.jpg)](https://api.mps.powe.pro/garage/#assembly-ps)

[am3uuw00006911](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/esicont/srvc/html/id061400805000.html) identifies the suction hose from the sub-tank (6) and flexible return to the rigid pipe (7). Both belong to the pump group. The pressure union has a hollow bolt and two sealing washers. See [am3uuw00004825 and am3uuw00002630](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/esicont/srvc/html/id0614008070d3.html). The electrical branch connects the fuse box and pump as a bundle. Separate ground and CAN paths remain open.

Trace the [pressure line](https://api.mps.powe.pro/garage/#assembly-psPressure) or [return](https://api.mps.powe.pro/garage/#assembly-psReturn) separately. The [fitting test](../qa/bl-pumps.cjs) isolates the hardware before materials are combined. It checks the motor outlets, plug contacts, sealing washers and nearby solids. The [whole-car scan](../qa/BL.md) checks neighbours separately. The eight washer hose sections are additional to the [62 previously tracked runs](../qa/bl-routes.md). A contact between meshes cannot establish a seal or electrical continuity.

## Mazda 6 MPS GG · 2006

| [Reservoirs and carrier](https://api.mps.powe.pro/garage/#gg-bay) | [Rack and cooler loop](https://api.mps.powe.pro/garage/#gg-hydraulics-psReturn) |
| --- | --- |
| [![GG washer filler, pump-mounted steering reservoir and recovery bottle](images/fluids/gg-bottles.jpg)](https://api.mps.powe.pro/garage/#gg-bay) | [![Steering pressure and return lines with cross-car cooling loop](images/fluids/gg-rack.jpg)](https://api.mps.powe.pro/garage/#gg-hydraulics-psReturn) |

The coolant recovery bottle sits on the fan carrier. Both steering lines meet the vehicle-left end of the rack on this left-hand-drive car. Follow the return around the cooling loop across the front.

| [Pump and level sender](https://api.mps.powe.pro/garage/#gg-washer) | [Nozzle in the cowl](https://api.mps.powe.pro/garage/#gg-washer) |
| --- | --- |
| [![Level sensor in its own seal with a short local lead beside the GG washer pump](images/fluids/gg-level.jpg)](https://api.mps.powe.pro/garage/#gg-washer) | [![Twin recessed outlets in a cowl slot with the feed from below](images/fluids/gg-jet.jpg)](https://api.mps.powe.pro/garage/#gg-washer) |

The [washer view](https://api.mps.powe.pro/garage/#gg-washer) follows the hose from the reservoir past two clips and the cowl joint to both jets. The L3 turbo component index (244098090) distinguishes the motor and level sensor. Drawing 243939631 shows the sensor and seal. The short lead ends at its local plug. The branch location is inferred and the full wiring remains open.

[![Single inlet and two retaining tabs below the GG nozzle body](images/fluids/gg-nozzle.jpg)](https://api.mps.powe.pro/garage/#gg-washer)

Each jet sits in a cowl opening with a lower feed, two tabs and two recessed outlets. See 671920770 and 777662831. A [ray test](../qa/gg-washer.cjs) checks that all four outlet axes reach the glass with the bonnet closed. Real spray angles, pressure and coverage are unverified.

The [GG drawing notes](../qa/gen1-manual.md#gg-fluid-reservoirs) cover 777497464, 776706245 and 776973384 for the washer, 385630767 for the recovery system, and 573170842, 576909530, 576934327 and 578738395 for steering. The [fit check](../qa/FIT.md) covers 407 intended contacts and 202 endpoints on 101 routes. Mounting tab geometry, steering valve detail, operating clearance and pressure switch fit remain open.
