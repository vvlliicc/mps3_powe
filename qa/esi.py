"""Create a BL article review queue. Input stays local. See qa/COVERAGE.md."""
import argparse
from collections import defaultdict, Counter
from pathlib import Path
import html
import json
import re
from zipfile import ZipFile

import pymupdf

ROOT = Path(__file__).resolve().parents[1]
SRVC = 'esicont/srvc/html/'
# Additional common articles requiring separate application checks. This list
# is deliberately independent of the engine-specific title filter below.
COMMON = {
    '03-13': '00800100 00801900',
    '04-11': '00800100',
    '04-15': '00800100 00800300 00801000 00802100',
    '05-10': '00800400 00801200 008014n2',
    '05-16': '00800100 00800200',
    '06-14': '008009d3 00805000',
    '07-11': '00360100 00800200 00800400 00800900 00801000 00801200 00801400 00801700 00801800 00803000',
    '09-10': '00407200 00800300 00800400 00800600 00800700 00800800 00800900 00801000 00888900',
    '09-11': '00520000 00521200 00521300',
    '09-18': '00800100 00800700 00801000 00802100',
    '09-19': '00801600 00802100',
    '09-21': '004186a2 00801500',
    '09-80': '07739700 10990000 10990100 10990200 10990400 10990500 10990600 10990700 10990800',
}
TOPIC = {
    '0110':'Engine and timing', '0111':'Oil circuit', '0112':'Cooling',
    '0113':'Air and boost', '0114':'Fuel', '0115':'Exhaust', '0116':'Vents and emissions',
    '0117':'Charging', '0118':'Ignition', '0119':'Starting', '0120':'Cruise',
    '0140':'Engine controls', '0150':'Engine specifications', '0213':'Front suspension',
    '0313':'Drive shafts', '0411':'Hydraulic brakes', '0412':'Parking brake', '0415':'Stability control',
    '0510':'Clutch', '0515':'Transaxle', '0516':'Gear selection', '0614':'Steering',
    '0711':'Heating and A/C', '0910':'Exterior panels', '0911':'Doors and liftgate',
    '0918':'Lamps', '0919':'Washer lines', '0921':'Power distribution', '0980':'Body datums',
}
# Independent short locator notes. Suffixes are checked against actual image
# tags, and each referenced image must exist in this edition of the archive.
PICKS = {
    '011209800700': ('02303', 'Pump and seal'),
    '0113d7800300': ('05758', 'Vacuum branches'),
    '0113d7801600': ('08464', 'Boost path'),
    '0114d9800200': ('12071', 'Fuel path'),
    '0114d9800600': ('16446', 'Injectors and rail'),
    '0114d9800900': ('05778', 'Tank pump'),
    '0114d9801400': ('05787', 'High-pressure pump detail'),
    '0114d9801600': ('12203', 'Tank fittings and lines'),
    '0114d9801700': ('05845', 'Fuel coupler'),
    '0116f3800200': ('08316', 'Vapour routes'),
    '0116f3819800': ('12149', 'Crankcase vent'),
    '0411001903p3': ('05749', 'Front flexible brake line'),
    '0411008016p3': ('10584', 'LHD booster vacuum branch'),
    '0510008003c4': ('08404', 'Clutch stack'),
    '051000800400': ('07331', 'Clutch layout, A26M-R'),
    '051000801200': ('06225', 'LHD pedal'),
    '0515l1800500': ('05931', 'A26M-R ports and switches'),
    '0515l1800700': ('08744', 'Neutral signal'),
    '0515l1800800': ('08745', 'Reverse signal'),
    '051600800100': ('05937', 'A26M-R selector layout'),
    '051600800200': ('05940', 'A26M-R cable ends'),
    '071100800200': ('10959', 'LHD cabin unit'),
    '071100800400': ('10964', 'Expansion valve fittings'),
    '071100801000': ('10965', 'Compressor on the shared 2.5 / 2.3 Turbo plate'),
    '091000800300': ('03619', 'Front fascia attachment'),
    '091000800700': ('03903', 'Hatchback rear fascia'),
    '091000801000': ('03909', 'Front wing attachment'),
    '091800801000': ('07120', 'Hatchback lamp attachment'),
    '092100801500': ('02596', 'Main fuse connection'),
}
ELECTRICAL = {
    '00F':'Fuse locations', '00C':'Connector families', '00G':'Earth connections',
    '00D':'Diagnostic plug', '0112-1':'Fans', '0114-4':'Turbo fuel supply',
    '0117-1':'Charging', '0119-2':'Manual starter interlock', '0140-7':'Turbo engine management',
    '0415':'Stability control', '0614':'Steering pump', '0740-3':'Compressor control',
    '0918-1':'Headlamps', '0918-6':'Reverse lamps', '0918-7':'Stop lamps', '0940':'Body module',
}


