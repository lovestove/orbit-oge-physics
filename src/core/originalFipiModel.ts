import { subjectBank } from './controlEvidence'
import { bankUrl, isId, projects } from './fipiJournal'
import type { SubjectId } from './subjects'

// Personal collection: no prompt, response or file path enters the ORBIT profile or sync.
export const LIMIT = {jsonBytes:12*1024*1024,line:320_000,batch:400,rows:5000,assets:256,files:3500,
  image:8*1024*1024,totalImages:64*1024*1024,storedImages:128*1024*1024,pixels:12_000_000,attempts:50_000} as const
export type OriginalNode = string | {tag:string; children?:OriginalNode[]; image?:string; alt?:string; inline?:boolean; displayStyle?:boolean; span?:number; rows?:number}
export type Original = {key:string; subject:SubjectId; qid:string; guid:string|null; topics:string[]; answerType:string;
  sourceDate:string|null; text:string; options:{value:string;text:string}[]; optionNodes:OriginalNode[][]; nodes:OriginalNode[]; assets:string[]; expectedImages:number; unplaced:string[]; layout:boolean; contextWarning:boolean}
export type RawOriginal = Omit<Original,'nodes'|'optionNodes'|'unplaced'|'assets'|'expectedImages'|'layout'|'contextWarning'> & {project:string; html:string; refs:string[]; localNames:string[]}
export type Mode='independent'|'familiar'|'assisted'
export type Review='unknown'|'self-correct'|'self-review'
export type OriginalAttempt={id?:number; key:string; subject:SubjectId; qid:string; at:number; mode:Mode; repeat:boolean; response:string; review:Review}
const fail=(m:string):never=>{throw Error(m)}
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x)
const str=(v:unknown,n:number)=>typeof v==='string'&&v.length<=n?v:''
function strings(v:unknown,maxN:number,maxLen:number):string[]{
 if(v==null)return []
 if(!Array.isArray(v)||v.length>maxN||v.some(i=>typeof i!=='string'||i.length>maxLen))fail('Неверный список или слишком длинное поле.')
 return [...new Set((v as string[]).map(x=>x.trim()).filter(Boolean))]
}
const projectPattern=/^[0-9A-F]{32}$/
export function exportedBasename(path:string,project:string):string|null{
 // Absolute Windows/POSIX exporter paths are metadata, never opened or resolved.
 if(!projectPattern.test(project)||!path||path.length>1400||/[\u0000-\u001f%?#]/.test(path)||/^[a-z]+:\/\//i.test(path)||/^[/\\]{2}/.test(path))return null
 const parts=path.replaceAll('\\','/').split('/');if(parts.includes('..')||parts.includes('.'))return null
 const base=parts.at(-1)||''
 if(parts.length>1&&parts.at(-2)?.toLowerCase()!=='images')return null
 return new RegExp('^'+project+'_[a-f0-9]{12}\\.(?:png|jpe?g|gif|webp|bmp)$','i').test(base)?base.toLowerCase():null
}
// An official-shaped URL is provenance, not a digital signature or a verified answer.
function agrees(url:unknown,subject:SubjectId,qid:string,card:boolean){
 try{const u=new URL(String(url));const official=new URL(subjectBank[subject]),s=u.searchParams
  return u.origin===official.origin&&!u.username&&!u.password&&u.pathname===official.pathname&&!u.hash&&s.getAll('proj').length===1&&s.get('proj')?.toUpperCase()===official.searchParams.get('proj')&&!s.has('zid')&&
   (card?s.getAll('qid').length===1&&s.get('qid')?.toUpperCase()===qid:!s.has('qid'))&&[...s.keys()].every(k=>k==='proj'||k==='qid')
 }catch{return false}
}
export function parseOriginal(value:unknown):RawOriginal{
 if(!obj(value))return fail('Ожидался объект задания.')
 const project=str(value.project,32).toUpperCase(),qid=str(value.qid,6).toUpperCase(),subject=projects[project]
 if(!projectPattern.test(project)||(subject!=='physics'&&subject!=='mathematics')||!isId(qid)||!agrees(value.url,subject,qid,true)||!agrees(value.source_url,subject,qid,false))return fail('Предмет, номер и официальные ссылки ФИПИ не согласуются.')
 const guid=value.internal_guid==null?null:str(value.internal_guid,32).toUpperCase()
 if(guid!==null&&!projectPattern.test(guid))return fail('Некорректный GUID задания.')
 const text=str(value.text,60_000).trim(),html=str(value.html,240_000)
 const refs=strings(value.image_refs,100,2000),paths=strings(value.local_images,100,1400)
 if((!text&&!refs.length&&!html.trim())||(typeof value.html==='string'&&value.html.length>240_000)||(typeof value.text==='string'&&value.text.length>60_000))return fail('Пустое или слишком большое условие.')
 const topics=strings(value.kes,32,4096);const o=value.options??[]
 if(!Array.isArray(o)||o.length>80||o.some(i=>!obj(i)||typeof i.text!=='string'||i.text.length>2400||typeof i.value!=='string'||i.value.length>2400))return fail('Неверные варианты ответа.')
 const date=str(value.scraped_at,64);const sourceDate=date&&Number.isFinite(Date.parse(date))?new Date(date).toISOString():null
 return {key:subject+':'+qid,subject,project,qid,guid,sourceDate,text,html,topics,refs,
  answerType:str(value.answer_type,200),options:o.map(i=>({value:(i.value as string).trim(),text:(i.text as string).trim()})).filter(i=>i.text),
  localNames:paths.flatMap(p=>exportedBasename(p,project)||[])}
}
export function parseOriginals(input:string):RawOriginal[]{
 if(input.length>LIMIT.jsonBytes)return fail('JSONL больше 12 МБ. Раздели экспорт на части.')
 const rows:RawOriginal[]=[];const lines=input.replace(/^\uFEFF/,'').split(/\r?\n/,LIMIT.batch+101)
 if(lines.length>LIMIT.batch+100)return fail('Допускается не более 400 строк заданий за раз.')
 for(const [i,s] of lines.entries()){
  if(!s.trim())continue
  try {if(s.length>LIMIT.line||rows.length>=LIMIT.batch)fail('Превышен предел 400 заданий или длины строки.')
   let x:unknown;try{x=JSON.parse(s)}catch{fail('Это не строка JSON.')};rows.push(parseOriginal(x))
  }catch(e){throw Error('Строка '+(i+1)+': '+(e instanceof Error?e.message:'неверный формат'))}
 }
 if(!rows.length)fail('В JSONL нет заданий.')
 return rows
}
export const originalUrl=(c:Pick<Original,'subject'|'qid'>)=>bankUrl({subject:c.subject,id:c.qid,kind:'task'})
export const reviewText:Record<Review,string>={unknown:'Без проверки','self-correct':'По самооценке: получилось','self-review':'По самооценке: повторить'}
export const modeText:Record<Mode,string>={independent:'Самостоятельно, впервые',familiar:'Уже видела это задание',assisted:'С подсказкой или разбором'}
export function lastSelfReview(rows:OriginalAttempt[]|undefined):Review {for(let i=(rows?.length||0)-1;i>=0;i--){if(rows![i].review!=='unknown')return rows![i].review}return 'unknown'}
type IndexedOriginal=Pick<Original,'key'|'qid'|'subject'|'topics'>
export function originalStats<T extends IndexedOriginal>(cards:T[],attempts:OriginalAttempt[]){
 const byKey=new Map<string,OriginalAttempt[]>();for(const a of [...attempts].sort((a,b)=>(a.id??a.at)-(b.id??b.at))){
  const v=byKey.get(a.key)||[];v.push(a);byKey.set(a.key,v)
 }
 function summary(list:T[]){
  let tries=0,touched=0,solo=0,repeats=0,unknown=0,ok=0,review=0
  for(const c of list){const a=byKey.get(c.key)||[];tries+=a.length;if(a.length)touched++
   for(const r of a){if(r.repeat)repeats++;else if(r.mode==='independent')solo++
    if(r.review==='unknown')unknown++;else if(r.review==='self-correct')ok++;else review++}
  }
  return {total:list.length,touched,tries,solo,repeats,unknown,ok,review}
 }
 const groups=new Map<string,T[]>()
 for(const c of cards)for(const k of c.topics.length?c.topics:['Без кода КЭС']){const list=groups.get(k)||[];list.push(c);groups.set(k,list)}
 const pending=cards.filter(c=>lastSelfReview(byKey.get(c.key))==='self-review')
 const pendingTopics=new Set(pending.flatMap(c=>c.topics))
 const next=cards.find(c=>!byKey.has(c.key)&&c.topics.some(k=>pendingTopics.has(k)))??pending[0]??cards.find(c=>!byKey.has(c.key))
 return {all:summary(cards),byKey,topics:[...groups].map(([topic,list])=>({topic,...summary(list)})).sort((a,b)=>a.topic.localeCompare(b.topic,'ru',{numeric:true})),pending,next}
}
