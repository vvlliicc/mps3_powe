# MPS UA Garage

[Open the garage](https://api.mps.powe.pro/garage/) · [What's new](https://api.mps.powe.pro/garage/#updates) · [Manual checks](https://api.mps.powe.pro/garage/#audit) · [Version manifest](https://api.mps.powe.pro/garage/version.json)

Explore a 2013 Mazdaspeed3 / Mazda 3 MPS BL with the 2.3 DISI Turbo and six-speed manual transaxle. Rotate the model, hide parts, follow a circuit or search by part name, OEM number and PCM pin. Use **Model** in the top bar to switch between Mazda 3 BL, Mazda 3 BK and Mazda 6 GG. The check mark shows the active vehicle. **Model → BL settings** opens the paint and intake options. Model selection updates the URL so the same vehicle opens on refresh. Open the version badge to see the date, changes and corresponding GitHub tag.

## Views

| Vehicle | Start here | Scope |
| --- | --- | --- |
| Mazda 3 MPS BL | [BL](https://api.mps.powe.pro/garage/#bl) · [Front](https://api.mps.powe.pro/garage/#front) · [Fender](https://api.mps.powe.pro/garage/#wing) · [Rear](https://api.mps.powe.pro/garage/#back) | Body, cabin, running gear and service views |
| Mazda 3 MPS BK | [Hatchback](https://api.mps.powe.pro/garage/#bk) | Exterior study |
| Mazda 6 MPS GG | [Sedan](https://api.mps.powe.pro/garage/#gg) | Exterior study |

- Explore the [engine bay](https://api.mps.powe.pro/garage/#bay), [turbocharger](https://api.mps.powe.pro/garage/#turbo), [throttle body](https://api.mps.powe.pro/garage/#throttle) and [spark plug](https://api.mps.powe.pro/garage/#plug).
- Move the [crankshaft and pistons](https://api.mps.powe.pro/garage/#pistons) through a revolution. The valve train and timing chains are static.
- Trace the [cooling lines](https://api.mps.powe.pro/garage/#cooling), [heater](https://api.mps.powe.pro/garage/#heater), [A/C](https://api.mps.powe.pro/garage/#ac) and [gearbox connections](https://api.mps.powe.pro/garage/#gearbox).
- Open the [wiring harness](https://api.mps.powe.pro/garage/#wiring) or select a [ground point](https://api.mps.powe.pro/garage/#grounds).

## Evidence and limitations

The BL scene assumes a left-hand-drive five-door US car. Parts, routing and installation points are approximations. Verify year, market, equipment and VIN in a current parts catalog and the applicable workshop manual before ordering parts or servicing a car. An OEM reference identifies a part family. The VIN identifies a vehicle.

| Check | Coverage in the first release |
| --- | --- |
| Mazda ESI | 214 numbered entries across 25 selected drawings. 18 entries map to a larger assembly. Row fingerprints detect changes to the source text. |
| Catalog | 10 US stock numbers for 16 model parts. Each match links a drawing to two catalog listings. Other parts remain unconfirmed. |
| Body | 86 body entries, 12 datum stations and 51 measured lengths tested against the stored values. |
| Service lines | 20 modeled paths and 40 socket contacts. The test checks contact geometry and selected engine bay clearances. |
| Electrical | 83 circuit views, 92 PCM terminals and 16 ground locations. The test checks 324 scene references. Some branches represent a system as a group. |
| Exports | Seven GLB files, validated with Khronos glTF Validator. Mesh coordinates use 100 mm per scene unit and the exported groups apply a scale of 0.1 for meters. |

The electrical reference 5866-1A-11H includes right-hand-drive diagrams. The viewer uses these for labeled circuits and selected PCM colors. Harness lengths, terminal locations and routing on a specific LHD car need separate verification. The engine model illustrates motion. It cannot establish machining dimensions or timing alignment.

## Run and test

Open [index.html](index.html) locally in a WebGL 2 browser or serve the checked-in build. The model renders offline. External documentation and live update checks require a connection.

Use Node.js 24 or newer and npm for development.

```sh
npm ci
npm run verify
npm run models
npm run preview
```

The preview runs at [127.0.0.1:8180/garage/](http://127.0.0.1:8180/garage/). It serves only the page and release metadata. The site stores notes and preferences in browser storage.

- [src/bl](src/bl) contains procedural geometry, wiring, references, drawing data and release notes.
- [src/js](src/js) contains the viewer, search and interaction code.
- [dist/Models](dist/Models) contains the seven 3D exports. [dist/Data](dist/Data) contains the parts, measurements, links, routes and coverage data.
- [check.cjs](check.cjs) tests geometry, wiring references, drawing links and motion. [check-clearance.cjs](check-clearance.cjs) checks service lines against selected bay geometry.
- [check-release.cjs](check-release.cjs) tests English output, startup, release metadata and HTML integrity.

To repeat the original workshop table comparison, provide the Mazda ESI archive for 08/2011–08/2013, edition d9e3-1a-22c v17. This check is separate from CI because it requires the source archive.

```sh
python3 verify-esi.py /path/to/mazdabl-esi.zip --check
```

## Versioning and publication

Use one semantic version for the package, in-app history, Git tag and website. Each tagged build has a matching [version.json](version.json) containing the version, release date, tag and SHA-256 of index.html. The live page checks this small file every three minutes while visible and on returning to the tab. Users decide when to reload. The **Check for updates** button checks immediately.

1. Run `npm run release:prepare -- 0.1.1 YYYY-MM-DD "Release title" "Change one" "Change two"` with the actual version, date and changes.
2. Run `npm run verify` and `npm run models`. Inspect the staged changes. Commit the updated sources, outputs and metadata together.
3. Create the matching annotated tag, for example `git tag -a v0.1.1 -m "Garage v0.1.1"`. Push the branch and that tag together with `git push --atomic origin main v0.1.1`.
4. Serve the tagged index.html and version.json together under /garage/. Revalidate the HTML and disable caching for the manifest. Allow the same-site manifest in the page's connect-src policy. Switch the two files atomically.
5. From the tag, run `npm run check:live` to compare both served files with the build. Roll back by restoring the previous pair. Preserve published tags.

GitHub Actions runs checks on pushes and pull requests. Production deployment uses separate operator access. No deployment credentials are stored here.

## References and credits

The interface adapts [Garage by iprotsiuk and contributors](https://github.com/iprotsiuk/garage). See [credits and license notices](src/THIRD-PARTY.md) for assets and dependencies.

The BL references include the [2013 Mazda owner's manual](https://www.mazdausa.com/siteassets/pdf/owners-optimized/2013/mazdaspeed3/2013-mazda3-owners-manual.pdf), [Mazda Canada specifications](https://filecache.mediaroom.com/mr5mr_mazdaca/177329/download/2013%20MAZDASPEED3%20Specs%2C%20Features.pdf) and a [Mazda ESI mirror](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/index.html). BK and GG use the [Mazda 3 MPS UK brochure](https://autocatalogarchive.com/wp-content/uploads/2023/01/Mazda-3-MPS-2007-UK.pdf#page=11) and [Mazda 6 MPS specifications](https://cdn2.vol.at/2006/08/Mazda6MPS.pdf#page=2).
