"""Audit the BK and GG registers against the assembled meshes and local publications.

Use --cache DIR [DIR ...] to recheck private documents. The default check is
offline. See gen1-manual.md for limits and source handling.
"""
from __future__ import annotations
import argparse
import csv
import hashlib
import html
import io
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import unquote

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parent
SOURCES = HERE / 'gen1-manual.sources.tsv'
REPORT = HERE / 'gen1-manual.tsv'
WORKSHOP = json.loads((PROJECT / 'src/mps/workshop.json').read_text())
BASE = WORKSHOP['base']
LIGHTS = {car+'_inner': BASE[car]+WORKSHOP['pages'][car]['innerLight'] for car in BASE}
SUPPLEMENTS = {'gg_'+k: BASE['gg']+WORKSHOP['pages']['gg'][k] for k in ('valveFit','tappetFit','turboOil','washerHose','washerMotor','steeringGear',
    'washerLocations','washerLevel','washerNozzle','cowlGrille')}
PDF_FILES = {'bkMPS':'BK.pdf','ggMPS':'GG.pdf','bk_spoiler':'bk_spoiler.pdf',
             'bk_interior':'bk_interior.pdf','bk_filler':'bk_filler.pdf','gg_stabilizerF':'gg_stabilizerF.pdf','gg_filler':'gg_filler.pdf'}
INDEXED = {BASE[code]+url:(code,section) for code in BASE for section,url in WORKSHOP['pages'][code].items()}
LABELS = {'bkMPS':'UK-spec','ggMPS':'EU-spec','bk_spoiler':'US-launch','gg_stabilizerF':'US-launch',
          'bk_interior':'CA-spec','bk_filler':'owner','gg_filler':'owner','bk_plug1':'plug-spec','gg_plug1':'plug-spec',
          'gg_discFR':'rotor-spec'}


def require(test, detail):
    if not test:
        raise ValueError(detail)


def write_table(path, rows, update):
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=rows[0], delimiter='\t', lineterminator='\n')
    writer.writeheader()
    writer.writerows(rows)
    if update:
        path.write_text(buf.getvalue(), encoding='utf-8')
    else:
        require(path.read_text(encoding='utf-8') == buf.getvalue(), f'{path.name} drift. Inspect before updating.')


def registers():
    result = {}
    for code in ['bk','gg']:
        with (HERE/f'{code}-review.csv').open(encoding='utf-8') as stream:
            for row in csv.DictReader(stream):
                key = row['group_id']
                require(key.startswith(code) and key not in result, key+' register identity')
                require(row['comparison'] and row['still_open'] and row['source_section'], key+' missing review')
                require(row['finding'] in {'partial','dimension','discrepancy','unresolved'},key+' status')
                result[key] = row
    return result


def collect_pages(roots):
    pages, pdfs = {}, {}
    for root in roots:
        for path in sorted(root.glob('*.html')):
            if path.stat().st_size > 2_000_000:
                continue
            content = path.read_text(encoding='utf-8',errors='ignore')
            crumbs = re.findall(r"class='breadcrumb-part' href='([^']*)'",content)
            if not crumbs or '<h1>' not in content:
                continue
            url = unquote('https://charm.li'+html.unescape(crumbs[-1]))
            pages[url] = content
        for path in root.glob('*.pdf'):
            if path.name in PDF_FILES.values():
                pdfs[path.name] = path
    return pages,pdfs


def inspect_sources(groups, roots):
    pages,pdfs = collect_pages(roots)
    unique = {}
    for key,row in groups.items():
        unique.setdefault(row['source_url'],key)
    unique.update({url:ref for ref,url in {**LIGHTS,**SUPPLEMENTS}.items()})
    evidence = []
    for url,ref in sorted(unique.items()):
        figs = []
        if ref in PDF_FILES:
            data = pdfs[PDF_FILES[ref]].read_bytes()
            require(data.startswith(b'%PDF-'),ref+' invalid PDF')
            kind = 'manufacturer PDF'
        else:
            page = pages[unquote(url)]
            require(url.startswith(BASE[ref[:2]]),ref+' wrong model or year')
            title = re.search(r'<title>(.*?)</title>',page).group(1)
            marker = '2007 Mazda Mazdaspeed3' if ref.startswith('bk') else '2006 Mazda Mazdaspeed6'
            require(marker in title and '2.3L Turbo' in title,ref+' wrong manual')
            body = page.split('<h1>',1)[1].split('pro multis',1)[0]
            figs = re.findall(r"src='/images/[^']+?/(\d+)/'",body)
            normalized = ' '.join(html.unescape(re.sub('<[^>]+>',' ',body)).split())
            require(len(normalized)>12 or figs,ref+' empty manual entry')
            data = (normalized+'|'+' '.join(figs)).encode()
            kind = 'workshop page'
        if url in INDEXED:
            section = INDEXED[url][1]
        elif ref in LABELS:
            section = LABELS[ref]
        else:
            section = figs[0]
        evidence.append(dict(ref=ref[:2]+'/'+section,kind=kind,sha256=hashlib.sha256(data).hexdigest(),
                             page_figures=' '.join(figs),url=url))
    return evidence


