# BL engine geometry audit

**Partial check.** This covers selected standard-size MZR 2.3 DISI Turbo dimensions in the BL internal view. The BK and GG powertrain views have separate geometry. Nothing here establishes clearances in an installed engine, including an engine with replacement pistons.

## Sources and reproduction

- [Mazda engine workshop book A13, technical data](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/esicont/engine/A13/html/id015000800100.html) provides the metric intervals. This book also covers 2.0 DISI engines. The source test selects the applicable 2.3 Turbo columns and standard sizes. It excludes service maxima and oversizes.
- [Mazda Canada, 2013 Mazdaspeed3, page 5](https://filecache.mediaroom.com/mr5mr_mazdaca/177329/download/2013%20MAZDASPEED3%20Specs,%20Features.pdf#page=5) gives the nominal 87.5 mm bore and 94.0 mm stroke.

Run these commands from the repository root. The Python check uses only the standard library and a local Mazda3 08/2011–08/2013 ESI v17 ZIP. The geometry test runs separately without that file.

```sh
python3 qa/engine-source.py /path/to/mazdabl-esi.zip
node qa/engine-check.cjs --values
```

The source check compares 29 reference intervals from 23 rows to the test constants. The geometry check reads vertices used by the indexed triangles after the geometry builder merges its surfaces. It converts scene units to millimetres. A numerical allowance of 0.0001 mm handles Float32 rounding. This allowance says nothing about real manufacturing precision.

## Measured model values

The values below are rounded in mm. Oil, pin and piston fits are diametral differences. Groove clearance is axial. Ring gaps are chords at the installed outer edge.

| Scope | Feature | Result |
| --- | --- | --- |
| Four throws | Crank radius and travel | 47.0 and 94.0 |
| Five main journals | Diameter, upper and lower shell thickness, oil clearance | 51.990, 2.510, 0.028 |
| Four crankpins | Diameter, both shell thicknesses, oil clearance | 51.990, 1.507, 0.039 |
| Four connecting rods | Centre spacing and total big-end side clearance between cheeks | 150.700 and 0.250 |
| Four wrist pins and eight piston bosses | Pin diameter, boss bore and fit | 22.498, 22.506, 0.008 |
| Four rod small ends | Bore and pin fit | 22.515 and 0.017 |
| Four bores and skirts | Bore, skirt and measured diametral difference | 87.500, 87.465, 0.035 |
| All ring packs | Top, second and oil pack groove clearance | 0.060, 0.050, 0.040 |
| All split rings | Top, second and each oil rail gap | 0.190, 0.390, 0.270 |
| Two camshafts | Ten journal diameters | 24.970 |
| Eight intake and eight exhaust valves | Overall length from head face to stem tip | 103.390 intake, 104.650 exhaust |
| Sixteen valves and tappets | Intake stem, exhaust stem and tappet diameter | 5.978, 5.972, 30.975 |

The valve test recovers each stem axis from the centres of its two end planes. It projects the head and stem triangles onto that axis to measure length. All eight intake valves fall within 102.99–103.79 mm and all eight exhaust valves within 104.25–105.05 mm. The check also compares the centre lines of the five journals on each camshaft.

The spring and tappet meshes also have disjoint projections on each valve axis. Across 16 springs, the projected wire envelope spans 37.9003–37.9009 mm. The mesh separation from the tappet is 2.216–2.688 mm. This is a static separation check. The model does not reproduce the spring seats, retainer or load condition required for the workshop installation-height test. These spans are outside the 29 reference intervals above.

The motion check applies the viewer's pivot transforms to measured centres at one-degree steps from 0 through 360 degrees. It checks rod, crankpin, piston and wrist-pin alignment and travel. For bearing and pin fits it also compares the smallest inscribed polygon radius to the rotating shaft's outer radius. This catches a coarse bore mesh whose vertices appear to clear the shaft while its flat faces can cut into it.

## Static geometry checks

Both machined rims of each bore are measured. The test checks alignment to the wrist-pin centre plane, ring travel between the ends of the bore and the radial clearance to each flat of the bore polygon. The smallest radial margin for the skirt is 0.0163 mm in the mesh. The bore now includes the azimuth of every ring vertex. Every vertex in the ring groups is checked against every polygon edge at both bore ends. Maximum outward projection rounded to six decimals is 0.000000 mm for all four cylinders. The regression rejects outward projection beyond 0.0001 mm. The difference between a polygon and a circle no longer adds to that threshold.

**Cam sprockets and intercooler shroud.** The earlier overlap is resolved in the static model. For triangles whose horizontal bounding rectangles overlap, the minimum vertical separation is at least 7.350 mm on both cam assemblies and 1.292 mm at the timing chain. The test checks for positive separation in the displayed pose. These values cannot establish a Mazda service limit or running clearance.

## Remaining checks

These measurements cannot establish bore taper, ovality, skirt profile at Mazda's gauge height, heat expansion or clearance under load. The side clearance test samples the cheek and rod faces, without checking every fillet against its mating surface. Shell dimensions do not certify housing geometry or bearing crush.

Valve guides, seats, lobe profiles, lash, spring installation heights, tappet bores, cam timing and piston-to-valve clearance remain outside this check. Treat these shapes as illustrative. Other open items include fastener lengths, runout, crankshaft end play, ring side profiles and full contact checks across all moving surfaces. Neither a source match nor a geometry test grants service approval.
