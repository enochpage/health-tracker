const cacheName='dayfold-static-v3'
const files=['./','index.html','app.js','journal.js','sync.js','connection.js','style.css','plan.js','app.webmanifest','fonts/fraunces-450-latin.woff2','art/dawn.webp','art/dusk.webp','art/icon180.png','art/icon192.png','art/icon512.png']
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('dayfold-static-')&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 url.search=''
 if(!files.some(f=>new URL(f,self.registration.scope).href===url.href))return
 event.respondWith((async()=>{
  const c=await caches.open(cacheName)
  try{
   const response=await fetch(event.request)
   if(response.ok){await c.put(url.href,response.clone());return response}
   return await c.match(url.href)||response
  }catch{return await c.match(url.href)||Response.error()}
 })())
})
