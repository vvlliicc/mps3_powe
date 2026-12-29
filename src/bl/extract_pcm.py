"""Extract terminal IDs and destination facts from the model-specific service table.
Physical XYZ coordinates below are illustrative estimates for the viewer, not factory dimensions.
Run with inspected source HTML as argument.
"""
from html.parser import HTMLParser
import re,json,sys
from pathlib import Path
P=Path(__file__).resolve().parent
SOURCE='https://workshop-manuals.com/mazda/3_bl_2011_2013/engine_performance/engine_control_systems/engine_control_system_mzr_2_3_disi_turbo/pcm_inspection/without_using_the_m_mds/pcm_terminal_voltage_table_reference/'
class Rows(HTMLParser):
 def __init__(self):super().__init__();self.row=None;self.cell=None;self.rows=[]
 def handle_starttag(self,t,a):
  if t=='tr':self.row=[]
  if t in ('td','th') and self.row is not None:self.cell=''
 def handle_data(self,d):
  if self.cell is not None:self.cell+=d+' '
 def handle_endtag(self,t):
  if t in ('td','th') and self.cell is not None:self.row.append(' '.join(self.cell.split()));self.cell=None
  if t=='tr' and self.row is not None:self.rows.append(self.row);self.row=None
p=Rows();p.feed(Path(sys.argv[1]).read_text())
raw={r[0]:r[1:3] for r in p.rows if len(r)>=3 and re.fullmatch(r'[12][A-Z][A-Z]?',r[0]) and r[1]!='-'}
# Device coordinates correspond to the existing demonstrator, not measured harness positions.
# name, group, xyz mm, pins
nodes=[
('starter','Starter relay','Power',[335,500,790],'1B'),
('clutch','Clutch switch (CPP)','Cabin',[875,440,450],'1D'),
('pumpRelay','Fuel pump relay','Power',[360,555,780],'1H'),
('ac','A/C relay','Power',[360,475,780],'1I'),
('maf','MAF / IAT','Sensors',[-170,272,670],'1M 1P 1AK 1AR'),
('tank','Fuel tank pressure sensor','Fuel',[2200,80,425],'1N 1AG 1AR'),
('app','Accelerator pedal APP','Cabin',[820,285,455],'1Q 1U 1Y 1AC 1AV'),
('neutral','Neutral switch','Gearbox',[160,520,620],'1S'),
('cruise','Cruise buttons','Cabin',[955,380,1070],'1W 1AQ'),
('pumpSpeed','Fuel pump speed relay','Power',[410,525,790],'1AA'),
('brake','Brake switch','Cabin',[845,400,495],'1AB'),
('fan','Fan controller','Cooling',[-525,210,630],'1AE'),
('can','CAN · connected modules','CAN',[765,120,760],'1AI 1AM'),
('cv','EVAP · vent solenoid','Fuel',[2350,-280,430],'1AS'),
('mainRelay','Main relay','Power',[310,535,790],'1AT 1BE 1BF 2E'),
('alternator','Alternator','Power',[190,-448,495],'1AW 1AX'),
('ignition','Ignition switch / ignition relay','Cabin',[780,430,910],'1AY'),
('ground','Body ground / engine','Ground',[390,612,460],'1AZ 1BB 1BD 1BG 1BH 2H'),
('battery','Battery +','Power',[-20,520,790],'1BA'),
('throttle','Throttle · motor and TP','Intake',[-390,50,660],'2A 2B 2X 2AJ 2AK 2AL 2AO'),
('af','Sensor A/F (upstream of catalyst)','Exhaust',[445,-200,552],'2C 2M 2X 2Y 2Z 2AC 2AD'),
('o2','HO2S · oxygen sensor','Exhaust',[720,-140,300],'2D 2I 2Q'),
('hpfp','HPFP · Spill valve','Fuel',[70,72,795],'2F 2G'),
('rail','Rail pressure sensor','Fuel',[-115,32,690],'2K 2P 2R'),
('map','MAP / BAT','Sensors',[-245,-25,690],'2N 2AG 2AU 2AV'),
('ocv','OCV · valve timing','Engine',[78,-425,728],'2O 2AF'),
('cmp','CMP · camshaft sensor','Sensors',[115,38,745],'2S 2X'),
('knock','KS · knock sensor','Sensors',[180,-210,570],'2U 2V 2X'),
('ckp','CKP · crankshaft sensor','Sensors',[125,-415,390],'2W 2X'),
('wastegate','Control solenoid','Intake',[360,-320,740],'2AA'),
('purge','EVAP · canister purge','Fuel',[-240,315,665],'2AB'),
('swirlSwitch','Swirl position sensor','Intake',[-290,-340,670],'2AE'),
('ect1','ECT 1 · coolant temperature','Cooling',[-65,-475,710],'2AH'),
('egr','Valve EGR','Exhaust',[235,-160,750],'2AM 2AN 2AQ 2AR'),
('ect2','ECT 2 · coolant temperature','Cooling',[-560,-350,650],'1AR 2AP'),
('ectGround','Ground ECT · common terminal','Ground',[-100,-420,710],'2AY'),
('swirl','Intake swirl solenoid','Intake',[-280,35,705],'2AS'),
('coil1','Ignition coil 1','Ignition',[40,-355,837],'2BA'),
('coil2','Ignition coil 2','Ignition',[40,-245,837],'2AW'),
('coil3','Ignition coil 3','Ignition',[40,-135,837],'2AX'),
('coil4','Ignition coil 4','Ignition',[40,-25,837],'2AT'),
('inj1','Injector 1','Fuel',[-67,-355,655],'2BB 2BG'),
('inj2','Injector 2','Fuel',[-67,-245,655],'2BC 2BH'),
('inj3','Injector 3','Fuel',[-67,-135,655],'2BD 2BH'),
('inj4','Injector 4','Fuel',[-67,-25,655],'2AZ 2BG'),
('injectorRelay','Injector relay','Power',[415,485,790],'2BE 2BF'),
]
out=[];used=set()
for i,title,cat,pos,pins in nodes:
 ids=pins.split()
 assert all(x in raw for x in ids), (i,ids)
 used.update(ids);out.append(dict(id=i,title=title,category=cat,pos=pos,pins=ids,search=raw[ids[0]][1]))
assert set(raw)==used, set(raw)-used
def kind(s):
 s=s.lower()
 if 'ground' in s:return 'Ground'
 if 'can (' in s:return 'CAN'
 if any(x in s for x in ['power supply','constant voltage','sensor voltage','ignition switch']):return 'Power'
 if any(x in s for x in ['control','igt','fuel injection','actuator','relay']):return 'Control'
 return 'Signal'
# Minimal factual fields: no copied service procedure, no voltages or OEM wire colours.
pins=[dict(pin=k,kind=kind(v[0]),nodes=[n['id'] for n in out if k in n['pins']]) for k,v in raw.items()]
(P/'pcm.json').write_text(json.dumps(dict(source=SOURCE,nodes=out,pins=pins,positionStatus='approximate',wireColorStatus='visualization only'),ensure_ascii=False,indent=2))
print(len(pins),'active pins;',len(out),'device nodes;',sum(len(n['pins']) for n in out),'endpoint associations')
