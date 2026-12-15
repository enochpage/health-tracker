import {test} from 'node:test'
import assert from 'node:assert/strict'
import {week,getPlan,guides,shift,key,dayIndex,period} from './plan.js'
import {sessionNote,snapshot,unlogged} from './journal.js'
import {sync,merge,verifyOwner} from './sync.js'

test('Week 1 schedule and minimum alternatives',()=>{
 assert.deepEqual(week.map(day=>day.map(p=>p.minutes)),[[10,0],[10,15],[0,15],[10,15],[10,0],[20],[20]])
 assert.equal(week.flat().filter(p=>!p.optional).reduce((sum,p)=>sum+p.minutes,0),110)
 week.forEach((sessions,i)=>sessions.forEach((_,j)=>{
  for(const mini of [false,true]){
   const p=getPlan(i,j,mini),moves=p.groups.flatMap(g=>g[1])
   assert.equal(new Set(moves.map(m=>m.id)).size,moves.length)
   for(const m of moves){
    assert.equal(guides[m.id].length,3)
    assert.ok(m.seconds>0&&m.holds*20<=m.seconds)
   }
  }
 }))
})
test('Local days span month boundaries and switch at 4 pm',()=>{
 const monday=new Date(2026,11,14,15,59)
 assert.equal(dayIndex(monday),0)
 assert.equal(period(monday),0)
 assert.equal(period(new Date(2026,11,14,16)),1)
 assert.equal(key(shift(monday,18)),'2027-01-01')
 assert.equal(dayIndex(shift(monday,6)),6)
})
const id='2026-12-14/0'
const legacy={updated:123,note:'测试 🎯',done:['full/march'],mini:false}
const completion={session:'Morning — Mobility A',count:1,total:5,percent:20,
 completed:['March in place'],unfinished:['Cat–cow','Supported 90/90 switches','Active hamstring mobilization','Supported shallow squat']}
const one={[id]:{...legacy,completion}}

test('Legacy checkmarks produce a readable session note without changing the original text',()=>{
 const upgraded=merge({}, {[id]:legacy})
 assert.deepEqual(upgraded,one)
 assert.equal(sessionNote(upgraded[id]),[
  'Morning — Mobility A · 1/5 completed (20%)',
  'Completed: March in place',
  'Unfinished: Cat–cow, Supported 90/90 switches, Active hamstring mobilization, Supported shallow squat',
  'Notes: 测试 🎯'
 ].join('\n'))
})

test('Minimum and full checkmarks stay independent, including all done and none done',()=>{
 const row={...legacy,mini:true,note:''}
 const summary=()=>sessionNote({...row,completion:snapshot(id,row)})
 assert.match(summary(),/minimum\) · 0\/2 completed \(0%\)\nCompleted: None\nUnfinished: March in place, Cat–cow$/)
 row.done=['min/cat','min/march']
 assert.match(summary(),/2\/2 completed \(100%\)\nCompleted: March in place, Cat–cow\nUnfinished: None$/)
 row.mini=false
 assert.equal(snapshot(id,row).count,0)
})

test('Unlogged, optional and rest sessions have distinct descriptions',()=>{
 assert.equal(unlogged(0,0),'Morning — Mobility A · Not logged')
 assert.equal(unlogged(2,1),'Evening — Easy walk (optional) · Not logged')
 const rest=snapshot('2026-12-14/1',legacy)
 assert.equal(rest.percent,null)
 assert.equal(sessionNote({note:'Rested',completion:rest}),'Evening — Rest\nNotes: Rested')
 assert.match(snapshot('2026-12-19/0',legacy).session,/Daytime/)
})

test('Preserve prior plan names and allow only completion fields through sync',()=>{
 const saved={...completion,session:'Morning — Earlier plan',completed:['Earlier exercise']}
 const entry={...legacy,completion:{...saved,extra:'discard',percent:60}}
 assert.deepEqual(merge({}, {[id]:entry})[id].completion,saved)
 assert.throws(()=>merge({}, {[id]:{...legacy,completion:{}}}),{kind:'pause'})
})

test('Only newer session edits win, arbitrary fields never exported',()=>{
 const edited={'2026-12-14/0':{...one['2026-12-14/0'],note:'new',updated:124}}
 assert.deepEqual(merge(edited,one),edited)
 assert.deepEqual(merge(one,edited),edited)
 assert.deepEqual(merge({}, {'2026-12-14/0':{...one['2026-12-14/0'],secret:42}}),one)
 assert.throws(()=>merge({}, {bad:{}}))
})
test('Sync with an empty journal, then fetch from another device without an extra write',async t=>{
 let file,writes=0
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  if(url.endsWith('/user'))return Response.json({login:'enochpage'})
  assert.equal(url,'https://api.github.com/repos/enochpage/dayfold-journal/contents/journal.json')
  if(opt.method==='PUT'){
   writes++
   const {content,sha}=JSON.parse(opt.body)
   assert.equal(sha,file?.sha)
   file={content,sha:'abc',encoding:'base64'}
   return new Response('{}')
  }
  return file?Response.json(file):new Response('',{status:404})
 })
 await sync('mock',one)
 assert.deepEqual(await sync('mock',{}),one)
 assert.equal(writes,1)
})
test('Fail safely on a remote conflict',async t=>{
 t.mock.method(globalThis,'fetch',async(url,opt)=>url.endsWith('/user')?Response.json({login:'enochpage'}):new Response('',{status:opt.method==='PUT'?409:404}))
 await assert.rejects(sync('mock',one),{kind:'retry',delay:1000})
})

test('Do not enable publishing for a different account',async t=>{
 t.mock.method(globalThis,'fetch',async()=>Response.json({login:'someone-else'}))
 await assert.rejects(verifyOwner('mock'),{kind:'auth'})
})

test('Only expired or rejected credentials prompt for a new token',async t=>{
 for(const [status,headers,kind] of [[401,{},'auth'],[403,{},'auth'],[403,{'retry-after':'120'},'retry'],[500,{},'retry']]){
  const call=t.mock.method(globalThis,'fetch',async()=>new Response('',{status,headers}))
  await assert.rejects(sync('mock',one),{kind})
  call.mock.restore()
 }
})

test('Invalid remote contents cannot be replaced by an automatic upload',async t=>{
 const call=t.mock.method(globalThis,'fetch',async()=>Response.json({sha:'abc',encoding:'base64',content:btoa('[]')}))
 await assert.rejects(sync('mock',one),{kind:'pause'})
 assert.equal(call.mock.callCount(),1)
})

test('Only the intended journal body is sent and writes include the current revision',async t=>{
 let body
 t.mock.method(globalThis,'fetch',async(_,options)=>{
  if(options.method==='GET')return Response.json({sha:'abc',encoding:'base64',content:btoa('{}')})
  body=JSON.parse(options.body)
  return Response.json({})
 })
 await sync('mock-credential',one)
 assert.equal(body.sha,'abc')
 assert.deepEqual(JSON.parse(Buffer.from(body.content,'base64').toString()),one)
 assert.ok(!JSON.stringify(body).includes('mock-credential'))
})