def checks(mesh):
    # Independent station checks in mm. Y up, +X vehicle left, +Z forward.
    # The limits below guard model assembly, not service or production tolerances.
    notes = {}
    for car,wb,front,rear,rear_rotor in [('bk',2640,1535,1525,280),('gg',2675,1540,1540,314)]:
        bk = car=='bk'
        prefix = car+'_'
        def identity(k):
            return car+'MPS' if k=='MPS' else prefix+k
        def part(k):
            return mesh[identity(k)]
        def center(k,axis):
            item = part(k)
            return (item['max'][axis]+item['min'][axis])/2
        def order(axis,keys):
            pos = [center(k,axis) for k in keys]
            require(all(b>a for a,b in zip(pos,pos[1:])),f'{car} {keys} station order {pos}')
        def note(keys,text):
            for key in keys:
                require(identity(key) in mesh,identity(key))
                notes.setdefault(identity(key),[]).append(text)
        def station(axis,keys):
            # Bounding-box centres for a regression test, never factory datums.
            # These inequalities detect swapped or displaced assemblies even
            # when names, mesh counts and endpoint records have not changed.
            chain = keys.split()
            order(axis,chain)
            note(chain,f"Model {'XYZ'[axis]} increases from "+' < '.join(chain)+'.')
        station(2,'bumperR MPS bumperF')
        station(2,'boot glassRear roof screen hood')
        station(1,'valance trunkTrim glassRear')
        station(1,'boot spoiler aerial')
        station(1,'lowerGrille grille upperPanel')
        station(1,'rails floor interior roof')
        station(2,'memberR bulkhead memberF')
        station(1,'memberF rack aprons')
        station(2,'stabilizerR memberR stabilizerF memberF')
        station(2,'servo master')
        station(0,'dsc servo')
        station(2,'fanMotor0 shroud rad condenser')
        station(1,'carrier upperPanel')
        station(1,'oilFilter oilCooler head')
        station(2,'alternator waterPump psPump')
        station(0,'belt block trans')
        station(1,'acCompressor psPump psBottle')
        station(0,'fuelSensor rail pumpHP')
        station(1,'sump crank valves inCam')
        station(2,'exCam inCam')
        station(0,'timing camCover')
        station(1,'head camCover filler')
        station(1,'bypass cooler icCover')
        station(1,'rail coilLoom')
        station(2,'battery airbox')
        station(1,'airbox maf')
        station(2,'hotManifold manifoldGasket head manifold')
        station(1,'snail wgSolenoid')
        station(1,'hotManifold heat')
        station(2,'egr head neck')
        station(1,'thermostat neck')
        station(2,'floorShield catalyst postSensor precatalyst preSensor')
        station(0,'frontDiff gearSeals')
        station(1,'starter neutral')
        station(2,'exitL silencerL')
        if bk:
            station(0,'washer expansion dipstick')
            station(2,'expansion psBottle washer')
            station(0,'expansion filler icCover')
            station(2,'filler dipstick')
            note(['expansion','psBottle','washer','filler','icCover','dipstick'],
                 'Owner 8-17. With turbocharger, steering bottle ahead of coolant reservoir and oil filler beside intercooler.')
            note(['psPump','psFeed','psBottle'],'681712452. Raised reservoir elbow, two bands and a separate pump inlet.')
            note(['rack','psPressure','psReturn'],'270918167 lower view. Separate pressure and return contacts on the left input housing. Port order open.')
            note(['psPressure'],'681712452. Two washers on either side of the pump eye and one bolt head.')
            station(1,'battery batteryLid')
            station(2,'shift trans')
            station(1,'oilCartridge oilAdapter')
        else:
            station(2,'exitR silencerR')
            station(0,'silencerR silencerL')
            station(2,'memberF brace')
            station(2,'fanMotor1 shroud')
            station(0,'rhMount camCover batteryBar')
            station(0,'dscMount dsc')
            station(1,'transferSeal transferCooler')
            station(2,'oilTemp rearSeals pinionSeal coupling')
            station(2,'solenoid awdControl')
        for a,z,track,diameter in [('F',0,front,320),('R',-wb,rear,rear_rotor)]:
            for side,sign in [('L',1),('R',-1)]:
                corner = a+side
                for k in ['tyre','wheel','disc','caliper','hub']:
                    require(center(k+corner,0)*sign>0,prefix+k+corner+' mirrored')
                require(abs(part('tyre'+corner)['carcassX']-sign*track/2)<0.05,corner+' track')
                for k in ['tyre','wheel','disc']:
                    require(abs(center(k+corner,2)-z)<0.05,prefix+k+corner+' axle')
                require(abs(part('tyre'+corner)['size'][1]-650.7)<.05,corner+' tyre OD')
                require(all(abs(d-diameter)<.05 for d in part('disc'+corner)['size'][1:]),corner+' disc OD')
                lead = not bk or a=='F'
                require((center('caliper'+corner,2)-z)*(1 if lead else -1)>0,corner+' caliper')
                line = 'brakeLine'+corner
                require(part(line)['route']['mates']==['dsc','caliper'+corner],prefix+line)
                note(['tyre'+corner,'wheel'+corner],f'Axle Z {z} mm. Tyre centre track {track} mm.')
                note(['disc'+corner],f'Disc OD {diameter} mm. Service runout is unmeasured.')
                note(['caliper'+corner,line],('Leading' if lead else 'Trailing')+' side of axle. Static DSC path.')
        for side,sign in [('R',-1),('L',1)]:
            word = 'right' if side=='R' else 'left'
            station(2,f'doorR{side} doorF{side} mirror{word}')
            station(1,f'doorF{side} glass{word}')
            station(2,f'hubR{side} lateralR{side} trailingR{side}')
            station(1,f'lowerR{side} springR{side} shockR{side}')
            station(2,f'endLinkR{side} endLinkF{side} hubF{side}')
            if not bk:
                station(1,f'lowerFF{side} shockF{side}')
            for k in [f'doorR{side}',f'doorF{side}','glass'+word]:
                require(center(k,0)*sign>0,prefix+k+' side')
            for key in ['head','tail','fog','mirror'+('right' if side=='R' else 'left')]:
                lamp = key+side if key in ('head','tail','fog') else key
                require(center(lamp,0)*sign>0,prefix+lamp+' side')
            require(center('tail'+side,2)<-wb and center('head'+side,2)>0,prefix+'lamp end')
            require(len(part('head'+side)['lens'])==1,prefix+'head cover')
            rear_lenses = part('tail'+side)['lens']
            require(len(rear_lenses)==2 and all(x[0]>100 for x in rear_lenses),prefix+'rear cover split')
            note(['head'+side],('1062146796' if bk else '766610261')+' item 4. One front lens per side.')
            gap = part('tail'+side)['coverGap']
            require(gap>0 and abs(gap-part('tail'+('L' if side=='R' else 'R'))['coverGap'])<.02,
                    prefix+'rear cover symmetry')
            note(['tail'+side],('1088218696 + 1088225127' if bk else '770757445 + 770786954')+
                 f'. Two transparent covers. Minimum model separation {gap} mm. Inner clamp dimensions and hole locations open.')
            note(['fog'+side],('1049708874. Mazdaspeed3 view.' if bk else '763674576 item 4.')+
                 ' Lamp location checked separately from the fascia covers.')
            if bk:
                order(1,['lowerF'+side,'strutF'+side])
                note(['lowerF'+side,'strutF'+side],'696845020. Strut above single lower arm.')
            else:
                order(2,['lowerRF'+side,'lowerFF'+side])
                order(1,['lowerFF'+side,'upperF'+side])
                note(['lowerRF'+side,'lowerFF'+side,'upperF'+side],'589192908. Separate forward and rear lower links below upper arm.')
            order(1,['lowerR'+side,'upperR'+side])
            note(['lowerR'+side,'upperR'+side],('696804284' if bk else '589369528')+'. Upper and lower rear stations are distinct.')
        # Model numbering across the engine. Pitch and firing order are separate checks.
        for stem in ['coil','plug','injector','piston','conrod']:
            keys = [stem+str(i) for i in range(1,5)]
            order(0,keys)
            note(keys,'Four independent groups in transverse order. Indexing alone does not validate operation.')
        order(1,['block','head','cooler'])
        order(2,['snail','head','tb','rad'])
        note(['block','head','cooler','snail','tb','rad'],'Top intercooler, turbine aft and throttle ahead of head. Qualitative orientation only.')
        require((prefix+'transfer' in mesh) != bk,car+' transfer case')
        require((prefix+'fan1' in mesh) != bk,car+' second fan')
        require((prefix+'exitR' in mesh) != bk,car+' right outlet')
        note(['fan0']+([] if bk else ['fan1']),('412746963. Single fan.' if bk else '385630767. Two fans.'))
        if bk:
            note(['tank','straps'],'Tank envelope and straps only. Filler, vent, low-pressure fuel path and harness need separate checks.')
            note(['relay','pumpHP'],'189758091. Pump in engine bay. Relay housing alone cannot establish positions 5 to 7.')
            note(['heaterPorts','acPorts'],'716355930. Bulkhead endpoints alone cannot establish the cabin side.')
        else:
            station(0,'subSender pumpModule fuelCap')
            station(1,'pumpMotor serviceCover seatCushion')
            station(2,'canister tank bcm purgeValve')
            station(0,'blower heaterCore bcm')
            station(0,'acPorts acValve evaporator')
            station(2,'pumpSpeedRelay pumpRelay pumpResistor')
            note(['straps','tank'],'Saddle tank above straps. Pump and secondary sender seat on opposite sides of the propshaft.')
            note(['heaterPorts','acPorts'],'Separate heater and A/C seats. Local tube clearance is tested in gg-cabin-detail.cjs.')
        station(1,'turboReturn snail turboFeed')
        for key,expected in [('wgSource',['snail','wgActuator']),('actuatorLine',['wgActuator','wgSolenoid']),('wgReturn',['wgSolenoid','suction'])]:
            require(part(key)['route']['mates']==expected,prefix+key+' wastegate plumbing')
        note(['tbBypass'],'Visual thermostat to return branch. Intake service text cannot resolve all remote junctions.')
        if not bk:
            order(2,['rearDiff','prop','transfer'])
            note(['rearDiff','prop','transfer'],'543701616 and 533707444. Transfer, shaft, rear differential in longitudinal order.')
            # The delivery hose now spans the scuttle. Locate the filler itself.
            require(part('washer')['fillerX'] < center('psBottle',0),'GG washer cap must lie outboard of the steering tank')
            order(0,['psBottle','dipstick','expansion','fillerNeck','master','battery','airbox','relay'])
            note(['washer'],'244098090. Check sensor, hose clips, both snap-in nozzles and four outlet recesses. Branch geometry estimated.')
            order(2,['battery','airbox'])
            note(['washer','psBottle','dipstick','expansion','fillerNeck','master','battery','airbox','relay'],
                 'Owner 8-11. Relative lateral order of bay groups and air filter ahead of battery.')
        else:
            require(part('turboPipe')['route']['mates']==['snail','turboWater'] and
                    part('turboWater')['route']['mates']==['turboPipe','block'],
                    '375026126 rigid pipe must be on the turbo side')
            require(part('turboPipe')['washers']==2,'375026126 missing sealing washers')
            note(['turboPipe','turboWater'],'375026126. Metal pipe and two washers at turbo, followed by a hose. Engine port unverified.')
            note(['manifold'],'374762280 items 14 and 15. A manifold envelope cannot verify vacuum chamber and swirl controls.')
    return notes


