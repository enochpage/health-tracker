import {week,guides,dayIndex,key,shift,period,getPlan} from './plan.js'
import {sync,merge,setupLink,repoLink,verifyOwner} from './sync.js'
import {label,moveKey,snapshot,completionCount,sessionNote,unlogged} from './journal.js'
import {remember,restore,forget} from './connection.js'

const $=id=>document.getElementById(id)
const paths={
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 moon:'<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>',
 book:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18m4-13h3m-3 4h2M3 7h3M3 12h3M3 17h3"/>',
 prev:'<path d="m15 6-6 6 6 6"/>',next:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
 tick:'<path d="m5 12 4.5 4.5L19 7"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
 timer:'<circle cx="12" cy="14" r="8"/><path d="M12 10v4l2 1M10 2h4m3.8 6 1.7-2"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h1"/>',
 share:'<path d="M12 15V2m-4 4 4-4 4 4M7 10H4v11h16V10h-3"/>',
 play:'<path d="M7 4v16l12-8z" fill="currentColor"/>',pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 reset:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',spark:'<path d="M12 2Q12 12 2 12q10 0 10 10 0-10 10-10Q12 12 12 2Z"/>'
}
const icon=(name,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
const fmt=(d,options)=>d.toLocaleDateString('en-US',options)
const fmtDay=d=>fmt(d,{weekday:'long',month:'long',day:'numeric'})
const fmtShort=d=>fmt(d,{month:'short',day:'numeric'})
const duration=s=>s%60?(s<60?s+' sec':Math.floor(s/60)+'m '+s%60+'s'):s/60+' min'
const storageKey='dayfold.journal.v1'
let records={},readError=false
function error(message){$('error').hidden=false;$('error').textContent=message}
try{
 const stored=JSON.parse(localStorage.getItem(storageKey)||'{}')
 records=merge({},stored)
 if(Object.values(stored).some(entry=>entry.completion===undefined))persist()
}
catch{readError=true;error('Can’t read saved data. Changes are temporary. Copy your journal before closing.')}
let now=new Date(),date=now,slot=dayIndex(date)>=5?0:period(now),day,plan,id,row,moves,activeTimer,toastId
let revision=0,failures=0,retryAfter=0,activeRequest,paused=false
let token='',syncing=false,queue=false,syncTimeout
const empty=()=>({updated:0,note:'',done:[],mini:false})
function toast(message){
 $('message').textContent=message
 clearTimeout(toastId)
 toastId=setTimeout(()=>$('message').textContent='',3000)
}
function persist(){
 try{
  if(readError)return false
  localStorage.setItem(storageKey,JSON.stringify(records))
  $('error').hidden=true
  return true
 }catch{error('Device storage unavailable. Copy your journal before closing.');return false}
}
function showCompletion(){
 const summary=row.completion
 const count=summary?completionCount(summary):''
 $('completion').hidden=!count
 $('completionCount').textContent=count
 $('finished').textContent=summary?.completed.join(', ')||'None'
 $('unfinished').textContent=summary?.unfinished.join(', ')||'None'
 $('copy').disabled=!count&&!row.note.trim()
 $('copyFallback').hidden=true
}
function save({noteOnly=false}={}){
 if(!noteOnly||!row.completion)row.completion=snapshot(id,row)
 showCompletion()
 row.updated=Math.max(Date.now(),row.updated+1)
 records[id]=row
 $('saved').textContent=persist()?'Saved locally':'Unsaved'
 revision++
 if(!token||paused)return
 syncText('Pending','Changes are waiting for GitHub.')
 schedule(2200)
}
function syncText(title,msg){
 $('syncLabel').textContent=title
 $('syncStatus').textContent=msg
 $('journal').classList.toggle('online',!!token)
 $('privacy').textContent=token?'GitHub · '+title:'On this device'
}
function controls(connected,busy=false){
 $('connect').hidden=connected
 $('connected').hidden=!connected
 $('disconnect').disabled=busy
 $('retry').disabled=busy
 for(const input of $('connect').elements)input.disabled=busy
}
function schedule(delay){
 clearTimeout(syncTimeout)
 syncTimeout=setTimeout(()=>void send(),Math.max(delay,retryAfter-Date.now()))
}
function deadline(){
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),20000)
 return {controller,clear:()=>clearTimeout(timeout)}
}
async function send(){
 if(!token||paused)return
 if(syncing){queue=true;return}
 if(Date.now()<retryAfter){schedule(0);return}
 clearTimeout(syncTimeout)
 syncing=true
 const current=token,version=revision
 const {controller,clear}=deadline()
 activeRequest=controller
 syncText('Syncing','Checking GitHub…')
 try{
  const result=await sync(current,structuredClone(records),controller.signal)
  if(current!==token||controller.signal.aborted)return
  const before=row.updated
  records=merge(records,result)
  persist()
  if(records[id]?.updated>before)render()
  else if(records[id])row=records[id]
  if($('book').open)report()
  failures=0
  retryAfter=0
  if(version===revision){
   syncText('Synced','Public journal updated at '+new Date().toLocaleTimeString())
  }else{
   syncText('Pending','Finishing your latest changes…')
   queue=true
  }
 }catch(e){
  if(current!==token)return
  queue=false
  if(e.kind==='auth'){
   await disconnect(e.message)
  }else if(e.kind==='pause'||e instanceof SyntaxError){
   paused=true
   syncText('Paused',e.kind==='pause'?e.message:'Invalid GitHub response. Check the journal and retry.')
  }else{
   const wait=e.delay||Math.min(300000,5000*2**failures++)
   if(e.delay>=60000)retryAfter=Date.now()+wait
   syncText('Pending',(e.kind?e.message:'GitHub unavailable.')+' Retrying automatically.')
   schedule(wait)
  }
 }finally{
  clear()
  activeRequest=null
  syncing=false
  if(queue){queue=false;schedule(0)}
 }
}
function stopSync(){
 token=''
 paused=false
 queue=false
 failures=retryAfter=0
 activeRequest?.abort()
 clearTimeout(syncTimeout)
}
async function disconnect(message){
 stopSync()
 controls(true,true)
 try{
  await forget()
  channel?.postMessage('disconnect')
  controls(false)
  syncText(message?'Reconnect':'Off',message||'Connection removed from this device. Past public commits remain on GitHub.')
  if(message&&!$('book').open)toast('Open Journal to reconnect GitHub.')
 }catch{
  controls(true)
  $('retry').disabled=true
  syncText('Paused','Could not remove the stored connection. Tap Disconnect again or revoke the token on GitHub.')
 }
}
const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('dayfold.connection'):null
if(channel)channel.onmessage=e=>{
 if(e.data==='disconnect'){
  stopSync()
  controls(false)
  syncText('Off','Disconnected on this device.')
 }
}
async function restoreConnection(){
 controls(false,true)
 try{
  token=await restore()
  controls(!!token)
  if(token)void send()
 }catch{
  controls(false)
  syncText('Off','Could not read the saved connection. Reconnect to enable automatic sync.')
 }
}
$('repoLink').href=repoLink
$('setup').href=setupLink
$('connect').onsubmit=async e=>{
 e.preventDefault()
 const candidate=$('token').value.trim()
 if(!candidate.startsWith('github_pat_')){syncText('Off','Use a fine-grained GitHub token.');return}
 controls(false,true)
 syncText('Checking','Verifying your GitHub account…')
 const {controller,clear}=deadline()
 try{
  await verifyOwner(candidate,controller.signal)
  await remember(candidate)
  token=candidate
  $('connect').reset()
  controls(true)
  void send()
 }catch(e){
  controls(false)
  syncText('Off',e.kind?e.message:e instanceof TypeError||controller.signal.aborted?'Could not reach GitHub. Check your connection and try again.':'Could not save this connection. Allow site storage and try again.')
 }finally{clear()}
}
$('disconnect').onclick=()=>void disconnect()
$('retry').onclick=()=>{paused=false;void send()}
window.addEventListener('online',send)
function flush(){
 if($('syncLabel').textContent==='Pending')void send()
}
$('note').addEventListener('blur',flush)
window.addEventListener('pagehide',flush)
window.addEventListener('pageshow',e=>{if(e.persisted)void send()})

