"""Check the engine test's metric reference intervals against a local ESI archive."""
import html
import json
from pathlib import Path
import re
import sys
import zipfile

ARTICLE = "esicont/engine/A13/html/id015000800100.html"
TEST = Path(__file__).with_name("engine-check.cjs")
source = TEST.read_text(encoding="utf8")
spec = json.loads(re.search(r"const spec = (\{.*?\n\})", source, re.S)[1])
with zipfile.ZipFile(sys.argv[1]) as archive:
    index = archive.read("index.html").decode("utf8")
    if "d9e3-1a-22c_ver17" not in index or ARTICLE not in index:
        raise ValueError("Expected the BL ESI v17 index with MZR 2.0/2.3 DISI A13")
    article = archive.read(ARTICLE).decode("utf8")
if "<title>ENGINE TECHNICAL DATA</title>" not in article:
    raise ValueError("Wrong technical data chapter")
items = re.findall(r"<tr\b.*?</tr>", article, re.S | re.I)
if len(items) != 56:
    raise ValueError("Table changed. Recheck row positions.")
for name, (number, ordinal, lower, upper) in spec.items():
    row = " ".join(html.unescape(re.sub(r"<[^>]*>", " ", items[number])).split())
    matches = list(re.finditer(r"(\d+(?:\.\d+)?)\s*[—–-]\s*(\d+(?:\.\d+)?)\s*mm\b", row))
    actual = matches[ordinal]
    if tuple(map(float, actual.groups())) != (lower, upper):
        raise ValueError(f"{name} differs from A13 row {number}, metric interval {ordinal}")
    if number in (11, 30, 32, 42, 43, 48) and name != "gap3":
        before = row[:actual.start()]
        if "MZR 2.3 DISI Turbo" not in before or before.rfind("MZR 2.0") > before.rfind("MZR 2.3"):
            raise ValueError(f"{name} engine variant mismatch")
    if "OS0.25" in row[:actual.start()] or "Maximum" in row[:actual.start()]:
        raise ValueError(f"{name} outside standard-size range")
print(f"{len(spec)} metric intervals matched {len({v[0] for v in spec.values()})} A13 table rows.")