def audit(groups,source_list,mesh):
    require(set(groups)==set(mesh),f'Unregistered or absent groups {set(groups)^set(mesh)}')
    urls = {s['url']:s for s in source_list}
    require(set(urls)==set(r['source_url'] for r in groups.values())|set(LIGHTS.values())|set(SUPPLEMENTS.values()),'stale source inventory')
    refs = {s['ref']:s for s in source_list}
    require(len(refs)==len(source_list),'ambiguous source refs')
    for s in source_list:
        require(re.fullmatch('[0-9a-f]{64}',s['sha256']),s['ref']+' evidence')
        if s['url'] in INDEXED:
            code,section = INDEXED[s['url']]
            require(s['page_figures'].split()==WORKSHOP['figures'][code][section],
                    s['ref']+' workshop figure list mismatch')
    notes = checks(mesh)
    results = []
    for key, row in sorted(groups.items()):
        m = mesh[key]
        require((m['system'],m['name'])==(row['system'],row['group']),key+' metadata')
        src = urls[row['source_url']]
        extra = []
        # When an assembly spans two procedures, validate the cited
        # drawing against its specific companion page as well.
        if key in {'bk_psBottle','bk_expansion','bk_washer','bk_icCover','bk_dipstick'}:
            extra.append('bk/owner')
        if key=='bk_psBottle':
            extra.append('bk/bottle')
        if key=='bk_psPressure':
            extra.append('bk/steering')
        if key.startswith('gg_'):
            for section, keys in [
                ('607956994','acPorts heaterFeed heaterReturn acLow acLiquid bulkhead heaterLower heaterUpper'),
                ('acValve','acInlet acOutlet'),('rearSeat','seatFrameL seatFrameR'),
                ('senderCircuit','bcm'), ('rearScreen','glassRear'), ('fuseMap','screenRelay'),
                ('wiring','pumpGround pumpGround13 screenGround'),
                ('frontRear','pumpFeed pumpOutput screenSupply screenFeed'),
                ('washerLocations','washer'), ('washerLevel','washer'), ('washerNozzle','washer'),
                ('cowlGrille','washer bulkhead'),
                ('washerHose','washer'), ('washerMotor','washer'), ('steeringGear','psPressure psReturn'),
                ('fan','expansion'),
                ('master','fluidLevel'),('clutchMaster','clutchFeed clutchPipe')]:
                if key[3:] in keys.split():
                    extra.append('gg/'+section)
        if key=='gg_valves':
            extra.extend(['gg/valveFit','gg/tappetFit'])
        if key=='gg_snail':
            extra.append('gg/turboOil')
        if key[3:] in ('tailL','tailR'):
            extra.append(urls[LIGHTS[key[:2]+'_inner']]['ref'])
        if key[3:].startswith('brakeLine'):
            extra.append(urls[groups[key[:2]+'_caliperFR']['source_url']]['ref'])
        cited = set(re.findall(r'\b\d{9,10}\b',row['source_section']))
        allowed = set(src['page_figures'].split())
        for ref in extra:
            allowed.update(refs[ref]['page_figures'].split())
        require(cited<=allowed,key+' missing cited figure '+str(cited-allowed))
        if re.fullmatch(r'(head|tail|fog)[LR]',key[3:]):
            require(m['manual']==row['source_url'],key+' incorrect lamp procedure')
            require(src['page_figures'].split()==WORKSHOP['figures'][key[:2]][m['section']],key+' lamp drawing')
        route = m.get('route')
        require(re.findall(r'[A-Za-z0-9]+',row['route_neighbors'])==(route['mates'] if route else []),
                key+' register and route disagree')
        observation = []
        if m.get('seats'):
            observation.append('Static surface joint with '+', '.join(m['seats'])+'.')
        if route:
            require(route['joined'],key+' interrupted surface path')
            require(route['components']==1 or key=='gg_egrLead',key+' isolated route geometry')
            observation.append(f"{route['shells']} shells, continuous path between mates.")
            if route['components']>1:
                observation.append('Separate EGR connector housing. Electrical continuity open.')
        observation += notes.get(key,[])
        require(observation,key+' needs a geometry check')
        results.append(dict(group_id=key,register_finding=row['finding'],source=' '.join([src['ref']]+extra),
                            section=row['source_section'],source_kind=src['kind'],
                            mesh_min_mm=' '.join(map(str,m['min'])),mesh_max_mm=' '.join(map(str,m['max'])),
                            triangles=m['triangles'],mates=' '.join(route['mates']) if route else '',
                            independent_check=' '.join(observation),still_open=row['still_open']))
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache',type=Path,nargs='+',help='private directories containing the service pages and PDFs')
    parser.add_argument('--update',action='store_true',help='rewrite measurements after reviewing changes')
    args = parser.parse_args()
    groups = registers()
    if args.cache:
        source_list = inspect_sources(groups,args.cache)
        write_table(SOURCES,source_list,args.update)
    else:
        with SOURCES.open(encoding='utf-8') as stream:
            source_list = list(csv.DictReader(stream,delimiter='\t'))
    command = ['node',str(HERE/'gen1-manual.cjs')]
    mesh = json.loads(subprocess.check_output(command,cwd=PROJECT))
    results = audit(groups,source_list,mesh)
    write_table(REPORT,results,args.update)
    for code in ['bk','gg']:
        items = [v for k,v in mesh.items() if k[:2]==code]
        routes = [v['route'] for v in items if v.get('route')]
        print(code.upper(),len(items),'registered groups,',sum(r['joined'] for r in routes),'of',len(routes),
              'routes with a surface path,',sum(len(r['mates']) for r in routes),'declared endpoints')
    print(len(source_list),'source records. Dealer catalogs excluded.')
    print('Rechecked local documents.' if args.cache else 'Using recorded document fingerprints.')
    print('This is a static model audit. Individual unmodelled workshop items remain open.')


if __name__ == '__main__':
    main()
