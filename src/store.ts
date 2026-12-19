import {addFirstBankAttempt,type BankAttempt} from './core/evidence'
import {useSyncExternalStore} from 'react'
import {empty,defaults,calendar,type State,type Entry} from './model'
import {defaultGame,normalizeGame,applyGameEvent,syncDerived,type GameEvent,type GameState,type RewardToast} from './game'
import {setSoundEnabled,playCorrect,playDiscovery} from './sound'
import {topics} from './content'
import type {SubjectId,PlanMode} from './core/subjects'
import type {MathSubjectState} from './subjects/mathematics/types'
import {strToU8,strFromU8,zlibSync,unzlibSync} from 'fflate'
import {
 initVault,
 scheduleVaultSync,
 flushVaultNow,
 writeVaultSnapshot,
 readDailySnapshot,
 getVaultStatus,
 subscribeVaultStatus,
 type VaultSnapshot
} from './vault'

const key='orbit.state.1'
const migrationBackupKey='orbit.state.1.backup'
const extras=['orbit.exam.v1','orbit.lab17.v1','orbit.math.exam.v1']
const listeners=new Set<()=>void>()
const toastListeners=new Set<(t:RewardToast|null)=>void>()
let currentToast:RewardToast|null=null
let toastTimer:ReturnType<typeof setTimeout>|null=null

export function defaultMathState():MathSubjectState{
 return {
  profile:{...defaults},
  setup:false,
  log:[],
  exams:[],
  notes:[],
  fluency:[],
  proofs:[],
  experiments:[],
  activity:{}
 }
}

export function normalizeMathState(raw?:Partial<MathSubjectState>):MathSubjectState{
 const base=defaultMathState()
 if(!raw||typeof raw!=='object')return base
 const p=raw.profile
 return {
  ...base,
  ...raw,
  profile:{
   goal:p&&[3,4,5].includes(p.goal)?p.goal:base.profile.goal,
   date:typeof p?.date==='string'?p.date:base.profile.date,
   available:p&&p.available>0&&p.available<=600?p.available:base.profile.available,
   duration:p&&p.duration>0&&p.duration<=300?p.duration:base.profile.duration,
   level:p&&[1,2,3].includes(p.level)?p.level:base.profile.level
  },
  setup:Boolean(raw.setup),
  log:Array.isArray(raw.log)?raw.log:[],
  exams:Array.isArray(raw.exams)?raw.exams:[],
  notes:Array.isArray(raw.notes)?raw.notes:[],
  fluency:Array.isArray(raw.fluency)?raw.fluency:[],
  proofs:Array.isArray(raw.proofs)?raw.proofs:[],
  experiments:Array.isArray(raw.experiments)?raw.experiments:[],
  activity:raw.activity&&typeof raw.activity==='object'?{...raw.activity}:{}
 }
}

export function migrateState(raw:State):{state:State,migrated:boolean}{
 const needsMigration=raw.schemaVersion!==2||!raw.subjects?.mathematics
 const activeSubject:SubjectId=raw.activeSubject==='mathematics'?'mathematics':'physics'
 const planMode:PlanMode=(['auto','physics','mathematics','free','review'] as const).includes(raw.planMode as PlanMode)?(raw.planMode as PlanMode):'auto'
 const next:State={
  ...raw,
  version:1,
  schemaVersion:2,
  activeSubject,
  planMode,
  game:normalizeGame(raw.game),
  subjects:{
   mathematics:normalizeMathState(raw.subjects?.mathematics)
  }
 }
 return {state:next,migrated:needsMigration}
}

