"""Inventory source links in the release. This cannot certify physical fit.
Use the US Repair and Diagnosis index HTML for BK and GG and the AU ESI ZIP
for BL. See COVERAGE.md. All input files are read locally.
"""
import argparse
from collections import Counter, defaultdict
from hashlib import sha256
from html import unescape
import json
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit
import zipfile

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
BOOK = "d9e3-1a-22c_ver17"
PDF = "esicont/srvc/pdf/elwiring.pdf"
HOLDS = ["vehicle applicability", "all manual positions", "all line endpoints and routing",
         "static and moving clearances", "specifications and tolerances", "connector pinouts"]


def read(path):
    return json.loads((ROOT / path).read_text(encoding="utf8"))


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def signature(paths):
    return sha256("\n".join(sorted(paths)).encode()).hexdigest()


def summarize(rows):
    """Classify each source item exactly once within this subset."""
    return dict(entries=len(rows), linked=sum(bool(r["groups"]) for r in rows),
                unlinked=sum(not r["groups"] for r in rows))


def per_system(groups, linked, code):
    key = "group" if code == "bl" else "system"
    systems = defaultdict(list)
    for g in groups:
        systems[g[key]].append(g["id"])
    return {k: dict(total=len(v), withoutWorkshopLink=sorted(set(v) - linked))
            for k, v in sorted(systems.items())}


def topics_for_route(path):
    # Hints for the next review. A URL alone does not select a variant.
    tests = {"clearanceKeyword": r"clearance|runout|backlash",
             "hoseOrRoutingKeyword": r"hose|routing",
             "A26M-R": r"A26M-R", "A26MX-R": r"A26MX-R",
             "specificationsTree": r"^Specifications/"}
    return [name for name, rx in tests.items() if re.search(rx, unquote(path), re.I)]


def subsets(rows):
    return {k: summarize([r for r in rows if k in r["topics"]])
            for k in sorted({k for r in rows for k in r["topics"]})}


def us(code, index, model, refs, groups):
    """A stored subpage can be a descendant of one visible index entry."""
    raw = index.read_text(encoding="utf8")
    title = re.search(r"<title>(.*?)</title>", raw, re.S).group(1)
    require("Repair and Diagnosis" in title and model + " L4-2.3L Turbo" in title,
            "Wrong US workshop index for " + code)
    body = raw.split("<h1>", 1)[1]
    # Do not split on slashes inside the escaped name of a single component.
    hrefs = re.findall(r"""<a href=['"]([^'"]+/)['"]""", body)
    paths = set(hrefs)
    folders = set(re.findall(r"""<a name=['"]([^'"]+/)['"]""", body))
    require(len(paths) > 2000 and not (folders & paths), "Incomplete US contents")
    routes = refs["pages"][code]
    base = refs["base"][code]
    require(set(routes) == set(refs["figures"][code]), "Unindexed workshop section")
    articles = defaultdict(list)
    matched = set()
    numbered = defaultdict(set)
    for part in groups:
        key = part["section"]
        if key == "spec":
            continue
        require(part.get("manual") == base + routes[key], part["id"] + " has the wrong manual")
        articles[key].append(part["id"])
        matched.add(part["id"])
        numbered[key].update(part.get("drawingRows", []))
    by_path = defaultdict(list)
    for key, route in routes.items():
        ancestors = [p for p in paths if route.startswith(p)]
        require(len(ancestors) == 1, "Unresolved index entry for " + key)
        by_path[ancestors[0]].append(key)
    rows = []
    for path in sorted(paths):
        keys = sorted(by_path.get(path, []))
        rows.append(dict(path=path, category=unquote(path.split("/", 1)[0]),
                         sections=keys, topics=topics_for_route(path), groups=sorted(g for k in keys for g in articles.get(k, []))))
    selected = {key: dict(groups=sorted(articles.get(key, [])),
                          modelRowNumbers=sorted(numbered.get(key, [])),
                          relation="direct" if route in paths else "descendant")
                for key, route in sorted(routes.items())}
    section_coverage = {k: summarize([r for r in rows if r["category"] == k])
                        for k in sorted(set(r["category"] for r in rows))}
    return {
        "topicSubsets": subsets(rows),
        "gearboxSpecReviewQueue": [base + row["path"] for row in rows
                                   if "specificationsTree" in row["topics"]
                                   and set(row["topics"]) & {"A26M-R", "A26MX-R"}],
        "index": base, "indexPathsSha256": signature(paths),
        "nonLinkFolders": len(folders), "repeatedLinks": len(hrefs) - len(paths),
        "indexEntries": summarize(rows), "perChapter": section_coverage,
        "configuredSections": len(routes), "configuredWithoutGroups": sorted(set(routes) - set(articles)),
        "sections": selected, "groups": len(groups), "linkedGroups": len(matched),
        "bySystem": per_system(groups, matched, code),
    }, rows


