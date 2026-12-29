# Manual coverage

**Manual sign-off remains open for all three cars.** The [machine-readable report](coverage.json) matches every group exported to [Parts.json](../dist/Data/Parts.json) against source indexes. A link identifies where to investigate a group. It cannot establish which parts are present in that group, how they connect, or whether they meet a tolerance.

## What the inventory counts

| Car | Source | Unique entries | Important limits |
| --- | --- | ---: | --- |
| BK | [2007 US Mazdaspeed3](https://charm.li/Mazda/2007/Mazdaspeed3%20L4-2.3L%20Turbo/Repair%20and%20Diagnosis/) | 2,899 index links | 673 navigation folders excluded. A link can lead to another index. |
| GG | [2006 US Mazdaspeed6](https://charm.li/Mazda/2006/Mazdaspeed6%20L4-2.3L%20Turbo/Repair%20and%20Diagnosis/) | 3,023 index links | 751 navigation folders excluded. Check transmission, driven axles and body variant for each drawing. |
| BL | [Mazda AU ESI, August 2011 to August 2013](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/index.html) | 4,888 HTML articles and 411 wiring PDF pages | Multiple engines and markets. The same filename can refer to different books. A page link cannot confirm steering side or connector pinout. |

The BK and GG inventory keeps encoded path segments intact. A configured subpage matches its unique ancestor link in the supplied index. The script records that relationship as `descendant` and counts the ancestor once. Repeated subject names, alternate paths to the same procedure and multi-part drawings make these unsuitable denominators for a percentage of completed parts. US indexes include diagnostics, bulletins and other configurations. The count excludes unrelated interface links and includes no recursive guesses about unopened subpages.

For BL the script reads every article title and checks the complete list of article paths against the archive. It removes 17 repeated index links and preserves 84 additional paths that would be lost by matching filenames alone. It tracks direct links and drawing links, deduplicated per group and article. It counts PDF pages using the active page tree. References to other sites and brochures remain outside this measure. Some BL groups include alternative configurations and reference geometry.

## Review queue

Use [the BL article queue](esi.md) to identify service articles without a numbered figure in the current map. It separates turbo and A26M-R records from shared candidates. The figure list identifies high-priority connections, body panels and wiring book sections. This narrower comparison has a different scope from the link inventory in `coverage.json`.

- `bySystem` lists the IDs without a corresponding workshop reference. `configuredWithoutGroups` lists model-specific sections that currently serve only as reading material. `modelRowNumbers` records claims from the model. It does not count individual components or independently authenticate those claims.
- BK and GG have 81 and 93 entries under Specifications respectively. Both have 39 index paths containing a clearance, backlash or runout term. GG includes A26M-R material as well as A26MX-R transfer case data. Confirm the actual gearbox and the illustration before using any limit. The four candidate links are in `gearboxSpecReviewQueue` across the two cars.
- BL has 333 article titles mentioning the turbo variant after excluding titles containing “except”. The shared A13 engine book has 41 articles. Inspect the matching variant in each article. The report identifies technical data sections, including chassis and HVAC. Keyword queues overlap and omit limits embedded in unrelated titles or pictures.
- For an actual fit decision, record the applicable drawing and position, market, assembly condition, measurement datums, units, allowed range and measured value. A hose also needs both sockets, clamps, route, clearances and movement checked. A wire needs its connector, pin, splice and ground checked. The inventory by itself leaves these decisions open.

## Reproduce

Use Python 3.10 or newer with PyMuPDF. Keep the three source files and the optional row inventory outside this repository. Download the US **Repair and Diagnosis** index HTML for each year and use the BL ESI ZIP for edition `d9e3-1a-22c_ver17`. Run from the repository root after regenerating the model exports.

```sh
npm run models
python3 -m pip install pymupdf
set -- --bk /path/to/2007rep.html --gg /path/to/2006rep.html --bl /path/to/mazdabl-esi.zip
python3 qa/coverage.py "$@" --check
python3 qa/esi.py /path/to/mazdabl-esi.zip --check
python3 qa/coverage.py "$@" --inventory > /tmp/mps-index-review.jsonl
```

The optional JSON Lines output includes a separate record for each source entry, even when no group links to it. Omit both flags to regenerate the summary after reviewing differences. The checksums fingerprint the indexed paths only. A successful comparison means the coverage snapshot is reproducible. It grants no service approval.
