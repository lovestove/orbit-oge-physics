import {calendar,day} from '../model'
import type {Attempt} from './evidence'
type A=Attempt & {template?:string;family?:string}
const training=(e:A)=>e.kind!=='lesson'&&e.kind!=='fact'
export function retention(log:A[],now=Date.now()) {
 const seen=new Map<string,{last:number; tasks:Set<string>}>(),windows=[{label:'7–29 дней',n:0,solo:0},{label:'30 дней и больше',n:0,solo:0}]
 const months=Array.from({length:6},(_,i)=>{const d=new Date(now);d.setDate(1);d.setMonth(d.getMonth()-5+i);return {date:calendar(+d).slice(0,7),n:0,solo:0}})
 for(const e of [...log].sort((a,b)=>a.at-b.at)){
  if(!training(e)||e.at>now)continue
  const own=e.ok&&!e.hints,month=months.find(m=>m.date===calendar(e.at).slice(0,7));if(month){month.n++;if(own)month.solo++}
  const prior=seen.get(e.id)||{last:0,tasks:new Set<string>()},gap=prior.tasks.size?(e.at-prior.last)/day:0
  if(gap>=7&&!prior.tasks.has(e.task)){const w=windows[Number(gap>=30)];w.n++;if(own)w.solo++}
  prior.last=e.at;prior.tasks.add(e.task);seen.set(e.id,prior)
 }
 return {windows,months,lesson:log.filter(e=>e.kind==='lesson').length}
}
export function checkpointAdvice(last:number|undefined,touched:number,now=Date.now()) {
 if(touched<5)return 'Начни с нескольких разных тем. Полный контроль можно пройти и сейчас как стартовую диагностику.'
 if(!last)return 'Уже есть практика по '+touched+' темам. Выбери свободное время для первого незнакомого полного контроля.'
 const gap=Math.floor((now-last)/day)
 return gap>=14?'После контроля прошло '+gap+' дн. Если проработала ошибки, попробуй другой незнакомый вариант.':'До следующего контроля разбери потерянные баллы и проверь их на новой задаче через несколько дней.'
}
