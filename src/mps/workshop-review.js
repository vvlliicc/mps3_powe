// Use the same registers as the inspection cards. A missing figure row never
// gets a 3D action, and an assembly-level mapping stays labelled as such.
import additions from '../bl/esi-targets.json'
const labels={
  dimension:'Measured feature', partial:'Partial match', discrepancy:'Discrepancy',
  unresolved:'Unresolved', direct:'Named group', group:'Assembly only', open:'Missing in 3D',
  excluded:'Other variant'
}
const labelFor=key=>labels[key]||key[0].toUpperCase()+key.slice(1)
const titles={bk:'3 BK',bl:'3 BL',gg:'6 GG',fig:'BL drawings'}
const note={
  direct:'The drawing identifies a model group. Installation and service limits require a separate check.',
  group:'The model shows the larger assembly. The individual item has yet to be checked separately.',
  open:'No model group has been identified for this position.',
  excluded:'This version is outside the selected model specification.'
}
const generatorSections={
  'am3uuw00006094:1':{part:'genBLRotor',title:'Show rotor group',description:'Drive side · pulley, rotor, front bearing and front housing (3–6).'},
  'am3uuw00006094:2':{part:'genBLStator',title:'Show stator group',description:'Rear side · insulator, stator, rectifier, regulator and rear housing (7–11).'}
}
const node=(tag,text,cls)=>{
  const el=document.createElement(tag)
  if(text!=null)el.textContent=text
  if(cls)el.className=cls
  return el
}
const normal=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()

// Keep the numbered review drawings on the part itself, including in the
// downloaded model. An assembly link must never promote a part to an OEM match.
export function linkBLDrawings(parts,drawings,mazda){
  for(const [article,fig,num,title,,,status,ids] of drawings){
    if(status!=='direct'&&status!=='group')continue
    const url=mazda+'esicont/srvc/html/'+article+'.html'
    const n=Number(num),group=status==='group'
    for(const id of ids){
      const p=parts[id]
      if(!p||p.vehicle||!Number.isInteger(n))throw Error('Invalid BL drawing link '+id)
      const rows=p.esi??=[]
      const existing=rows.find(r=>r.url===url&&r.fig===fig&&r.n===n)
      if(existing){
        if(existing.group!==group)throw Error('Conflicting BL assembly status '+id+' '+fig+'/'+n)
        continue
      }
      rows.push({url,fig,n,title,group})
      p.search=[p.search||'',article,fig,title].join(' ')
    }
  }
}

export function reviewData({parts,groups,drawings,mazda}){
  const lists={bk:[],bl:[],gg:[],fig:[]}
  const add=(car,entry)=>{
    entry.search=normal([entry.title,entry.ref,entry.source,entry.extra,...entry.ids,
      ...entry.ids.map(id=>parts[id].name)].join(' '))
    lists[car].push(entry)
  }
  for(const [id,[status,source,observation,open,url]] of Object.entries(groups)){
    const p=parts[id]
    add(p.vehicle||'bl',{title:p.name,ref:id,status,source,observation,open,ids:[id],
      url:url||p.doc||p.manual||p.esi?.[0]?.url,extra:[p.system,p.oem?.code].filter(Boolean).join(' ')})
  }
  for(const [article,fig,num,topic,title,scope,status,ids,set] of drawings){
    const sample=set==='esi-rear-brakes'?'Rear brake supplement':'Main sample'
    const added=Object.hasOwn(additions,fig+':'+num)
    const option=ids.some(id=>!!parts[id].alternative)
    const drawingKey=fig+':'+num
    const section=generatorSections[drawingKey]
    add('fig',{title,added,option,drawingKey,section,ref:topic+' · '+fig+' #'+num,status,ids,
      source:article+' · '+scope+' · '+sample,observation:section?section.description+' The drawing groups these parts together. Fit and running clearances remain open.':note[status],extra:option?'optional equipment':'',
      url:mazda+'esicont/srvc/html/'+article+'.html'})
  }
  for(const [key,list] of Object.entries(lists))list.sort((a,b)=>
    (key==='fig'?a.ref:a.title).localeCompare(key==='fig'?b.ref:b.title,'en',{numeric:true}))
  return lists
}

// A numbered position can point to several separate physical locations.
// The two grouped callouts in the BL supplement name generator sections.
export function assemblyTargets(row){
  if(!row.added)return []
  if(row.status==='group'&&row.section)return [row.section.part]
  return row.status==='direct'?row.ids:[]
}

export function matchingRows(rows,status,term){
  const words=normal(term).split(' ')
  return rows.filter(r=>(status==='added'?r.added:status==='option'?r.option:!status||r.status===status)&&words.every(w=>r.search.includes(w)))
}

