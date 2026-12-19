import type {Topic, Task} from './types'
import type {ExamResult,examSpec} from './examSpec'
import type {SubjectId,PlanMode} from './core/subjects'
import type {MathSubjectState} from './subjects/mathematics/types'
import { comparableControls, predictionTopics } from './core/controlEvidence'
export type Spec=typeof examSpec
export type Profile={goal:number,date:string,available:number,duration:number,level:number}
export const defaults:Profile={goal:5,date:'',available:30,duration:15,level:1}
export const day=86400000
export const calendar=(ms:number)=>new Date(ms-new Date(ms).getTimezoneOffset()*60000).toISOString().slice(0,10)
export const clamp=(x:number,l=0,h=1)=>Math.max(l,Math.min(h,x))
export const errors={
 'Понятие':'Предскажи результат опыта до изменения параметра. Сравни с наблюдением.',
 'Выбор закона':'Выпиши известные величины и найди закон, связывающий их с искомой.',
 'Формула':'Закрой учебник и запиши формулу по памяти. Проверь каждый символ.',
 'Алгебра':'Вырази неизвестное в буквах. Подставь выражение обратно в исходное равенство.',
 'Вычисления':'Оцени порядок ответа и пересчитай отдельно числитель и знаменатель.',
 'Единицы':'Выпиши данные в СИ. Проверь степень десяти и единицу ответа.',
 'График':'Подпиши оси и найди цену одного деления по двум соседним отметкам.',
 'Условие':'Перескажи вопрос своими словами. Какой величины нет в данных?',
 'Внимание':'Сверь каждую цифру и знак с условием перед проверкой.',
 'Оформление':'Запиши данные, закон, преобразование, подстановку с единицами и ответ.',
 'Время':'Сначала выбери метод без расчётов. Повтори с таймером, когда он станет понятен.',
 'Эксперимент':'Проверь ноль и цену деления. Повтори измерение при тех же условиях.',
 'Неясно':'Причина пока неизвестна. Сравни свой ход решения с разбором и найди первое расхождение.'
}
export type Entry=import('./core/evidence').AttemptDetail & {at:number,id:string,task:string,template:string,kind:'practice'|'diagnostic'|'fact'|'session'|'repair'|'lesson',ok:boolean,hints:number,confidence:number,seconds:number,difficulty:number,n:number,error?:keyof typeof errors,seed:number,method?:string}
export type Session={start:number,minutes:number,seconds:number,count:number,diagnostic:boolean,base:number,focus:string,stage:'learn'|'solve'|'done',visited:string[]}
export type Draft={id:string,seed:number,level:number,kind:Entry['kind'],value:string,hints:number,hintBranch?:import('./core/hintBranch').HintBranch,hintTrail?:string[],confidence:number,seconds:number,checked?:Entry,method?:string}
export type State={version:1,schemaVersion?:2,pilot?:import('./core/studyPilot').Pilot,activeSubject?:SubjectId,planMode?:PlanMode,physicsLastPath?:string,profile:Profile,setup:boolean,controlExposures?:import('./core/controlEvidence').ControlExposure[],bankAttempts?:import('./core/evidence').BankAttempt[],log:Entry[],exams:(ExamResult & {forecast?:number[]})[],notes:{at:number,id:string,text:string}[],activity:Record<string,number>,theme:'light'|'dark',reduced:boolean,session?:Session,draft?:Draft,path?:string,game?:import('./game').GameState,subjects?:{mathematics?:MathSubjectState}}
export function empty():State{return {version:1,profile:{...defaults},setup:false,log:[],exams:[],notes:[],activity:{},theme:'light',reduced:false}}
export function estimate(log:Entry[],now:number){
 let a=1,b=1,stability=1,independent=0,transfer=0,last=0,seconds=0,hints=0,confidence=0
 const seen=new Set<string>(),methods=new Set<string>(),dates=new Set<string>()
 for(const e of log){
 const fresh=!seen.has(e.task),delayed=e.at-last>=day*.7
 const weight=(fresh?1:.25)*(delayed?1:.65)*(e.kind==='lesson'?.22:1)
 const solo=e.ok&&!e.hints&&e.kind!=='lesson'
 if(e.ok){a+=weight*(1-e.hints/7)*(e.confidence===1?.65:1); b+=weight*e.hints/14}
 else b+=weight*.85
 if(solo){independent++;if(fresh&&methods.size&&!methods.has(e.template)) transfer++
 dates.add(calendar(e.at)); methods.add(e.template)}
 if(e.kind!=='lesson') stability=clamp(stability*(solo?(delayed&&fresh?2.2:1.12):e.ok?.9:.55),.5,90)
 last=e.at; seen.add(e.task);seconds+=e.seconds;hints+=e.hints;confidence+=e.confidence
 }
 const count=log.length,age=last?Math.max(0,(now-last)/day):0
 const loss=1-Math.exp(-.18*age/stability),p=a/(a+b)*(1-loss)
 return {count,p,loss,stability,independent,transfer,uncertainty:Math.sqrt(a*b/((a+b)**2*(a+b+1))),last,due:!!count&&age>=stability,next:last+stability*day,mastered:p>=.67&&dates.size>=2&&seen.size>=3&&independent>=3&&transfer>0,seconds:seconds/(count||1),hints:hints/(count||1),confidence:confidence/(count||1),recent:log.at(-1)}
}
export type Skill=ReturnType<typeof estimate>
export function skills(topics:Topic[],log:Entry[],now=Date.now(),facts=false){
 const groups=new Map<string,Entry[]>()
 for(const e of log) if((e.kind==='fact')===facts){if(!groups.has(e.id))groups.set(e.id,[]);groups.get(e.id)!.push(e)}
 return Object.fromEntries(topics.map(t=>[t.id,estimate(groups.get(t.id)||[],now)]))
}
export const daysLeft=(p:Profile,now:number)=>p.date?Math.max(0,Math.ceil((+new Date(p.date+'T12:00')-now)/day)):null
export function rank(topics:Topic[],state:State,spec:Spec,now=Date.now(),diagnostic=false,baseline=false){
 const {profile,log,exams}=state,model=skills(topics,log,now)
 const recent=log.slice(-4),remaining=daysLeft(profile,now)??150
 const exam=exams.at(-1),rush=1-clamp(remaining/120),mult=profile.goal===5?1:.65
 const coverage=spec.tasks.map(task=>Math.max(1,topics.filter(t=>t.numbers.includes(task.n)).length))
 const used=new Set(recent.map(e=>e.id))
 const weak=recent.at(-1)
 const foundation=weak&&!weak.ok?topics.find(t=>t.id===weak.id)?.prereq:[]
 return topics.map((topic,i)=>{
 const {id,level,prereq,numbers}=topic,s=model[id]
 const ready=prereq.length?Math.min(...prereq.map(k=>model[k]?.count?model[k].p:.45)):1
 const unlocked=topics.filter(t=>t.prereq.includes(id)).length
 const examValue=Math.max(1,...numbers.map(n=>{const task=spec.tasks[n-1];return task?task.max*(task.level==='В'?mult:1)*(exam&&exam.scores[n-1]<task.max?1.35:1):1}))
 const time=1+Math.max(level-1,0)*.17+Math.min(2,s.seconds/300)
 const info=s.count?s.uncertainty:.4
 const share=numbers.reduce((v,n)=>v+(spec.tasks[n-1]?.max||0)/coverage[n-1],0)
 const priority=foundation?.includes(id)&&s.p<.66&&!used.has(id)
 const diversity=used.has(id)?.42:recent.some(e=>topics.find(t=>t.id===e.id)?.section===topic.section)?.84:1
 const value=(1-s.p+.3*info+.65*Number(s.due)+.25*s.loss)*(1+Math.log1p(unlocked)*.26+examValue*(.16+.27*rush))*(.35+.65*ready)/time
 const target=clamp((profile.level||1)+(weak?(weak.ok?1:-1):0),1,3)
 // Aim for coverage when evidence is scarce. Repeated interventions have diminishing utility.
 const exposure=Math.pow(1+s.count,.79)
 const benefit=(value+.42*share+.28*info+(s.count===0?.32:0)+Number(priority)*.92)/exposure
 const score=diagnostic?(used.has(id)?-1:(info*4+.2*Math.log1p(unlocked)+.3*examValue-Math.abs(target-level)*.3)*diversity):
 (baseline?value*diversity+Number(foundation?.includes(id)&&s.p<.66)*1.35:benefit*diversity)+(!log.length&&id==='ohm'&&profile.level>=2?2:0)
 const reason=priority?'Пригодится для разбора последней ошибки':s.due?'Пора проверить, что сохранилось в памяти':s.recent&&!s.recent.ok?'Закрепим после ошибки':!s.count&&unlocked?'Основа для следующих тем':s.mastered?'Проверим перенос в новые условия':diagnostic?'Уточним уровень по новому разделу':numbers.length?'Тренировка к № '+numbers.slice(0,3).join(', '):'Базовый навык для расчётов'
 return {topic,s,score,reason,i,level:s.count?(s.p>.74?3:s.p>.55?2:1):diagnostic?target:1}
 }).sort((a,b)=>b.score-a.score||a.i-b.i)
}
export function unresolved(log:Entry[]){
 const open=new Map<string,Entry>()
 for(const e of log)if(e.kind!=='fact'&&e.kind!=='lesson'){
 if(!e.ok)open.set(e.id,e)
 else if(!e.hints&&open.get(e.id)?.task!==e.task)open.delete(e.id)
 }
 return [...open.values()].reverse()
}
export function random(seed:number){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
export function forecast(topics:Topic[],state:State,spec:Spec,now=Date.now()){
 const available=state.log.filter(e=>e.at<=now&&e.kind!=='lesson');const model=skills(topics,available,now),last=comparableControls(state.exams,spec.max,now).slice(-3)
 if(predictionTopics(available)<10)return
 const rng=random(available.length+1)
 const candidates=spec.tasks.map(task=>{
 const set=topics.filter(t=>t.numbers.includes(task.n)),known=set.map(t=>model[t.id]).filter(s=>s.count)
 const mean=(f:(s:Skill)=>number)=>known.reduce((sum,s)=>sum+f(s),0)/(known.length||1)
 const observed=last.length ? last.reduce((v,x)=>v+x.scores[task.n-1]/task.max,0)/last.length : null
 const time=clamp(task.minutes*60/Math.max(1,mean(s=>s.seconds)),.65,1)
 const skill=(known.length?mean(s=>s.p):.42)*time
 const p=clamp((observed===null?skill:.55*observed+.45*skill)-({Б:0,П:.035,В:.07}[task.level]??0),.05,.95)
 return {task,p,section:set[0]?.section??'mixed',lost:(1-p)*task.max}
 })
 const sims=Array.from({length:1200},()=>{
 const luck=(rng()-.5)*.25,groups=new Map<string,number>()
 let total=0
 for(const {task,p,section} of candidates){
 if(!groups.has(section))groups.set(section,(rng()-.5)*.28)
 const q=clamp(p+luck+groups.get(section)!+(rng()-.5)*.3)*.97
 for(let j=0;j<task.max;j++)total+=Number(rng()<q)
 }
 return total
 }).sort((a,b)=>a-b)
 return {controlCount:last.length,range:[sims[120],sims[1079]],median:sims[Math.floor(sims.length/2)],risks:candidates.sort((a,b)=>b.lost-a.lost).slice(0,5)}
}
export function validTask(q:Task){
 return !!q.text?.trim()&&Number.isFinite(q.answer)&&Number.isFinite(q.tolerance)&&q.tolerance>=0&&q.hints?.length===7&&q.hints.every(h=>typeof h==='string'&&h.trim())&&q.steps?.length>0&&q.seconds>0&&!/NaN|Infinity|undefined/.test([q.text,...q.hints,...q.steps].join(' '))
}
