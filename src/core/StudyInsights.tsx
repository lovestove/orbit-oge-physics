import {comparableControls,validateSnapshot,predictionTopics} from './controlEvidence'
import {retention,checkpointAdvice} from './longTerm'
import { OriginalStatsPanel } from './OriginalStatsPanel'
import { useMemo, useState } from 'react'
import { ArrowRight, Check, Compass, Sprout } from 'lucide-react'
import { getActiveSubject, getMath, save, useData } from '../store'
import { topics, spec } from '../content'
import { calendar, errors, forecast, rank, skills } from '../model'
import { MATH_TOPICS } from '../subjects/mathematics/curriculum'
import { mathExamSpec } from '../subjects/mathematics/examSpec'
import { mathSkills, rankMath, forecastMath } from '../subjects/mathematics/model'
import { MATH_ERROR_CATEGORIES } from '../subjects/mathematics/types'
import { counts, errorHistory, outcome, outcomeLabels, taskEvidence, weekProgress, type Attempt } from './evidence'
import { MathText } from './MathText'
import { physicsGrade, referenceScale } from './grades'
import type { SubjectId } from './subjects'

type Topic = { id: string; title: string; section: string; numbers: number[] }
type LearnState = Pick<ReturnType<typeof skills>[string], 'count' | 'due' | 'mastered' | 'transfer' | 'last'>
const statuses = { mastered: 'Освоено', review: 'Повторить', learning: 'В работе', little: 'Мало данных', none: 'Нет попыток' }
function status(s?: LearnState) {
  return !s?.count ? 'none' : s.due ? 'review' : s.mastered ? 'mastered' : s.count < 3 ? 'little' : 'learning'
}
function visit(subject: SubjectId) {
  if (getActiveSubject() !== subject) save({ activeSubject: subject })
}
function LearnLink({ subject, href, children }: { subject: SubjectId; href: string; children: React.ReactNode }) {
  return <a className="orbit-text-link" href={href} onClick={() => visit(subject)}>{children} <ArrowRight size={14}/></a>
}
export function ProgressNote({ subject, log }: { subject: SubjectId; log: Attempt[] }) {
  const state = useData(), m = getMath()
  const p = weekProgress(log)
  const dates = new Set(Array.from({length: 7}, (_,i) => calendar(Date.now() - i*86400000)))
  const papers = (subject === 'physics' ? state.exams : m.exams).filter(e => dates.has(calendar(e.at))).length
  const bank = (subject === 'physics' ? state.bankAttempts : m.bankAttempts)?.filter(e => e.assessment!=='seen'&&e.assessment!=='awaiting_self'&&dates.has(calendar(e.at))).length || 0
  const message = p.repaired ? 'После разбора ты самостоятельно решила другую задачу по той же теме.' :
    p.solo ? 'Есть задачи, которые ты уже решаешь без подсказок.' :
    p.attempts || bank || papers ? 'Твои результаты уже помогают выбрать, что разобрать дальше.' : 'Начни с одной задачи. Здесь появятся твои собственные результаты.'
  return <a href="#stats" className="orbit-win" aria-label="Мой прогресс за 7 дней" onClick={() => visit(subject)}>
    <span className="orbit-win-icon"><Sprout size={22}/></span><div><b>{message}</b>
    <small>За 7 дней · самостоятельно: {p.solo} · дней практики: {p.days}{p.repaired ? ' · тем закреплено после ошибки: ' + p.repaired : ''}{bank ? ' · из банка: '+bank : ''}{papers ? ' · пробников: '+papers : ''}</small></div><ArrowRight size={17}/></a>
}
function Tally({ rows }: { rows: Attempt[] }) {
  const tally = counts(rows)
  if (!tally.total) return <p className="muted">Тренировочных попыток пока нет.</p>
  return <div className="orbit-tally">{(Object.keys(outcomeLabels) as (keyof typeof outcomeLabels)[]).filter(k => tally[k] > 0).map(k =>
    <span key={k}>{outcomeLabels[k]}: <b>{tally[k]}</b></span>
  )}<span>Среднее время: <b>{Math.round(tally.seconds / tally.total)} с</b></span></div>
}
function TopicsView({ subject, catalog, model, log }: { subject: SubjectId; catalog: Topic[]; model: Record<string, LearnState>; log: Attempt[] }) {
  const [filter, setFilter] = useState('all'), [search, setSearch] = useState('')
  const groups = useMemo(() => {
    const g = new Map<string, Attempt[]>()
    for (const e of log) if (e.kind !== 'fact') { const row = g.get(e.id) || []; row.push(e); g.set(e.id, row) }
    return g
  }, [log])
  const interesting = catalog.filter(t => (!search || (t.title + ' ' + t.section).toLocaleLowerCase('ru').includes(search.trim().toLocaleLowerCase('ru')))
    && (filter === 'all' || status(model[t.id]) === filter))
  return <div className="orbit-pane">
    <div className="orbit-filters"><label>Найти тему<input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Например, геометрия"/></label>
    <label>Состояние<select value={filter} onChange={e => setFilter(e.target.value)}><option value="all">Все темы</option>{Object.entries(statuses).map(([k,v]) => <option value={k} key={k}>{v}</option>)}</select></label></div>
    <small className="muted">Найдены темы: {interesting.length} из {catalog.length}. Тема без попыток не считается слабой.</small>
    {![...new Set(interesting.map(t => t.section))].length && <p>По этому запросу тем нет.</p>}
    {[...new Set(interesting.map(t => t.section))].map(section => {
      const list = interesting.filter(t => t.section === section)
      return <details className="orbit-section" key={section} open={search || filter !== 'all' ? true : undefined}>
        <summary><b>{section}</b><small>{list.filter(t => model[t.id]?.count).length} / {list.length} затронуто</small></summary>
        {list.map(t => { const s = model[t.id], group = groups.get(t.id) || []
          return <details className="orbit-detail" key={t.id}><summary><span>{t.title}</span><span className="orbit-state">{statuses[status(s)]}</span></summary>
            <div><p>Номера ОГЭ: {t.numbers.length ? t.numbers.join(', ') : 'базовый навык'}. Попыток: {s?.count || 0}.</p><Tally rows={group}/>
              {!!s?.count && <small>Разных тренировочных шаблонов после первого самостоятельного успеха: {s.transfer}. Последняя попытка: {calendar(s.last)}.</small>}
              <LearnLink subject={subject} href={'#lesson/'+t.id}>Открыть тему</LearnLink></div>
          </details>})}
      </details>
    })}
  </div>
}
function NumbersView({ subject, evidence }: { subject: SubjectId; evidence: ReturnType<typeof taskEvidence> }) {
  const [pick, setPick] = useState(evidence.find(r => r.touched)?.task.n || 1)
  const row = evidence.find(r => r.task.n === pick) || evidence[0]
  return <div className="orbit-pane">
    <p className="muted">Выбери номер. Попытки на тренировке и баллы в пробнике показаны отдельно.</p>
    <div className="orbit-number-grid" role="group" aria-label="Номера заданий ОГЭ">{evidence.map(r =>
      <button type="button" aria-label={'Номер '+r.task.n+(r.touched ? ', есть результаты' : ', нет данных')} aria-pressed={r.task.n === row.task.n}
        className={r.touched ? 'has-evidence' : ''} key={r.task.n} onClick={() => setPick(r.task.n)}>{r.task.n}</button>)}</div>
    <div className="orbit-inset" aria-live="polite"><span className="orbit-kicker">№ {row.task.n} · до {row.task.max} б.</span>
      <h3>{row.task.title}</h3><b>Тренировки · {row.counts.total}</b><Tally rows={row.rows}/>
      <b>Банк заданий · {row.firstChecks.length}</b>
      {row.firstChecks.length ? <ul className="orbit-log">{row.firstChecks.slice(0,5).map(x =>
        <li key={x.version+':'+x.variant}>{calendar(x.at)} · {x.variant>=1000?'постановка '+(x.variant-999):'вариант '+x.variant} · {x.pts}/{x.max} б. {x.assessment==='self'?'(самопроверка)':''}<br/>Твой ответ: {x.response || 'пропуск'} · Верный ответ: {x.expected}</li>)}</ul> :
        <p className="muted">Ещё нет проверок в банке. Учитывается первый ответ или самооценка записанного развёрнутого решения; просмотр разбора не считается решением.</p>}
      <b>Пробники · {row.papers.length}</b>
      {row.papers.length ? <ul className="orbit-log">{row.papers.slice(0,5).map((p,i) =>
        <li key={p.at + ':' + i}>{calendar(p.at)}{p.variant ? ' · вариант '+p.variant : ''} · {p.pts} / {row.task.max} б. · {p.answered === false ? 'пропуск' : p.pts === row.task.max ? 'полный балл' : p.pts > 0 ? 'частичный балл' : p.answered === null ? 'старая запись: ответ или пропуск неизвестен' : 'ответ без баллов'}</li>)}</ul> :
        <p className="muted">Нет подтверждённых результатов по этому номеру.</p>}
      <LearnLink subject={subject} href={'#exam/bank-'+row.task.n}>Тренировать № {row.task.n}</LearnLink>
    </div>
  </div>
}
function ErrorsView({ subject, catalog, log, evidence }: { subject: SubjectId; catalog: Topic[]; log: Attempt[]; evidence: ReturnType<typeof taskEvidence> }) {
  const [filter, setFilter] = useState('open'), [limit, setLimit] = useState(8)
  const history = useMemo(() => errorHistory(log), [log])
  const open = history.filter(x => !x.clearedAt)
  const visible = history.filter(x => filter === 'all' || (!!x.clearedAt === (filter === 'repaired')))
  const causes = new Map<string,number>()
  history.forEach(x => { if (x.attempt.skipped !== true) { const k = x.attempt.error || 'Причина не указана'; causes.set(k,(causes.get(k) || 0) + 1) }})
  const tips: Record<string,string> = subject === 'physics' ? errors : MATH_ERROR_CATEGORIES
  const [lossOrder,setLossOrder]=useState<'points'|'recent'>('points')
  const losses = evidence.flatMap(row => [
    ...row.papers.filter(e => e.pts < row.task.max).map(e => ({at:e.at, n:row.task.n, title:row.task.title, pts:e.pts, max:row.task.max, context:'Пробник', detail:e.answered === false ? 'Пропуск' : e.answered === null ? 'Ответ не сохранялся' : 'Ответ оценён'})),
    ...row.firstChecks.filter(e => e.pts < e.max).map(e => ({at:e.at, n:row.task.n, title:row.task.title, pts:e.pts, max:e.max, context:'Банк', detail:e.response ? 'Твой ответ: '+e.response+' · Верный: '+e.expected : 'Без ответа'}))
  ]).sort((a,b) => lossOrder==='points'?(b.max-b.pts)-(a.max-a.pts)||b.at-a.at:b.at-a.at)
  const [showCount, setShowCount] = useState(8)
  return <div className="orbit-pane">
    <small className="muted">Ошибка закреплена, когда ты сама решаешь другую задачу по той же теме.</small>
    {!!causes.size && <div className="orbit-tally">{[...causes].sort((a,b) => b[1]-a[1]).slice(0,3).map(([cause,n]) => <span key={cause}>{cause}: <b>{n}</b></span>)}</div>}
    <div className="orbit-pills" role="group" aria-label="Отбор ошибок">{[['open','К разбору · '+open.length],['repaired','Закреплены'],['all','Все']].map(([k,v]) =>
      <button key={k} type="button" aria-pressed={filter === k} onClick={() => { setFilter(k); setLimit(8) }}>{v}</button>)}</div>
    {!visible.length && <p>{history.length ? 'В этом фильтре пока нет записей.' : 'В журнале обычной практики пока нет ошибок.'}</p>}
    {visible.slice(0,limit).map(({attempt:e, clearedAt},i) => <details className="orbit-detail" key={e.at+':'+i}>
      <summary><span><b>{catalog.find(t => t.id === e.id)?.title || e.id}</b><small>{calendar(e.at)} · № {e.n} · {outcomeLabels[outcome(e)]}</small></span>
        <span className="orbit-state">{clearedAt ? 'Закреплено' : 'К разбору'}</span></summary>
      <div>{e.review ? <><p><MathText text={e.review.prompt}/></p>
        <p><b>Твой ответ:</b> {e.skipped ? 'пропуск' : e.review.response || 'без ответа'}<br/><b>Верный ответ:</b> <MathText text={e.review.expected}/></p>
        {e.review.steps.length > 0 && <ol>{e.review.steps.map((step,j) => <li key={j}><MathText text={step}/></li>)}</ol>}</>
        : <p className="muted">Старая запись: текст ответа не сохранялся. Известны тема, время и результат.</p>}
        {e.error && !e.skipped && <p><b>{e.error}.</b> {tips[e.error] || ''}</p>}
        {clearedAt && <small>Другая задача решена самостоятельно {calendar(clearedAt)}.</small>}
        <LearnLink subject={subject} href={'#lesson/'+e.id}>Разобрать тему</LearnLink></div></details>)}
    {visible.length > limit && <button onClick={() => setLimit(limit+8)}>Показать ещё</button>}
    {!!losses.length && <details className="orbit-section"><summary><b>Где потерялись баллы</b><small>Пробники и банк · {losses.length}</small></summary>
      <p className="muted">Результаты конкретных работ, не оценка всей темы.</p><div className="flex"><button aria-pressed={lossOrder==='points'} onClick={()=>setLossOrder('points')}>По потерянным баллам</button><button aria-pressed={lossOrder==='recent'} onClick={()=>setLossOrder('recent')}>Сначала новые</button></div>
      {losses.slice(0,showCount).map((x,i) => <div className="orbit-inset" key={x.at+':'+x.n+':'+i}><small>{calendar(x.at)} · {x.context}</small>
        <b>№ {x.n} · {x.title} · {x.pts}/{x.max} б.</b><small>{x.detail}</small>
        <LearnLink subject={subject} href={'#exam/bank-'+x.n}>Открыть номер</LearnLink></div>)}
      {losses.length > showCount && <button onClick={() => setShowCount(showCount+8)}>Ещё результаты</button>}
    </details>}
  </div>
}