export function notifyReward(t:RewardToast){
 currentToast=t
 if(toastTimer)clearTimeout(toastTimer)
 toastListeners.forEach(fn=>fn(t))
 toastTimer=setTimeout(()=>{currentToast=null;toastListeners.forEach(fn=>fn(null))},4200)
}
export function useRewardToast(){return useSyncExternalStore(fn=>{toastListeners.add(fn);return ()=>{toastListeners.delete(fn)}},()=>currentToast)}
export function valid(s:State){
 if(!s||s.version!==1||![3,4,5].includes(s.profile?.goal)||!(s.profile.duration>0&&s.profile.duration<=300)||!(s.profile.available>0&&s.profile.available<=600)||typeof s.profile.date!=='string'||!Array.isArray(s.log)||!Array.isArray(s.exams)||!Array.isArray(s.notes)||!s.activity||typeof s.activity!=='object'||!s.log.every((e:Entry)=>typeof e.id==='string'&&Number.isFinite(e.at)&&typeof e.ok==='boolean'&&e.hints>=0&&e.hints<=7&&Number.isFinite(e.seconds))||!s.exams.every(x=>Array.isArray(x.scores)&&x.scores.length===22&&x.scores.every(Number.isFinite)&&x.scores.reduce((a,b)=>a+b,0)===x.total)||!s.notes.every(n=>typeof n.text==='string'))throw Error('Копия повреждена или создана в другой версии')
 const m=s.subjects?.mathematics
 for(const [snapshot,max] of [[s,39],[m,31]] as const){
  if(!snapshot)continue
  const exposures=snapshot.controlExposures
  if(exposures!==undefined&&(!Array.isArray(exposures)||exposures.some(x=>!x||typeof x.formId!=='string'||!Number.isFinite(x.at))))throw Error('История открытий повреждена')
  for(const e of snapshot.exams||[]){
   const mock=e.mock;if(mock===undefined)continue
   const before=mock?.before,range=before?.range
   if(!mock||!['holdout','training'].includes(mock.source)||!['first','repeat','training'].includes(mock.exposure)||typeof mock.formId!=='string'||!Number.isFinite(mock.openedAt)||before?.model!=='local-v2'||before.at!==mock.openedAt||before.max!==max||!Number.isInteger(before.topics)||!Number.isInteger(before.controls)||before.topics<0||before.controls<0||(mock.use!==undefined&&!['control','practice'].includes(mock.use))||(range!==undefined&&(!Array.isArray(range)||range.length!==2||!range.every(Number.isInteger)||range[0]<0||range[1]<range[0]||range[1]>max||!Number.isFinite(before.center))))throw Error('Снимок прогноза повреждён')
  }
 }
 if(s.pilot!==undefined){const p=s.pilot;if(!p||p.version!==1||!Array.isArray(p.order)||p.order.length!==8||p.order.some(x=>x!=='example'&&x!=='retrieval')||!Array.isArray(p.trials)||p.trials.length>8||p.trials.some((x,i)=>!x||x.n!==i||x.arm!==p.order[i]||!Number.isFinite(x.at)||(x.immediate!==undefined&&typeof x.immediate!=='boolean')||(x.followup!==undefined&&typeof x.followup!=='boolean')))throw Error('Наблюдения сравнения повреждены')}
 for(const rows of [s.bankAttempts,m?.bankAttempts]) {
  if(rows!==undefined && (!Array.isArray(rows)||!rows.every(e=>e&&Number.isFinite(e.at)&&Number.isInteger(e.n)&&e.n>=1&&e.n<=25&&Number.isInteger(e.variant)&&typeof e.version==='string'&&Number.isFinite(e.pts)&&Number.isFinite(e.max)&&e.pts>=0&&e.pts<=e.max&&typeof e.response==='string'&&typeof e.expected==='string'))) throw Error('Журнал банка заданий повреждён')
 }
 if(m!==undefined){
  if(!m||typeof m!=='object')throw Error('Раздел математики повреждён')
  if(m.log!==undefined&&(!Array.isArray(m.log)||!m.log.every(e=>typeof e?.id==='string'&&Number.isFinite(e.at)&&typeof e.ok==='boolean'&&e.hints>=0&&e.hints<=7&&Number.isFinite(e.seconds))))throw Error('Журнал математики повреждён')
  if(m.exams!==undefined&&(!Array.isArray(m.exams)||!m.exams.every(x=>Array.isArray(x?.scores)&&x.scores.length===25&&x.scores.every(Number.isFinite)&&Number.isFinite(x.total))))throw Error('Результаты пробников математики повреждены')
  if(m.fluency!==undefined&&(!Array.isArray(m.fluency)||!m.fluency.every(f=>Number.isFinite(f?.at)&&Number.isFinite(f?.total)&&Number.isFinite(f?.correct))))throw Error('Журнал вычислений повреждён')
  if(m.proofs!==undefined&&(!Array.isArray(m.proofs)||!m.proofs.every(p=>Number.isFinite(p?.at)&&typeof p?.ok==='boolean')))throw Error('Журнал доказательств повреждён')
 }
 return s
}
export function pack(s:State){
 const a=zlibSync(strToU8(JSON.stringify(s)),{level:3})
 let str='';for(let i=0;i<a.length;i+=8192)str+=String.fromCharCode(...a.subarray(i,i+8192))
 return btoa(str)
}
export function unpack(s:string){return valid(JSON.parse(strFromU8(unzlibSync(Uint8Array.from(atob(s),c=>c.charCodeAt(0))))))}

