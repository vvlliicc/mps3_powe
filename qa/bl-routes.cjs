// Original route flags stay fixed across model changes. Require an explicit
// disposition, an ESI drawing reference and current geometric evidence.
const assert=require('node:assert/strict')
const code=value=>'`'+value+'`'
const retained={
  'bpvHose/inlet':['08464, 12023 #13–14','Small intake-manifold pressure reference to the bypass valve. The large return goes to the inlet duct.'],
  'swirl/vacHose':['05758, 12023 #19–20','Swirl solenoid supply from the vacuum chamber.'],
  'filler/fillerCap':['12203 #12, 16','Cap at the outer end of the filler neck.'],
  'fresh1/upperTie':['12023 #7','Intake tabs on the upper support. Contact location inferred from the illustrated mounting hardware.']
}
function evidence(pair){
  if(retained[pair])return retained[pair]
  switch(pair){
    case 'airbox/fresh2':return ['12023 #6, 8–9','Duct 3 joins duct 2 to the lower airbox.']
    case 'bpv/coldPipe':return ['08464, 12023 #11, 14, 16','Bypass valve seated on the intercooler boss.']
    case 'inlet/vacSwirl':return ['05758, 12023 #19–21','The actuator line ends at the solenoid and actuator.']
    case 'vacHose/vacSwirl':return ['05758, 12023 #19–20','Solenoid separates the two vacuum lines.']
    case 'filler/fuelTank':return ['12070 #5–7','Rubber joint spans the gap between pipe and tank.']
    case 'filler/refuel':
    case 'joinFuel/refuel':return ['12070 #3, 5–7','Non-return valve inside the tank per id0114d9815300.']
    case 'joinFuel/ventFuel':return ['12203 #5–6','Separate filler and breather stubs.']
  }
  const ids=pair.split('/')
  if(ids.includes('filler'))return ['12203 #16','Filler neck follows the arch. Body clearance estimated.']
  if(ids.includes('joinFuel'))return ['12203 #5','Short coupling at the tank. Body clearance estimated.']
  if(ids.includes('ventFuel'))return ['12203 #6','Short breather coupling to the integral metal pipe.']
  if(ids.includes('boostPipe'))return ['12023 #11, 24–25','Turbo to intercooler. Shield and cowl relief estimated.']
  if(ids.includes('coldPipe'))return ['12023 #10–11, 16–17','Intercooler outlet to throttle body below the shroud.']
  for(let i=1;i<=3;i++)if(ids.includes('fresh'+i))
    return ['12023 #'+(6+i),['','Intake mouth above the support.','Flexible duct between sections 1 and 3.','Lower elbow into the airbox.'][i]+' Passage estimated.']
  assert.fail('Unreviewed route pair '+pair)
}
module.exports=function report(x){
  const rows=x.routeReview
  const fuel=rows.filter(r=>r.pair.split('/').some(k=>['filler','joinFuel','ventFuel'].includes(k)))
  const air=rows.filter(r=>!fuel.includes(r))
  assert.equal(fuel.length,20)
  assert.equal(air.length,23)
  assert.deepEqual(rows.filter(r=>r.observed).map(r=>r.pair).sort(),Object.keys(retained).sort())
  function list(title,series){
    return ['## '+title,'','| Model pair | Gap (mm) | ESI figure and positions | Interpretation |','| --- | ---: | --- | --- |',
      ...series.map(({pair,observed,endpoints,gapMM})=>{
        assert(observed?gapMM===0&&endpoints.length===6:gapMM>0&&!endpoints.length,pair)
        const [ref,note]=evidence(pair)
        return '| '+code(pair)+' | '+(observed?'Contact':gapMM.toFixed(2))+' | '+ref+' | '+note+' |'
      }),'']
  }
  const {clampDimensions,pilotRecessMM,shaftClipMM,jointClipMM,serviceInterfaces}=x.staticChecks
  const terminals=x.tubeEnds.filter(e=>!e.end).map(first=>{
    const last=x.tubeEnds.find(e=>e.id===first.id&&e.run===first.run&&e.end)
    assert(last&&last.gapMM===0&&first.gapMM===0)
    const host=e=>e.target===e.id?'Same assembly, separate primitive':code(e.target)
    return '| '+code(first.id)+' · '+first.run+' | '+host(first)+' | '+host(last)+' | '+(first.cuff?'Inner lips':first.segments+' / '+first.of)+' |'
  })
  assert.equal(terminals.length,42)
  return [
    '# BL fuel and intake follow-up','',
    '**Review remains open.** The previous stock scan flagged 20 fuel pairs and 23 intake pairs. The same [43 pairs](bl-route-baseline.json) now show 39 static separations and four retained contacts. The full [inventory](bl-contacts.csv) also includes electrical overlays, connected parts and unrelated contacts.','',
    'Use the [BL check commands](BL.md#reproduce-the-checks) to regenerate these results. In the JSON, each retained pair includes the bounding coordinates of its contact in scene units. Run '+code('node qa/bl-check.cjs --routes wgReturn ventFuel')+' to inspect any group. That diagnostic also includes optional geometry. The tables here use the stock configuration.','',
    'Source keys refer to the BL workshop archive d9e3-1a-22c v17, section '+code('esicont/srvc/html')+'. The short numbers 05758 and 08464 stand for '+code('am3uuw00005758')+' and '+code('am3uuw00008464')+'. The others use the prefix '+code('am3zzw000')+'. The drawings identify parts and routing relationships. Body reliefs, clearances and exact coordinates remain estimates. No Mazda acceptance limit is assigned to the separations below.','',
    '## Steering pump and washer branches','',
    'The two rigid steering runs are counted in the line tests. The suction and return hoses (6 and 7 in am3uuw00006911) belong to the pump group. The [pump test](bl-pumps.cjs) checks the pressure bolt and its two sealing washers separately. The eight windscreen and rear washer hose sections are also separate from the main line count. See [drawings and inspection views](../docs/fluids.md).','',
    ...list('Fuel and EVAP',fuel),...list('Air, boost and vacuum',air),
    '## Connection corrections','',
    '- The two swirl hoses share item 19 on '+code('am3zzw00012023')+'. The wastegate solenoid now has a separate inlet-duct return at item 22 and an actuator hose at item 32. The purge check valve and both adjacent hose runs follow '+code('am3zzw00012147')+' and '+code('am3zzw00008552')+'.',
    '- The bypass valve sits on the intercooler. Its smaller reference line and larger recirculation hose remain one selectable group. The metal breather pipe belongs to the filler neck. The tank breather hose and filler joint are separate sleeved connections.',
    '- A schematic fuel feed connects the pump and high-pressure pump through the represented connectors. The EVAP line reaches the purge solenoid from the canister. Connector internals and actual hose bore continuity still require inspection.','',
    '## Hose and pipe ends','',
    'Each row below checks both ends of the original tube mesh before group merging. The last column shows how many longitudinal segments the test examined at each end. The two sleeved fuel connections use the inner lips at both ends and check each lip against the hose wall. All '+x.tubeEnds.length+' ends touch their nominated surfaces. A patch touching its host cannot establish insertion depth, sealing or continuous flow. The PCV hose now ends closer to the manifold wall. The short MAF sleeve follows the intake duct.','',
    '| Group and tube | First host | Last host | End segments / total |','| --- | --- | --- | --- |',...terminals,'',
    '## Axial installation measurements','',
    'The check measures the original model surfaces before merging. Each stop is the bead face nearest the hose. The two breather dimensions use the band edge. The filler dimensions use the band center. The filler reference is applied at both ends as a modeling assumption. Nominal values below have no added factory tolerance.','',
    '| Figure | Measured feature | Model (mm) | Drawing (mm) |','| --- | --- | ---: | ---: |',
    ...clampDimensions.map(({figure,label,mm,min,max})=>'| '+code(figure)+' | '+label+' | '+mm+' | '+(min===max?min:'≤ '+max)+' |'),
    '| '+code('am3zzw00007712')+' | Pilot bearing recess from crankshaft end | '+pilotRecessMM+' | 4.0–5.0 |',
    '| '+code('am3zzw00008761')+' | Left drive shaft clip outside diameter, opening up | '+shaftClipMM+' | 33.2 |',
    '| '+code('am3uuw00006183')+' | Joint shaft clip outside diameter, opening up | '+jointClipMM+' | ≤ 31.2 |','',
    'The 8–12 mm detail and 30° orientation marks in view A of '+code('am3zzw00012204')+' have not been validated. Clamp ears, torque, hose stiffness, pressure integrity and insertion under load remain open.','',
    '## Other regression checks','',
    'The test requires exactly these solid contacts in the assembled pose. A listed contact checks the modeled connection. It does not measure bearing load, oil level, steering travel, spring travel, actual belt wrap or hydraulic pressure.','',
    '| Part | Expected solid contacts |','| --- | --- |',
    ...Object.entries(serviceInterfaces).map(([k,v])=>'| '+code(k)+' | '+v.map(code).join(', ')+' |'),'',
    'Referenced drawings include '+code('am3zzw00008404')+' for the clutch, '+code('am3zzw00005931')+' and '+code('am3zzw00013321')+' for the A26M-R, '+code('am3uuw00005749')+' for front brake hoses and '+code('am3zzw00008594')+' and '+code('am3zzw00021083')+' for the drive system. The brake liner openings and seven-pulley belt geometry are estimates. The detailed transmission fluid reference is illustrative.',''
  ].join('\n')
}
