import {topics as core,generate} from './course'
import {examSpec} from './examSpec'
import type {Task,Topic} from './types'
import {calculate} from './answer'
import {validTask,random} from './model'
export type Template=Task&{variables?:Record<string,[number,number]>,expression?:string}
export type Course={version:string,topics:Topic[],spec:typeof examSpec,bank:Template[]}
export const base:Course={version:'2027.1',topics:core,spec:examSpec,bank:[]}
export const contentKey='orbit.course.1'
export function materialize(t:Template,seed:number){
 const rng=random(seed),vars:Record<string,number>={}
 for(const [k,[l,h]] of Object.entries(t.variables||{})){
 if(!/^[a-z]+$/.test(k)||!Number.isSafeInteger(l)||!Number.isSafeInteger(h)||h<l)throw Error('Некорректная переменная')
 vars[k]=l+Math.floor(rng()*(h-l+1))
 }
 const answer=t.expression?calculate(t.expression,vars):t.answer
 const fill=(s:string)=>s.replace(/\{([a-z]+)\}/g,(_,k)=>String(k==='answer'?answer:vars[k]))
 const q={...t,id:t.id+'-'+seed,text:fill(t.text),steps:t.steps.map(fill),hints:t.hints.map(fill),answer,illustration:undefined}
 if(!validTask(q))throw Error('Проверь задание '+t.id)
 return q
}
export const signature=(text:string)=>text.toLowerCase().replace(/\d+([,.]\d+)?|\{[a-z]+\}/g,'#').replace(/[^а-яёa-z#]/g,'')
export function inspect(c:Course){
 if(!c.version||!Array.isArray(c.bank)||!Array.isArray(c.topics)||!c.topics.length)throw Error('Нужны версия, темы и банк')
 const map=new Map(c.topics.map(t=>[t.id,t])),visited=new Set<string>()
 const walk=(id:string,path:string[])=>{
 if(path.includes(id))throw Error('Цикл зависимостей '+id)
 if(visited.has(id))return
 const t=map.get(id)
 if(!t||!Array.isArray(t.prereq)||!Array.isArray(t.numbers)||!Array.isArray(t.codes)||!core.some(x=>x.id===id)||Object.entries(core[0]).some(([k,v])=>typeof v==='string'&&typeof t[k as keyof Topic]!=='string'))throw Error('Некорректная тема '+id)
 t.prereq.forEach(k=>walk(k,[...path,id]));visited.add(id)
 }
 c.topics.forEach(t=>walk(t.id,[]))
 if(map.size!==core.length||map.size!==c.topics.length)throw Error('Проверь набор идентификаторов тем')
 if(!Array.isArray(c.spec.tasks)||c.spec.tasks.length!==22||!(c.spec.minutes>0)||c.spec.tasks.some((t,i)=>t.n!==i+1||t.max!==examSpec.tasks[i].max||t.format!==examSpec.tasks[i].format||!t.title||!t.rules)||c.spec.max!==39)throw Error('Изменение формата требует нового модуля проверки')
 const seen=new Set<string>(),ids=new Set<string>(),duplicates:string[]=[]
 for(const t of c.bank){
 if(!t.id||ids.has(t.id)||!map.has(t.topic)||![1,2,3].includes(t.difficulty)||!t.template||t.illustration||!Array.isArray(t.steps))throw Error('Проверь ID, тему, шаблон, сложность и шаги. Внешние SVG запрещены.')
 ids.add(t.id)
 for(let i=0;i<50;i++)materialize(t,i*17777)
 const key=signature(t.text)
 if(seen.has(key))duplicates.push(t.id)
 seen.add(key)
 }
 const codes=new Set(c.topics.flatMap(t=>t.codes))
 const missing=[31,17,28,7].flatMap((n,i)=>Array.from({length:n},(_,j)=>(i+1)+'.'+(j+1))).filter(k=>!codes.has(k))
 return {duplicates,missing}
}
let course=base
export let contentWarning=''
if(typeof window!=='undefined')try{
 const raw=localStorage.getItem(contentKey)
 if(raw){const c=JSON.parse(raw);inspect(c);course=c}
}catch{contentWarning='Ошибка локальной редакции. Открыт базовый курс.'}
export const {topics,spec,bank}=course
export {course}
export const find=(id:string)=>topics.find(t=>t.id===id)||topics[0]
export function question(id:string,seed:number,difficulty:number){
 const pool=bank.filter(t=>t.topic===id&&t.difficulty===difficulty)
 const task=pool.length&&seed%2?materialize(pool[Math.floor(seed/2)%pool.length],seed):generate(id,seed,difficulty)
 if(!validTask(task))throw Error('Проверка задачи не пройдена')
 return task
}
