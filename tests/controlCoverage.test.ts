import {MATH_BASE_TOPICS} from '../src/subjects/mathematics/curriculum'
import {inspectMathMaterials,editableLesson} from '../src/subjects/mathematics/localContent'
import {extraPhysicsBank} from '../src/physicsTransferDrills'
import {scoreShort} from '../src/examSpec'
import {extraLab} from '../src/trainingLab17'
import {legacyDisplayPaper} from '../src/subjects/mathematics/legacyDisplayPaper'
import test from 'node:test'
import assert from 'node:assert/strict'
import {comparableControls,completeMock,countControlByDefault,stampMock,validateSnapshot,type ForecastSnapshot} from '../src/core/controlEvidence'
import {holdoutForms} from '../src/holdoutPhysics'
import {holdoutMathForms} from '../src/subjects/mathematics/holdoutMath'
import {paper} from '../src/examPaper'
import {mathPaper,MATH_EXAM_VARIANTS} from '../src/subjects/mathematics/examPaper'
import {strictExamAnswer} from '../src/subjects/mathematics/strictExamAnswer'
import {coverage,structuralText,type InventoryItem} from '../src/core/coverage'
import {learningCsv} from '../src/core/csvReport'
import {day,empty,forecast,type Entry} from '../src/model'
import {get,pack,unpack,defaultMathState,migrateState} from '../src/store'
import {topics,spec,question} from '../src/content'
import {generateMathTask,validMathTask} from '../src/subjects/mathematics/generators'
import {MATH_TOPICS} from '../src/subjects/mathematics/curriculum'
import {mathExamSpec} from '../src/subjects/mathematics/examSpec'
import {branchHint} from '../src/core/hintBranch'
import {retention} from '../src/core/longTerm'
import {newPilot,nextPilot,pilotQuestion,PILOT_DAY} from '../src/core/studyPilot'
const base:ForecastSnapshot={at:100,model:'local-v2',controls:0,topics:10,max:39,range:[10,16],center:13}
const trial=completeMock(stampMock('A','holdout',[],[],base),true)!
test('First opened form is spent on start; resume is immutable; external familiarity, repeat, short, training & legacy do not validate',()=>{
 const original=stampMock('A','holdout',[],[],base), seen=[{at:base.at,formId:'A'}]
 const repeated=stampMock('A','holdout',seen,[],{...base,at:200})
 assert.equal(original.exposure,'first');assert.equal(repeated.exposure,'repeat')
 assert.equal(stampMock('B','holdout',[],[{mock:trial}],base,true).exposure,'repeat')
 assert.equal(stampMock('B','training',[],[],base).exposure,'training')
 const e={at:120,mock:trial,total:15,answered:[1],scores:[...Array(15).fill(1),...Array(7).fill(0)]}
 assert.equal(comparableControls([e,e,{...e,at:130,mock:undefined},{...e,at:140,mock:completeMock(repeated,true)},{...e,mode:'mini'}],39).length,1)
 assert.deepEqual(validateSnapshot(e),{hit:true,error:2,range:[10,16]})
 assert.equal(validateSnapshot({...e,mock:completeMock(original,false)}),null)
 assert.equal(comparableControls([e],39,110).length,0)
 assert.equal(countControlByDefault(1,22,300,10800),false)
 assert.equal(countControlByDefault(1,22,7000,10800),true)
})
test('Separate, pinned, weighted papers: no reused normalized prompt across control forms or training-bank inclusion; normal skill samples distinct',()=>{
 const physics=Array.from({length:15},(_,i)=>paper(i+1)), maths=MATH_EXAM_VARIANTS.map(v=>mathPaper(v))
 const pools:[InventoryItem[][],InventoryItem[][],number,number][]=[[physics,holdoutForms.map(x=>x.questions),22,39],[maths,holdoutMathForms.map(x=>x.questions),25,31]]
 for(const [train,hold,n,max] of pools){
  assert.ok(hold.length>=3)
  const text=new Set(train.flat().map(q=>structuralText(q.prompt))),families=new Set<string>()
  for(const h of hold){
   assert.equal(h.length,n)
   h.forEach((q,i)=>{const s=structuralText(q.prompt);assert.ok(s&&q.key&&q.family);assert.ok(!text.has(s),'reused normalized prompt #'+(i+1)+': '+s);assert.ok(!families.has(q.family!));text.add(s);families.add(q.family!)})
  }
  assert.equal(coverage(train,hold).filter(x=>x.controls===hold.length).length,n)
  assert.equal((n===22?spec:mathExamSpec).tasks.reduce((sum,t)=>sum+t.max,0),max)
 }
 const pp=new Set(holdoutForms.flatMap(f=>f.questions.map(q=>structuralText(q.prompt))))
 const mm=new Set(holdoutMathForms.flatMap(f=>f.questions.map(q=>structuralText(q.prompt))))
 for(const topic of topics)for(const seed of [1,13,45])assert.ok(!pp.has(structuralText(question(topic.id,seed,2).text)))
 for(const t of MATH_TOPICS)for(const seed of [1,4,8,13,45])for(const h of [false,true]){const q=generateMathTask(t.id,seed,2,h);assert.ok(validMathTask(q));assert.ok(!q.template.endsWith('-param'));assert.ok(!mm.has(structuralText(q.text)))}
})
test('Strict exam values reject arithmetic, tolerance and malformed sequences (study CAS remains a separate tool)',()=>{
 const q={n:6,key:'4',part:1 as const,prompt:'Запиши число'}
 for(const raw of ['2+2','4.00001','4e0','4/1','4 руб.','4,',''])assert.equal(strictExamAnswer(raw,q),0)
 for(const raw of ['4','4,00','04.0'])assert.equal(strictExamAnswer(raw,q),1)
 assert.equal(strictExamAnswer('−0,50',{...q,key:'-0.5'}),1)
 const s={...q,n:11,key:'123'};for (const raw of ['1,2,3','1 2 3','123.0','0123'])assert.equal(strictExamAnswer(raw,s),0)
 assert.equal(strictExamAnswer('123',s),1)
})
test('Forecast never trains on legacy, repeat, practice or future scores and dates; genuine independent evidence can update it',()=>{
 const s=empty(),now=2*day
 s.log=topics.slice(0,12).map((t,i)=>({at:day,id:t.id,task:'t'+i,seed:0,template:'t',kind:'practice',ok:true,hints:0,confidence:2,seconds:25,difficulty:1,n:t.numbers[0]}))
 const original=forecast(topics,s,spec,now)!
 s.exams=[{at:1000,seconds:1000,total:39,scores:spec.tasks.map(x=>x.max),answered:[1]}]
 assert.deepEqual(original,forecast(topics,s,spec,now));s.exams[0].mock=trial
 assert.equal(forecast(topics,s,spec,now)?.controlCount,1)
 assert.equal(forecast(topics,s,spec,900),undefined)
 assert.equal(forecast(topics,{...s,log:s.log.slice(0,9)},spec,now),undefined)
})
test('First lesson choices are not independent mastery, and 7/30-day retests exclude replay and inline recognition',()=>{
 const e:Entry={at:1,id:'ohm',task:'a',template:'a',kind:'lesson',seed:0,n:9,confidence:1,seconds:0,difficulty:1,hints:0,ok:true}
 const rows=[e,{...e,at:2,kind:'practice' as const},{...e,at:9*day,kind:'practice' as const,task:'b'}, {...e,at:50*day,kind:'practice' as const,task:'b'}]
 const report=retention(rows,51*day);assert.equal(report.lesson,1);assert.deepEqual(report.windows.map(w=>[w.n,w.solo]),[[1,1],[0,0]])
 const q=question('ohm',31,1);assert.notEqual(branchHint(q,'units',1),branchHint(q,'formula',1))
})
test('Extended CSV keeps first bank, per-exam item, pre-mock range and learner errors distinct; optional additions round-trip',()=>{
 const s=empty();s.profile.duration=17;s.subjects={mathematics:defaultMathState()};s.subjects.mathematics!.profile.duration=23
 s.controlExposures=[{formId:'A',at:100}];s.exams=[{at:200,total:0,seconds:60,scores:Array(22).fill(0),included:spec.tasks.map(t=>t.n),answered:[1],mock:trial}]
 s.bankAttempts=[{at:30,n:1,variant:1,pts:0,max:2,response:'=unsafe',expected:'312',version:'v1'}]
 const csv=learningCsv(s);assert.match(csv,/bank_first/);assert.match(csv,/exam_task/);assert.match(csv,/outside/);assert.match(csv,/"'=unsafe"/);assert.match(csv,/control_opened/)
 assert.deepEqual(unpack(pack(s)),s);assert.equal(migrateState(s).state.subjects!.mathematics!.profile.duration,23);assert.equal(get().pilot,undefined)
})
test('Explicit local pilot counterbalances arms. Delayed outcome never substituted by immediate responses',()=>{
 const p=newPilot(()=>.1);assert.equal(p.trials.length,0);assert.equal(p.order.filter(x=>x==='example').length,4)
 p.trials=[{at:100,n:0,arm:p.order[0],immediate:true}];assert.equal(nextPilot(p,200).kind,'wait');assert.equal(nextPilot(p,PILOT_DAY+100).kind,'start')
 assert.equal(nextPilot(p,7*PILOT_DAY+101).kind,'delayed');for(let i=0;i<8;i++){assert.notEqual(pilotQuestion(i,true).text,pilotQuestion(i,false).text);assert.notEqual(pilotQuestion(i,true).answer,pilotQuestion(i,false).answer)}
})

