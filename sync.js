const repo='enochpage/dayfold-journal'
const endpoint='https://api.github.com/repos/'+repo+'/contents/journal.json'
export const repoLink='https://github.com/'+repo
export const setupLink='https://github.com/settings/personal-access-tokens/new?name=Dayfold&contents=write'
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
export function merge(a,b){
 const result={}
 for(const data of [a,b]){
  for(const [key,row] of Object.entries(data)){
   if(!valid.test(key)||!row||!Number.isSafeInteger(row.updated)||typeof row.note!=='string'||!Array.isArray(row.done)||!row.done.every(x=>typeof x==='string')||typeof row.mini!=='boolean')throw Error('Unexpected journal format. Sync paused.')
   if(!result[key]||row.updated>result[key].updated)result[key]={updated:row.updated,note:row.note,mini:row.mini,done:row.done}
  }
 }
 return result
}
export async function sync(token,local){
 const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}
 const call=async(url,options={})=>fetch(url,{headers,cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',...options})
 const failed=res=>Error([401,403,404].includes(res.status)?'Check token access to dayfold-journal and Contents write permission.':'Sync failed ('+res.status+'). Try again.')
 const source=await call(endpoint)
 if(!source.ok&&source.status!==404)throw failed(source)
 if(source.status===404){
  const account=await call('https://api.github.com/user')
  if(!account.ok)throw failed(account)
  if((await account.json()).login!==repo.split('/')[0])throw Error('Connect with the journal owner’s account.')
 }
 const file=source.ok?await source.json():null
 if(file&&(!file.content||file.encoding!=='base64'))throw Error('Journal too large or unreadable. Sync paused.')
 const remote=file?decode(file.content):{}
 const merged=merge(remote,local)
 if(JSON.stringify(merged)!==JSON.stringify(remote)){
  const response=await call(endpoint,{method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({message:'Update workout journal',content:encode(merged),sha:file?.sha})})
  if(!response.ok)throw failed(response)
 }
 return merged
}
