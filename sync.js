import {snapshot,completionData} from './journal.js'

const repo='enochpage/dayfold-journal'
const endpoint='https://api.github.com/repos/'+repo+'/contents/journal.json'
export const repoLink='https://github.com/'+repo
export const setupLink='https://github.com/settings/personal-access-tokens/new?name=Dayfold&target_name=enochpage&contents=write'
function encode(value){
 const bytes=new TextEncoder().encode(JSON.stringify(value,null,2)+'\n')
 let binary=''
 for(const byte of bytes) binary+=String.fromCharCode(byte)
 return btoa(binary)
}
function decode(content){
 const bytes=Uint8Array.from(atob(content),ch=>ch.charCodeAt(0))
 return JSON.parse(new TextDecoder().decode(bytes))
}
const valid=/^\d{4}-\d\d-\d\d\/[01]$/
function completionFor(key,row){
 const item=row.completion
 if(item===undefined)return snapshot(key,row)
 const names=list=>Array.isArray(list)&&list.every(x=>typeof x==='string')
 if(!item||typeof item.session!=='string'||!names(item.completed)||!names(item.unfinished))throw new SyncError('Unexpected completion data. Sync paused.','pause')
 return completionData(item.session,item.completed,item.unfinished)
}
export function merge(a,b){
 const result={}
 for(const data of [a,b]){
  for(const [key,row] of Object.entries(data)){
   if(!valid.test(key)||!row||!Number.isSafeInteger(row.updated)||typeof row.note!=='string'||!Array.isArray(row.done)||!row.done.every(x=>typeof x==='string')||typeof row.mini!=='boolean')throw new SyncError('Unexpected journal format. Sync paused.','pause')
   if(!result[key]||row.updated>result[key].updated)result[key]={updated:row.updated,note:row.note,mini:row.mini,done:row.done,completion:completionFor(key,row)}
  }
 }
 return result
}
export class SyncError extends Error{
 constructor(message,kind='retry',delay=0){
  super(message)
  this.kind=kind
  this.delay=delay
 }
}
function failed(res){
 if(res.status===401)return new SyncError('GitHub rejected the token. Reconnect with a valid token.','auth')
 const wait=Number(res.headers.get('Retry-After'))
 if(res.status===429||wait>0||res.headers.get('X-RateLimit-Remaining')==='0'){
  const reset=Number(res.headers.get('X-RateLimit-Reset'))*1000-Date.now()
  return new SyncError('GitHub is busy.','retry',Math.max(wait*1000,reset,60000))
 }
 if([403,404].includes(res.status))return new SyncError('Check access to dayfold-journal and Contents read and write permission.','auth')
 if(res.status===409)return new SyncError('The journal changed on GitHub.','retry',1000)
 return new SyncError('Sync failed ('+res.status+').',res.status>=500?'retry':'pause')
}
async function request(token,url,signal,body){
 const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}
 if(body)headers['Content-Type']='application/json'
 return fetch(url,{headers,cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
  signal,method:body?'PUT':'GET',body:body&&JSON.stringify(body)})
}
export async function verifyOwner(token,signal){
 const account=await request(token,'https://api.github.com/user',signal)
 if(!account.ok)throw failed(account)
 if((await account.json()).login!==repo.split('/')[0])throw new SyncError('Use the journal owner’s GitHub account.','auth')
}

export async function sync(token,local,signal){
 const source=await request(token,endpoint,signal)
 if(!source.ok&&source.status!==404)throw failed(source)
 if(source.status===404)await verifyOwner(token,signal)
 const file=source.ok?await source.json():null
 if(file&&(!file.content||file.encoding!=='base64'||!file.sha))throw new SyncError('Journal too large or unreadable. Sync paused.','pause')
 const remote=file?decode(file.content):{}
 if(!remote||typeof remote!=='object'||Array.isArray(remote))throw new SyncError('Unexpected journal format. Sync paused.','pause')
 const merged=merge(remote,local)
 if(JSON.stringify(merged)!==JSON.stringify(remote)){
  const content=encode(merged)
  if(content.length*0.75>=1000000)throw new SyncError('Journal is too large. Archive older entries before syncing.','pause')
  const response=await request(token,endpoint,signal,{message:'Update workout journal',content,sha:file?.sha,
   committer:{name:'enochpage',email:'188287302+enochpage@users.noreply.github.com'},
   author:{name:'enochpage',email:'188287302+enochpage@users.noreply.github.com'}})
  if(!response.ok)throw failed(response)
 }
 return merged
}