test('Imported teaching changes preserve protected controls and shared pupil data; invalid cycles and missing hints rejected',()=>{
 const lesson=editableLesson(MATH_BASE_TOPICS[0]),text='Сохранённый материал для проверки'
 const base={version:1 as const,lessons:[{...lesson,intuition:text}],items:[{id:'my-item',topic:lesson.id,level:1 as const,prompt:'Сколько будет 3+4?',answer:7,hints:Array(7).fill('Подсказка'),steps:['3+4=7']}]}
 const res=inspectMathMaterials(base,MATH_BASE_TOPICS);assert.equal(res.topics[0].intuition,text);assert.notEqual(MATH_BASE_TOPICS[0].intuition,text)
 assert.throws(()=>inspectMathMaterials({...base,lessons:[{...lesson,prereq:[lesson.id]}]},MATH_BASE_TOPICS))
 assert.throws(()=>inspectMathMaterials({...base,items:[{...base.items[0],hints:[]}]},MATH_BASE_TOPICS))
 const state=empty();state.pilot=newPilot(()=>.5);state.controlExposures=[{formId:'fixture',at:100}]
 assert.deepEqual(unpack(pack(state)),state);assert.throws(()=>unpack(pack({...state,controlExposures:[{formId:'bad',at:NaN}]})))
})
test('Added laboratory tasks respect instrument scales, return distinct measurements and are not hidden controls',()=>{
 for(let set=0;set<5;set++){
  const arch=extraLab(4,set),opt=extraLab(5,set),linear=extraLab(6,set)
  assert.ok(arch.key.endsWith('Н'));assert.ok(Number(opt.key)>1)
  for(const q of [arch,opt])for(const [,maximum,ticks,index]of q.reading!)assert.ok(maximum>0&&ticks>0&&index>=0&&index<=ticks)
  assert.ok(linear.table![0].slice(1).every(x=>Number(x)>0&&Number(x)<=3))
  assert.ok(linear.table![1].slice(1).every(x=>Number(x)>0&&Number(x)<=.6))
  const ratios=linear.table![0].slice(1).map((v,i)=>Number(v)/Number(linear.table![1][i+1]));assert.ok(Math.max(...ratios)-Math.min(...ratios)<1)
 }
})
test('Old open dacha profiles regain the plan without changing any previous question keys',()=>{
 for(const v of [2,6,10]){
  const old=mathPaper(v,{legacyDachaOrder:true}), display=legacyDisplayPaper(v)
  assert.deepEqual(display.map(q=>q.key),old.map(q=>q.key));assert.ok(display.slice(0,5).every(q=>q.figure))
  assert.equal(display[0].figure!.panels[0].letters!.map(x=>x[2]).join(''),'1234')
 }
})

