import {dayIndex,getPlan,guides} from './plan.js'

export const label=(day,slot)=>day>=5?'Daytime':slot?'Evening':'Morning'
export const moveKey=(m,mini)=>(mini?'min/':'full/')+m.id

function title(day,slot,plan,mini){
 const version=mini&&plan.mini?.length?' (minimum)':plan.optional?' (optional)':''
 return label(day,slot)+' — '+plan.title+version
}

// Keep names with the entry so next week's schedule cannot rewrite the journal.
export function snapshot(id,row){
 const [date,slot]=id.split('/')
 const day=dayIndex(new Date(date+'T12:00:00'))
 if(!Number.isInteger(day))throw new Error('Invalid journal date')
 const plan=getPlan(day,+slot,row.mini)
 const completed=[],unfinished=[]
 for(const [,group] of plan.groups){
  for(const move of group){
   const list=row.done.includes(moveKey(move,row.mini))?completed:unfinished
   list.push(guides[move.id][0])
  }
 }
 return completionData(title(day,+slot,plan,row.mini),completed,unfinished)
}

export function completionData(session,completed,unfinished){
 const count=completed.length,total=count+unfinished.length
 return {session,count,total,percent:total?Math.round(100*count/total):null,completed,unfinished}
}

export function completionCount({count,total,percent}){
 return total?count+'/'+total+' completed ('+percent+'%)':''
}

export function sessionNote({completion,note}){
 const count=completionCount(completion)
 const lines=[completion.session+(count?' · '+count:'')]
 if(count){
  lines.push('Completed: '+(completion.completed.join(', ')||'None'))
  lines.push('Unfinished: '+(completion.unfinished.join(', ')||'None'))
 }
 if(note.trim())lines.push('Notes: '+note.trim())
 return lines.join('\n')
}

export function unlogged(day,slot){
 const plan=getPlan(day,slot,false)
 return title(day,slot,plan,false)+(plan.groups.length?' · Not logged':'')
}
