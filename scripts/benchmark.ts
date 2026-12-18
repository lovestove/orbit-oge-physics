import {writeFileSync,mkdirSync} from 'node:fs'
import {topics,spec,question} from '../src/content'
import {day,empty,rank,random,clamp,skills} from '../src/model'
const profiles=['math','forget','transfer','slow','slips','uneven','strong']
const strategies=['random','sequential','weak','interval','initial','adaptive']
const start=Date.UTC(2026,8,1)
const count=12
function trial(profile:string,strategy:string,seed:number){
 const rand=random(seed*1117),pick=random(seed*92)
 const state=empty()
 const knowledge=Object.fromEntries(topics.map(t=>[t.id,profile==='uneven'?rand()*.84+.08:profile==='strong'?.73+.2*rand():profile==='math'&&t.section==='Основы'?.06:.24+.32*rand()]))
 const rate=profile==='forget'?.035:.012
 const fade=()=>{for(const t of topics)knowledge[t.id]=.10+(knowledge[t.id]-.10)*Math.exp(-rate)}
 let index=0
 for(let i=0;i<30;i++){
 fade()
 let remaining=900
 let j=0
 while(remaining>0){
 const now=start+i*day+j++*60000
 const model=skills(topics,state.log,now)
 const first=(metric:(id:string)=>number)=>topics.reduce((best,t)=>metric(t.id)<metric(best.id)?t:best)
 const t=strategy==='adaptive'||strategy==='initial'?rank(topics,state,spec,now,false,strategy==='initial')[0].topic:
 strategy==='random'?topics[Math.floor(pick()*topics.length)]:
 strategy==='weak'?first(id=>model[id].p):
 strategy==='interval'?first(id=>model[id].count?model[id].next-now:0):
 topics[index++%topics.length]
 const cost=Math.ceil((115+30*t.level)*(profile==='slow'?1.75:1))
 if(remaining<cost)break
 remaining-=cost
 const ready=t.prereq.length?Math.min(...t.prereq.map(k=>knowledge[k])):1
 const k=knowledge[t.id]
 const ok=rand()<k*(profile==='slips'?.73:.96)
 const spaced=now-model[t.id].last>day*.9
 knowledge[t.id]=clamp(k+(1-k)*(.13+.19*ready)*(spaced?1:.65)*(profile==='transfer'?.65:1))
 const task=question(t.id,seed+i*23+j,1)
 state.log.push({id:t.id,at:now,task:task.id,template:task.template,kind:'practice',ok,confidence:2,hints:0,seconds:cost,difficulty:1,n:task.number,seed:i})
 }
 }
 for(let i=0;i<7;i++)fade()
 return spec.tasks.reduce((total,r)=>{
 const items=topics.filter(t=>t.numbers.includes(r.n))
 const p=items.reduce((s,t)=>s+knowledge[t.id],0)/(items.length||1)
 return total+r.max*p*(profile==='slips'?.73:.96)
 },0)
}
const results=profiles.map(p=>strategies.map(s=>{
 const runs=Array.from({length:count},(_,i)=>trial(p,s,i+1))
 return {mean:+(runs.reduce((a,b)=>a+b,0)/count).toFixed(3),runs}
}))
mkdirSync('experiments',{recursive:true})
writeFileSync('experiments/benchmark.json',JSON.stringify({topics:topics.map(t=>t.id),profiles,strategies,count,results},null,2)+'\n')
const table=results.map((row,i)=>[profiles[i],...row.map(o=>o.mean)])
console.table(table)
writeFileSync('experiments/benchmark.md',['# Отложенная проверка через семь дней','','Условный взвешенный индекс. Интерпретация и ограничения приведены в [VALIDATION.md](../VALIDATION.md).','','| Профиль | '+strategies.join(' | ')+' |','| --- | --- | --- | --- | --- | --- | --- |',...table.map(r=>'| '+r.join(' | ')+' |')].join('\n')+'\n')
