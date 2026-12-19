import { useEffect, useState } from 'react'
import { OriginalLibrary } from './FipiOriginals'
import { ArrowUpRight, Bookmark, BookOpen, Check, ChevronRight, RotateCcw, Search, Trash2 } from 'lucide-react'
import { subjectBank } from './controlEvidence'
import { FIPI_JOURNAL, bankUrl, isSameRef, markText, parseRef, putMark, readJournal, refKey, serializeJournal, subjectGen, subjectText, type BankRef, type BankRow, type Mark, type RefKind } from './fipiJournal'
import type { SubjectId } from './subjects'
import './fipiWorkspace.css'

function snapshot():{rows:BankRow[];error:string} {
 try { return {rows:readJournal(localStorage.getItem(FIPI_JOURNAL)),error:''} }
 catch { return {rows:[],error:'Не удалось прочитать личный журнал. Старые записи не изменены. Открывать ФИПИ можно и без журнала.'} }
}
const label=(r:BankRef)=>(r.kind==='group'?'Группа ':'Задание ')+r.id
const marks:Mark[]=['saved','again','done']
export function FipiWorkspace({subject,handoff}:{subject:SubjectId;handoff:BankRef|null}) {
 const [view,setView]=useState(snapshot)
 const [kind,setKind]=useState<RefKind>(handoff?.kind||'task')
 const [code,setCode]=useState(handoff?.id||'')
 const [error,setError]=useState(''),[message,say]=useState('')
 const [filter,setFilter]=useState<Mark|'all'>('all'),[limit,setLimit]=useState(12)
 const [removed,allowUndo]=useState<BankRow|null>(null)
 const parsed=parseRef(code,subject,kind),chosen=parsed.ok?parsed.ref:null
 const own=view.rows.filter(row=>row.subject===subject).sort((a,b)=>b.at-a.at)
 const shown=filter==='all'?own:own.filter(row=>row.mark===filter)
 useEffect(()=>{
  function refresh(e:StorageEvent){if(e.key===FIPI_JOURNAL||e.key===null)setView(snapshot())}
  window.addEventListener('storage',refresh);return ()=>window.removeEventListener('storage',refresh)
 },[])
 function update(change:(rows:BankRow[])=>BankRow[],note:string):boolean {
  try{
   const rows=change(readJournal(localStorage.getItem(FIPI_JOURNAL)))
   localStorage.setItem(FIPI_JOURNAL,serializeJournal(rows))
   setView({rows,error:''});say(note);setError('');return true
  }catch{setView(v=>({...v,error:'Не удалось записать в журнал. Проверь доступ к памяти браузера и свободное место. Предыдущие записи не перезаписаны.'}));say('');return false}
 }
 function saveRef(ref:BankRef,mark:Mark) {
  if(update(rows=>putMark(rows,ref,mark,Date.now()),label(ref)+' · '+markText[mark]+'. Сохранено в этом браузере.'))allowUndo(null)
 }
 function fromField(mark:Mark) {
  if(!parsed.ok){setError(parsed.error);return}
  saveRef(parsed.ref,parsed.ref.kind==='group'?'saved':mark)
 }
 return <div className="fipi-page stack">
  <header className="fipi-hero">
   <span className="fipi-kicker"><BookOpen size={15}/> ОГЭ · {subjectText[subject]}</span>
   <h1>Открытый банк ФИПИ</h1>
   <p>Открой нужный номер на ФИПИ или выбери свой экспорт, чтобы решать оригинальные задания и видеть результаты прямо здесь.</p>
   <a className="fipi-primary" href={subjectBank[subject]} target="_blank" rel="noopener noreferrer">Все задания по {subjectGen[subject]} <ArrowUpRight size={18}/></a>
   <small>Откроется новая вкладка. Темы, тип ответа и страницы выбираются в самом банке.</small>
  </header>
  <OriginalLibrary key={subject} subject={subject} wanted={handoff?.kind==='task'?handoff.id:undefined}/>
  <section className="cozy-card fipi-card" aria-labelledby="fipi-find-title">
   <div className="fipi-section-head"><span className="fipi-round"><Search size={19}/></span><div><h2 id="fipi-find-title">Уже есть номер?</h2><p>Вставь шесть знаков с карточки или ссылку на неё.</p></div></div>
   {handoff&&<p className="fipi-note">Номер из выделения на ФИПИ подставлен. В журнал он попадёт только после твоей отметки.</p>}
   <form onSubmit={e=>{e.preventDefault();fromField('saved')}} className="fipi-form">
    <div className="fipi-fields">
     <label>Что искать<select value={kind} onChange={e=>{setKind(e.target.value as RefKind);setError('')}}><option value="task">Задание</option><option value="group">Группу заданий</option></select></label>
     <label>Номер или ссылка ФИПИ<input autoComplete="off" spellCheck={false} value={code} onChange={e=>{setCode(e.target.value);setError('');say('')}} placeholder={subject==='physics'?'Например, 19DFFD':'Например, D893F0'} aria-invalid={!!error} aria-describedby={error?'fipi-error':undefined}/></label>
    </div>
    {error&&<p id="fipi-error" role="alert">{error}</p>}
    <div className="fipi-actions">
     {chosen?<a className="fipi-secondary" href={bankUrl(chosen)} target="_blank" rel="noopener noreferrer">Открыть {chosen.kind==='group'?'группу':'задание'} на ФИПИ <ArrowUpRight size={15}/></a>:
      <button className="fipi-secondary" type="button" onClick={()=>{if(!parsed.ok)setError(parsed.error)}}>Открыть на ФИПИ <ArrowUpRight size={15}/></button>}
     <button type="submit"><Bookmark size={15}/> На потом</button>
    </div>
   </form>
   {(chosen?.kind||kind)==='group'?<p className="fipi-note">Группа может объединять несколько заданий. Сохрани её как закладку; для отметки о решении нужен номер конкретного задания.</p>:
   <fieldset className="fipi-self"><legend>После своей попытки</legend><button type="button" onClick={()=>fromField('again')}><RotateCcw size={14}/> Повторить</button> <button type="button" onClick={()=>fromField('done')}><Check size={15}/> Получилось</button></fieldset>}
  </section>
  <div aria-live="polite" className={message?'fipi-msg':''}>{message}{removed&&<button className="fipi-undo" onClick={()=>{if(update(rows=>rows.some(r=>isSameRef(r,removed))?rows:[removed,...rows],'Удаление отменено.'))allowUndo(null)}}>Отменить удаление</button>}</div>
  {view.error&&<p role="alert" className="cozy-alert">{view.error}</p>}
  <section className="cozy-card fipi-card" aria-labelledby="fipi-journal-title">
   <div className="fipi-section-head"><span className="fipi-round"><Bookmark size={18}/></span><div><h2 id="fipi-journal-title">Мои отметки <span className="fipi-total">{own.length}</span></h2><p>Только {subject==='physics'?'физика':'математика'}. Это твоя самооценка, не баллы ОГЭ.</p></div></div>
   {own.length>0&&<div className="fipi-filters" role="group" aria-label="Фильтр журнала">{(['all',...marks] as const).map(v=><button key={v} type="button" aria-pressed={filter===v} onClick={()=>{setFilter(v);setLimit(12)}}>{v==='all'?'Все':markText[v]}{v!=='all'?' · '+own.filter(r=>r.mark===v).length:''}</button>)}</div>}
   {!shown.length&&<p className="fipi-empty">{own.length?'Таких отметок пока нет.':'Здесь пока пусто. Открой карточку на ФИПИ и сохрани её номер, если захочешь вернуться.'}</p>}
   <ul className="fipi-list">{shown.slice(0,limit).map(row=><li key={refKey(row)}>
    <div className="fipi-row-main"><a href={bankUrl(row)} target="_blank" rel="noopener noreferrer" aria-label={label(row)+' на ФИПИ'}><span>{label(row)}</span> <ArrowUpRight size={14}/></a><small>{new Date(row.at).toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'})}</small></div>
    <div className="fipi-row-tools">{row.kind==='group'?<span>Закладка группы</span>:<select aria-label={'Моя отметка: '+row.id} value={row.mark} onChange={e=>saveRef(row,e.target.value as Mark)}>{marks.map(m=><option value={m} key={m}>{markText[m]}</option>)}</select>}<button type="button" className="fipi-delete" aria-label={'Убрать '+row.id+' из журнала'} onClick={()=>{if(update(rows=>rows.filter(r=>!isSameRef(r,row)),'Запись «'+label(row)+'» убрана.'))allowUndo(row)}}><Trash2 size={15}/></button></div>
   </li>)}</ul>
   {shown.length>limit&&<button type="button" onClick={()=>setLimit(v=>v+12)}>Показать ещё</button>}
   <small className="fipi-foot">В этом браузере сохраняются только предмет, номер, отметка и дата. Журнал не входит в резервную копию профиля. Сохранение номера не импортирует условие, не проверяет существование карточки и не меняет прогноз. Личная коллекция с условиями выше хранится отдельно.</small>
  </section>
  <details className="cozy-card fipi-card fipi-help"><summary><ChevronRight size={15}/> Как перенести номер с ФИПИ</summary>
   <p>Без установки: скопируй номер задания, вернись в эту вкладку и вставь его выше. Для телефона этого достаточно. Если нужен весь набор с общим условием, выбери «Группу заданий» и введи номер группы.</p>
   <p>Для локального ORBIT на Windows есть необязательное расширение Chrome / Edge. Выдели только номер на ФИПИ и выбери в контекстном меню «В ORBIT: номер задания» или «В ORBIT: номер группы». Оно откроет новую вкладку локального ORBIT с черновиком, но ничего не отметит само.</p>
   <a href={import.meta.env.BASE_URL+'fipi-companion.zip'} download>Скачать расширение с инструкцией (.zip)</a>
   <small className="fipi-foot">Для расширения нужен ORBIT по адресу http://127.0.0.1:4317. История, содержимое страниц и другие сайты ему не нужны.</small>
  </details>
 </div>
}