function hasProgress(s:State){
 const m=s.subjects?.mathematics
 return Boolean(
  s.setup||s.log.length||s.exams.length||s.notes.length||s.controlExposures?.length||m?.controlExposures?.length||s.pilot?.trials?.length||s.bankAttempts?.length||m?.bankAttempts?.length||
  Object.keys(s.activity||{}).length||
  (s.game&&s.game.xp>0)||
  m?.setup||m?.log?.length||m?.exams?.length||m?.fluency?.length||m?.proofs?.length
 )
}
function makeSnapshot():VaultSnapshot{
 const extraObj:Record<string,string|null>=Object.fromEntries(extras.map(k=>[k,localStorage.getItem(k)]))
 return {state,extra:extraObj,prefs:{labGuided:localStorage.getItem('orbit-lab-guided')},savedAt:Date.now()}
}
export function notifyExtrasChanged(){scheduleVaultSync()}
export function useVaultStatus(){return useSyncExternalStore(subscribeVaultStatus,getVaultStatus)}

let state:State=migrateState({...empty(),game:defaultGame()}).state,frozen=false,restoring=false,last=''
export let warning=''
if(typeof window!=='undefined'){
 try{
  last=localStorage.getItem(key)||''
  if(last){
   const loaded=unpack(last)
   const {state:migratedState,migrated}=migrateState(loaded)
   if(migrated&&!localStorage.getItem(migrationBackupKey)){
    try{localStorage.setItem(migrationBackupKey,last)}catch{}
   }
   state=migratedState
  }
  setSoundEnabled(Boolean(state.game?.sound))
  if(state.path&&!location.hash)history.replaceState(null,'',state.path.startsWith('#')?state.path:'#today')
 }catch{warning='Данные не удалось прочитать. Восстанавливаем резервную копию...';frozen=true}
 void initVault(makeSnapshot,snap=>{
  try{
   const rawState=snap.state as State
   valid(rawState)
   const migrated=migrateState(rawState).state
   if(!frozen&&(hasProgress(state)||!hasProgress(migrated)))return false
   const packed=pack(migrated)
   try{
    localStorage.setItem(key,packed)
    last=packed
    extras.forEach(k=>{
     const v=snap.extra?.[k]
     if(typeof v==='string')localStorage.setItem(k,v)
    })
    if(typeof snap.prefs?.labGuided==='string')localStorage.setItem('orbit-lab-guided',snap.prefs.labGuided)
   }catch{}
   state=migrated
   frozen=false
   warning=''
   setSoundEnabled(Boolean(state.game?.sound))
   listeners.forEach(fn=>fn())
   return true
  }catch{return false}
 })
 window.addEventListener('storage',e=>{
  if(e.key!==key||e.storageArea!==localStorage)return
  if(!e.newValue){last='';warning='';frozen=false;return}
  try{
   const loaded=unpack(e.newValue)
   last=e.newValue
   state=migrateState(loaded).state
   setSoundEnabled(Boolean(state.game?.sound))
   warning=''
   frozen=false
   listeners.forEach(fn=>fn())
  }catch{}
 })
}