export function StudyInsights({ subject, physicsForecast, mathForecast }: {
  subject: SubjectId; physicsForecast: ReturnType<typeof forecast>; mathForecast: ReturnType<typeof forecastMath>
}) {
  const state = useData(), m = getMath(), isMath = subject === 'mathematics'
  const log: Attempt[] = isMath ? m.log : state.log, catalog: Topic[] = isMath ? MATH_TOPICS : topics
  const exams = isMath ? m.exams : state.exams, tasks = isMath ? mathExamSpec.tasks : spec.tasks
  const model = useMemo(() => isMath ? mathSkills(m.log) : skills(topics,state.log), [isMath, m.log, state.log])
  const bank = isMath ? m.bankAttempts : state.bankAttempts
  const evidence = useMemo(() => taskEvidence(subject,tasks,log,exams,bank), [subject,tasks,log,exams,bank])
  const history = useMemo(() => errorHistory(log), [log])
  const open = history.find(x => !x.clearedAt)
  const due = catalog.find(t => model[t.id]?.due)
  const risky = evidence.filter(r => r.papers[0] && r.papers[0].pts < r.task.max).sort((a,b) =>
    (1-b.papers[0].pts/b.task.max)-(1-a.papers[0].pts/a.task.max) || b.task.max-a.task.max)[0]
  const first = useMemo(() => isMath ? rankMath(m)[0] : rank(topics,state,spec)[0], [isMath,m,state])
  const target = catalog.find(t => t.id === open?.attempt.id) || due || first.topic
  const bankRisk = evidence.find(r => r.firstChecks[0] && r.firstChecks[0].pts < r.firstChecks[0].max)
  const number = risky || bankRisk
  const useNumber = !open && !due && !!number
  const reason = open ? 'В этой теме осталась попытка без самостоятельного решения.' :
    due ? 'Прошло время после последней практики: проверь, что осталось в памяти.' :
    risky ? 'В последнем пробнике с этим номером: '+risky.papers[0].pts+' из '+risky.task.max+' б.' : bankRisk ? 'В банке этот номер пока не получился с первой попытки. Попробуй другой вариант.' : first.reason
  const [tab, setTab] = useState<'topics'|'numbers'|'errors'>('topics')
  const full = isMath ? m.exams.filter(e => e.mode === 'full') : state.exams
  const touched = catalog.filter(t => model[t.id]?.count).length
  const eligible=isMath?comparableControls(m.exams,mathExamSpec.max):comparableControls(state.exams,spec.max)
  const calibrated=eligible.flatMap(e=>{const v=validateSnapshot(e);return v?[v]:[]})
  const delayed=useMemo(()=>retention(log),[log])
  const last = full.at(-1)
  const localMark = isMath ? m.exams.filter(e => e.mode === 'full').at(-1)?.mark : last ? physicsGrade(last.total) : null
  const mathMark = mathForecast && ([2,3,4,5] as const).reduce<2|3|4|5>((best,mark) =>
    mathForecast.markDistribution[mark] > mathForecast.markDistribution[best] ? mark : best,2)
  const grade = (isMath ? mathForecast : physicsForecast)
    ? (isMath ? mathMark : physicsGrade(physicsForecast!.median)) : null
  const lower = !isMath && physicsForecast ? physicsGrade(physicsForecast.range[0]) : null
  const upper = !isMath && physicsForecast ? physicsGrade(physicsForecast.range[1]) : null
  return <div className="orbit-insights stack">
    <section className="orbit-recommend"><div className="orbit-win-icon"><Compass size={22}/></div><div>
      <span className="orbit-kicker">Следующий шаг</span><h2>{useNumber ? 'Задание № '+number!.task.n+' · '+number!.task.title : target.title}</h2>
      <p>{reason}</p><LearnLink subject={subject} href={useNumber ? '#exam/bank-'+number!.task.n : '#lesson/'+target.id}>{useNumber ? 'Открыть этот номер' : 'Разобрать тему'}</LearnLink>
    </div></section>

    <section className="cozy-card orbit-forecast">
      <span className="orbit-kicker">ОГЭ · {isMath ? 'Математика' : 'Физика'}</span>
      <h2>Прогноз отметки</h2>
      {grade ? <><p className="orbit-mark">{!eligible.length ? 'Предварительно, только по упражнениям' : 'Ориентир'}: «{grade}»</p>
        <p>Модельный диапазон: {(isMath ? mathForecast!.range : physicsForecast!.range).join('–')} из {isMath ? mathExamSpec.max : spec.max} б.
        {isMath ? ' Порог геометрии (2 балла) учтён.' : lower !== upper ? ' Это соответствует отметкам «'+lower+'»–«'+upper+'».' : ''}</p></> :
        <p>Пока без отметки: нужны тренировочные попытки как минимум по 10 разным темам. Мини-проверки урока не заменяют самостоятельные задачи.</p>}
      {last && <p>Последний полный пробник: {last.total} б. · «{localMark}» ({calendar(last.at)}).</p>}
      <p>Для проверки прогноза: незнакомых подтверждённых контрольных {eligible.length}; из них с прогнозом до старта {calibrated.length}. {calibrated.length>0&&<>Попаданий в диапазон: {calibrated.filter(x=>x.hit).length}/{calibrated.length}. Среднее абсолютное отклонение от середины: {(calibrated.reduce((s,x)=>s+Math.abs(x.error),0)/calibrated.length).toFixed(1)} б. Малая выборка не доказывает точность модели.</>}</p>
      <p>{checkpointAdvice(eligible.at(-1)?.at,predictionTopics(log))}</p>
      <small>Данные: полных пробников {full.length}; тем с попытками {touched}. Это ориентир, не обещание результата. Для подготовки к 2027 году используется <a href={referenceScale} target="_blank" rel="noreferrer">рекомендованная шкала 2026 года</a>.</small>
      <LearnLink subject={subject} href="#exam">Перейти к пробникам</LearnLink>
    </section>

    <details className="cozy-card orbit-deep"><summary>Что сохранилось в памяти · 7 и 30 дней</summary>
      <p>Считается первая попытка на другой задаче после перерыва в этой теме. Доли описывают твои ответы, а не доказывают эффект курса.</p>
      {delayed.windows.map(w=><p key={w.label}><b>{w.label}:</b> {w.n? w.solo+' самостоятельно из '+w.n:'пока нет наблюдений'}</p>)}
      <h3>По месяцам · самостоятельно из попыток</h3>{delayed.months.map(m=><p key={m.date}>{m.date}: {m.n?m.solo+' из '+m.n:'нет попыток'}</p>)}<small>Мини-проверок в уроках: {delayed.lesson}. Они не считаются самостоятельной экзаменационной практикой.</small>
    </details>
    <OriginalStatsPanel subject={subject}/>
    <section className="cozy-card orbit-knowledge"><span className="orbit-kicker">Карта результатов</span><h2>Что уже получается</h2>
      <div className="orbit-pills" role="group" aria-label="Виды результатов">{([['topics','Темы'],['numbers','Номера ОГЭ'],['errors','Ошибки']] as const).map(([key,label]) =>
        <button type="button" key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>{tab === key && <Check size={13}/>} {label}</button>)}</div>
      {tab === 'topics' ? <TopicsView subject={subject} model={model} catalog={catalog} log={log}/> :
        tab === 'numbers' ? <NumbersView subject={subject} evidence={evidence}/> : <ErrorsView subject={subject} catalog={catalog} log={log} evidence={evidence}/>}
    </section>
  </div>
}

export function NextCheckpoint({subject}:{subject:SubjectId}) {
 const state=useData(),m=getMath(),isMath=subject==='mathematics',rows=isMath?m.log:state.log
 const known=predictionTopics(rows);if(known<8)return null
 const valid=isMath?comparableControls(m.exams,31):comparableControls(state.exams,39),last=valid.at(-1)?.at
 if(last&&Date.now()-last<14*86400000)return null
 return <section className="cozy-card stack"><small className="orbit-kicker">Когда будет достаточно времени</small><h2>Пора проверить себя на новом варианте</h2><p>{checkpointAdvice(last,known)} На полную работу нужно {isMath?235:180} мин; это отдельно от выбранной длительности ежедневного занятия.</p><LearnLink subject={subject} href="#exam">Выбрать незнакомый контроль</LearnLink></section>
}