def bl(archive, groups):
    with zipfile.ZipFile(archive) as z:
        root = z.read("index.html").decode("utf8")
        require(BOOK in root and "Mazda3 08/2011 - 08/2013" in root, "Unexpected BL edition")
        paths = re.findall(r"""<a href=['"](esicont/[^'"]*/html/id[^'"]*\.html)['"]""", root)
        articles = set(paths)
        archived = {p for p in z.namelist() if "/html/id" in p and p.endswith(".html")}
        require(articles == archived and len(articles) > 4000, "ESI table of contents mismatch")
        # PDF byte patterns count superseded objects. Use the active page tree.
        with pymupdf.open(stream=z.read(PDF), filetype="pdf") as doc:
            page_count = len(doc)
        direct = defaultdict(set)
        drawings = defaultdict(set)
        pages = defaultdict(set)
        for g in groups:
            links = [(g.get("manual", ""), False)]
            links.extend((d["url"], True) for d in g.get("drawings", []))
            for url, is_figure in links:
                split = urlsplit(url)
                if "/esicont/" not in split.path:
                    continue
                require(BOOK in split.path and split.hostname == "charm.li", "ESI edition mismatch")
                p = "esicont/" + split.path.split("/esicont/", 1)[1]
                if p == PDF:
                    page = int(split.fragment.removeprefix("page="))
                    require(1 <= page <= page_count, "EWD page out of range")
                    pages[page].add(g["id"])
                else:
                    require(p in articles, "Missing article " + p)
                    (drawings if is_figure else direct)[p].add(g["id"])
        rows = []
        for path in sorted(articles):
            text = z.read(path).decode("utf8", "replace")
            title = unescape(re.search(r"<title>(.*?)</title>", text, re.S | re.I).group(1)).upper()
            category = path.split("/html/")[0].removeprefix("esicont/")
            if category == "srvc":
                category += "/" + Path(path).stem[2:4]
            topics = []
            if "MZR 2.3 DISI TURBO" in title:
                topics.append("turboExcludedOrException" if "EXCEPT" in title else "explicitTurbo")
            if "A26M-R" in title and "EXCEPT" not in title:
                topics.append("A26M-R")
            if category == "engine/A13":
                topics.append("A13EngineBook")
            if "[" not in title:
                topics.append("untaggedTitle")
            if "TECHNICAL DATA" in title:
                topics.append("technicalData")
            if re.search(r"\b(CLEARANCE|GAP|RUNOUT|BACKLASH)\b", title):
                topics.append("clearanceKeyword")
            if re.search(r"\b(HOSES?|PIPES?|TUBES?|LINES?|ROUTING)\b", title):
                topics.append("lineKeyword")
            rows.append(dict(path=path, category=category, topics=topics,
                             groups=sorted(direct.get(path, set()) | drawings.get(path, set())),
                             figureGroups=sorted(drawings.get(path, []))))
    all_linked = set().union(*direct.values(), *drawings.values(), *pages.values())
    require(not any("turboExcludedOrException" in r["topics"] and r["groups"] for r in rows),
            "Check BL variant exclusions")
    pdf_rows = [dict(path=PDF + "#page=" + str(n), groups=sorted(pages.get(n, [])))
                for n in range(1, page_count + 1)]
    # Audit selected whole-page references as well as missing references.
    return {
        "edition": BOOK, "indexPathsSha256": signature(articles), "repeatedLinks": len(paths) - len(articles),
        "sameNameOtherBook": len(articles) - len({Path(p).name for p in articles}),
        "htmlArticles": summarize(rows), "ewdPages": summarize(pdf_rows),
        "perChapter": {k: summarize([r for r in rows if r["category"] == k])
                       for k in sorted({r["category"] for r in rows})},
        "topicSubsets": subsets(rows),
        "technicalDataWithNoVariantOrExplicitTurbo": [
            dict(path=r["path"], linked=bool(r["groups"])) for r in rows
            if "technicalData" in r["topics"] and r["category"].startswith("srvc/")
            and ("explicitTurbo" in r["topics"] or "untaggedTitle" in r["topics"])],
        "groups": len(groups), "linkedGroups": len(all_linked),
        "bySystem": per_system(groups, all_linked, "bl"),
        "htmlLinks": {r["path"]: r["groups"] for r in rows if r["groups"]},
        "ewdLinks": {str(n): sorted(gs) for n, gs in sorted(pages.items())}
    }, rows + pdf_rows



def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bk", required=True, type=Path)
    parser.add_argument("--gg", required=True, type=Path)
    parser.add_argument("--bl", required=True, type=Path)
    parser.add_argument("--check", action="store_true", help="Compare to the checked-in snapshot")
    parser.add_argument("--inventory", action="store_true", help="Write all rows to stdout as JSON Lines")
    args = parser.parse_args()
    parts = read("dist/Data/Parts.json")
    require(parts["version"] == read("package.json")["version"], "Regenerate models for this release")
    refs = read("src/mps/workshop.json")
    report = {"version": parts["version"], "manualSignOff": "open", "unresolved": HOLDS,
              "scope": "Links to reference material only. No automatic proof of part geometry or fitment."}
    ids = set()
    for code, index, model in [("bk", args.bk, "2007 Mazda Mazdaspeed3"),
                               ("bl", args.bl, None), ("gg", args.gg, "2006 Mazda Mazdaspeed6")]:
        gs = [r for r in parts["parts"] if r.get("vehicle", "bl") == code]
        ids.update(g["id"] for g in gs)
        report[code], rows = bl(index, gs) if code == "bl" else us(code, index, model, refs, gs)
        linked = set().union(*(row["groups"] for row in rows))
        require(linked <= {g["id"] for g in gs} and len(linked) == report[code]["linkedGroups"],
                "Group lookup failed")
        if args.inventory:
            for row in rows:
                print(json.dumps(dict(vehicle=code, **row), sort_keys=True))
    require(len(ids) == len(parts["parts"]), "Duplicate groups or unexpected model code")
    target = Path(__file__).with_name("coverage.json")
    if args.check:
        require(json.loads(target.read_text(encoding="utf8")) == report,
                "Coverage changed. Inspect model exports and source indexes.")
    elif not args.inventory:
        target.write_text(json.dumps(report, indent=2, sort_keys=True) + "\n", encoding="utf8")
    if not args.inventory:
        for car in ("bk", "bl", "gg"):
            data = report[car]
            print(car.upper(), "groups with workshop links", data["linkedGroups"], "/", data["groups"],
                  data.get("indexEntries", data.get("htmlArticles")))
        print("Manual sign-off stays open. This command measures link coverage.")


if __name__ == "__main__":
    main()