def plain(s):
    return ' '.join(html.unescape(re.sub('<[^>]*>', ' ', s)).split())


def require(ok, item):
    if not ok:
        raise ValueError(str(item))


def chapter(k):
    return k[:2]+'-'+k[2:4]


def generate(z):
    index = z.read('index.html').decode()
    require("d9e3-1a-22c_ver17" in index, 'Unexpected edition')
    sources = set(re.findall(r"href='esicont/srvc/html/id(\w+)\.html'", index))
    require(len(sources) == 4595, 'Unexpected service archive')
    plates = json.loads((ROOT / 'src/bl/verified.json').read_text())
    counted = defaultdict(list)
    for plate in plates:
        counted[plate['k'][2:]].append(plate['fig'])
    common = {ch.replace('-', '') + suffix for ch, names in COMMON.items() for suffix in names.split()}
    chosen, picks, tags = set(), {}, defaultdict(list)
    excluded = Counter()
    selected = defaultdict(list)
    for k in sorted(sources):
        page = z.read(SRVC+'id'+k+'.html').decode('utf8', 'replace')
        title = plain(re.search(r'<title>(.*?)</title>', page, re.S | re.I)[1]).upper()
        if k in common:
            scope = 'shared'
        elif 'MZR 2.3 DISI TURBO' in title and 'EXCEPT' not in title:
            scope = 'turbo'
        elif 'A26M-R' in title and 'MZR-CD' not in title:
            scope = 'transmission'
        else:
            continue
        if '(R.H.D.)' in title:
            excluded['RHD'] += 1
            continue
        if k[:4] in ('0102','0103','0402','0503','0160') or re.search('WARNINGS|PRECAUTION',title):
            excluded['outside'] += 1
            continue
        require(k[:4] in TOPIC, k)
        chosen.add(k)
        tags[scope].append(k)
        images = re.findall(r'<img[^>]+src="images/(\w+)\.png"',page)
        for fig in counted.get(k, []):
            require(fig in images, (k, fig))
        if k in counted:
            continue
        if k in PICKS:
            suffix, note = PICKS[k]
            matches = {img for img in images if img.endswith(suffix)}
            require(len(matches)==1, (k, suffix, matches))
            fig = matches.pop()
            path = SRVC+'images/'+fig+'.png'
            require(z.read(path)[:8] == b'\x89PNG\r\n\x1a\n', path)
            picks[k] = (fig, note)
        kind = 'install' if re.search('REMOVAL|INSTALLATION|REPLACEMENT|LOCATION INDEX|DIAGRAM|ASSEMBLY|CONNECTION|DIMENSIONS',title) else 'review'
        selected[k[:4]].append((k,kind))
    require(common | set(PICKS) | set(counted) <= chosen, sorted((common|set(PICKS)|set(counted))-chosen))
    with pymupdf.open(stream=z.read('esicont/srvc/pdf/elwiring.pdf'),filetype='pdf') as pdf:
        toc = [(t.split()[0],p) for level,t,p in pdf.get_toc()]
        pages = {key: (p,next(q for _,q in toc if q>p)-1) for key,p in toc if key in ELECTRICAL}
    require(set(pages) == set(ELECTRICAL), 'Missing EWD bookmarks')
    return render(chosen,counted,selected,picks,pages,tags,excluded)



