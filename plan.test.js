import {test} from 'node:test'
import assert from 'node:assert/strict'
import {week,getPlan,guides,shift,key,dayIndex,period} from './plan.js'
import {sync,merge} from './sync.js'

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
const one={'2026-12-14/0':{updated:123,note:'测试 🎯',done:['full/march'],mini:false}}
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
 await assert.rejects(sync('mock',one),/409/)
})