export const get=()=>state
export const getGame=():GameState=>state.game||defaultGame()
export const getActiveSubject=():SubjectId=>state.activeSubject==='mathematics'?'mathematics':'physics'
export const getMath=():MathSubjectState=>state.subjects?.mathematics||defaultMathState()

export function useData(){return useSyncExternalStore(fn=>{listeners.add(fn);return ()=>{listeners.delete(fn)}},get)}
export function save(change:Partial<State>){
 state={...state,...change,schemaVersion:2}
 if(change.game)setSoundEnabled(Boolean(change.game.sound))
 if(!frozen&&!restoring)try{
  const current=localStorage.getItem(key)||''
  if(current!==last)last=current
  const next=pack(state)
  localStorage.setItem(key,next)
  last=next
  warning=''
  scheduleVaultSync()
 }catch{warning='Не удалось сохранить на устройстве. Скачай копию в настройках.'}
 listeners.forEach(fn=>fn())
}

export function saveMath(change:Partial<MathSubjectState>){
 const nextMath={...getMath(),...change}
 save({subjects:{...state.subjects,mathematics:nextMath}})
}

export function recordBankAttempt(subject: SubjectId, entry: BankAttempt) {
 const previous = (subject === 'physics' ? get().bankAttempts : getMath().bankAttempts) || []
 const bankAttempts = addFirstBankAttempt(previous, entry)
 if (bankAttempts === previous) return
 if(subject === 'physics') save({bankAttempts}); else saveMath({bankAttempts})
}

export function selfScoreBank(subject:SubjectId, n:number, variant:number, version:string, pts:number){
 const rows=(subject==='physics'?get().bankAttempts:getMath().bankAttempts)||[]
 const prev=rows.find(x=>x.n===n&&x.variant===variant&&x.version===version)
 if(!prev||prev.assessment!=='awaiting_self'||!prev.response.trim()||!Number.isInteger(pts)||pts<0||pts>prev.max)return
 const bankAttempts=rows.map(x=>x===prev?{...prev,pts,assessment:'self' as const}:x)
 if(subject==='physics')save({bankAttempts});else saveMath({bankAttempts})
}
export function switchSubject(next:SubjectId,currentHash?:string){
 const prev=getActiveSubject()
 if(prev===next)return
 const hash=currentHash??(typeof location!=='undefined'?location.hash:'#today')
 const sharedRoutes=['fipi','today','profile','stats','history','settings','world','pet','collection','shop','badges']
 const page=hash.slice(1).split('/')[0]||'today'
 const patch:Partial<State>={activeSubject:next}
 if(!sharedRoutes.includes(page)){
  if(prev==='physics')patch.physicsLastPath=hash
  else patch.subjects={...state.subjects,mathematics:{...getMath(),lastPath:hash}}
 }
 save(patch)
 // If user was on a subject-specific subpage (e.g. lesson/ohm or lab/ohm), navigate cleanly to equivalent or last saved route
 if(!sharedRoutes.includes(page)&&typeof location!=='undefined'){
  const savedTarget=next==='physics'?state.physicsLastPath:getMath().lastPath
  const fallback=page==='exam'?'#exam':page==='practice'?'#practice':page==='theory'?'#theory':page==='lab'?'#lab':page==='map'?'#map':page==='formulas'?'#formulas':page==='review'?'#review':page==='errors'?'#errors':page==='route'?'#route':page==='setup'?'#setup':'#today'
  const target=savedTarget&&savedTarget.startsWith('#')&&!savedTarget.startsWith('#solve')?savedTarget:fallback
  if(location.hash!==target){location.hash=target}
 }
}

