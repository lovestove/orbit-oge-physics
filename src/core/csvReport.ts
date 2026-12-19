import type {State} from '../model'
import {examSpec} from '../examSpec'
import {mathExamSpec} from '../subjects/mathematics/examSpec'
import {examCoverage,outcome,type Attempt} from './evidence'
import {validateSnapshot} from './controlEvidence'
const keys=['subject','record','at','id','kind','task','template','n','ok','outcome','difficulty','confidence','hints','error','seconds','method','response','expected','variant','version','points','max','included','answered','exposure','use','form','forecast_at','low','high','center','validation'] as const
type Row=Partial<Record<typeof keys[number],unknown>>
const cell=(v:unknown)=>{let s=String(v??'');if(typeof v==='string'&&/^[\s\uFEFF]*[=+@-]/u.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
export function learningCsv(s:State) {
 const rows:Row[]=[]
 for(const subject of ['physics','mathematics'] as const){
  const data=subject==='physics'?s:s.subjects?.mathematics;if(!data)continue
  const tasks=subject==='physics'?examSpec.tasks:mathExamSpec.tasks
  for(const e of data.log)rows.push({subject,record:e.kind==='lesson'?'lesson_check':'attempt',...e,outcome:outcome(e as Attempt),response:e.review?.response,expected:e.review?.expected})
  for(const e of data.bankAttempts||[])rows.push({subject,record:e.assessment==='seen'?'bank_view':e.assessment==='awaiting_self'?'bank_pending':'bank_first',...e,method:e.assessment||'auto',points:e.assessment==='seen'||e.assessment==='awaiting_self'?undefined:e.pts})
  for(const e of data.exams){
   const mock=e.mock,pre=mock?.before,val=validateSnapshot(e),included=examCoverage(subject,e)
   rows.push({subject,record:'exam',at:e.at,variant:e.variant,version:e.version,kind:'mode' in e?e.mode:'full',points:e.total,max:'maxTotal'in e?e.maxTotal:examSpec.max,seconds:e.seconds,
    included:[...included].join(','),answered:e.answered?.join(','),exposure:mock?.exposure||'legacy_unknown',use:mock?.use,form:mock?.formId,forecast_at:pre?.at,low:pre?.range?.[0],high:pre?.range?.[1],center:pre?.center,validation:val?(val.hit?'inside':'outside'):''})
   for(const n of included)rows.push({subject,record:'exam_task',at:e.at,variant:e.variant,version:e.version,n,points:e.scores[n-1],max:tasks[n-1]?.max,
     answered:e.answered?e.answered.includes(n):undefined,exposure:mock?.exposure||'legacy_unknown',form:mock?.formId})
  }
  for(const x of data.controlExposures||[])rows.push({subject,record:'control_opened',at:x.at,form:x.formId})
 }
 return '\uFEFF'+[keys.join(';'),...rows.map(r=>keys.map(k=>cell(r[k])).join(';'))].join('\r\n')
}
