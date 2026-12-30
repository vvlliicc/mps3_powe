import releases from './releases.json'
const repository='https://github.com/vvlliicc/mps3_powe'
const current=releases[0].version
export function isNewer(value,base=current){
 const semver=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
 if(typeof value!=='string'||!semver.test(value))return false
 const old=base.split('.').map(Number)
 for(const [i,n] of value.split('.').map(Number).entries())if(n!==old[i])return n>old[i]
 return false
}
export function initReleases(){
 const by=id=>document.getElementById(id)
 const badge=by('release'),panel=by('updates'),check=by('checkRelease'),reload=by('reloadGarage'),message=by('versionState')
 const onServer=location.protocol==='https:' && location.pathname.endsWith('/garage/')
 const elt=(name,text)=>{const el=document.createElement(name);el.textContent=text;return el}
 for(const {version,date,title,changes,published=true} of releases){
  const item=elt('article',''),tag=elt('a','View v'+version+' on GitHub ↗')
  tag.href=repository+'/tree/v'+version;tag.rel='noreferrer';tag.target='_blank'
  const list=elt('ul','')
  for(const change of changes)list.append(elt('li',change))
  const stamp=elt('time',date);stamp.dateTime=date
  const heading=elt('div','');heading.className='releaseStamp'
  heading.append(elt('b','v'+version+(published?'':' · Local build')),stamp)
  item.append(heading,elt('h3',title),list)
  if(published&&(onServer||version!==current))item.append(tag)
  by('releaseLog').append(item)
 }
 const label='v'+current
 const preview=releases[0].manualSignOff!=='accepted'
 if(preview){
  const review=onServer?elt('a','Technical review · open ↗'):elt('span','Local preview · Technical review in progress')
  if(onServer){
   review.href=repository+'/tree/v'+current+'/qa'
   review.rel='noopener noreferrer'
   review.target='_blank'
  }
  review.id='reviewLink'
  by('releaseLog').before(review)
 }
 const seenKey='mps3-powe:seen-release'
 const showVersion=()=>{
  const caption=elt('span',"What's new")
  badge.replaceChildren(caption,document.createTextNode((preview?'Preview ':'')+label))
  badge.title="What's new · "+label+' · '+releases[0].date
 }
 showVersion()
 try{badge.classList.toggle('unread',localStorage.getItem(seenKey)!==current)}catch{}
 window.addEventListener('storage',e=>{if(e.key===seenKey&&e.newValue===current)badge.classList.remove('unread')})
 const update=(version)=>{
  const newer=isNewer(version)
  reload.hidden=!newer
  badge.classList.toggle('fresh',newer)
  if(newer){badge.textContent='New v'+version;badge.title='Update available · open release notes'}
  else showVersion()
  message.textContent=newer?'You are using '+label+'. Version '+version+' is ready. Reload when you are finished.':
    version===current?'You are running the latest release, '+label+'.':'This tab is running '+label+'. The server is on v'+version+'.'
 }
 let last=0
 async function poll(force=false){
  if(!onServer||document.hidden||check.disabled||(!force&&Date.now()-last<60000))return
  last=Date.now();check.disabled=true
  if(force)message.textContent='Checking for updates…'
  try{
   const response=await fetch(new URL('version.json',location.href),{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(8000)})
   if(!response.ok)throw Error()
   const {version}=await response.json()
   if(version!==current&&!isNewer(version)&&!isNewer(current,version))throw Error()
   update(version)
  }catch{message.textContent='Running '+label+'. The update check is currently unavailable.'}
  finally{check.disabled=false}
 }
 const open=()=>{
  if(!panel.open)panel.showModal()
  badge.classList.remove('unread')
  try{localStorage.setItem(seenKey,current)}catch{}
  poll(true)
 }
 badge.onclick=open
 panel.addEventListener('keydown',e=>e.stopPropagation())
 panel.onclick=e=>{if(e.target===panel)panel.close()}
 by('closeUpdates').onclick=()=>panel.close()
 check.onclick=()=>poll(true)
 reload.onclick=()=>location.reload()
 message.textContent=onServer?'Running '+label+'.':'Local copy · '+label+'. Live update checks are off.'
 check.hidden=!onServer
 if(onServer){
  setInterval(()=>poll(),180000)
  document.addEventListener('visibilitychange',()=>poll())
  poll()
 }
 if(location.hash==='#updates')open()
 window.addEventListener('hashchange',()=>{if(location.hash==='#updates')open()})
 return open
}
