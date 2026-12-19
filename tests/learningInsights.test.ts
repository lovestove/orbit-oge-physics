import test from 'node:test'
import assert from 'node:assert/strict'
import { physicsGrade } from '../src/core/grades'
import { sessionMinutes, sessionOutline, sessionLimit } from '../src/core/sessionPlan'
import { addFirstBankAttempt, counts, errorHistory, examCoverage, physicsDaySeconds, taskEvidence, weekProgress, type Attempt, type BankAttempt } from '../src/core/evidence'
import { mathExamSpec, mathMarkFromScores } from '../src/subjects/mathematics/examSpec'
import { buildUnifiedPlan, type SubjectReadinessInput } from '../src/core/planner'
import { migrateState, pack, unpack, defaultMathState } from '../src/store'
import { empty } from '../src/model'

const base = {at:1000,id:'ohm',n:9,task:'q1',kind:'practice',ok:false,hints:0,seconds:10}
const item = (patch: Partial<Attempt> = {}): Attempt => ({...base,...patch})

test('Selected minutes match the preview and the real session limit, including short and custom budgets', () => {
  for(const s of ['physics','mathematics'] as const) for(const m of [1,2,5,17,23,45,300]) for(const diagnostic of [false,true]){
    const p = sessionOutline(s,m,diagnostic,'Topic','Reason')
    assert.equal(p.steps.reduce((a,b)=>a+b.minutes,0),m)
    assert.equal(p.count,sessionLimit(s,m,diagnostic))
  }
  assert.equal(sessionMinutes(NaN,23),23)
  assert.equal(sessionMinutes(17),17)
  const input: SubjectReadinessInput = {id:'physics',name:'',examDate:'',targetGoal:4,masteredCount:2,totalTopics:12,dueCount:1,openErrors:1,recentMinutes7d:30,topTopicId:'a',topTopicTitle:'a',topReason:''}
  for (const budget of [1,5,9,12,13,17,23,30,60,300]) for (const mode of ['auto','review','mathematics','physics'] as const){
    const plan=buildUnifiedPlan(budget,mode,input,{...input,id:'mathematics',criticalGeometryGap:true})
    assert.equal(plan.blocks.reduce((a,b)=>a+b.minutes,0),budget,`${budget} / ${mode}`)
  }
})
test('2026 comparable reference scales include both subject-specific boundaries and geometry', () => {
  assert.deepEqual([0,9,10,19,20,29,30,39].map(physicsGrade),[2,2,3,3,4,4,5,5])
  assert.deepEqual([7,8,14,15,21,22,31].map(v=>mathMarkFromScores(v,2)),[2,3,3,4,4,5,5])
  assert.equal(mathMarkFromScores(22,1),2)
})
test('Attempt states, flashcards and first bank checks use separate denominators', () => {
  const rows = [item(),item({skipped:true}),item({skipped:false}),item({ok:true}),item({ok:true,hints:2}),item({kind:'fact'})]
  assert.deepEqual(counts(rows),{solo:1,assisted:1,wrong:1,skipped:1,unresolved:1,total:5,seconds:50})
  const check:BankAttempt={at:1,n:9,variant:1,version:'v',pts:1,max:2,response:'12',expected:'13'}
  const first=addFirstBankAttempt([],check)
  assert.equal(addFirstBankAttempt(first,{...check,pts:2}),first)
  assert.equal(addFirstBankAttempt(first,{...check,variant:2}).length,2)
  const report=taskEvidence('physics',[{n:9,max:2,title:''},{n:10,max:2,title:''}],rows,[],first)
  assert.equal(report[0].counts.total,5)
  assert.equal(report[0].firstChecks[0].pts,1)
  assert.equal(report[1].touched,false)
})
test('Math subset padding, unknown legacy responses, recorded skips and zero points differ', () => {
  const scores=Array(25).fill(0); scores[5]=1
  const legacy={at:1,variant:1,version:mathExamSpec.version,mode:'mini' as const,scores}
  assert.deepEqual([...examCoverage('mathematics',legacy)],[6,9,10,11,13,15,16,17])
  assert.deepEqual([...examCoverage('mathematics',{...legacy,mode:'failed'})],[6])
  const current={...legacy,at:2,included:[6,9,10],answered:[6,9]}
  const report=taskEvidence('mathematics',mathExamSpec.tasks,[],[legacy,current])
  assert.equal(report[24].touched,false)
  assert.equal(report[8].papers[0].answered,true)
  assert.equal(report[8].papers[1].answered,null)
  assert.equal(report[9].papers[0].answered,false)
})
test('A repaired error needs a later independent different task from the same topic', () => {
  const rows=[item(),item({at:1500,ok:true}),item({at:2000,ok:true,task:'q2',hints:1}),item({at:2500,ok:true,task:'q3',id:'other'})]
  assert.equal(errorHistory(rows)[0].clearedAt,undefined)
  rows.push(item({at:3000,ok:true,task:'q4'}),item({at:3500,task:'q5'}))
  assert.deepEqual(errorHistory(rows).map(e=>e.clearedAt),[undefined,3000])
  assert.equal(weekProgress(rows,4000).repaired,1)
  assert.equal(physicsDaySeconds({a:120},{a:45},'a'),75)
  assert.equal(physicsDaySeconds({a:10},{a:25},'a'),0)
})
test('Old save and new optional evidence round-trip without replacing subject logs, minutes or drafts', () => {
  const v1=empty(); v1.profile.duration=17; v1.notes=[{at:123,id:'ohm',text:'my note'}]
  const restored=migrateState(unpack(pack(v1))).state
  assert.equal(restored.profile.duration,17); assert.deepEqual(restored.notes,v1.notes)
  const math=defaultMathState(); math.profile.duration=23
  math.bankAttempts=[{at:1,n:6,variant:2,version:'v',pts:0,max:1,response:'1',expected:'2'}]
  restored.subjects={mathematics:math}
  const copy=migrateState(unpack(pack(restored))).state
  assert.equal(copy.profile.duration,17); assert.deepEqual(copy.subjects?.mathematics,math)
})