test('Extra physics bank is reachable by stable ids and disjoint from hidden control questions and normal timed-paper families',()=>{
 const protectedPrompts=new Set(holdoutForms.flatMap(f=>f.questions.map(q=>structuralText(q.prompt))))
 const original=new Set(Array.from({length:15},(_,i)=>paper(i+1).map(q=>structuralText(q.prompt))).flat())
 const fresh=new Set<string>(),ids=new Set<string>(),all=Object.entries(extraPhysicsBank)
 assert.equal(all.flatMap(([,qs])=>qs).length,63)
 for(const [number,qs] of all){
  const n=Number(number);assert.ok(n>=1&&n<=22);if(n<=16)assert.equal(qs.length,5)
  for(const q of qs){ const prompt=structuralText(q.prompt);
   assert.ok(q.prompt.trim()&&q.solution.trim()&&q.key.trim());assert.ok(topics.some(t=>t.id===q.topic),'unknown topic '+q.topic)
   assert.ok(!protectedPrompts.has(prompt)&&!original.has(prompt)&&!fresh.has(prompt),q.family);assert.ok(q.family.startsWith('training-')&&!ids.has(q.family));fresh.add(prompt);ids.add(q.family)
   if(n<=16){const t=spec.tasks[n-1];assert.equal(scoreShort(t,q.key,q.key),t.max);assert.ok(q.options?.length||q.table?.length)}
   else assert.ok(q.checkpoints?.length)
  }
 }
})
