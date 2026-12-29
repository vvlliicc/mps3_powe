// BL is the service model. The other two presets are independent body studies.
export const modelChoices = [
  { code: 'bl', name: 'Mazda 3 MPS · BL', detail: 'Hatchback · Service views', color: '#cc4145',
    body: 'M3 26 Q3 19 11 17 L25 13 Q40 3 50 3 L75 4 85 6 82 8 89 16 93 19 92 28 86 30 6 30 Z',
    glass: 'M28 14 Q42 5 50 5 L54 5 52 13 Z M56 5 L69 6 72 12 54 13 Z M71 6 L78 8 81 11 74 12 Z', accent:'M14 16 19 13 25 13' },
  { code: 'bk', name: 'Mazda 3 MPS · BK', detail: 'Hatchback · Exterior only', color: '#d96148',
    body: 'M3 27 4 20 10 16 26 14 42 5 Q46 3 54 3 L77 3 86 5 82 7 90 16 92 18 92 28 86 30 6 30 Z',
    glass: 'M29 14 43 6 48 5 54 5 52 14 Z M56 5 70 5 72 13 54 14 Z M72 5 77 6 83 12 74 13 Z', accent:'M32 23 60 22' },
  { code: 'gg', name: 'Mazda 6 MPS · GG', detail: 'Sedan · Exterior only', color: '#b4c2d0',
    body: 'M2 27 3 21 8 18 26 15 42 6 Q49 3 61 6 L78 14 92 15 94 17 93 28 86 30 6 30 Z',
    glass:'M30 15 43 8 48 7 52 7 51 15 Z M54 7 61 8 74 14 53 15 Z', accent:'M80 14 90 13 92 14' }
]

export function currentModel(preset) {
  return modelChoices.find(c => c.code === preset)?.code || 'bl'
}

export function modelPreset(code) {
  if (!modelChoices.some(c => c.code === code)) throw Error('Unknown Mazda model')
  return code === 'bl' ? 'car' : code
}

export function linkModel(code) {
  const hash = '#' + code
  if (location.hash !== hash) {
    try { history.replaceState(history.state, '', hash) }
    catch { /* A local file may disallow changes to its address. */ }
  }
}

function illustration(car) {
  const wheels = [20,74].map(x => '<circle cx="'+x+'" cy="28" r="7.9" fill="#14191c"/><circle cx="'+x+'" cy="28" r="4.9" fill="#637078" stroke="#d6dddf" stroke-width="1.2"/><circle cx="'+x+'" cy="28" r="1.6" fill="#202427"/>').join('')
  return '<svg viewBox="0 0 96 39" aria-hidden="true" focusable="false">'+
    '<path d="'+car.body+'" fill="'+car.color+'"/><path fill="#213139" d="'+car.glass+'"/>'+
    '<path d="'+car.accent+'" fill="none" stroke="'+car.color+'" stroke-width="1.7"/>'+
    '<path d="M5 21 15 18 11 21Z" fill="white"/><path d="M84 18h8v3h-5Z" fill="#ac1625"/>'+
    '<path d="M28 27H66" stroke="#101922" stroke-opacity=".46" stroke-width="2"/>'+wheels+'</svg>'
}

export function initModelPicker({trigger, panel, select, settings}) {
  const buttons = modelChoices.map(car => {
    const b = document.createElement('button')
    b.type = 'button'
    b.dataset.model = car.code
    b.innerHTML = illustration(car)+'<span><strong>'+car.name+'</strong><small>'+car.detail+'</small></span>'+
      '<svg class="selectedMark" aria-hidden="true" viewBox="0 0 20 20"><path d="M4 10l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    b.onclick = () => { close(true); select(car.code) }
    return b
  })
  panel.querySelector('.modelOptions').append(...buttons)
  const configure = panel.querySelector('#configureBL')
  configure.onclick = () => { close(true); settings() }

  function position() {
    if (panel.hidden) return
    const box = trigger.getBoundingClientRect()
    const center = box.left + box.width / 2
    panel.style.left = Math.max(8,Math.min(center - panel.offsetWidth / 2, innerWidth - panel.offsetWidth - 8))+'px'
    panel.style.top = (box.bottom + 6)+'px'
    panel.style.maxHeight = Math.max(80,innerHeight - box.bottom - 16)+'px'
  }
  function close(restore=false) {
    if (panel.hidden) return
    panel.hidden = true
    trigger.setAttribute('aria-expanded','false')
    if (restore) trigger.focus({preventScroll:true})
  }
  function show() {
    const current = currentModel(document.body.dataset.preset)
    for (const b of buttons) b.setAttribute('aria-pressed', String(current === b.dataset.model))
    trigger.setAttribute('aria-expanded','true')
    panel.hidden = false
    position()
    buttons.find(b=>b.dataset.model===current).focus({preventScroll:true})
  }
  function outside(e) {
    if (!panel.hidden && !panel.contains(e.target) && !trigger.contains(e.target)) close()
  }
  document.addEventListener('pointerdown',outside,true)
  document.addEventListener('focusin',outside,true)
  window.addEventListener('hashchange',()=>close())
  window.addEventListener('resize',position)
  panel.addEventListener('keydown',e=>{
    e.stopPropagation()
    if (e.key==='Escape') { e.preventDefault(); close(true);return }
    const all = [...buttons,configure], index = all.indexOf(document.activeElement)
    const next = {ArrowUp:(index+all.length-1)%all.length,ArrowDown:(index+1)%all.length,Home:0,End:all.length-1}[e.key]
    if (Number.isInteger(next)) { e.preventDefault(); all[next].focus() }
  })
  trigger.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();e.stopPropagation();show()
    }
    if(e.key==='Escape'&&!panel.hidden){e.stopPropagation();close(true)}
  })
  return () => panel.hidden ? show() : close(true)
}