for(const n of ['prev','next','close'])$(n).innerHTML=icon(n,22)
$('journal').innerHTML=icon('book')+'Journal'
$('copy').innerHTML=icon('copy',17)+'Copy note'
$('copyAll').innerHTML=icon('copy')+'Copy week'
$('share').innerHTML=icon('share')+'Share'
$('share').hidden=!navigator.share
$('note').oninput=()=>{row.note=$('note').value;save({noteOnly:true})}
function select(d,s=dayIndex(d)>=5?0:period(new Date())){
 date=d;slot=s
 render()
 window.scrollTo(0,0)
}
$('today').onclick=()=>select(new Date())
$('prev').onclick=()=>select(shift(date,-7))
$('next').onclick=()=>select(shift(date,7))
function calendar(){
 const today=key(new Date())
 $('today').hidden=today===key(date)
 $('month').textContent=fmt(date,{month:'long',year:'numeric'})
 $('dates').replaceChildren()
 for(let i=0;i<7;i++){
  const d=shift(date,i-day),b=document.createElement('button')
  b.innerHTML='<span>'+fmt(d,{weekday:'short'})+'</span><b>'+d.getDate()+'</b>'
  b.setAttribute('aria-label',fmtDay(d))
  b.setAttribute('aria-pressed',i===day)
  if(key(d)===today)b.setAttribute('aria-current','date')
  b.onclick=()=>select(d)
  $('dates').append(b)
 }
}
function render(){
 day=dayIndex(date)
 id=key(date)+'/'+slot
 row=records[id]||empty()
 plan=getPlan(day,slot,row.mini)
 moves=plan.groups.flatMap(g=>g[1])
 calendar()
 const scene=$('landscape')
 scene.className=slot?'night':'day'
 $('slots').innerHTML=day>=5?'<span>'+icon('sun',18)+'Flexible daytime</span>':[0,1].map(i=>`<button aria-pressed="${i===slot}" data-slot="${i}">${icon(i?'moon':'sun',18)}${label(day,i)}</button>`).join('')
 for(const b of $('slots').querySelectorAll('button'))b.onclick=()=>select(date,+b.dataset.slot)
 document.querySelector('h1').textContent=moves.length?plan.title:slot?'Evening rest':'Morning rest'
 $('subtitle').innerHTML=moves.length?icon('timer',18)+plan.minutes+' min <i></i> '+plan.focus:icon('moon',18)+'No workout scheduled'
 $('noteLabel').textContent=label(day,slot)+' notes'
 $('note').value=row.note
 $('saved').textContent=row.updated?'Saved locally':''
 $('completion').open=false
 showCompletion()
 $('privacy').textContent=token?'GitHub · '+$('syncLabel').textContent:'On this device'
 $('guidance').textContent=moves.length?'Times are estimates, including rest. Follow the reps at your own pace. Stop if a movement hurts.':''
 const aside=$('aside')
 aside.innerHTML=''
 if(plan.mini?.length){
  aside.innerHTML=`<button class="mode plain" aria-pressed="${row.mini}">${icon('spark',17)}${row.mini?'Back to full session':'Short on time? Try the minimum'}${icon('next',16)}</button>`
  aside.firstChild.onclick=()=>{row.mini=!row.mini;save();render()}
 }
 const list=$('routine')
 if(!moves.length){
  const other=week[day][1-slot]
  list.innerHTML=`<div class="rest"><h2>Time to unwind</h2><p>${slot?'Your evening is free. You can still jot down how you feel after this morning’s session.':'Take the morning off. An easy walk later is optional.'}</p><button class="filled">${icon(slot?'sun':'moon')}View ${slot?'morning':'evening'} · ${other.minutes} min ${icon('next')}</button></div>`
  list.querySelector('button').onclick=()=>select(date,1-slot)
  return
 }
 list.innerHTML='<div class="listHead"><h2>Movements</h2><span id="count" role="status"></span></div><div class="progress"><div></div></div>'
 let n=0
 for(const [section,group] of plan.groups){
  if(section)list.insertAdjacentHTML('beforeend',`<h3>${section} <span>${duration(group.reduce((a,m)=>a+m.seconds,0))}</span></h3>`)
  for(const m of group){
   const index=n++,mid=moveKey(m,row.mini),[name,how,cue]=guides[m.id]
   const item=document.createElement('article')
   const dose=[m.dose,duration(m.seconds)].filter(Boolean).join(' · ')
   const detail='detail'+index
   item.innerHTML=`<div class="line">
    <button class="check" aria-label="Complete ${name}"><span>${icon('tick',17)}</span></button>
    <button class="summary" aria-expanded="false" aria-controls="${detail}"><span><strong>${name}</strong><small>${dose}</small></span>${icon('down')}</button>
   </div>
   <div id="${detail}" class="detail" hidden><p>${how}</p><p class="cue"><b>Focus</b> ${cue}</p>
    <div class="timer"><button class="start filled"></button><button class="reset" aria-label="Reset timer">${icon('reset')}</button></div>
   </div>`
   const check=item.querySelector('.check'),summary=item.querySelector('.summary'),content=item.querySelector('.detail')
   check.onclick=()=>{
    row.done=row.done.includes(mid)?row.done.filter(x=>x!==mid):[...row.done,mid]
    if(row.done.includes(mid)&&activeTimer?.id===id+mid)stop()
    save();progress();paintTimer()
   }
   summary.onclick=()=>{
    content.hidden=!content.hidden
    summary.setAttribute('aria-expanded',!content.hidden)
   }
   const start=item.querySelector('.start')
   start.onclick=()=>startTimer(m)
   item.querySelector('.reset').onclick=()=>{stop();paintTimer()}
   list.append(item)
  }
 }
 progress()
 paintTimer()
}
function progress(){
 const done=moves.filter(m=>row.done.includes(moveKey(m,row.mini))).length
 $('count').textContent=done===moves.length?'All done':done+' of '+moves.length
 document.querySelector('.progress div').style.width=done/moves.length*100+'%'
 document.querySelectorAll('article').forEach((item,i)=>{
  const complete=row.done.includes(moveKey(moves[i],row.mini))
  item.classList.toggle('complete',complete)
  item.querySelector('.check').setAttribute('aria-pressed',complete)
 })
}

