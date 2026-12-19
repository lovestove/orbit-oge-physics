import { subjectBank } from './controlEvidence'
import type { SubjectId } from './subjects'

export type RefKind = 'task' | 'group'
export type Mark = 'saved' | 'again' | 'done'
export type BankRef = { subject: SubjectId; kind: RefKind; id: string }
export type BankRow = BankRef & { mark: Mark; at: number }
export const FIPI_JOURNAL = 'orbit.fipi.references.v1'
export const markText: Record<Mark,string> = {saved:'На потом',again:'Повторить',done:'Получилось'}
export const subjectText: Record<SubjectId,string> = {physics:'Физика',mathematics:'Математика'}
export const subjectGen: Record<SubjectId,string> = {physics:'физике',mathematics:'математике'}
export const projects = Object.fromEntries(Object.entries(subjectBank).map(([subject,href])=>[new URL(href).searchParams.get('proj')!,subject])) as Record<string,SubjectId|undefined>
export const isId = (v:unknown):v is string => typeof v==='string' && /^[0-9A-F]{6}$/.test(v)
const isSubject = (v:unknown):v is SubjectId => v==='physics'||v==='mathematics'
const isKind = (v:unknown):v is RefKind => v==='task'||v==='group'
const isMark = (v:unknown):v is Mark => v==='saved'||v==='again'||v==='done'
export const refKey = (r:BankRef)=>[r.subject,r.kind,r.id].join(':')
export const isSameRef = (a:BankRef,b:BankRef)=>refKey(a)===refKey(b)
export function bankUrl(r:BankRef) {
 if(!isId(r.id)||!isSubject(r.subject)||!isKind(r.kind))throw Error('Неверная ссылка на банк')
 const url=new URL(subjectBank[r.subject]);url.searchParams.set(r.kind==='group'?'zid':'qid',r.id);return url.href
}
type Parsed = {ok:true;ref:BankRef}|{ok:false;error:string}
export function parseRef(text:string,subject:SubjectId,kind:RefKind):Parsed {
 const value=text.trim(),code=value.replace(/^№\s*/,'').toUpperCase()
 if(isId(code))return {ok:true,ref:{subject,kind,id:code}}
 if(!/^https?:\/\//i.test(value))return {ok:false,error:'В номере ФИПИ шесть знаков: цифры 0–9 и латинские буквы A–F.'}
 let u:URL;try{u=new URL(value)}catch{return {ok:false,error:'Не удалось прочитать ссылку.'}}
 if(u.origin!=='https://oge.fipi.ru'||u.username||u.password||u.pathname!=='/bank/index.php')return {ok:false,error:'Подойдёт только ссылка на карточку в официальном банке ОГЭ (oge.fipi.ru).'}
 const params=u.searchParams,projs=params.getAll('proj'),qs=params.getAll('qid'),gs=params.getAll('zid')
 const from=projs.length===1?projects[projs[0].toUpperCase()]:undefined
 if(!isSubject(from))return {ok:false,error:'Ссылка не относится к банку ОГЭ по физике или математике.'}
 if(from!==subject)return {ok:false,error:'Это ссылка по '+subjectGen[from]+'. Сначала переключи предмет вверху.'}
 const id=(qs[0]||gs[0]||'').toUpperCase()
 if(qs.length+gs.length!==1||!isId(id))return {ok:false,error:'В этой ссылке нет одного номера задания или группы. Скопируй шесть знаков с карточки.'}
 return {ok:true,ref:{subject:from,kind:gs.length?'group':'task',id}}
}
export function parseHandoff(value:string|undefined):BankRef|null {
 const parts=(value||'').split(':')
 return parts.length===3&&isSubject(parts[0])&&isKind(parts[1])&&isId(parts[2])?{subject:parts[0],kind:parts[1],id:parts[2]}:null
}
export function readJournal(raw:string|null):BankRow[] {
 if(raw===null)return []
 const bad=()=>{throw Error('Формат журнала не распознан. Старые записи не изменены.')}
 let doc:unknown;try{doc=JSON.parse(raw)}catch{return bad()}
 if(!doc||typeof doc!=='object'||!('version' in doc)||doc.version!==1||!('rows' in doc)||!Array.isArray(doc.rows))return bad()
 const keys=new Set<string>()
 return doc.rows.map((v:unknown)=>{
  if(!v||typeof v!=='object')return bad()
  const x=v as Partial<BankRow>
  if(!isId(x.id)||!isSubject(x.subject)||!isKind(x.kind)||!isMark(x.mark)||x.kind==='group'&&x.mark!=='saved'||typeof x.at!=='number'||!Number.isSafeInteger(x.at)||x.at<0)return bad()
  const row:BankRow={subject:x.subject,kind:x.kind,id:x.id,at:x.at,mark:x.mark}
  if(keys.has(refKey(row)))return bad();keys.add(refKey(row));return row
 })
}
export const serializeJournal=(rows:BankRow[])=>JSON.stringify({version:1,rows})
export function putMark(rows:BankRow[],ref:BankRef,mark:Mark,at:number):BankRow[] {
 if(ref.kind==='group'&&mark!=='saved')throw Error('Группа — закладка, не одно решённое задание.')
 return [{subject:ref.subject,kind:ref.kind,id:ref.id,mark,at},...rows.filter(r=>!isSameRef(r,ref))]
}
