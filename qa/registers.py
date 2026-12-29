"""Reconcile all three per-group review registers with the current viewer."""
import csv
import json
from pathlib import Path
import subprocess
import sys

here = Path(__file__).resolve().parent
script = """const {parts}=require('./check.cjs')
console.log(JSON.stringify(Object.entries(parts).map(([id,p])=>[id,p.vehicle||'bl'])))"""
raw = subprocess.check_output(["node", "-e", script], cwd=here.parent, text=True)
models = dict(json.loads(raw.splitlines()[-1]))
seen = set()
cards = {}
export = "--json" in sys.argv
options = {"downpipe", "filter", "ref2010"}
for car in ("bk", "bl", "gg"):
    bl = car == "bl"
    fields = (["id", "name", "scope", "measured_or_observed", "open_review"] if bl else
              ["group_id", "group", "finding", "source_section", "source_url", "comparison", "still_open"])
    with (here / f"{car}-review.csv").open(encoding="utf-8", newline="") as file:
        rows = list(csv.DictReader(file))
    for row in rows:
        if None in row or any(not (row.get(k) or "").strip() for k in fields):
            raise ValueError(f"{car} incomplete review entry {row.get(fields[0])}")
        key = row[fields[0]]
        if key in seen or models.get(key) != car:
            raise ValueError(f"{car} duplicate, unknown or misplaced part {key}")
        seen.add(key)
        if bl:
            if int(row["triangles"]) <= 0 or (not row["evidence"].strip() and key not in options):
                raise ValueError(f"{car} missing mesh or reference for {key}")
        elif not row["source_url"].startswith("https://"):
            raise ValueError(f"{car} invalid reference for {key}")
        source = row["evidence"] if bl else row["source_section"]
        comparison = row["measured_or_observed"] if bl else row["comparison"]
        limit = row["open_review"] if bl else row["still_open"]
        cards[key] = [row["scope" if bl else "finding"], source, comparison, limit,
                      "" if bl else row["source_url"]]
    if not export:
        print(car.upper(), len(rows), "group records, workshop sign-off open")
missing = sorted(models.keys() - seen)
if missing:
    raise ValueError(f"Missing review records for {missing}")
if export:
    print(json.dumps(cards, sort_keys=True, separators=(",", ":")))
