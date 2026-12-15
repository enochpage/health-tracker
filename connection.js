// The encrypted credential and its non-exportable key live in this browser.
// Same-origin scripts can still use the key. Limit the token to the journal.
const encoder=new TextEncoder()
const decoder=new TextDecoder()
const options=iv=>({name:'AES-GCM',iv,additionalData:encoder.encode('dayfold-journal:v1')})

async function transaction(mode,operation){
 const db=await new Promise((resolve,reject)=>{
  const request=indexedDB.open('dayfold.connection',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('credentials')
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>resolve(request.result)
 })
 try{
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction('credentials',mode)
   const request=operation(tx.objectStore('credentials'))
   tx.oncomplete=()=>resolve(request.result)
   tx.onabort=()=>reject(tx.error)
  })
 }finally{db.close()}
}

export async function remember(token){
 const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const data=await crypto.subtle.encrypt(options(iv),key,encoder.encode(token))
 await transaction('readwrite',store=>store.put({key,iv,data},'github'))
}

export async function restore(){
 const saved=await transaction('readonly',store=>store.get('github'))
 if(!saved)return ''
 const plain=await crypto.subtle.decrypt(options(saved.iv),saved.key,saved.data)
 return decoder.decode(plain)
}

export function forget(){
 return transaction('readwrite',store=>store.delete('github'))
}
