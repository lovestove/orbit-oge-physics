import { useEffect, useMemo, useRef, useState } from 'react'
import { BookOpen, FolderOpen } from 'lucide-react'
import { originalStats, lastSelfReview, type Original } from './originalFipiModel'
import { getOriginal } from './originalFipiStorage'
import { importPrivateFiles } from './originalFipiFiles'
import { humanError, useOriginalShelf } from './OriginalStatsPanel'
import { OriginalExercise } from './OriginalExercise'
import { subjectText } from './fipiJournal'
import type { SubjectId } from './subjects'
import './originalFipi.css'

export function OriginalLibrary({subject,wanted}:{subject:SubjectId;wanted?:string}){
 const {cards,attempts,error:readError,ready,rev}=useOriginalShelf(subject),[selected,pick]=useState<string>(''),[card,setCard]=useState<Original|undefined>(),[query,search]=useState(''),[topic,topicSet]=useState(''),[only,onlySet]=useState('all')
 const [note,say]=useState(''),[err,error]=useState(''),[busy,setBusy]=useState(false)
 const lock=useRef(false),consumed=useRef<string>('')
 const stats=useMemo(()=>originalStats(cards,attempts),[cards,attempts])
 const filtered=cards.filter(c=>(!topic||(c.topics.length?c.topics:['Без кода КЭС']).includes(topic))&&(!query||(c.qid+' '+c.topics.join(' ')).toLocaleLowerCase('ru').includes(query.trim().toLocaleLowerCase('ru')))&&
  (only==='all'||(only==='new'?!stats.byKey.has(c.key):lastSelfReview(stats.byKey.get(c.key))==='self-review')))
 useEffect(()=>{if(wanted&&cards.some(c=>c.qid===wanted)&&consumed.current!==subject+wanted){consumed.current=subject+wanted;pick(subject+':'+wanted);search('');topicSet('');onlySet('all')}},[wanted,subject,cards])
 const key=filtered.find(c=>c.key===selected)?.key||filtered[0]?.key||''
 useEffect(()=>{let active=true;setCard(undefined);if(key)getOriginal(key).then(x=>{if(active)setCard(x)}).catch(e=>{if(active)error(humanError(e))});return ()=>{active=false}},[key])
 async function add(files:File[],kind:'folder'|'json'|'pictures'){
  if(!files.length||lock.current)return;lock.current=true;setBusy(true);error('');say('')
  try{const r=await importPrivateFiles(files,kind);say('Новых заданий: '+r.added+'. Дубликатов: '+r.duplicates+'. Добавлено рисунков: '+r.attached+'.'+(r.subjects.length?' Предметы: '+r.subjects.map(s=>subjectText[s]).join(', ')+'.':'')+(r.missing?' Не хватает изображений: '+r.missing+'.':'')+(r.rejected?' Отклонено неподходящих рисунков: '+r.rejected+'.':'')+(r.unlinked?' Ни один файл не связан с уже импортированным заданием.':''))}
  catch(e){error('Импорт не завершён: '+humanError(e))}finally{lock.current=false;setBusy(false)}
 }
 return <section className="cozy-card fipi-card orig-library" aria-labelledby="orig-title"><div className="fipi-section-head"><span className="fipi-round"><FolderOpen size={20}/></span><div><small className="orbit-kicker">На этом устройстве</small><h2 id="orig-title">Мои оригиналы ФИПИ</h2><p>Открывай условие здесь, решай и сохраняй свои попытки.</p></div></div>
  <details className="orig-import" open={!cards.length||undefined}><summary>Импортировать задания с компьютера</summary>
   <p>Выбери папку выгрузчика с tasks.jsonl и images. Можно выбрать и общую папку с двумя предметами. Подойдут только файлы, которые тебе разрешено использовать.</p>
   <div className="orig-file-buttons">{([['folder','Выбрать папку экспорта'],['json','Только JSONL'],['pictures','Добавить рисунки']] as const).map(([kind,txt])=><label className="orig-picker" key={kind}>{txt}<input type="file" aria-label={txt} disabled={busy} multiple {...(kind==='folder'?{webkitdirectory:''}:{accept:kind==='json'?'.jsonl':'.png,.jpg,.jpeg,.gif,.webp,.bmp'})} onChange={e=>{const input=e.currentTarget;const a=Array.from(input.files||[]);input.value='';void add(a,kind)}}/></label>)}</div>
   <small>Всё остаётся в этом браузере. Файлы не отправляются в ORBIT или ФИПИ. Обычная копия и синхронизация профиля не включают эту коллекцию. Сохрани исходную папку.</small>
  </details>
  {busy&&<p role="status">Подготавливаю локальные карточки и рисунки…</p>}{note&&<p role="status" className="fipi-msg">{note}</p>}{err&&<p role="alert">{err}</p>}{readError&&<p role="alert">Не удалось прочитать коллекцию: {readError}</p>}
  {cards.length>0?<><div className="orig-shelf-top"><h3><BookOpen size={17}/> В коллекции: {cards.length}</h3><a href="#stats">К аналитике</a></div>
   <div className="orig-search"><label>Поиск по номеру или теме<input type="search" value={query} onChange={e=>search(e.target.value)}/></label><label>Тема КЭС<select value={topic} onChange={e=>topicSet(e.target.value)}><option value="">Все темы</option>{stats.topics.map(x=><option key={x.topic}>{x.topic}</option>)}</select></label>
    <label>Показать<select value={only} onChange={e=>onlySet(e.target.value)}><option value="all">Все задания</option><option value="new">Без записи ответа</option><option value="review">Отмечены для повтора</option></select></label>
    <label>Выбрать карточку<select value={key} onChange={e=>pick(e.target.value)}>{!filtered.length&&<option value="">Ничего не найдено</option>}{filtered.slice(0,400).map(c=><option value={c.key} key={c.key}>№ {c.qid}{stats.byKey.has(c.key)?' · есть попытка':''}</option>)}{filtered.findIndex(c=>c.key===key)>=400&&<option value={key}>№ {key.split(':')[1]}</option>}</select></label>
   </div>
   {filtered.length>400&&<small>Показаны первые 400: используй поиск или фильтр, чтобы найти другую карточку.</small>}
   {card&&card.key===key?<OriginalExercise key={card.key} card={card} attempts={stats.byKey.get(key)||[]} rev={rev}/>:!key?<p>По этим фильтрам заданий нет.</p>:<p>Открываю карточку…</p>}</>:ready&&!readError?<p className="orig-empty">По этому предмету пока нет импортированных карточек. Обычный поиск и журнал ниже работают без импорта.</p>:null}
 </section>
}
