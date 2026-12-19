import { LIMIT,type Original,type OriginalAttempt,type Review,type Mode } from './originalFipiModel'
import type { SubjectId } from './subjects'
export const DB_NAME='orbit.private.fipi.originals.v1'
export const CHANGED='orbit-private-fipi-updated'
export type CardInfo=Pick<Original,'key'|'subject'|'qid'|'guid'|'topics'|'answerType'|'sourceDate'|'assets'|'expectedImages'> & {chars:number}
type Picture={name:string;blob:Blob}
let instance:Promise<IDBDatabase>|undefined
const req=<T,>(r:IDBRequest<T>)=>new Promise<T>((yes,no)=>{r.onsuccess=()=>yes(r.result);r.onerror=()=>no(r.error)})
function openDB(){
 if(instance)return instance
 instance=new Promise<IDBDatabase>((yes,no)=>{
  const r=indexedDB.open(DB_NAME,1)
  r.onupgradeneeded=()=>{const db=r.result
   db.createObjectStore('cards',{keyPath:'key'});db.createObjectStore('index',{keyPath:'key'}).createIndex('subject','subject')
   db.createObjectStore('images',{keyPath:'name'});const tries=db.createObjectStore('attempts',{keyPath:'id',autoIncrement:true})
   tries.createIndex('key','key');tries.createIndex('subject','subject')
  }
  r.onblocked=()=>no(Error('Закрой другие вкладки ORBIT и попробуй снова.'))
  r.onerror=()=>no(r.error);r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>{db.close();instance=undefined};yes(db)}
 }).catch(e=>{instance=undefined;throw e})
 return instance
}
async function trans<T>(stores:string[],mode:IDBTransactionMode,run:(tx:IDBTransaction)=>Promise<T>):Promise<T>{
 const db=await openDB(),tx=db.transaction(stores,mode)
 const end=new Promise<void>((res,rej)=>{tx.oncomplete=()=>res();tx.onabort=()=>rej(tx.error||Error('Запись отменена.'));tx.onerror=()=>rej(tx.error||Error('Ошибка памяти браузера.'))})
 // Register an observer immediately; a validation error aborts every write in the batch.
 void end.catch(()=>{})
 try{const x=await run(tx);await end;return x}catch(e){try{tx.abort()}catch{/*already aborted*/}await end.catch(()=>{});throw e}
}
export async function originalShelf(subject:SubjectId){
 return trans(['index','attempts'],'readonly',async t=>{const [cards,attempts]=await Promise.all([
  req(t.objectStore('index').index('subject').getAll(subject)) as Promise<CardInfo[]>,req(t.objectStore('attempts').index('subject').getAll(subject)) as Promise<OriginalAttempt[]>])
  return {cards,attempts}
 })
}
export async function getOriginal(key:string):Promise<Original|undefined>{return trans(['cards'],'readonly',t=>req(t.objectStore('cards').get(key)))}
export async function getPictures(names:string[]):Promise<(Picture|undefined)[]>{return trans(['images'],'readonly',t=>Promise.all(names.map(k=>req(t.objectStore('images').get(k)))))}
function notify(){
 window.dispatchEvent(new Event(CHANGED))
 try{const c=new BroadcastChannel(CHANGED);c.postMessage(1);c.close()}catch{/*same-tab updates still work*/}
}
export async function commitOriginals(batch:Original[],pics:Picture[]){
 const result=await trans(['index','cards','images'],'readwrite',async tx=>{
  const index=tx.objectStore('index'),cards=tx.objectStore('cards'),images=tx.objectStore('images')
  const [previous,existing]=await Promise.all([req(index.getAll()) as Promise<CardInfo[]>,req(images.getAll()) as Promise<Picture[]>])
  const keys=new Map(previous.map(r=>[r.key,r])),guids=new Map(previous.filter(r=>r.guid).map(r=>[r.subject+':'+r.guid,r.key]))
  const picKeys=new Set(existing.map(i=>i.name));let chars=previous.reduce((s,c)=>s+c.chars,0),bytes=existing.reduce((s,i)=>s+i.blob.size,0)
  let added=0,duplicates=0,attached=0,skippedImages=0
  for(const card of batch){
   const old=keys.get(card.key),gid=card.guid?card.subject+':'+card.guid:null
   if(old&&old.guid&&card.guid&&old.guid!==card.guid||gid&&guids.has(gid)&&guids.get(gid)!==card.key)throw Error('Конфликт номера и GUID. Ничего не изменено.')
   if(old){duplicates++;continue}
   const {key,subject,qid,guid,topics,answerType,sourceDate,assets,expectedImages}=card
   const info:CardInfo={key,subject,qid,guid,topics,answerType,sourceDate,assets,expectedImages,chars:JSON.stringify(card).length}
   chars+=info.chars
   if(keys.size>=LIMIT.rows||chars>24_000_000)throw Error('Лимит личной коллекции: 5000 карточек и 24 млн знаков. Ничего не изменено.')
   keys.set(key,info);if(gid)guids.set(gid,key);cards.add(card);index.add(info);added++
  }
  const wanted=new Set([...keys.values()].flatMap(c=>c.assets))
  for(const p of pics){if(!wanted.has(p.name)){skippedImages++;continue}if(picKeys.has(p.name))continue
   bytes+=p.blob.size;if(bytes>LIMIT.storedImages)throw Error('Для рисунков достигнут предел 128 МБ. Ничего не изменено.')
   picKeys.add(p.name);images.add(p);attached++
  }
  const subjects=[...new Set(batch.map(c=>c.subject))]
  return {added,duplicates,attached,skippedImages,subjects,missing:batch.reduce((n,c)=>n+c.expectedImages-c.assets.filter(k=>picKeys.has(k)).length,0)}
 })
 notify();return result
}
export async function recordOriginal(key:string,mode:Mode,response:string){
 if(!['independent','familiar','assisted'].includes(mode)||!response.trim()||response.length>2400)throw Error('Введи свой ответ (до 2400 знаков) и отметь условия попытки.')
 const id=await trans(['index','attempts'],'readwrite',async t=>{
  const s=t.objectStore('attempts'),[c,n,prior]=await Promise.all([req(t.objectStore('index').get(key)) as Promise<CardInfo|undefined>,req(s.count()),req(s.index('key').count(key))])
  if(!c||n>=LIMIT.attempts)throw Error('Карточка не найдена или исчерпан лимит попыток.')
  const x:OriginalAttempt={key,subject:c.subject,qid:c.qid,at:Date.now(),mode,repeat:prior>0,response:response.trim(),review:'unknown'}
  return Number(await req(s.add(x)))
 });notify();return id
}
export async function reviewOriginal(id:number,review:Review){
 if(!Number.isSafeInteger(id)||!['unknown','self-correct','self-review'].includes(review))throw Error('Некорректная самооценка.')
 await trans(['attempts'],'readwrite',async t=>{const s=t.objectStore('attempts'),a=await req(s.get(id)) as OriginalAttempt|undefined
  if(!a)throw Error('Попытка не найдена.');await req(s.put({...a,review}))
 });notify()
}
