import {legacyDisplayPaper} from '../legacyDisplayPaper'
import {CoveragePanel} from '../../../core/CoveragePanel'
import { ExamFigure } from './ExamFigure'
import { holdoutMathForms } from '../holdoutMath'
import { beginMock } from '../../../core/startMock'
import { ControlChooser, MockComparison } from '../../../core/ControlPanel'
import { subjectBank, OPEN_BANK,exposureLabel, completeMock, countControlByDefault, type MockStamp } from '../../../core/controlEvidence'
import { useEffect, useState } from 'react'
import { ClipboardCheck, BookOpen, Flag, Clock3, Check, AlertTriangle, ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react'
import { mathExamSpec, mathMarkFromScores } from '../examSpec'
import { mathPaper, filterExamQuestions, gradePart1Answer, MATH_EXAM_VARIANTS, type MathExamQuestion } from '../examPaper'
import type { MathExamResult } from '../types'
import { calendar } from '../../../model'
import { getMath, notifyExtrasChanged, recordBankAttempt,selfScoreBank } from '../../../store'
import { MathText } from '../../../core/MathText'

const DRAFT_KEY = 'orbit.math.exam.v1'

interface ExamDraft {
  mock?:MockStamp
  fullAttempt?:boolean
  paperVersion?:'figures-27'
  variant: number
  mode: MathExamResult['mode']
  startedAt: number
  durationSec: number
  included?: number[]
  answers: Record<number, string>
  selfScores: Record<number, number>
  flagged: number[]
  scratch: string
  stage: 'taking' | 'selfcheck' | 'done'
  index: number
  stoppedAt?:number
  resultAt?: number
}

function questionsFor(d:ExamDraft) {
  if(d.mock?.source!=='holdout')return d.paperVersion?mathPaper(d.variant):legacyDisplayPaper(d.variant)
  const form=holdoutMathForms.find(f=>f.id===d.mock!.formId)
  if(!form)throw Error('Не найдена версия контрольной работы')
  return form.questions
}

const closeMock=(d:ExamDraft)=>completeMock(d.mock,d.fullAttempt??countControlByDefault(Object.values(d.answers).filter(x=>x.trim()).length,d.included?.length||25,Date.now()-d.startedAt,d.durationSec*1000))

const MODES: { id: MathExamResult['mode']; title: string; desc: string; minutes: number }[] = [
  { id: 'full', title: 'Полный экзамен ОГЭ', desc: 'Все 25 заданий (31 балл), 235 минут, порог геометрии ≥ 2', minutes: 235 },
  { id: 'part1', title: 'Только 1-я часть (№ 1–19)', desc: 'Автопроверка 19 заданий на 19 баллов', minutes: 120 },
  { id: 'part2', title: 'Только 2-я часть (№ 20–25)', desc: 'Развёрнутые решения + критерии ФИПИ (12 баллов)', minutes: 115 },
  { id: 'geometry', title: 'Блок «Геометрия»', desc: '№ 15–19 и № 23–25 — тренируем задачи на порог ≥ 2 баллов', minutes: 90 },
  { id: 'algebra', title: 'Блок «Алгебра и функции»', desc: '№ 6–14 и № 20–22', minutes: 90 },
  { id: 'practical', title: 'Практический блок № 1–5', desc: 'Шины, участки, листы бумаги, тарифы', minutes: 35 },
  { id: 'mini', title: 'Мини-пробник (8 задач)', desc: 'Быстрый срез: алгебра + геометрия за 30 минут', minutes: 30 },
  { id: 'failed', title: 'Повтор проваленных номеров', desc: 'Автоматически собирает номера с потерянными баллами', minutes: 40 }
]

export function MathExam({
  initialView,
  results,
  onFinish
}: {
  initialView?: string
  results: MathExamResult[]
  onFinish: (r: MathExamResult) => void
}) {
  const planExample=initialView==='plan'
  const bank = /^bank(?:-(\d+))?$/.exec(planExample?'bank-1':initialView || '')
  const [view, setView] = useState<'hub' | 'bank' | 'run'>(bank ? 'bank' : 'hub')
  const [variant, setVariant] = useState(1)
  const [mode, setMode] = useState<MathExamResult['mode']>('full')
  const [showRef, setShowRef] = useState(false)
  const [planOnly,setPlanOnly]=useState(planExample),[bankPage,setBankPage]=useState(0)
  const [bankNum, setBankNum] = useState(Math.max(1, Math.min(25, Number(bank?.[1]) || 9)))
  const [bankAns, setBankAns] = useState<Record<string, string>>({})
  const [bankChecked, setBankChecked] = useState<Record<string, boolean>>({})

  const [draft, setDraft] = useState<ExamDraft | null>(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      return raw ? JSON.parse(raw) : null
    } catch { return null }
  })

  const [nowTick, setNowTick] = useState(Date.now())

  useEffect(() => {
    if (draft) {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); notifyExtrasChanged() } catch {}
    } else {
      try { localStorage.removeItem(DRAFT_KEY); notifyExtrasChanged() } catch {}
    }
  }, [draft])

  useEffect(() => {
    if (!draft || draft.stage !== 'taking') return
    const id = setInterval(() => setNowTick(Date.now()), 1000)
    return () => clearInterval(id)
  }, [draft?.stage])

  const failedNumbers = (() => {
    const last = results.filter(r => r.mode === 'full').at(-1)
    if (!last) return []
    return last.scores.map((sc, i) => (sc < mathExamSpec.tasks[i].max ? i + 1 : 0)).filter(Boolean)
  })()

  const roster = (all: MathExamQuestion[], d: ExamDraft) =>
    d.included ? all.filter(q => d.included!.includes(q.n)) : filterExamQuestions(all, d.mode, failedNumbers)

  // Auto-advance / lock inputs when exam timer expires (matches official exam time limit)
  useEffect(() => {
    if (!draft || draft.stage !== 'taking') return
    const elapsed = Math.max(0,Math.floor((nowTick - draft.startedAt) / 1000))
    if (elapsed < draft.durationSec) return
    const allQs = questionsFor(draft)
    const qs = roster(allQs, draft)
    const hasPart2 = qs.some(q => q.part === 2)
    if (hasPart2) {
      setDraft(d => (d && d.stage === 'taking' ? { ...d, mock:closeMock(d), stoppedAt:d.startedAt+d.durationSec*1000,stage: 'selfcheck', index: Math.max(0, qs.findIndex(q => q.part === 2)) } : d))
    } else {
      const fullScores = Array(25).fill(0)
      let autoScore = 0, geoScore = 0, algScore = 0, maxTotal = 0
      for (const q of qs) {
        maxTotal += q.max
        const pts = gradePart1Answer(draft.answers[q.n] || '', q)
        autoScore += pts
        fullScores[q.n - 1] = pts
        if (q.isGeometry) geoScore += pts
        else algScore += pts
      }
      const geoPassed = draft.mode === 'algebra' || draft.mode === 'practical' ? true : geoScore >= mathExamSpec.minGeometryPoints
      const mark = mathMarkFromScores(autoScore, geoPassed ? Math.max(2, geoScore) : geoScore)
      const res: MathExamResult = {
        at: Date.now(), mock:closeMock(draft), mode: draft.mode, scores: fullScores, total: autoScore, maxTotal,
        included: qs.map(q => q.n), answered: qs.filter(q => draft.answers[q.n]?.trim()).map(q => q.n),
        algScore, geoScore, geoPassed, autoScore, selfScore: 0, mark,
        seconds: draft.durationSec, variant: draft.variant, version: mathExamSpec.version
      }
      onFinish(res)
      setDraft(d => (d ? { ...d, stage: 'done', resultAt: res.at } : null))
    }
  }, [nowTick, draft, onFinish])


  const startExam = (chosenMode = mode, chosenVar = variant, protectedIndex?:number,familiar=false) => {
    if(draft&&draft.stage!=='done')return
    const form=protectedIndex===undefined?null:holdoutMathForms[protectedIndex]
    const mock=beginMock('mathematics',form?.id||'math-practice-'+chosenVar,Boolean(form),familiar)
    const meta = MODES.find(m => m.id === chosenMode) || MODES[0]
    setDraft({
      variant: chosenVar, mock,paperVersion:'figures-27',
      mode: chosenMode,
      included: filterExamQuestions(form?.questions||mathPaper(chosenVar), chosenMode, failedNumbers).map(q => q.n),
      startedAt: mock.openedAt,
      durationSec: meta.minutes * 60,
      answers: {},
      selfScores: {},
      flagged: [],
      scratch: '',
      stage: 'taking',
      index: 0
    })
    setNowTick(mock.openedAt)
    setView('run')
  }

  // Bank view by OGE number (№ 1–25)
  if (view === 'bank') {
    const specTask = mathExamSpec.tasks[bankNum - 1]
    const available=MATH_EXAM_VARIANTS.filter(v=>!planOnly||v===2),pageSize=6
    const samples = available.slice(bankPage*pageSize,(bankPage+1)*pageSize).map(v => {
      const all=mathPaper(v), q=all.find(x=>x.n===bankNum)!;
      return {v,q,story:q.n<=5?(q.storyIntro||all[0].storyIntro):q.storyIntro,figure:q.figure||(q.n<=5?all[0].figure:undefined)}
    })

    return (
      <div className="stack">
        <div className="row page-head">
          <div>
            <button type="button" className="back-link" onClick={() => setView('hub')} style={{ border: 0, background: 'none', padding: 0 }}>
              <ArrowLeft size={16} /> Экзаменационный центр
            </button>
            <h1 style={{ margin: '4px 0 0' }}>Банк заданий ОГЭ · Математика № 1–25</h1>
            <p>Это авторские задания ORBIT, не копия банка ФИПИ. <a href="#fipi">Оригиналы ФИПИ и мои отметки</a> · <a href={subjectBank.mathematics} target="_blank" rel="noreferrer">Открыть официальный банк ФИПИ · математика</a> · <a href={OPEN_BANK} target="_blank" rel="noreferrer">Все предметы</a>.</p>
          </div>
          <button type="button" onClick={() => setShowRef(r => !r)}><BookOpen size={16} /> Справочные материалы</button>
        </div>

        {showRef && <ReferenceSheetPanel onClose={() => setShowRef(false)} />}

        <div className="flex">
          {mathExamSpec.tasks.map(t => (
            <button
              key={t.n}
              type="button"
              aria-pressed={bankNum === t.n}
              style={{ minWidth: 44, padding: '6px 10px', borderColor: t.isGeometry ? 'var(--cyan)' : undefined }}
              onClick={() => {setBankNum(t.n);setBankPage(0)}}
            >
              №{t.n}
            </button>
          ))}
        </div>

        <section className="cozy-card stack" style={{ gap: 6 }}>
          <div className="row">
            <strong>№ {specTask.n} · {specTask.title}</strong>
            <span className={specTask.isGeometry ? 'pill-ok' : 'pill-soft'}>
              {specTask.isGeometry ? 'Геометрия (обязательный блок!)' : specTask.block} · до {specTask.max} б. · уровень {specTask.level}
            </span>
          </div>
          <small className="muted">Разновидности: {specTask.varieties.join(', ')}</small>
          <small className="muted">Типичные ошибки: {specTask.commonErrors.join('; ')}</small>
        </section>

        {planOnly&&<button onClick={()=>{setPlanOnly(false);setBankPage(0)}}>Все учебные варианты этого номера</button>}
        {available.length>pageSize&&<nav className="flex" aria-label="Страницы учебных вариантов"><button type="button" disabled={!bankPage} onClick={()=>setBankPage(p=>p-1)}>Предыдущие варианты</button><span aria-live="polite">{bankPage*pageSize+1}–{Math.min(available.length,(bankPage+1)*pageSize)} из {available.length}</span><button type="button" disabled={(bankPage+1)*pageSize>=available.length} onClick={()=>setBankPage(p=>p+1)}>Следующие варианты</button></nav>}
        {samples.map(({ v, q, story, figure }) => {
          const k = `${v}-${q.n}`
          const ans = bankAns[k] || ''
          const checked = bankChecked[k],version=mathExamSpec.version+'.bank2',stored=getMath().bankAttempts?.find(e=>e.n===q.n&&e.variant===v&&e.version===version)
          const pts = checked ? (q.part === 1 ? gradePart1Answer(ans, q) : -1) : null
          return (
            <section key={k} className="cozy-card stack" style={{ gap: 8 }}>
              <small className="muted">Вариант {v} · № {q.n}</small>
              {story && <p className="muted" style={{ margin: 0, fontSize: 13.5 }}><MathText text={story} /></p>}
              {figure&&<ExamFigure figure={figure}/>}
              <p style={{ margin: 0 }}><MathText text={q.prompt} /></p>
              {q.part === 1 ? (
                <div className="flex">
                  <input
                    placeholder="Твой ответ"
                    value={ans}
                    onChange={e => setBankAns(prev => ({ ...prev, [k]: e.target.value }))}
                  />
                  <button type="button" className="primary" onClick={() => {
                    recordBankAttempt('mathematics', { at:Date.now(), n:q.n, variant:v, version:mathExamSpec.version+'.bank2', pts:gradePart1Answer(ans,q), max:q.max, response:ans.trim().slice(0,1200), expected:q.key })
                    setBankChecked(prev => ({ ...prev, [k]: true }))
                  }}>Проверить</button>
                </div>
              ) : (
                <><label>Твоё развёрнутое решение<textarea rows={3} value={ans} onChange={e=>setBankAns(prev=>({...prev,[k]:e.target.value}))}/></label><button type="button" onClick={() => {if(!checked)recordBankAttempt('mathematics',{at:Date.now(),n:q.n,variant:v,version,pts:0,max:q.max,response:ans.trim().slice(0,1200),expected:q.key,assessment:ans.trim()?'awaiting_self':'seen'});setBankChecked(prev => ({ ...prev, [k]: !prev[k] }))}}>
                  {checked ? 'Скрыть эталон' : 'Показать разбор и критерии'}
                </button></>
              )}
              {checked && (
                <div className="cozy-card stack" style={{ gap: 4, background: 'var(--surface)' }}>
                  {pts !== null && pts >= 0 && (
                    <strong style={{ color: pts ? 'var(--mint-ink)' : 'var(--error)' }}>
                      {pts ? 'Верно! (+1 балл)' : `Неверно. Эталон: ${q.key}`}
                    </strong>
                  )}
                  <small><b>Ответ:</b> {q.key}</small>
                  <small><MathText text={q.solution} /></small>
                  {q.part===2&&<><ol start={0}>{q.rubric?.map((s,i)=><li key={i}>{s}</li>)}</ol>{stored?.assessment==='awaiting_self'?<><p>Ответ до открытия эталона: {stored.response}</p><div className="flex">{[0,1,2].map(pts=><button key={pts} onClick={()=>selfScoreBank('mathematics',q.n,v,version,pts)}>Записать {pts} б.</button>)}</div></>:stored?.assessment==='self'?<small>Первичная самооценка: {stored.pts}/2</small>:<small>Просмотр без собственного ответа не считается попыткой.</small>}</>}
                </div>
              )}
            </section>
          )
        })}
      </div>
    )
  }

  // Active exam runner
  if (view === 'run' && draft) {
    const allQs = questionsFor(draft)
    const qs = roster(allQs, draft)
    const cur = qs[Math.min(draft.index, qs.length - 1)]
    const story=cur.n<=5?(cur.storyIntro||allQs[0].storyIntro):cur.storyIntro, figure=cur.figure||(cur.n<=5?allQs[0].figure:undefined)
    const elapsed = Math.max(0,Math.floor(((draft.stoppedAt||nowTick) - draft.startedAt) / 1000))
    const leftSec = Math.max(0, draft.durationSec - elapsed)
    const hh = String(Math.floor(leftSec / 3600)).padStart(2, '0')
    const mm = String(Math.floor((leftSec % 3600) / 60)).padStart(2, '0')
    const ss = String(leftSec % 60).padStart(2, '0')

    const updateDraft = (patch: Partial<ExamDraft>) => setDraft(d => (d ? (d.stage==='taking'&&Date.now()>=d.startedAt+d.durationSec*1000&&!patch.stage?d:{ ...d, ...patch }) : null))

    const finishTaking = () => {
      const hasPart2 = qs.some(q => q.part === 2)
      if (hasPart2) updateDraft({ mock:closeMock(draft),stoppedAt:Math.min(Date.now(),draft.startedAt+draft.durationSec*1000),stage: 'selfcheck', index: qs.findIndex(q => q.part === 2) })
      else finalizeExam(qs, draft)
    }

    const finalizeExam = (questions: MathExamQuestion[], d: ExamDraft) => {
      const fullScores = Array(25).fill(0)
      let autoScore = 0, selfScore = 0, geoScore = 0, algScore = 0, maxTotal = 0

      for (const q of questions) {
        maxTotal += q.max
        let pts = 0
        if (q.part === 1) {
          pts = gradePart1Answer(d.answers[q.n] || '', q)
          autoScore += pts
        } else {
          pts = d.answers[q.n]?.trim() ? Math.max(0, Math.min(q.max, d.selfScores[q.n] ?? 0)) : 0
          selfScore += pts
        }
        fullScores[q.n - 1] = pts
        if (q.isGeometry) geoScore += pts
        else algScore += pts
      }
      const total = autoScore + selfScore
      const geoPassed = d.mode === 'algebra' || d.mode === 'practical' ? true : geoScore >= mathExamSpec.minGeometryPoints
      const mark = mathMarkFromScores(total, geoPassed ? Math.max(2, geoScore) : geoScore)
      const res: MathExamResult = {
        at: Date.now(),
        mode: d.mode, mock:d.stage==='selfcheck'?d.mock:closeMock(d),
        scores: fullScores,
        included: questions.map(q => q.n),
        answered: questions.filter(q => d.answers[q.n]?.trim() || (d.selfScores[q.n] ?? 0) > 0).map(q => q.n),
        total,
        maxTotal,
        algScore,
        geoScore,
        geoPassed,
        autoScore,
        selfScore,
        mark,
        seconds: Math.min(d.durationSec,Math.max(0, Math.floor(((d.stoppedAt||Date.now()) - d.startedAt) / 1000))),
        variant: d.variant,
        version: mathExamSpec.version
      }
      onFinish(res)
      updateDraft({ stage: 'done', resultAt: res.at })
    }

    if (draft.stage === 'done') {
      const latest = (draft.resultAt ? results.find(r => r.at === draft.resultAt) : null) || results.at(-1)
      return (
        <div className="stack narrow">
          <section className="cozy-card stack" style={{ gap: 10 }}>
            <div className="row">
              <h1 style={{ margin: 0 }}>Итоги пробника ОГЭ · Математика</h1>
              {latest && <span className={latest.geoPassed ? 'pill-ok' : 'pill-soft'}>{latest.mode === 'full' ? 'Ориентировочная отметка: ' + latest.mark : 'Тематическая тренировка'}</span>}
            </div>
            {latest && (
              <>
                <MockComparison result={latest}/>
                <div className="stat-tiles">
                  <div className="cozy-card"><strong>{latest.total} / {latest.maxTotal}</strong><small>Всего баллов</small></div>
                  <div className="cozy-card"><strong>{latest.geoScore}</strong><small>Геометрия (нужно ≥ 2)</small></div>
                  <div className="cozy-card"><strong>{latest.autoScore} + {latest.selfScore}</strong><small>Авто + Самопроверка</small></div>
                </div>
                {latest.mode === 'full' && !latest.geoPassed && (
                  <p role="alert" className="cozy-alert">
                    Внимание! По геометрии набрано {latest.geoScore} б. при обязательном минимуме 2 балла. Без 2 баллов по геометрии на ОГЭ ставится «2» даже при высокой сумме по алгебре!
                  </p>
                )}
              </>
            )}
            <div className="stack" style={{ gap: 8 }}>
              {qs.map(q => {
                const pts = q.part === 1 ? gradePart1Answer(draft.answers[q.n] || '', q) : (draft.selfScores[q.n] ?? 0)
                return (
                  <details key={q.n} className="cozy-card" style={{ padding: '10px 14px' }}>
                    <summary className="row">
                      <span><b>№ {q.n}</b> ({q.isGeometry ? 'Геометрия' : q.block})</span>
                      <span className={pts === q.max ? 'pill-ok' : 'pill-soft'}>{pts} / {q.max}</span>
                    </summary>
                    <p style={{ margin: '8px 0 4px' }}><MathText text={q.prompt} /></p>
                    {(q.figure||(q.n<=5&&allQs[0].figure))&&<ExamFigure figure={(q.figure||allQs[0].figure)!}/>}
                    <small><b>Твой ответ:</b> {draft.answers[q.n] || '—'} · <b>Эталон:</b> <MathText text={q.key} /></small>
                    <p className="muted" style={{ margin: '6px 0 0', fontSize: 13.5 }}><MathText text={q.solution} /></p>
                  </details>
                )
              })}
            </div>
            <div className="flex">
              <button type="button" className="primary" onClick={() => { setDraft(null); setView('hub') }}>К списку вариантов</button>
            </div>
          </section>
        </div>
      )
    }

    return (
      <div className="stack">
        <div className="cozy-card row">
          <div className="flex">
            <button type="button" onClick={() => setView('hub')}><ArrowLeft size={15} /> Выйти (черновик сохранён)</button>
            <strong>{exposureLabel(draft.mock)} · № {draft.variant} · {MODES.find(m => m.id === draft.mode)?.title}</strong>
          </div>
          <div className="flex">
            <button type="button" onClick={() => setShowRef(r => !r)}><BookOpen size={15} /> Справочные материалы</button>
            <span role="timer" className="pill-soft"><Clock3 size={14} /> {hh}:{mm}:{ss}</span>
          </div>
        </div>

        {showRef && <ReferenceSheetPanel onClose={() => setShowRef(false)} />}

        {/* Navigation grid */}
        <div className="flex">
          {qs.map((q, idx) => {
            const answered = Boolean(draft.answers[q.n]?.trim())
            const flagged = draft.flagged.includes(q.n)
            return (
              <button
                key={q.n}
                type="button"
                aria-current={idx === draft.index ? 'step' : undefined}
                className={idx === draft.index ? 'primary' : ''}
                style={{
                  minWidth: 42,
                  padding: '6px 8px',
                  borderColor: flagged ? '#F59E0B' : q.isGeometry ? 'var(--cyan)' : undefined,
                  opacity: draft.stage === 'selfcheck' && q.part === 1 ? 0.5 : 1
                }}
                onClick={() => updateDraft({ index: idx })}
              >
                {q.n}{answered ? '·' : ''}
              </button>
            )
          })}
        </div>

        {draft.stage === 'taking' ? (
          <section className="cozy-card stack" style={{ gap: 12 }}>
            <div className="row">
              <span className={cur.isGeometry ? 'pill-ok' : 'pill-soft'}>
                Задание № {cur.n} · {cur.isGeometry ? 'Геометрия' : cur.block} · до {cur.max} б.
              </span>
              <button
                type="button"
                aria-pressed={draft.flagged.includes(cur.n)}
                onClick={() => {
                  const fl = draft.flagged.includes(cur.n)
                    ? draft.flagged.filter(x => x !== cur.n)
                    : [...draft.flagged, cur.n]
                  updateDraft({ flagged: fl })
                }}
              >
                <Flag size={14} /> {draft.flagged.includes(cur.n) ? 'Снять метку' : 'Отметить'}
              </button>
            </div>

            {story && <p className="muted" style={{ margin: 0, padding: 10, background: 'var(--surface)', borderRadius: 10 }}><MathText text={story} /></p>}
            {figure&&<ExamFigure figure={figure}/>}
            <p style={{ margin: 0, fontSize: 16 }}><MathText text={cur.prompt} /></p>

            {cur.part === 1 ? (
              <label>
                Краткий ответ без вычислений: число, конечная десятичная дробь (запятая или точка) либо последовательность цифр. Калькулятор не нужен.
                <input
                  value={draft.answers[cur.n] || ''}
                  placeholder="Введи ответ"
                  onChange={e => updateDraft({ answers: { ...draft.answers, [cur.n]: e.target.value } })}
                />
              </label>
            ) : (
              <label>
                Развёрнутое решение (после сдачи ты оценишь его по критериям ФИПИ 0 / 1 / 2 балла)
                <textarea
                  rows={5}
                  value={draft.answers[cur.n] || ''}
                  placeholder="Запиши основные шаги решения, ОДЗ и итоговый ответ..."
                  onChange={e => updateDraft({ answers: { ...draft.answers, [cur.n]: e.target.value } })}
                />
              </label>
            )}

            <details>
              <summary>Черновик (не оценивается)</summary>
              <textarea
                rows={3}
                aria-label="Черновик"
                value={draft.scratch}
                onChange={e => updateDraft({ scratch: e.target.value })}
                placeholder="Заметки, промежуточные вычисления..."
              />
            </details>

            <div className="row">
              <div className="flex">
                <button type="button" disabled={draft.index === 0} onClick={() => updateDraft({ index: draft.index - 1 })}><ArrowLeft size={15} /> Назад</button>
                <button type="button" disabled={draft.index >= qs.length - 1} onClick={() => updateDraft({ index: draft.index + 1 })}>Далее <ArrowRight size={15} /></button>
              </div>
              {draft.mock?.source==='holdout'&&draft.mock.exposure==='first'&&<label><input type="checkbox" checked={draft.fullAttempt??countControlByDefault(Object.values(draft.answers).filter(x=>x.trim()).length,qs.length,Date.now()-draft.startedAt,draft.durationSec*1000)} onChange={e=>updateDraft({fullAttempt:e.target.checked})}/> Это была полноценная самостоятельная попытка. Учесть в прогнозе даже пропуски.</label>}
              <button type="button" className="primary" onClick={finishTaking}>Завершить и проверить</button>
            </div>
          </section>
        ) : (
          <section className="cozy-card stack" style={{ gap: 12 }}>
            <h2 style={{ margin: 0 }}><ShieldCheck size={18} /> Самопроверка второй части по критериям ФИПИ</h2>
            <p className="muted" style={{ margin: 0 }}>Баллы части 1 уже подсчитаны автоматически. Оцени свои развёрнутые решения № 20–25 честно по рубрике:</p>
            {qs.filter(q => q.part === 2).map(q => (
              <div key={q.n} className="cozy-card stack" style={{ gap: 8, background: 'var(--surface)' }}>
                <strong>№ {q.n} ({q.isGeometry ? 'Геометрия' : q.block})</strong>
                <p style={{ margin: 0, fontSize: 14 }}><MathText text={q.prompt} /></p>
                {q.figure&&<ExamFigure figure={q.figure}/>}
                <small><b>Твоё решение:</b> {draft.answers[q.n] || 'Пусто (0 баллов)'}</small>
                <small><b>Эталонный разбор:</b> <MathText text={q.solution} /></small>
                <div className="flex">
                  {[0, 1, 2].map(pts => (
                    <button
                      key={pts}
                      type="button"
                      disabled={pts>0&&!draft.answers[q.n]?.trim()}
                      aria-pressed={(draft.selfScores[q.n] ?? 0) === pts}
                      className={(draft.selfScores[q.n] ?? 0) === pts ? 'primary' : ''}
                      onClick={() => updateDraft({ selfScores: { ...draft.selfScores, [q.n]: pts } })}
                    >
                      {pts} б.
                    </button>
                  ))}
                </div>
                {q.rubric && <small className="muted">{q.rubric[draft.selfScores[q.n] ?? 0]}</small>}
              </div>
            ))}
            <button type="button" className="primary" onClick={() => finalizeExam(qs, draft)}>
              <Check size={16} /> Сохранить результат пробника
            </button>
          </section>
        )}
      </div>
    )
  }

  // Exam Hub
  return (
    <div className="stack">
      <div className="row page-head">
        <div>
          <h1>Симулятор ОГЭ по математике 2027</h1>
          <p className="muted" style={{ margin: '4px 0 0' }}>
            25 заданий · 31 первичный балл · 235 минут · обязательный минимум по геометрии ≥ 2 балла · без калькулятора.
          </p>
        </div>
        <div className="flex">
          <button type="button" onClick={() => setShowRef(r => !r)}><BookOpen size={15} /> Справочные материалы</button>
          <button type="button" onClick={() => setView('bank')}>Банк заданий № 1–25</button>
        </div>
      </div>

      {showRef && <ReferenceSheetPanel onClose={() => setShowRef(false)} />}

      {draft && draft.stage !== 'done' && (
        <section className="cozy-card row" style={{ borderColor: 'var(--accent)' }}>
          <div>
            <strong>Есть незавершённый пробник (Вариант {draft.variant})</strong>
            <small style={{ display: 'block' }}>Черновик и ответы сохранены локально.</small>
          </div>
          <div className="flex">
            <button type="button" className="primary" onClick={() => setView('run')}>Продолжить пробник</button>
            <button type="button" onClick={() => setDraft(null)}>Сбросить</button>
          </div>
        </section>
      )}

      <ControlChooser forms={holdoutMathForms} exposures={getMath().controlExposures} results={results} disabled={!!draft&&draft.stage!=='done'} start={(i,seen)=>startExam('full',i+1,i,seen)} />
      <CoveragePanel training={()=>MATH_EXAM_VARIANTS.map(v=>mathPaper(v))} controls={holdoutMathForms.map(f=>f.questions)}/>
      <section className="cozy-card stack" style={{ gap: 12 }}>
        <h2 style={{margin:0}}>Тренировочные варианты</h2><small>Доступны в банке. Полезны для практики, но не доказывают перенос на новые задания.</small>
        <div className="two-col">
          <label>
            Режим экзамена
            <select value={mode} onChange={e => setMode(e.target.value as MathExamResult['mode'])}>
              {MODES.map(m => <option key={m.id} value={m.id}>{m.title} ({m.minutes} мин)</option>)}
            </select>
          </label>
          <label>
            Вариант КИМ
            <select value={variant} onChange={e => setVariant(+e.target.value)}>
              {MATH_EXAM_VARIANTS.map(v => (
                <option key={v} value={v}>Вариант {v} ({v<=12?['Шины', 'Участок', 'Листы А0–А6', 'Тарифы'][(v - 1) % 4]:(v%2?'Фотовыставка':'Расписание поездов')})</option>
              ))}
            </select>
          </label>
        </div>
        <small className="muted">{MODES.find(m => m.id === mode)?.desc}</small>
        <div className="flex">
          <button type="button" className="primary" disabled={!!draft&&draft.stage!=='done'} onClick={() => startExam(mode, variant)}>
            <ClipboardCheck size={16} /> Начать экзамен
          </button>
        </div>
      </section>

      {results.length > 0 && (
        <section className="cozy-card stack" style={{ gap: 8 }}>
          <h2 style={{ margin: 0 }}>История пробников по математике</h2>
          {[...results].reverse().map(r => (
            <div key={r.at} className="row" style={{ paddingTop: 8, borderTop: '1px solid var(--line)' }}>
              <div>
                <strong>{calendar(r.at)} · Вариант {r.variant} ({MODES.find(m => m.id === r.mode)?.title})</strong>
                <MockComparison result={r}/>
                <sub>Авто: {r.autoScore} б. + Самопроверка: {r.selfScore} б. · Геометрия: {r.geoScore} б. {r.geoPassed ? '✓' : '(< 2 — порог не пройден!)'}</sub>
              </div>
              <span className={r.geoPassed && r.mark >= 4 ? 'pill-ok' : 'pill-soft'}>
                {r.total}/{r.maxTotal}{r.mode === 'full' ? ' · «' + r.mark + '»' : ' · раздел'}
              </span>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

function ReferenceSheetPanel({ onClose }: { onClose: () => void }) {
  return (
    <section className="br-step-card" style={{ borderColor: 'var(--br-blue)', gap: 12 }}>
      <div className="row">
        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <BookOpen size={16} color="var(--br-blue)" /> Справочные формулы ORBIT. Официальный лист смотри в демонстрационном варианте ФИПИ.
        </strong>
        <button type="button" onClick={onClose}>Закрыть</button>
      </div>
      <div className="br-ref-grid">
        <a href="https://fipi.ru/oge/demoversii-specifikacii-kodifikatory" target="_blank" rel="noreferrer">Открыть демоверсию и справочный лист у ФИПИ</a>
        {mathExamSpec.referenceSheet.map(sec => (
          <div key={sec.section} className="br-ref-card">
            <span className="br-badge is-blue">{sec.section}</span>
            <div className="stack" style={{ gap: 6 }}>
              {sec.items.map((line, i) => (
                <div key={i} className="katex-scroll" style={{ fontSize: 13.5, lineHeight: 1.5 }}>
                  <MathText text={line} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="trap-note" style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <AlertTriangle size={15} /> Калькулятор на ОГЭ по математике запрещён!
      </div>
    </section>
  )
}
