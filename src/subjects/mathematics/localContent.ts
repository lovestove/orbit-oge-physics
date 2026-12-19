import type {MathTopic} from './types'
export const mathContentKey='orbit.math.materials.v1'
export type MathLessonPatch=Pick<MathTopic,'id'|'title'|'intuition'|'formula'|'formal'|'proofWhy'|'exam'|'trap'|'examples'|'scaffold'|'prereq'>
export interface AuthoredItem {id:string;topic:string;level:1|2|3;prompt:string;answer:number;steps:string[];hints:string[]}
export interface MathLocalContent {version:1;lessons:MathLessonPatch[];items:AuthoredItem[]}
export const plain=(x:unknown):x is string=>typeof x==='string'&&x.trim().length>0&&x.length<12000
const strs=(x:unknown):x is string[]=>Array.isArray(x)&&x.every(plain)
export function inspectMathMaterials(v:MathLocalContent,original:MathTopic[]){
 if(v?.version!==1||!Array.isArray(v.lessons)||!Array.isArray(v.items)||v.lessons.length>original.length||v.items.length>3000)throw Error('Нужны version:1, lessons и items')
 const ids=new Set(original.map(t=>t.id)), patched=new Map<string,MathLessonPatch>(),used=new Set<string>(),shapes=new Set<string>(),duplicate:string[]=[]
 for(const t of v.lessons){
  if(!ids.has(t?.id)||patched.has(t.id)||![t.title,t.intuition,t.formula,t.formal,t.proofWhy,t.exam,t.trap].every(plain)||!strs(t.prereq)||t.prereq.some(x=>!ids.has(x))||!Array.isArray(t.examples)||!t.examples.length||
   !t.examples.every(x=>[x?.title,x?.problem,x?.why,x?.answer].every(plain)&&strs(x.steps)&&x.steps.length)||!t.scaffold||![t.scaffold.prompt,t.scaffold.blankPrompt,t.scaffold.answer,t.scaffold.hint].every(plain)||!strs(t.scaffold.givenSteps))throw Error('Некорректный урок '+(t?.id||''))
  const {id,title,intuition,formula,formal,proofWhy,exam,trap,examples,scaffold,prereq}=t;patched.set(id,{id,title,intuition,formula,formal,proofWhy,exam,trap,examples,scaffold,prereq})
 }
 const topics=original.map(t=>({...t,...patched.get(t.id)})), graph=new Map(topics.map(t=>[t.id,t.prereq])),finished=new Set<string>()
 const visit=(id:string,parents:Set<string>)=>{if(parents.has(id))throw Error('Цикл зависимостей: '+id);if(finished.has(id))return;for(const p of graph.get(id)||[])visit(p,new Set([...parents,id]));finished.add(id)};for(const t of topics)visit(t.id,new Set())
 for(const q of v.items){if(!q||!plain(q.id)||used.has(q.id)||!ids.has(q.topic)||![1,2,3].includes(q.level)||!plain(q.prompt)||!Number.isFinite(q.answer)||!strs(q.steps)||!q.steps.length||!strs(q.hints)||q.hints.length!==7)throw Error('Некорректное или повторное задание: '+(q?.id||''));used.add(q.id)
   const pattern=q.prompt.toLowerCase().replace(/\d+(?:[,.]\d+)?/g,'#');if(shapes.has(pattern))duplicate.push(q.id);shapes.add(pattern)
 }
 return {topics,items:v.items,duplicate}
}
export const editableLesson=(t:MathTopic):MathLessonPatch=>{const {id,title,intuition,formula,formal,proofWhy,exam,trap,examples,scaffold,prereq}=t;return {id,title,intuition,formula,formal,proofWhy,exam,trap,examples,scaffold,prereq}}