export function updateGame(fn:(g:GameState)=>GameState){
 const next=fn(getGame())
 save({game:next})
}
export function emitGame(ev:GameEvent,quiet=false){
 const cur=getGame()
 const {game:afterEv,toast}=applyGameEvent(cur,ev)
 const {game:afterSync,newBadges}=syncDerived(afterEv,topics,get(),ev.at??Date.now())
 if(afterSync!==cur)save({game:afterSync})
 if(!quiet){
  if(newBadges.length){
   playDiscovery()
   notifyReward({title:'Новое достижение!',detail:`Получено значков: ${newBadges.length}`,badgeId:newBadges[0],stardust:afterSync.stardust-afterEv.stardust})
  } else if(toast){
   if(ev.type==='independent_solution'||ev.type==='skill_mastered'||ev.type==='mission_completed')playCorrect()
   notifyReward(toast)
  }
 }
}
let activeFlush:(()=>void)|null=null
export function flushTime(){activeFlush?.()}
export function backup(){
 flushTime()
 const extraObj:Record<string,string|null>=Object.fromEntries(extras.map(k=>[k,localStorage.getItem(k)]))
 return JSON.stringify({state,extra:extraObj,prefs:{labGuided:localStorage.getItem('orbit-lab-guided')}},null,2)
}
export async function restore(raw:string,skipConfirm=false){
 const {state:s,extra,prefs}=JSON.parse(raw)
 valid(s)
 for(const k of extras)if(extra?.[k])JSON.parse(extra[k])
 if(!skipConfirm&&!confirm('Заменить текущий прогресс и черновики данными из копии?'))return
 restoring=true
 const migrated=migrateState(s).state
 const packed=pack(migrated)
 localStorage.setItem(key,packed)
 last=packed
 state=migrated
 extras.forEach(k=>extra?.[k]?localStorage.setItem(k,extra[k]):localStorage.removeItem(k))
 if(prefs&&typeof prefs.labGuided==='string')localStorage.setItem('orbit-lab-guided',prefs.labGuided)
 await Promise.race([writeVaultSnapshot(makeSnapshot(),false),new Promise(r=>setTimeout(r,800))])
 location.hash='today';location.reload()
}
export async function restoreSnapshotDay(day:string){
 const snap=await readDailySnapshot(day)
 if(!snap)throw Error('Снимок не найден')
 await restore(JSON.stringify({state:snap.state,extra:snap.extra,prefs:snap.prefs}))
}
export function track(){
 if(activeFlush)return activeFlush
 let active=Date.now(),tick=active
 for(const name of ['pointerdown','keydown','scroll','focus'])window.addEventListener(name,()=>active=Date.now(),{passive:true})
 function flush(){
  const now=Date.now(),dt=Math.round(Math.min(16000,now-tick)/1000);tick=now
  if(!dt||now-active>90000)return
  const date=calendar(now),cur=get(),{session,draft,activity}=cur
  const page=location.hash.split('/')[0]
  if(getActiveSubject()==='mathematics'){
   const m=getMath()
   const mSolving=page==='#solve'&&m.draft&&!m.draft.checked
   const mStudying=(mSolving&&(m.draft?.kind==='session'||m.draft?.kind==='diagnostic'||m.draft?.kind==='cross_repair')||page==='#lesson')&&m.session&&m.session.stage!=='done'
   save({
    activity:{...activity,[date]:(activity[date]||0)+dt},
    subjects:{
     ...cur.subjects,
     mathematics:{
      ...m,
      activity:{...m.activity,[date]:(m.activity[date]||0)+dt},
      ...(mSolving&&m.draft?{draft:{...m.draft,seconds:m.draft.seconds+dt}}:{}),
      ...(mStudying&&m.session?{session:{...m.session,seconds:m.session.seconds+dt}}:{})
     }
    }
   })
   return
  }
  const solving=page==='#solve'&&draft&&!draft.checked
  const studying=(solving&&draft.kind==='session'||solving&&draft.kind==='diagnostic'||page==='#lesson')&&session&&session.stage!=='done'
  save({activity:{...activity,[date]:(activity[date]||0)+dt},...(solving?{draft:{...draft,seconds:draft.seconds+dt}}:{}),...(studying?{session:{...session,seconds:session.seconds+dt}}:{})})
 }
 activeFlush=flush
 setInterval(()=>{if(!document.hidden)flush()},15000)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){flush();flushVaultNow()}else tick=active=Date.now()})
 window.addEventListener('pagehide',()=>{flush();flushVaultNow()})
 return flush
}
