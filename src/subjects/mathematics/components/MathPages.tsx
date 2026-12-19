import {MathMaterialsEditor} from './MathMaterialsEditor'
import { branchLabels,branchHint,suggestBranch,type HintBranch } from '../../../core/hintBranch'
import { sessionLimit } from '../../../core/sessionPlan'
import { PlanSteps } from '../../../core/PlanSteps'
import { beginMath } from '../mathActions'
import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Lightbulb,
  Network,
  Sigma,
  Sparkles,
  Zap,
  ShieldCheck,
  Shapes,
  LineChart,
  Eye,
  AlertCircle,
  Link2
} from 'lucide-react'
import { useData, getMath, saveMath, getGame, emitGame, save, flushTime } from '../../../store'
import { MATH_TOPICS, MATH_SECTIONS, findMathTopic, validateMathGraph } from '../curriculum'
import { generateMathTask, validMathTask } from '../generators'
import { checkMathAnswer } from '../cas'
import { mathSkills, rankMath, unresolvedMath, findRootCause } from '../model'
import { MATH_ERROR_CATEGORIES, type MathEntry, type MathErrorCategory, type MathTopic } from '../types'
import { issueMath, advanceMath, startMath, goHash } from '../mathActions'
import { MathEditor } from './MathEditor'
import { VisualMathLab, type VisualModelId } from './VisualMathLab'
import { GeometryLab, type GeometryTheoremId } from './GeometryLab'
import { FunctionLab } from './FunctionLab'
import { ProofTrainer } from './ProofTrainer'
import { FluencyTrainer } from './FluencyTrainer'
import { Ori } from '../../../Ori'
import { ORI_LINES } from '../../../gameData'
import { playCorrect, playGentle, playTap } from '../../../sound'
import { calendar } from '../../../model'
import { getLinksForMathTopic } from '../../../core/crossSubject'
import { mathExamSpec } from '../examSpec'
import { Math as MathTex, MathText, MathFormula } from '../../../core/MathText'
import { formulaToLatex } from '../../../core/katex'
import { BrilliantFeedbackBanner, BrilliantProgressBar, BrilliantStepCard } from '../../../core/BrilliantUI'
import { getFormulaAnatomy } from '../formulaAnatomy'

const HINT_NAMES = [
  'Что известно',
  'Цель задачи',
  'Подходящее понятие',
  'Свойство / формула',
  'Первое действие',
  'Часть решения',
  'Полный разбор'
]

export function MathLearnTabs({ active }: { active: 'theory' | 'route' | 'map' | 'formulas' }) {
  const items = [
    ['theory', 'Учебник', BookOpen],
    ['route', 'Маршрут', Compass],
    ['map', 'Карта знаний', Network],
    ['formulas', 'Формулы', Sigma]
  ] as const
  return (
    <div className="subtabs" role="tablist" aria-label="Разделы обучения математике">
      {items.map(([k, label, Icon]) => (
        <a key={k} href={`#${k}`} role="tab" aria-selected={active === k} className={active === k ? 'is-active' : ''}>
          <Icon size={16} /> {label}
        </a>
      ))}
    </div>
  )
}

export function MathPracticeTabs({ active }: { active: 'practice' | 'fipi' | 'fluency' | 'proofs' | 'review' | 'errors' }) {
  const items = [
    ['practice', 'Задачи'],
    ['fipi', 'Банк ФИПИ'],
    ['fluency', 'Счёт'],
    ['proofs', 'Доказательства'],
    ['review', 'Повторение'],
    ['errors', 'Ошибки']
  ] as const
  return (
    <div className="subtabs" role="tablist" aria-label="Разделы практики по математике">
      {items.map(([k, label]) => (
        <a key={k} href={`#${k}`} role="tab" aria-selected={active === k} className={active === k ? 'is-active' : ''}>
          {label}
        </a>
      ))}
      <a href="#exam">Варианты ОГЭ →</a>
    </div>
  )
}

// ── 9-Level Interactive Math Lesson ─────────────────────────────────────────

function normalizeScaffold(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[−–—]/g, '-')
    .replaceAll(',', '.')
    .replaceAll('·', '*')
    .replaceAll('×', '*')
    .replace(/\s+/g, ' ')
    .replace(/\s*([=+\-*/;<>()[\]])\s*/g, '$1')
}

function scaffoldMatches(input: string, target: string): boolean {
  const a = normalizeScaffold(input)
  const b = normalizeScaffold(target)
  if (!a) return false
  if (a === b) return true
  if (b.includes(';') && a.includes(';')) {
    const as = a.split(';').map(s => s.replace(/^[a-z]=\s*/, '')).sort()
    const bs = b.split(';').map(s => s.replace(/^[a-z]=\s*/, '')).sort()
    if (as.length === bs.length && as.every((v, i) => v === bs[i])) return true
  }
  const strippedA = a.replace(/^(ответ:|x=|y=|m=|k=)/, '')
  const strippedB = b.replace(/^(ответ:|x=|y=|m=|k=)/, '')
  if (strippedA === strippedB) return true
  const numA = Number(strippedA), numB = Number(strippedB)
  if (Number.isFinite(numA) && Number.isFinite(numB) && strippedA !== '' && strippedB !== '' && Math.abs(numA - numB) < 1e-6) return true
  return false
}

const LESSON_STEPS = [
  { id: 'idea', label: 'Идея' },
  { id: 'lab', label: 'Интерактив' },
  { id: 'why', label: 'Почему это работает' },
  { id: 'examples', label: 'Примеры' },
  { id: 'scaffold', label: 'Пробный шаг с подсказкой' },
  { id: 'exam', label: 'ОГЭ и ловушки' },
  { id: 'deep', label: 'Глубже' }
] as const