const timerLength=m=>m.holds?20:m.seconds
function stop(){activeTimer=null}
function startTimer(m){
 const tid=id+moveKey(m,row.mini)
 if(activeTimer?.id!==tid){
  activeTimer={id:tid,left:timerLength(m)*1000,round:1,total:m.holds||1,name:guides[m.id][0]}
 }
 const t=activeTimer
 if(t.end){t.left=Math.max(0,t.end-Date.now());t.end=0}
 else{
  if(!t.left){t.round=t.round%t.total+1;t.left=timerLength(m)*1000}
  t.end=Date.now()+t.left
 }
 paintTimer()
}
function clock(seconds){return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')}
function paintTimer(){
 const t=activeTimer
 if(t?.end){
  t.left=Math.max(0,t.end-Date.now())
  if(!t.left){
   t.end=0
   toast(t.name+(t.round<t.total?' · Switch sides':' · Time’s up'))
  }
 }
 document.querySelectorAll('.timer').forEach((node,i)=>{
  const m=moves[i],current=t?.id===id+moveKey(m,row.mini),start=node.firstElementChild
  const seconds=current?Math.ceil(t.left/1000):timerLength(m)
  const part=m.holds>1?' · '+(current?(seconds?t.round:t.round%t.total+1):1)+'/'+m.holds:''
  const action=!current?'Start':t.end?'Pause':seconds?'Resume':t.round<t.total?'Next side':'Restart'
  const text=action+' '+clock(seconds||timerLength(m))+part
  if(start.textContent!==text)start.innerHTML=icon(action==='Pause'?'pause':'play',16)+text
  node.lastElementChild.hidden=!current
 })
}
setInterval(()=>{if(activeTimer?.end)paintTimer()},250)
function resume(){
 const d=new Date()
 paintTimer()
 if(key(now)===key(d)&&period(now)===period(d))return
 if($('book').open||document.activeElement===$('note')||activeTimer?.end)return
 const followsToday=key(date)===key(now)
 now=d
 if(followsToday)select(d)
 else calendar()
}
setInterval(resume,30000)
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else{resume();void send()}})
function report(){
 const monday=shift(date,-day)
 $('weekLabel').textContent=fmtShort(monday)+' – '+fmtShort(shift(monday,6))+', '+shift(monday,6).getFullYear()
 const lines=['Week 1 · '+$('weekLabel').textContent]
 week.forEach((sessions,i)=>{
  const d=shift(monday,i)
  lines.push('',fmtDay(d))
  sessions.forEach((_,s)=>{
   const entry=records[key(d)+'/'+s]
   lines.push(entry?sessionNote(entry):unlogged(i,s))
  })
 })
 $('report').value=lines.join('\n')
}
$('journal').onclick=()=>{report();$('copyStatus').textContent='';$('book').showModal()}
$('close').onclick=()=>$('book').close()
$('book').onclose=()=>{$('token').value='';$('agree').checked=false}
async function copy(field){
 const status=field===$('report')?msg=>$('copyStatus').textContent=msg:toast
 try{await navigator.clipboard.writeText(field.value);status('Copied')}
 catch{field.hidden=false;field.focus();field.select();status('Select Copy to finish.')}
}
$('copy').onclick=()=>{
 $('copyFallback').value=key(date)+' · '+sessionNote(row)
 return copy($('copyFallback'))
}
$('copyAll').onclick=()=>copy($('report'))
$('share').onclick=async()=>{
 try{await navigator.share({title:'Weekly journal',text:$('report').value})}
 catch(e){if(e.name!=='AbortError')$('copyStatus').textContent='Use Copy week instead.'}
}
render()
void restoreConnection()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline mode unavailable'))