export function initWorkshopReview(data){
  const by=id=>document.getElementById(id)
  const dialog=by('workshopReview'),list=by('reviewResults'),tabs=by('reviewVehicles')
  const filter=by('reviewType'),input=by('reviewTerm'),count=by('reviewCount')
  let current='',lists,termResults=[]
  function entry(r){
    const item=node('details'),head=node('summary'),title=node('div')
    title.append(node('strong',r.title),node('small',r.ref))
    head.append(title,node('span',labelFor(r.status),'reviewBadge'))
    item.dataset.status=r.status
    item.append(head)
    item.addEventListener('toggle',()=>{
      if(!item.open||item.childElementCount>1)return
      const body=node('div',null,'reviewBody')
      if(r.option)body.append(node('span','Optional equipment · check vehicle specification','reviewOption'))
      if(r.source)body.append(node('small',r.source))
      body.append(node('p',r.observation))
      if(r.open)body.append(node('b','Still open'),node('p',r.open))
      const tools=node('div',null,'reviewActions')
      const assemblies=assemblyTargets(r)
      const multiple=assemblies.length>1
      function action(target,title,id,mode){
        const button=node('button',title,mode==='assembly'?'assemblyLink':null)
        if(multiple)button.setAttribute('aria-label',title+' · '+data.parts[id].name)
        button.onclick=()=>{dialog.close();data.inspect(id,mode)}
        target.append(button)
      }
      if(assemblies.length===1)action(tools,r.section?.title||'Show assembly',assemblies[0],'assembly')
      if(r.section)action(tools,'Complete generator','alternator','assembly')
      for(const id of r.ids){
        if(multiple){
          const row=node('div',null,'reviewLocation')
          row.append(node('span',data.parts[id].name))
          action(row,'Assembly',id,'assembly')
          action(row,'Part',id)
          tools.append(row)
        }else action(tools,current==='fig'?data.parts[id].name+' · 3D':'Inspect in 3D',id)
      }
      if(typeof r.url==='string'&&r.url.startsWith('https://')){
        const link=node('a','Workshop source ↗')
        link.href=r.url
        link.rel='noreferrer'
        link.target='_blank'
        tools.append(link)
      }
      body.append(tools)
      item.append(body)
    })
    return item
  }
  function more(start){
    const rows=termResults.slice(start,start+40)
    list.append(...rows.map(entry))
    const next=start+rows.length
    if(next>=termResults.length)return
    const button=node('button','Show more · '+(termResults.length-next)+' remaining','reviewMore')
    button.onclick=()=>{
      button.remove()
      more(next)
      list.children[next].querySelector('summary').focus({preventScroll:true})
    }
    list.append(button)
  }
  function render(){
    const rows=lists[current]
    termResults=matchingRows(rows,filter.value,input.value)
    count.textContent=termResults.length+' of '+rows.length+(current==='fig'?' drawing positions · 2011–13 BL ESI':' groups · '+({bk:'2007 Mazda 3 MPS',bl:'2013 Mazda 3 MPS',gg:'2006 Mazda 6 MPS'})[current])
    list.replaceChildren()
    list.scrollTop=0
    if(termResults.length)more(0)
    else list.append(node('p','No matching entries. Try another term or filter.'))
  }
  function choose(key,filterKey){
    current=key
    for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.key===key))
    input.value=''
    const counts=new Map()
    for(const row of lists[key])counts.set(row.status,(counts.get(row.status)||0)+1)
    filter.replaceChildren(new Option(key==='fig'?'All positions':'All checks',''))
    if(key==='fig'){
      for(const [code,title] of [['added','Added in v0.3.6'],['option','Optional equipment']]){
        const total=lists.fig.filter(row=>row[code]).length
        if(total)filter.add(new Option(title+' · '+total,code))
      }
    }
    for(const [status,n] of counts)filter.add(new Option(labelFor(status)+' · '+n,status))
    filter.value=key==='fig'?(filterKey||''):''
    render()
  }
  function open(target){
    if(!lists){
      lists=reviewData(data)
      for(const [key,title] of Object.entries(titles)){
        const tab=node('button',title+' ')
        tab.append(node('small',String(lists[key].length)))
        tab.dataset.key=key
        tab.onclick=()=>choose(key)
        tabs.append(tab)
      }
    }
    if(by('updates').open)by('updates').close()
    const preset=document.body.dataset.preset
    const car=preset==='gg'||preset==='bk'?preset:'bl'
    if(target==='added')choose('fig','added')
    else if(target==='fig')choose('fig',lists.fig.some(r=>r.status==='open')?'open':'')
    else if(!current||car!==(current==='fig'?'bl':current))choose(car)
    if(!dialog.open)dialog.showModal()
  }
  filter.onchange=input.oninput=render
  by('browseReview').onclick=open
  by('browseAdditions').onclick=()=>open('added')
  by('dismissReview').onclick=()=>dialog.close()
  dialog.addEventListener('keydown',e=>e.stopPropagation())
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
  // A direct part or vehicle link must also dismiss the modal when
  // the browser navigates within this single document.
  window.addEventListener('hashchange',()=>{
    if(dialog.open&&!['#review','#review-new','#review-missing'].includes(location.hash))dialog.close()
  })
  dialog.addEventListener('close',()=>{
    if(['#review','#review-new','#review-missing'].includes(location.hash))try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
  })
  return open
}