export function MathLearn({ topic }: { topic: MathTopic }) {
  useData()
  const m = getMath()
  const s = m.session
  const assigned = s?.stage === 'learn' && s.focus === topic.id
  const [scafInput, setScafInput] = useState('')
  const [scafState, setScafState] = useState<'idle' | 'ok' | 'err'>('idle')
  const [method, setMethod] = useState('Текст')
  const [stepIdx, setStepIdx] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const [revealedSteps, setRevealedSteps] = useState<Record<string, number>>({})
  const physicsLinks = getLinksForMathTopic(topic.id)
  const chips = getFormulaAnatomy(topic.id)

  const begin = () => {
    emitGame({ id: `math-lesson:${topic.id}`, type: 'lesson_completed', topicId: `math:${topic.id}` })
    if (assigned && s) saveMath({ session: { ...s, stage: 'solve' } })
    issueMath(topic.id, 1, assigned ? 'session' : 'practice', { method })
  }

  const checkScaffold = (e: React.FormEvent) => {
    e.preventDefault()
    const ok=scaffoldMatches(scafInput,topic.scaffold.answer), task='lesson-scaffold:'+topic.id+':v1'
    if(scafInput.trim()&&!getMath().log.some(e=>e.task===task))saveMath({log:[...getMath().log,{at:Date.now(),id:topic.id,seed:0,task,template:'lesson-scaffold',kind:'lesson',ok,hints:1,confidence:2,seconds:0,difficulty:1,n:topic.numbers[0]||0,skipped:false,...(!ok?{review:{prompt:topic.scaffold.prompt,response:scafInput.slice(0,1200),expected:topic.scaffold.answer,steps:topic.scaffold.givenSteps}}:{})}]})
    setScafState(ok ? 'ok' : 'err')
  }

  const goStep = (i: number) => {
    setStepIdx(i)
    if (i === 1) setMethod('Визуализация')
  }

  const visible = (i: number) => showAll || stepIdx === i

  return (
    <div className="reading stack">
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <a href="#theory" className="back-link"><ArrowLeft size={16} /> Учебник · {topic.section}</a>
        <div className="flex" style={{ gap: 8 }}>
          <div className="br-view-toggle" role="group" aria-label="Режим урока">
            <button type="button" className={!showAll ? 'is-active' : ''} onClick={() => setShowAll(false)}>По шагам</button>
            <button type="button" className={showAll ? 'is-active' : ''} onClick={() => setShowAll(true)}>Вся тема</button>
          </div>
          <a href={`#map/${topic.id}`} className="back-link"><Network size={15} /> Карта</a>
        </div>
      </div>

      <div className="br-step-card" style={{ gap: 8, padding: '12px 14px' }}>
        <div className="row" style={{ gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="br-badge is-blue" style={{ fontSize: 10.5, padding: '2px 8px' }}>
            {topic.section} · № {topic.numbers.join(', ')} ОГЭ
          </span>
          <button type="button" className="primary" style={{ minHeight: 34, padding: '4px 12px', fontSize: 13 }} onClick={begin}>
            Решить самостоятельно <ArrowRight size={14} />
          </button>
        </div>
        <h1 style={{ margin: 0, fontSize: 'clamp(19px, 4vw, 26px)', lineHeight: 1.2 }}>{topic.title}</h1>
        {!showAll && (
          <>
            <BrilliantProgressBar
              current={stepIdx}
              total={LESSON_STEPS.length}
              label={`Шаг ${stepIdx + 1} из ${LESSON_STEPS.length}: ${LESSON_STEPS[stepIdx].label}`}
            />
            <div className="br-step-pills" role="tablist" aria-label="Шаги урока">
              {LESSON_STEPS.map((st, i) => (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={stepIdx === i}
                  className={`br-step-pill ${stepIdx === i ? 'is-active' : i < stepIdx ? 'is-done' : ''}`}
                  onClick={() => goStep(i)}
                >
                  {i + 1}. {st.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {visible(0) && (
        <BrilliantStepCard badge="Шаг 1 · Зачем это и идея на пальцах" badgeTone="blue">
          <div className="br-callout is-blue">
            <strong>Зачем это в жизни:</strong> <MathText text={topic.whyNeeded} />
          </div>
          <div className="br-callout is-green">
            <strong>Как это представить:</strong> <MathText text={topic.intuition} />
          </div>
          <MathFormula raw={topic.formula} chips={chips} />
        </BrilliantStepCard>
      )}

      {visible(1) && (
        <div className="stack br-step-anim" style={{ gap: 10 }}>
          {topic.visualType === 'geometry' && <GeometryLab initial={(topic.visualId as GeometryTheoremId) || 'pythagoras'} embedded />}
          {topic.visualType === 'functions' && <FunctionLab embedded />}
          {topic.visualType === 'proof' && <ProofTrainer />}
          {topic.visualType === 'visual' && <VisualMathLab initial={(topic.visualId as VisualModelId) || 'quadratic'} embedded />}
        </div>
      )}

      {visible(2) && (
        <BrilliantStepCard badge="Шаг 3 · Почему это работает" badgeTone="purple">
          <MathFormula raw={topic.formula} chips={chips} />
          <p style={{ margin: 0, fontSize: 15 }}><MathText text={topic.formal} /></p>
          <div className="br-callout is-purple">
            <strong>Почему это работает (обоснование):</strong> <MathText text={topic.proofWhy} />
          </div>
        </BrilliantStepCard>
      )}

      {visible(3) && (
        <BrilliantStepCard badge="Шаг 4 · Разбор примера по шагам" badgeTone="blue">
          {topic.examples.map((ex, idx) => {
            const key = `${topic.id}-${idx}`
            const shown = showAll ? ex.steps.length : (revealedSteps[key] ?? 1)
            return (
              <div key={idx} className="br-card stack" style={{ padding: 14, gap: 10 }}>
                <strong style={{ fontSize: 15.5 }}>{ex.title}: <MathText text={ex.problem} /></strong>
                <ol className="solve-steps" style={{ margin: 0 }}>
                  {ex.steps.slice(0, shown).map((st, i) => (
                    <li key={i} className="br-step-anim" style={{ padding: '4px 0' }}>
                      <MathText text={st} />
                    </li>
                  ))}
                </ol>
                {!showAll && shown < ex.steps.length ? (
                  <button type="button" className="br-btn-blue" style={{ alignSelf: 'start' }} onClick={() => setRevealedSteps(r => ({ ...r, [key]: shown + 1 }))}>
                    Показать шаг {shown + 1} из {ex.steps.length}
                  </button>
                ) : (
                  <div className="br-callout is-green">
                    <b>Ответ:</b> <MathText text={ex.answer} /> · <span className="muted"><MathText text={ex.why} /></span>
                  </div>
                )}
              </div>
            )
          })}
        </BrilliantStepCard>
      )}

      {visible(4) && (
        <BrilliantStepCard badge="Шаг 5 · Попробуй сам с опорой" badgeTone="green">
          <p style={{ margin: 0, fontWeight: 700, fontSize: 15.5 }}><MathText text={topic.scaffold.prompt} /></p>
          <div className="br-callout is-blue stack" style={{ gap: 4 }}>
            {topic.scaffold.givenSteps.map((st, i) => <div key={i} style={{ fontSize: 14 }}><MathText text={st} /></div>)}
          </div>
          <form className="flex" onSubmit={checkScaffold}>
            <input
              aria-label={topic.scaffold.blankPrompt}
              placeholder={topic.scaffold.blankPrompt}
              value={scafInput}
              style={{ flex: 1, minWidth: 130 }}
              onChange={e => { setScafInput(e.target.value); setScafState('idle') }}
            />
            <button type="submit" className="primary">Проверить шаг</button>
          </form>
          {scafState === 'ok' && (
            <BrilliantFeedbackBanner ok title="Верно! Можно переходить к задаче." summary="Шаг решён правильно — закрепи навык на самостоятельной задаче!" />
          )}
          {scafState === 'err' && (
            <BrilliantFeedbackBanner ok={false} title="Почти! Посмотри подсказку" summary={topic.scaffold.hint} />
          )}
        </BrilliantStepCard>
      )}

      {visible(5) && (
        <BrilliantStepCard badge={`Шаг 6 · На ОГЭ · № ${topic.numbers.join(', ')}`} badgeTone="amber">
          <p style={{ margin: 0 }}><MathText text={topic.exam} /></p>
          <div className="trap-note" style={{ margin: 0 }}>
            <strong>Ловушка ОГЭ:</strong> <MathText text={topic.trap} />
          </div>
          {physicsLinks.length > 0 && (
            <div className="br-callout is-purple">
              <Link2 size={14} style={{ marginRight: 6 }} />
              <strong>Связь с физикой в ORBIT:</strong> {physicsLinks.map(l => l.physicsLabel).join('; ')}
            </div>
          )}
        </BrilliantStepCard>
      )}

      {visible(6) && (
        <BrilliantStepCard badge="Шаг 7 · Космос, инженерия и углубление" badgeTone="purple">
          <p style={{ margin: 0 }}><MathText text={topic.deep} /></p>
          <div className="flex">
            <button type="button" className="primary" onClick={begin}>Решить задачу по теме <ArrowRight size={16} /></button>
            <button type="button" onClick={() => issueMath(topic.id, 1, 'fact')}>Повторить по карточке</button>
          </div>
        </BrilliantStepCard>
      )}

      {!showAll ? (
        <div className="br-lesson-footer">
          <button type="button" disabled={stepIdx === 0} onClick={() => goStep(Math.max(0, stepIdx - 1))}>
            <ArrowLeft size={15} /> Назад
          </button>
          <div className="flex">
            <button type="button" onClick={() => issueMath(topic.id, 1, 'fact')}>Карточка</button>
            {stepIdx < LESSON_STEPS.length - 1 ? (
              <button type="button" className="br-btn-dark" onClick={() => goStep(stepIdx + 1)}>
                Дальше: {LESSON_STEPS[stepIdx + 1].label} <ArrowRight size={15} />
              </button>
            ) : (
              <button type="button" className="primary" onClick={begin}>
                К задаче <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex">
          <button className="primary" onClick={begin}>Начать практику <ArrowRight size={18} /></button>
          <button onClick={() => issueMath(topic.id, 1, 'fact')}>Повторить по карточке</button>
        </div>
      )}
    </div>
  )
}

// ── Math Focus Solve Screen (with MathEditor + CAS + 7 hints + Root-Cause) ──

export function MathSolve() {
  useData()
  const m = getMath()
  const d = m.draft
  const s = m.session
  const game = getGame()
  const [message, setMessage] = useState('')

  if (!d) return <div className="cozy-card"><a href="#practice">Выбрать задание по математике →</a></div>

  const t = findMathTopic(d.id)
  const fact = d.kind === 'fact'
  const inSession = d.kind === 'session' || d.kind === 'diagnostic' || d.kind === 'cross_repair'
  const q = generateMathTask(d.id, d.seed, d.level, Boolean(d.holdout))
  const c = d.checked,branch=d.hintBranch||suggestBranch([...m.log].reverse().find(x=>x.id===d.id&&!x.ok)?.error),trail=d.hintTrail||q.hints.slice(0,d.hints)
  const totalSteps = inSession && s ? (s.returnToPhysicsTopic ? 2 : sessionLimit('mathematics', s.minutes, s.diagnostic)) : 0

  const update = (patch: Partial<typeof d>) => saveMath({ draft: { ...getMath().draft!, ...patch } })

  function mark(ok: boolean, error?: MathErrorCategory, skipped = false) {
    flushTime()
    const cur = getMath().draft!
    const prevLogs = getMath().log.filter(x => x.id === d!.id)
    const wasOpenError = unresolvedMath(getMath().log).some(x => x.id === d!.id)
    const hadPrevOk = prevLogs.some(x => x.ok && Date.now() - x.at >= 2 * 86400000)
    const prevSkill = mathSkills(getMath().log)[d!.id]

    const e: MathEntry = {
      at: Date.now(),
      id: d!.id,
      seed: d!.seed,
      task: fact ? `${d!.id}-fact-${d!.seed % 4}` : q.id,
      template: fact ? 'fact' : q.template,
      family: fact ? 'fact' : q.family,
      holdout: false, // practice drills can be previewed; only the separate control papers test unseen readiness
      kind: d!.kind,
      ok,
      hints: cur.hints,
      confidence: cur.confidence,
      seconds: cur.seconds,
      difficulty: d!.level,
      n: q.number,
      error,
      method: cur.method,
      ...(!fact && !ok ? { skipped, review: { prompt: q.text, response: skipped ? '' : cur.value.slice(0, 1200), expected: q.answer, steps: q.steps } } : {}),
      experimentArm: cur.experimentArm
    }

    const nextLog = [...getMath().log, e]
    saveMath({ draft: { ...cur, checked: e }, log: nextLog })

    const nextSkill = mathSkills(nextLog)[d!.id]
    if (ok) {
      playCorrect()
      if (!cur.hints) {
        emitGame({ id: `msol:${e.at}`, type: 'independent_solution', topicId: `math:${d!.id}`, difficulty: d!.level, template: e.template, at: e.at })
        if (!fact && wasOpenError && !unresolvedMath(nextLog).some(x => x.id === e.id)) emitGame({ id: `mrepair:${d!.id}:${e.at}`, type: 'misconception_resolved', topicId: `math:${d!.id}`, at: e.at })
        if (hadPrevOk) emitGame({ id: `mretain:${d!.id}:${calendar(e.at)}`, type: 'knowledge_retained', topicId: `math:${d!.id}`, at: e.at })
      } else {
        emitGame({ id: `masst:${e.at}`, type: 'assisted_solution', topicId: `math:${d!.id}`, difficulty: d!.level, at: e.at })
      }
      if (!prevSkill?.mastered && nextSkill?.mastered) {
        emitGame({ id: `mmaster:${d!.id}`, type: 'skill_mastered', topicId: `math:${d!.id}`, at: e.at })
      }
    } else {
      playGentle()
    }
  }

  const cards = [
    ['Вспомни формулу или теорему', t.formula],
    ['Объясни своими словами, почему это правило работает', t.proofWhy],
    ['Какая главная ловушка встречается в этой теме на ОГЭ?', t.trap],
    ['Сформулируй строгое определение / условия применимости', t.formal]
  ]
  const card = cards[d.seed % cards.length]
  const rootCause = c && !c.ok ? findRootCause(t.id, getMath().log) : null

  const next = () => {
    setMessage('')
    if (inSession) advanceMath()
    else if (fact) goHash('review')
    else issueMath(t.id, (c?.ok && !c.hints ? Math.min(d.level + 1, 3) : d.level) as 1 | 2 | 3, d.kind)
  }

  const oriLine = c
    ? c.ok
      ? c.hints ? ORI_LINES.solvedHint[d.seed % ORI_LINES.solvedHint.length] : ORI_LINES.solvedSolo[d.seed % ORI_LINES.solvedSolo.length]
      : ORI_LINES.errorSupport[d.seed % ORI_LINES.errorSupport.length]
    : ''

  return (
    <div className="solve-focus stack narrow" key={d.seed}>
      <div className="solve-topbar row">
        <a href={inSession ? '#today' : '#practice'} className="back-link"><ArrowLeft size={16} /> Выйти с сохранением</a>
        {inSession && s ? (
          <div className="solve-prog">
            <span>{s.returnToPhysicsTopic ? 'Мост к физике' : s.diagnostic ? 'Диагностика' : 'Занятие'} · {s.count + 1} из {totalSteps}</span>
            <div className="mini-bar" style={{ width: 96 }}><i style={{ width: `${Math.min(100, ((s.count + (c ? 1 : 0)) / Math.max(1, totalSteps)) * 100)}%` }} /></div>
          </div>
        ) : <span className="muted">{t.section}</span>}
      </div>

      <section className="cozy-card stack solve-card">
        <div className="row">
          <span className="pill-soft">
            {fact ? 'Карточка памяти' : d.kind === 'diagnostic' ? 'Диагностика без подсказок' : d.holdout ? `${t.title} · Другой тренировочный вариант` : t.title}
          </span>
          {!fact && <small>Навык к № {q.number} ОГЭ · уровень {d.level}</small>}
        </div>

        {fact ? (
          <>
            <h2 style={{ margin: 0 }}>{t.title}</h2>
            <p className="solve-prompt">{card[0]}</p>
            {!d.value ? (
              <button className="primary" onClick={() => update({ value: 'открыто' })}>Сравнить с ответом</button>
            ) : (
              <>
                <MathFormula raw={card[1]} />
                {!c && (
                  <div className="flex">
                    <button onClick={() => mark(false, 'Неправильная формула')}>Нужно повторить</button>
                    <button className="primary" onClick={() => mark(true)}>Вспомнила</button>
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <>
            <p className="solve-prompt"><MathText text={q.text} /></p>
            {q.svg && <div className="solveArt" style={{ display: 'flex', justifyContent: 'center' }} dangerouslySetInnerHTML={{ __html: q.svg }} />}
            <form
              className="stack"
              onSubmit={e => {
                e.preventDefault()
                if (c) return
                try {
                  const res = checkMathAnswer(d.value, q)
                  setMessage(res.reason || '')
                  mark(res.ok, res.error)
                } catch (err) {
                  setMessage((err as Error).message)
                }
              }}
            >
              <MathEditor
                value={d.value}
                onChange={v => { setMessage(''); update({ value: v }) }}
                readOnly={Boolean(c)}
                initialExpression={d.kind !== 'diagnostic' ? q.initialExpression : undefined}
                steps={d.stepLines || []}
                onStepsChange={lines => update({ stepLines: lines })}
              />
              {message && <span role="alert">{message}</span>}
              {!c && (
                <>
                  <div className="flex">
                    <small>Уверенность:</small>
                    {['Низкая', 'Средняя', 'Высокая'].map((v, i) => (
                      <button type="button" key={v} aria-pressed={i + 1 === d.confidence} onClick={() => update({ confidence: i + 1 })}>{v}</button>
                    ))}
                  </div>
                  {d.kind!=='diagnostic'&&<label>Что подсказать?<select value={branch} onChange={e=>update({hintBranch:e.target.value as HintBranch})}>{Object.entries(branchLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>}
                  <div className="flex">
                    <button className="primary">Проверить</button>
                    {d.kind !== 'diagnostic' && d.hints < 7 && (
                      <button type="button" onClick={() => { update({ hints: d.hints + 1,hintTrail:[...trail,branchHint(q,branch,d.hints+1)] }); playTap() }}>
                        <Lightbulb size={18} /> Подсказка {d.hints + 1}/7
                      </button>
                    )}
                    <button type="button" onClick={() => mark(false, 'Понимание условия', true)}>Не знаю</button>
                  </div>
                </>
              )}
            </form>
            {!c && trail.map((h, i) => (
              <div key={i} className="hint-card"><b className="accent">Подсказка {i + 1}</b><p style={{ margin: '4px 0 0' }}><MathText text={h} /></p></div>
            ))}
          </>
        )}
      </section>

      {c && (
        <section className={`cozy-card stack solve-result ${c.ok ? 'is-ok' : 'is-soft'}`} role="status">
          <div className="row" style={{ alignItems: 'center' }}>
            <div>
              <h2 className={c.ok ? 'ok' : 'accent'} style={{ margin: 0 }}>
                {c.ok ? (c.hints ? 'Верно с поддержкой' : 'Верно!') : (fact ? 'Вернёмся к карточке' : 'Разберём решение')}
              </h2>
              {game.mode !== 'focus' && <p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>{game.pet.name}: {oriLine}</p>}
            </div>
            {game.mode !== 'focus' && <Ori body={game.pet.body} hat={game.pet.hat} neck={game.pet.neck} prop={game.pet.prop} mood={c.ok ? 'happy' : 'support'} size={72} />}
          </div>

          {!fact && (
            <>
              <div className="formula-card">Ответ: <MathText text={q.answer} /></div>
              {!c.ok && (
                <>
                  <label>
                    Категория ошибки (20 типов)
                    <select
                      value={c.error || 'Арифметика'}
                      onChange={e => {
                        const checked = { ...c, error: e.target.value as MathErrorCategory }
                        saveMath({ draft: { ...d, checked }, log: getMath().log.map(x => x.at === c.at ? checked : x) })
                      }}
                    >
                      {Object.keys(MATH_ERROR_CATEGORIES).map(k => <option key={k}>{k}</option>)}
                    </select>
                  </label>
                  <p style={{ margin: 0 }}>{MATH_ERROR_CATEGORIES[c.error || 'Арифметика']}</p>
                  {rootCause && rootCause.suspectedTopicId !== t.id && (
                    <div className="pill-note row" style={{ margin: 0 }}>
                      <span><strong>Первопричина:</strong> {rootCause.reason}</span>
                      <button type="button" onClick={() => issueMath(rootCause.suspectedTopicId, 1, 'repair')}>
                        Закрыть пробел →
                      </button>
                    </div>
                  )}
                </>
              )}
              <ol className="solve-steps">{q.steps.map((v, i) => <li key={i}><MathText text={v} /></li>)}</ol>
              <small>{q.source} · {q.criteria}</small>
            </>
          )}

          <div className="flex">
            <button className="primary" onClick={next}>{inSession ? 'Дальше' : fact ? 'К повторению' : 'Новая задача'} <ArrowRight size={18} /></button>
            {!inSession && <a className="btn" href={'#lesson/' + t.id}>К теории</a>}
          </div>
        </section>
      )}
    </div>
  )
}

// ── Math Summary (including Cross-Subject Transfer return to Physics!) ──────

export function MathSummary() {
  useData()
  const m = getMath(), s = m.session
  const game = getGame()
  if (!s) return <a href="#today">На главную</a>
  const entries = m.log.slice(s.base).filter(e => ['session','diagnostic','cross_repair'].includes(e.kind)).slice(0, s.count)
  const solo = entries.filter(e => e.ok && !e.hints).length

  return (
    <section className="narrow stack">
      <div className="cozy-card summary-hero">
        {game.mode !== 'focus' && <Ori body={game.pet.body} hat={game.pet.hat} neck={game.pet.neck} prop={game.pet.prop} mood="happy" size={96} />}
        <div>
          <h1 style={{ margin: '0 0 6px' }}>{s.returnToPhysicsTopic ? 'Разбор математической основы завершён' : s.diagnostic ? 'Диагностика по математике завершена' : 'Итоги занятия по математике'}</h1>
          <p style={{ margin: 0 }}>Самостоятельно решено <strong>{solo} из {entries.length}</strong>. Карта математических знаний обновлена.</p>
        </div>
      </div>

      {s.returnToPhysicsTopic && (
        <div className="cozy-card stack" style={{ borderColor: 'var(--accent)' }}>
          <strong>Важный шаг переноса знаний!</strong>
          <p style={{ margin: 0 }}>Освоение физической темы НЕ засчитывается автоматически — давай вернёмся к исходной теме физики и проверим, что теперь она решается легко!</p>
          <button
            type="button"
            className="primary"
            style={{ justifySelf: 'start' }}
            onClick={() => {
              save({ activeSubject: 'physics' })
              goHash('lesson/' + s.returnToPhysicsTopic)
            }}
          >
            Вернуться к физике (проверить перенос) →
          </button>
        </div>
      )}

      <div className="cozy-card list">
        {entries.map(e => (
          <a key={e.at} href={'#lesson/' + e.id}>
            <div>{findMathTopic(e.id).title}<sub>{!e.ok ? 'Вернуться к разбору' : e.hints ? 'Решено с помощью' : 'Самостоятельно'}</sub></div>
            <ChevronRight />
          </a>
        ))}
      </div>

      <div className="flex">
        <a href="#stats" className="btn primary">Мой прогресс</a>
        <a href="#route" className="btn">Маршрут математики</a>
        <a href="#world" className="btn">Заглянуть в мой мир</a>
      </div>
    </section>
  )
}

// ── Math Browse (Textbook / Route / Practice / Formulas) ────────────────────

const LABELS = { theory: 'Учебник математики', practice: 'Практика по математике', formulas: 'Формулы и справочник', route: 'Персональный маршрут' }

export function MathBrowse({ page }: { page: keyof typeof LABELS }) {
  useData()
  const m = getMath()
  const [search, setSearch] = useState('')
  const [section, setSection] = useState('')
  const [ogeNum, setOge] = useState(0)
  const [level, setLevel] = useState(0)

  const plan = rankMath(m)
  const route = page === 'route'
  const practice = page === 'practice'

  const items = (route ? plan : [...plan].sort((a, b) => a.i - b.i)).filter(({ topic: t }) =>
    (!section || t.section === section) &&
    (!ogeNum || t.numbers.includes(ogeNum)) &&
    [t.title, t.formula, t.section, ...t.numbers.map(n => '№' + n)].join(' ').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="stack">
      {practice ? <MathPracticeTabs active="practice" /> : <MathLearnTabs active={page} />}

      <div className="row page-head">
        <h1>{LABELS[page]}</h1>
        <span className="pill-soft">{MATH_TOPICS.length} тем · ОГЭ-2027 + база 5–8 кл.</span>
      </div>

      {route && (
        <section className="cozy-card row" style={{ gap: 16 }}>
          <div className="stack" style={{ gap: 4 }}>
            <h2 style={{ margin: 0, fontSize: 19 }}>Персональное занятие по математике</h2>
            <small>Адаптивный подбор с приоритетом обязательного порога геометрии (≥ 2 балла) и устранением первопричин.</small>
          </div>
          <div className="flex">
            {[5, 10, 15, 30, 45, 60].map(min => <button key={min} onClick={() => startMath(false, min)}>{min} мин</button>)}
            <button className="primary" onClick={() => startMath(false)}>Начать · {m.profile.duration} мин</button>
          </div>
        </section>
      )}

      {practice && (
        <>
          <div className="practice-banner">
            <div>
              <strong>Варианты ОГЭ по математике</strong>
              <small>Задания № 1–25 и полные пробники с разбором.</small>
            </div>
            <div className="flex">
              <a className="btn primary" href="#exam/bank">Задания № 1–25</a>
              <a className="btn" href="#exam">Варианты ОГЭ</a>
            </div>
          </div>
          <div className="flex">
            <button className="primary" onClick={() => startMath(true)}>Адаптивная диагностика</button>
            <a className="btn" href="#fluency"><Zap size={15} /> Тренажёр вычислений</a>
            <a className="btn" href="#proofs"><ShieldCheck size={15} /> Тренажёр доказательств</a>
            {m.draft && !m.draft.checked && <a className="btn" href="#solve">Вернуться к задаче</a>}
          </div>
        </>
      )}

      <div className="filter-bar flex">
        <input placeholder="Тема, формула, № ОГЭ" aria-label="Поиск по математике" value={search} onChange={e => setSearch(e.target.value)} />
        <select aria-label="Раздел" value={section} onChange={e => setSection(e.target.value)}>
          <option value="">Все разделы</option>
          {MATH_SECTIONS.map(sec => <option key={sec}>{sec}</option>)}
        </select>
        {practice && (
          <>
            <select aria-label="Номер ОГЭ" value={ogeNum} onChange={e => setOge(+e.target.value)}>
              <option value={0}>Все № ОГЭ</option>
              {Array.from({ length: 25 }, (_, i) => i + 1).map(n => <option key={n} value={n}>№ {n}</option>)}
            </select>
            <select aria-label="Сложность" value={level} onChange={e => setLevel(+e.target.value)}>
              {['По уровню', 'Базовая', 'Средняя', 'Сложная'].map((v, i) => <option key={v} value={i}>{v}</option>)}
            </select>
          </>
        )}
      </div>

      {page === 'formulas' ? (
        <div className="br-formula-grid">
          {items.map(({ topic: t }) => (
            <a key={t.id} href={'#lesson/' + t.id} className="br-formula-tile">
              <div className="br-formula-tile-head">
                <strong>{t.title}</strong>
                <span className="br-badge is-blue" style={{ padding: '2px 7px', fontSize: 10 }}>№ {t.numbers[0]}</span>
              </div>
              <div className="br-formula-tile-tex">
                <MathTex tex={formulaToLatex(t.formula)} display />
              </div>
              <small className="muted">{t.section}</small>
            </a>
          ))}
        </div>
      ) : !route && !search && !section && !ogeNum ? (
        <div className="stack" style={{ gap: 22 }}>
          {MATH_SECTIONS.map((sec, sIdx) => {
            const secItems = items.filter(x => x.topic.section === sec)
            if (!secItems.length) return null
            const doneCount = secItems.filter(x => x.s.mastered).length
            const tones = ['blue', 'purple', 'green', 'amber', 'coral', 'blue'] as const
            const tone = tones[sIdx % tones.length]
            const barColor = `var(--br-${tone})`
            return (
              <section key={sec} className="br-chapter-block">
                <div className={`br-chapter-head is-${tone}`}>
                  <div className="stack" style={{ gap: 2 }}>
                    <strong style={{ fontSize: 16.5 }}>{sec}</strong>
                    <small className="muted">{doneCount} из {secItems.length} тем освоено</small>
                  </div>
                  <div style={{ width: 120, maxWidth: '100%' }}>
                    <div className="br-course-bar">
                      <i style={{ width: `${Math.max(doneCount ? 8 : 0, Math.round((doneCount / secItems.length) * 100))}%`, background: barColor }} />
                    </div>
                  </div>
                </div>
                <div className="br-topic-grid">
                  {secItems.map(({ topic: t, s, level: rec }, idx) => {
                    const cardInner = (
                      <>
                        <span className="br-topic-num">{s.mastered ? <Check size={16} /> : idx + 1}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <strong style={{ display: 'block', fontSize: 14, lineHeight: 1.3 }}>{t.title}</strong>
                          <small className="muted">№ {t.numbers.join(', ')} ОГЭ{t.foundation ? ' · база 5–8 кл.' : ''}</small>
                        </div>
                        <ChevronRight size={17} color="var(--muted)" />
                      </>
                    )
                    return practice ? (
                      <button key={t.id} type="button" className={`br-topic-card ${s.mastered ? 'is-mastered' : ''}`} onClick={() => issueMath(t.id, ((level || rec) as 1 | 2 | 3))}>
                        {cardInner}
                      </button>
                    ) : (
                      <a key={t.id} href={'#lesson/' + t.id} className={`br-topic-card ${s.mastered ? 'is-mastered' : ''}`}>
                        {cardInner}
                      </a>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <div className="br-topic-grid">
          {items.map(({ topic: t, s, reason, level: rec }, i) => {
            const inner = (
              <>
                <span className="br-topic-num">{s.mastered ? <Check size={16} /> : route ? i + 1 : <BookOpen size={15} />}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ display: 'block', fontSize: 14, lineHeight: 1.3 }}>{t.title}</strong>
                  <small className="muted">
                    {t.section} · № {t.numbers.join(', ')} · {route ? reason : s.count ? `${s.diagnosis.label} (${Math.round(s.p * 100)}%)` : t.foundation ? 'Фундамент 5–8 кл.' : 'Новая тема'}
                  </small>
                </div>
                <ChevronRight size={17} color="var(--muted)" />
              </>
            )
            return practice
              ? <button key={t.id} type="button" className={`br-topic-card ${s.mastered ? 'is-mastered' : ''}`} onClick={() => issueMath(t.id, ((level || rec) as 1 | 2 | 3))}>{inner}</button>
              : <a key={t.id} href={'#lesson/' + t.id} className={`br-topic-card ${s.mastered ? 'is-mastered' : ''}`}>{inner}</a>
          })}
        </div>
      )}
    </div>
  )
}

// ── Math Knowledge Constellation Map ────────────────────────────────────────

export function MathMapPage({ id }: { id?: string }) {
  useData()
  const m = getMath()
  const t = findMathTopic(id || 'quadratic-eq')
  const model = mathSkills(m.log)
  const [secFilter, setSecFilter] = useState('')
  const [search, setSearch] = useState('')
  const [zoom, setZoom] = useState(1)

  const children = MATH_TOPICS.filter(k => k.prereq.includes(t.id))
  const parents = t.prereq.map(findMathTopic)
  const rows = [parents, [t], children]
  const height = Math.max(300, ...rows.map(r => r.length * 76))
  const physicsLinks = getLinksForMathTopic(t.id)

  const filteredTopics = MATH_TOPICS.filter(v =>
    (!secFilter || v.section === secFilter) &&
    v.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="stack">
      <MathLearnTabs active="map" />
      <div className="row page-head">
        <div>
          <h1>Математическая вселенная (Граф знаний)</h1>
          <small className="muted">Исследуй зависимости от базовой арифметики до задач ОГЭ второй части и мостов к физике.</small>
        </div>
        <div className="flex">
          <button type="button" onClick={() => setZoom(z => Math.max(0.75, z - 0.15))}>−</button>
          <button type="button" onClick={() => setZoom(1)}>100%</button>
          <button type="button" onClick={() => setZoom(z => Math.min(1.4, z + 0.15))}>+</button>
        </div>
      </div>

      <div className="filter-bar flex">
        <input placeholder="Найти навык..." value={search} onChange={e => setSearch(e.target.value)} />
        <select value={secFilter} onChange={e => setSecFilter(e.target.value)}>
          <option value="">Все созвездия (разделы)</option>
          {MATH_SECTIONS.map(s => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Центр карты" value={t.id} onChange={e => goHash('map/' + e.target.value)}>
          {filteredTopics.map(v => <option key={v.id} value={v.id}>{v.section} · {v.title}</option>)}
        </select>
      </div>

      <div className="cozy-card constellation-box" style={{ overflowX: 'auto' }}>
        <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}>
          <svg width="100%" viewBox={'0 0 600 ' + height} style={{ minWidth: 540 }}>
            {rows.map((row, i) => row.map((node, j) => (
              <path key={node.id} d={'M300 ' + height / 2 + ' L' + (100 + i * 200) + ' ' + (height * (j + 0.5) / Math.max(1, row.length))} stroke="var(--accent)" opacity=".45" strokeWidth="2.5" strokeDasharray="6 7" />
            )))}
            {rows.map((row, i) => row.map((node, j) => (
              <foreignObject key={node.id} x={10 + i * 200} y={height * (j + 0.5) / Math.max(1, row.length) - 32} width={180} height={64}>
                <a href={'#map/' + node.id} className={`star-node ${model[node.id]?.mastered ? 'is-mastered' : i === 1 ? 'is-focus' : ''}`}>
                  {node.title}
                </a>
              </foreignObject>
            )))}
          </svg>
        </div>
      </div>

      <section className="cozy-card stack">
        <div className="row">
          <h2 style={{ margin: 0 }}>{t.title}</h2>
          <a className="btn primary" href={'#lesson/' + t.id}>Открыть урок →</a>
        </div>
        <p style={{ margin: 0 }}><MathText text={t.intuition} /></p>
        <small>
          Диагноз модели: <b>{model[t.id].diagnosis.label}</b> · Попыток: {model[t.id].count} · Самостоятельно: {model[t.id].independent} · Перенос: {model[t.id].transfer}
        </small>
        <small className="muted">{model[t.id].diagnosis.advice}</small>
        {physicsLinks.length > 0 && (
          <div className="pill-note" style={{ margin: 0 }}>
            <Link2 size={14} style={{ marginRight: 6 }} />
            Межпредметная связь с физикой: {physicsLinks.map(l => l.physicsLabel).join(', ')}
          </div>
        )}
      </section>
    </div>
  )
}

// ── Math Spaced Repetition & 20-Category Error Collection ───────────────────

export function MathReview({ page }: { page: 'review' | 'errors' }) {
  useData()
  const m = getMath()
  const repair = page === 'errors'
  const open = unresolvedMath(m.log)
  const facts = mathSkills(m.log, Date.now(), true)
  const tasks = mathSkills(m.log, Date.now(), false)
  const order = MATH_TOPICS.filter(t => tasks[t.id].count || facts[t.id].count).sort((a, b) => tasks[a.id].next - tasks[b.id].next)

  return (
    <div className="stack">
      <MathPracticeTabs active={repair ? 'errors' : 'review'} />
      <h1>{repair ? 'Работа над ошибками (Математика)' : 'Интервальное повторение (Математика)'}</h1>

      {repair ? (
        <>
          {!open.length && (
            <div className="cozy-card">
              <p style={{ margin: 0 }}>Открытых ошибок по математике сейчас нет! После самостоятельного решения новой задачи тема автоматически очищается из списка.</p>
            </div>
          )}
          {open.map(e => {
            const key = e.error || 'Арифметика'
            const rc = findRootCause(e.id, m.log)
            return (
              <section key={e.id} className="cozy-card stack">
                <div className="row">
                  <h2 style={{ margin: 0 }}>{findMathTopic(e.id).title} · {key}</h2>
                  <span className="pill-soft"><AlertCircle size={14} /> Повторений: {m.log.filter(x => x.id === e.id && x.error === key).length}</span>
                </div>
                <p style={{ margin: 0 }}>{MATH_ERROR_CATEGORIES[key]}</p>
                {rc.suspectedTopicId !== e.id && (
                  <small className="muted">Вероятная первопричина: <b>{rc.suspectedTitle}</b> — {rc.reason}</small>
                )}
                <div className="flex">
                  <a className="btn" href={'#lesson/' + e.id}>К теории</a>
                  {rc.suspectedTopicId !== e.id && (
                    <button onClick={() => issueMath(rc.suspectedTopicId, 1, 'repair')}>Укрепить первопричину</button>
                  )}
                  <button className="primary" onClick={() => issueMath(e.id, (e.difficulty as 1 | 2 | 3) || 1, 'repair')}>Проверить снова</button>
                </div>
              </section>
            )
          })}
        </>
      ) : (
        <>
          <p className="muted" style={{ margin: 0 }}>
            Декларативные знания (формулы, теоремы) повторяются через карточки, процедурные и геометрические — через самостоятельное решение и перенос.
          </p>
          {!order.length && <div className="cozy-card"><a href="#practice">Реши первую задачу по математике, чтобы сформировать очередь повторения →</a></div>}
          {order.map(t => (
            <div className="cozy-card row" key={t.id}>
              <div>
                <b>{t.title}</b>
                <sub>
                  Карточка (теория/формула): {facts[t.id].due || !facts[t.id].count ? 'сегодня' : calendar(facts[t.id].next)} ·
                  Практика (перенос): {tasks[t.id].due || !tasks[t.id].count ? 'сегодня' : calendar(tasks[t.id].next)}
                </sub>
              </div>
              <div className="flex">
                <button onClick={() => issueMath(t.id, 1, 'fact')}>Карточка</button>
                <button className="primary" onClick={() => issueMath(t.id, tasks[t.id].p > 0.55 ? 2 : 1, 'practice', { holdout: tasks[t.id].independent >= 2 })}>Новая задача</button>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  )
}

// ── Unified Math Labs Hub (Visual + Geometry + Functions + Proofs + Fluency)

export function MathLabHub({ initialTab = 'visual' }: { initialTab?: string }) {
  const validTab = (['visual', 'geometry', 'functions', 'proofs', 'fluency'].includes(initialTab) ? initialTab : 'visual') as 'visual' | 'geometry' | 'functions' | 'proofs' | 'fluency'
  const [tab, setTab] = useState(validTab)
  const switchTab = (k: typeof tab) => {
    setTab(k)
    if (location.hash !== `#lab/${k}`) history.replaceState(null, '', `#lab/${k}`)
  }

  return (
    <div className="stack">
      <div className="row page-head">
        <div>
          <h1>Лаборатории математики</h1>
          <p className="muted" style={{ margin: '4px 0 0' }}>
            Выбери один инструмент — наглядные модели, геометрия, графики, доказательства или счёт.
          </p>
        </div>
      </div>

      <div className="subtabs" role="tablist" aria-label="Лаборатории математики">
        {([
          ['visual', 'Наглядные модели', Sparkles],
          ['geometry', 'Геометрия', Shapes],
          ['functions', 'Графики', LineChart],
          ['proofs', 'Доказательства', ShieldCheck],
          ['fluency', 'Счёт', Zap]
        ] as const).map(([k, lbl, Icon]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'is-active' : ''} onClick={() => switchTab(k)}>
            <Icon size={16} /> {lbl}
          </button>
        ))}
      </div>

      {tab === 'visual' && <VisualMathLab />}
      {tab === 'geometry' && <GeometryLab />}
      {tab === 'functions' && <FunctionLab />}
      {tab === 'proofs' && <ProofTrainer />}
      {tab === 'fluency' && <FluencyTrainer />}
    </div>
  )
}

// ── Math Diagnostic Setup ───────────────────────────────────────────────────

export function MathSetup() {
  const m = getMath()
  const game = getGame()
  const [p, setP] = useState(m.profile)

  return (
    <section className="narrow stack">
      <div className="summary-hero cozy-card">
        <Ori body={game.pet.body} hat={game.pet.hat} neck={game.pet.neck} prop={game.pet.prop} mood="wave" size={86} />
        <div>
          <h1 style={{ margin: '0 0 6px' }}>Настройка маршрута · Математика ОГЭ-2027</h1>
          <p style={{ margin: 0 }}>Короткая адаптивная диагностика (6 вопросов) проверит и программу 9 класса, и скрытые пробелы в базовой арифметике.</p>
        </div>
      </div>
      <form
        className="stack cozy-card"
        onSubmit={e => {
          e.preventDefault()
          saveMath({ profile: p, setup: true })
          beginMath(true, p.duration)
        }}
      >
        <div className="two-col">
          <label>Цель на ОГЭ по математике
            <select value={p.goal} onChange={e => setP({ ...p, goal: +e.target.value })}>
              <option value={3}>Оценка «3» (8–14 б., геометрия ≥ 2)</option>
              <option value={4}>Оценка «4» (15–21 б., геометрия ≥ 2)</option>
              <option value={5}>Оценка «5» (22–31 б., геометрия ≥ 2)</option>
            </select>
          </label>
          <label>Текущий уровень
            <select value={p.level} onChange={e => setP({ ...p, level: +e.target.value })}>
              <option value={1}>Есть пробелы за прошлые классы</option>
              <option value={2}>Знаю базу, нужна система</option>
              <option value={3}>Уверенно решаю, целюсь во 2-ю часть</option>
            </select>
          </label>
        </div>
        <label>Дата экзамена ОГЭ по математике<input type="date" value={p.date} onChange={e => setP({ ...p, date: e.target.value })} /></label>
        <div className="two-col">
          <label>Минут в день<input type="number" min={5} max={300} required value={p.available} onChange={e => setP({ ...p, available: +e.target.value })} /></label>
          <label>Длина одного занятия<input type="number" min={5} max={120} required value={p.duration} onChange={e => setP({ ...p, duration: +e.target.value })} /></label>
        </div>
        <PlanSteps subject="mathematics" minutes={p.duration || 15} diagnostic topic="" reason="" />
        <div className="flex">
          <button className="primary">Начать адаптивную диагностику</button>
          <button type="button" onClick={() => { saveMath({ profile: p, setup: true }); goHash('today') }}>Перейти без теста</button>
        </div>
      </form>
    </section>
  )
}

// ── Math Content Completeness & Codifier Audit Report (#admin) ──────────────

export function MathAdminAudit() {
  const graph = validateMathGraph()
  const [previewTopic, setPreviewTopic] = useState('quadratic-eq')
  const [previewSeed, setPreviewSeed] = useState(42)
  const sample = generateMathTask(previewTopic, previewSeed, 2, false)
  const holdoutSample = generateMathTask(previewTopic, previewSeed, 2, true)

  const codifierRows = [...new Set(mathExamSpec.tasks.flatMap(t => t.codifier))].sort().map(code => {
    const covered = MATH_TOPICS.filter(t => t.codes.includes(code))
    const okGen = covered.length>0 && covered.every(t => validMathTask(generateMathTask(t.id, 17, 1, false)) && validMathTask(generateMathTask(t.id, 17, 2, true)))
    return {
      code,
      topics: covered,
      hasTheory: covered.length > 0,
      hasVisual: covered.length>0&&covered.every(t => Boolean(t.visualId)),
      hasExamples: covered.length>0&&covered.every(t => t.examples.length > 0),
      hasGenerator: okGen,
      hasExam: mathExamSpec.tasks.some(x => x.codifier.includes(code))
    }
  })

  return (
    <div className="stack">
      <div className="row">
        <h2 style={{ margin: 0 }}>Аудит полноты образовательного контента · Математика</h2>
        <span className={graph.ok ? 'pill-ok' : 'pill-soft'}>
          Граф: {MATH_TOPICS.length} навыков · {graph.ok ? 'без циклов ✓' : graph.errors.join('; ')}
        </span>
      </div>
      <p className="muted" style={{ margin: 0 }}>
        Только учебные материалы; личной статистики здесь нет. Совпадение кодов — проверка разметки, не гарантия полноты подготовки.
      </p>

      <MathMaterialsEditor/>
      <div className="br-scroll-x br-card" style={{ padding: 12 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: 6, borderBottom: '1px solid var(--line)' }}>Код ФИПИ</th>
              <th style={{ textAlign: 'left', padding: 6, borderBottom: '1px solid var(--line)' }}>Темы</th>
              <th style={{ padding: 6, borderBottom: '1px solid var(--line)' }}>Теория</th>
              <th style={{ padding: 6, borderBottom: '1px solid var(--line)' }}>Визуал</th>
              <th style={{ padding: 6, borderBottom: '1px solid var(--line)' }}>Примеры</th>
              <th style={{ padding: 6, borderBottom: '1px solid var(--line)' }}>Учебные шаблоны</th>
              <th style={{ padding: 6, borderBottom: '1px solid var(--line)' }}>ОГЭ</th>
            </tr>
          </thead>
          <tbody>
            {codifierRows.map(r => (
              <tr key={r.code}>
                <td style={{ padding: 6, fontWeight: 700 }}>{r.code}</td>
                <td style={{ padding: 6 }}>{r.topics.map(t => t.title).join('; ') || '—'}</td>
                <td style={{ textAlign: 'center' }}>{r.hasTheory ? '✓' : '—'}</td>
                <td style={{ textAlign: 'center' }}>{r.hasVisual ? '✓' : '—'}</td>
                <td style={{ textAlign: 'center' }}>{r.hasExamples ? '✓' : '—'}</td>
                <td style={{ textAlign: 'center' }}>{r.hasGenerator ? '✓' : '—'}</td>
                <td style={{ textAlign: 'center' }}>{r.hasExam ? '✓' : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="cozy-card stack">
        <h3 style={{ margin: 0 }}>Предпросмотр параметрического генератора</h3>
        <div className="flex">
          <select value={previewTopic} onChange={e => setPreviewTopic(e.target.value)}>
            {MATH_TOPICS.map(t => <option key={t.id} value={t.id}>{t.section} · {t.title}</option>)}
          </select>
          <button type="button" onClick={() => setPreviewSeed(s => s + 1)}>Новый seed ({previewSeed})</button>
        </div>
        <div className="two-col">
          <div className="cozy-card" style={{ background: 'var(--surface)' }}>
            <strong>Тренировочный вариант:</strong>
            <p style={{ margin: '6px 0' }}><MathText text={sample.text} /></p>
            <small>Ответ: <b>{sample.answer}</b> · Подсказок: {sample.hints.length}</small>
          </div>
          <div className="cozy-card" style={{ background: 'var(--surface)' }}>
            <strong>Дополнительный учебный шаблон (не закрытый контроль):</strong>
            <p style={{ margin: '6px 0' }}><MathText text={holdoutSample.text} /></p>
            <small>Ответ: <b>{holdoutSample.answer}</b> · Подсказок: {holdoutSample.hints.length}</small>
          </div>
        </div>
      </section>
    </div>
  )
}
