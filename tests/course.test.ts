import test from 'node:test'
import assert from 'node:assert/strict'
import { generate, topics } from '../src/course'
import { labs } from '../src/physics'

test('Учебник — 83 кода, граф без циклов, действующие лаборатории',()=>{
  const names = new Set<string>()
  const codes = [31,17,28,7].flatMap((n,i)=>Array.from({length:n}, (_,j)=>(i+1)+'.'+(j+1)))
  assert.deepEqual(new Set(topics.flatMap(t=>t.codes)),new Set(codes))
  for(const t of topics){
    assert.ok(!names.has(t.id))
    for(const id of t.prereq) assert.ok(names.has(id), t.id+' требует '+id)
    assert.ok(labs.some(l=>l.id===t.lab),t.id)
    for(const item of [t.title,t.example,t.formula,t.math,t.deep,t.exam,t.trap,t.unit,t.intuition]) assert.ok(item.trim())
    names.add(t.id)
  }
})

test('Все комбинации параметров дают однозначные конечные ответы и семь уровней помощи',()=>{
  const keys = new Map<string,number>()
  for(const t of topics) {
    const answers = new Set<number>()
    for(let i=0;i<120;i++) for(const d of [1,2,3]){
      const q = generate(t.id,i,d)
      assert.ok(Number.isFinite(q.answer))
      assert.ok(t.numbers.includes(q.number))
      assert.equal(q.hints.length,7)
      assert.ok(q.hints.every(h=>h.trim()))
      assert.ok(q.steps.join(' ').includes(q.answer+' '+q.unit))
      assert.doesNotMatch(JSON.stringify(q),/NaN|undefined|Infinity|#\{/)
      assert.ok(q.wrong?.every(w=>Math.abs(w.value-q.answer)>q.tolerance))
      const key=q.text+q.unit
      if(keys.has(key)) assert.equal(keys.get(key),q.answer,key)
      answers.add(q.answer)
      keys.set(key,q.answer)
    }
    assert.ok(answers.size>=3, t.id)
  }
})

test('Эталоны при a = 3, b = 2 и проверка граничных входов',()=>{
  for(const [id,d,expected] of [
    ['units',3,.006],['graph',3,-3],['power',3,720],['ohm',2,20],
    ['parallel',2,1.2],['series',3,6],['wire',3,18],['joule',3,1080],
    ['accel',3,10],['conservation',3,Math.sqrt(44)],['crash',3,.5],
    ['archimedes',3,30],['heat',3,42],['melt',3,1128.6],['humidity',2,30],
    ['reflection',3,132],['decay',3,83],['half',3,4],['reaction',2,141]
  ] as const){
    const q=generate(id,1,d)
    assert.ok(Math.abs(q.answer-expected)<=q.tolerance,id+' '+q.text)
  }
  assert.throws(()=>generate('missing',1,1))
  assert.throws(()=>generate('ohm',NaN,1))
  assert.throws(()=>generate('ohm',1,4))
})
