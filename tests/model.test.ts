import {test} from 'node:test'
import assert from 'node:assert/strict'
import {empty,estimate,day,forecast,rank,unresolved,type Entry} from '../src/model'
import {topics,spec,question,base,inspect,materialize} from '../src/content'
import {calculate,identity,check} from '../src/answer'
import {pack,unpack} from '../src/store'
const now=Date.now()
const attempt:Entry={at:now,id:'ohm',seed:1,task:'a',template:'A',kind:'practice',ok:true,hints:0,confidence:2,seconds:60,difficulty:1,n:9}
test('отложенное решение и перенос',()=>{
 assert.equal(estimate([attempt],now).mastered,false)
 const series=[attempt,{...attempt,at:now+day,task:'b',template:'B'},{...attempt,at:now+2*day,task:'c'}]
 assert.ok(estimate(series,now+day*2).mastered)
 assert.equal(estimate(series.map(e=>({...e,hints:7})),now+day*2).mastered,false)
 assert.ok(estimate(series,now+day*100).due)
 const err={...attempt,ok:false}
 assert.equal(unresolved([err,attempt]).length,1)
 assert.equal(unresolved([err,series[1]]).length,0)
})
test('при ошибке меняется план и уровень диагностики',()=>{
 const s=empty()
 s.log=[{...attempt,ok:false}]
 assert.ok(['wire','current'].includes(rank(topics,s,spec,now)[0].topic.id))
 const a=rank(topics,s,spec,now,true)[0]
 s.log=[attempt]
 assert.ok(rank(topics,s,spec,now,true)[0].level>a.level)
 assert.equal(forecast(topics,s,spec,now),undefined)
 s.log=topics.map(t=>({...attempt,id:t.id}))
 s.exams=[{at:now,total:22,scores:Array(22).fill(1),seconds:6000}]
 const f=forecast(topics,s,spec,now)!
 assert.ok(f.range[0]>0&&f.range[1]<=39&&f.range[0]<f.range[1])
 assert.deepEqual(unpack(pack(s)),s)
})
test('арифметика, тождества, единицы, неверный ввод',()=>{
 assert.equal(calculate('−2^2 + 2,5 · (4 - 2)'),1)
 assert.ok(identity('R=U/I','I=U/R'))
 assert.ok(!identity('I=UR','I=U/R'))
 for(const s of ['1/0','Infinity','1+','alert()','NaN','constructor','2**3','()'])assert.throws(()=>calculate(s))
 const q=question('ohm',12,1)
 assert.equal(check(q.answer+' Ом',q).error,'Единицы')
 assert.ok(check(String(q.answer),q).ok)
})
test('целостность графа, генератор и редактор',()=>{
 assert.deepEqual(inspect(base).missing,[])
 const c=structuredClone(base);c.topics[0].prereq=[c.topics[0].id]
 assert.throws(()=>inspect(c))
 const q={...question('ohm',3,1),text:'{x} В и 2 Ом',expression:'x/2',variables:{x:[6,6] as [number,number]}}
 assert.equal(materialize(q,5).answer,3)
 assert.throws(()=>materialize({...q,expression:'x/0'},3))
})