def render(chosen, counted, selected, picks, pages, tags, excluded):
    total = len(chosen) - len(counted)
    install = sum(kind=='install' for entries in selected.values() for _,kind in entries)
    lines = [
        '# BL workshop article review queue', '',
        '**Open for manual review.** This comparison checks [the BL service index](https://charm.li/Mazda/Mazda3%2008%2F2011%20-%2008%2F2013%20%28d9e3-1a-22c_ver17%29/index.html) against [the numbered figure map](../src/bl/verified.json). An article without a numbered match can already have model geometry, a section link, a separate body datum or an engineering test. One mapped figure does not close the rest of its chapter.', '',
        f'Of 4,595 service articles, this selection covers **{len(chosen)} candidates**. The {sum(map(len,counted.values()))} mapped figures belong to {len(counted)} distinct articles. **{total} articles have no numbered figure match**, including {install} installation, layout or replacement candidates and {total-install} other review items. Those counts describe articles, never unique parts.', '',
        f'The scope includes {len(tags["turbo"])} titles naming the turbo variant, {len(tags["transmission"])} additional A26M-R articles and {len(tags["shared"])} selected common articles. Explicit diesel gearbox variants, turbo exclusions and right-hand-drive-only articles were excluded. The title filter also set aside {excluded["outside"]} diagnostic, precaution and tool entries. Confirm LHD, five-door body, electronics and installed options in each shared article. The A13 engine book is [audited separately](ENGINE.md).', '',
        'The [baseline review](esi-review.md) covers the original 209 candidates and the related closure tolerances. Its ledger retains articles that have since entered the app.', '',
        '## Start with these figures', '',
        'Each image identifier was resolved in the named article and checked against the local archive. These are review targets. A figure can show only a single fitting or operation. Multi-variant chapters require additional review.', '',
        '| Section | Review target | Service article | Figure |',
        '| --- | --- | --- | --- |',
    ]
    for k,(img,note) in picks.items():
        lines.append(f'| {chapter(k)} | {note} | `id{k}` | `{img}` |')
    lines.extend(['', '## Unmatched article IDs by chapter', '',
        'The first ID column prioritizes fitting, location, replacement, routing and body dimension articles. The other column includes inspections, measurements and supporting material. Use the article ID under `esicont/srvc/html/` with the `.html` extension. A dagger marks selected common articles whose title alone cannot establish applicability.', '',
        '| Chapter | Open | Installation and layout | Other review |',
        '| --- | ---: | --- | --- |'])
    def listing(entries,kind):
        return ' '.join('`id'+k+'`'+('†' if k in tags['shared'] else '') for k,t in entries if t==kind) or '—'
    for ch, entries in sorted(selected.items()):
        lines.append(f'| {chapter(ch)} {TOPIC[ch]} | {len(entries)} | {listing(entries,"install")} | {listing(entries,"review")} |')
    require(sum(map(len,selected.values()))==total,'Article accounting mismatch')
    lines.extend(['','## Wiring checks outside the numbered figure map','',
        'These are selected PDF bookmark ranges in the BL ESI wiring book. Numbers are one-based file pages, not the printed sheet numbers. The ranges point reviewers to supply, connector and earth diagrams. They cannot confirm that harness routing or pin assignments match a particular LHD vehicle.', '',
        '| Bookmark | Scope | PDF pages |', '| --- | --- | ---: |'])
    for key,note in ELECTRICAL.items():
        first,last=pages[key]
        lines.append(f'| {key} | {note} | {first}–{last} |')
    lines.extend(['','Regenerate using [esi.py](esi.py) and the same local ZIP as [the coverage check](COVERAGE.md). No manual images are stored here.',''])
    return '\n'.join(lines)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive',type=Path)
    parser.add_argument('--check',action='store_true')
    args = parser.parse_args()
    with ZipFile(args.archive) as archive:
        output = generate(archive)
    path = Path(__file__).with_suffix('.md')
    if args.check:
        require(path.read_text(encoding='utf8')==output,'Review the changed article queue')
    else:
        path.write_text(output,encoding='utf8')
    print('BL service index compared to the numbered figure map. Manual review remains open.')
