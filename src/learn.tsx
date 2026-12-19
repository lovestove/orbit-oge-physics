import { branchLabels,branchHint,suggestBranch,type HintBranch } from './core/hintBranch'
import { ConceptLab,hasConceptLab } from './core/ConceptLab'
import { sessionLimit } from './core/sessionPlan'
import { useMemo, useState } from 'react'
import {
  ArrowRight,
  ChevronRight,
  Check,
  Lightbulb,
  BookOpen,
  Compass,
  FlaskConical,
  Sigma,
  Network,
  Sparkles,
  ArrowLeft,
  Layers,
  Search,
  Rocket,
  AlertTriangle
} from 'lucide-react'
import { useData, get, save, emitGame, getGame } from './store'
import { find, topics, spec, question, bank } from './content'
import { issue, advance, go, start, flush } from './actions'
import { errors, rank, skills, unresolved, calendar, type Entry, type Draft } from './model'
import { check, identity } from './answer'
import type { Topic } from './types'
import { Lab } from './Lab'
import { Math as MathTex, MathText, MathFormula } from './core/MathText'
import { formulaToLatex } from './core/katex'
import { WorldMap } from './WorldMap'
import { Ori } from './Ori'
import { RegionBadgeArt } from './WorldItems'
import { ORI_LINES, REGIONS } from './gameData'
import { playCorrect, playGentle, playTap } from './sound'

const hintNames = ['Направление', 'Явление', 'Закон', 'Формула', 'Первый шаг', 'Часть решения', 'Весь разбор']

export function LearnTabs({ active }: { active: 'route' | 'theory' | 'map' | 'formulas' | 'lab' | 'story' }) {
  const items = [
    ['theory', 'Атлас и учебник', Compass],
    ['map', 'Созвездия', Network],
    ['formulas', 'Формулы', Sigma],
    ['story', 'Экспедиция', Sparkles]
  ] as const
  const activeKey = active === 'route' ? 'theory' : active
  return (
    <div className="subtabs" role="tablist" aria-label="Разделы обучения">
      {items.map(([k, label, Icon]) => (
        <a key={k} href={`#${k}`} role="tab" aria-selected={activeKey === k} className={activeKey === k ? 'is-active' : ''}>
          <Icon size={16} /> {label}
        </a>
      ))}
    </div>
  )
}

export function PracticeTabs({ active }: { active: 'practice' | 'fipi' | 'missions' | 'review' | 'errors' | 'exam' }) {
  const items = [
    ['practice', 'Задачи'],
    ['fipi', 'Банк ФИПИ'],
    ['missions', 'Миссии'],
    ['review', 'Повторение'],
    ['errors', 'Ошибки']
  ] as const
  return (
    <div className="subtabs" role="tablist" aria-label="Разделы практики">
      {items.map(([k, label]) => (
        <a key={k} href={`#${k}`} role="tab" aria-selected={active === k} className={active === k ? 'is-active' : ''}>
          {label}
        </a>
      ))}
      <a href="#exam">Экзамен ОГЭ →</a>
    </div>
  )
}

function FormulaCheck({ formula }: { formula: string }) {
  const [msg, set] = useState('')
  return (
    <form className="formula-check" onSubmit={e => {
      e.preventDefault()
      try {
        set(identity(String(new FormData(e.currentTarget).get('f')), formula) ? 'Верно! Эквивалентная запись при ненулевых делителях.' : 'Проверь, что на что делится — попробуй переставить множители.')
      } catch (err) { set((err as Error).message) }
    }}>
      <label>Вырази другую величину из этой формулы (латинские буквы):
        <input name="f" required placeholder="Например: U = I * R" />
      </label>
      <div className="flex">
        <button>Сравнить формулы</button>
        {msg && <span className="pill-note">{msg}</span>}
      </div>
    </form>
  )
}

function formatNum(n: number) {
  return Number(n.toPrecision(6)).toLocaleString('ru', { maximumSignificantDigits: 6 })
}

/** Interactive Brilliant-style quick check embedded right inside each lesson */
function LessonQuickCheck({ topic }: { topic: Topic }) {
  const [picked, setPicked] = useState<number | null>(null)
  const checkItem = useMemo(() => {
    const q = question(topic.id, 13, 1)
    const ans = q.answer
    const candidates = new Set<number>([ans])
    const deltas = Math.abs(ans) >= 10
      ? [ans * 2, ans / 2, ans + Math.max(2, Math.round(Math.abs(ans) * 0.25))]
      : [ans + 1, ans * 2 || 2, Math.abs(ans - 0.5) || 1.5]
    for (const d of deltas) {
      if (Number.isFinite(d) && Math.abs(d - ans) > 1e-6) candidates.add(+d.toPrecision(4))
      if (candidates.size === 3) break
    }
    const list = [...candidates].sort((a, b) => Math.sin(a * 7.3 + topic.id.length) - Math.sin(b * 7.3 + topic.id.length))
    return { q, list, correctIdx: list.findIndex(v => Math.abs(v - ans) < 1e-6) }
  }, [topic.id])

  const choose = (i: number) => {
    if(picked!==null)return
    const q=checkItem.q, ok=i===checkItem.correctIdx, task='lesson-choice:'+topic.id+':v1'
    if(!get().log.some(e=>e.task===task))save({log:[...get().log,{at:Date.now(),id:topic.id,seed:13,task,template:'lesson-choice',kind:'lesson',ok,hints:0,confidence:2,seconds:0,difficulty:1,n:q.number,skipped:false,...(!ok?{error:'Понятие' as const,review:{prompt:q.text,response:String(checkItem.list[i]),expected:String(q.answer),steps:q.steps}}:{})}]})
    setPicked(i)
    if (i === checkItem.correctIdx) playCorrect()
    else playGentle()
  }

  return (
    <section className="lesson-quick-check">
      <div className="row">
        <h3><Sparkles size={16} color="var(--amber)" /> Мини-проверка на понимание</h3>
        {picked !== null && (
          <span className={picked === checkItem.correctIdx ? 'pill-ok' : 'pill-soft'}>
            {picked === checkItem.correctIdx ? 'Точно в цель!' : 'Посмотри подсказку ниже'}
          </span>
        )}
      </div>
      <p style={{ margin: 0, fontSize: 15 }}>{checkItem.q.text}</p>
      <div className="lesson-check-opts">
        {checkItem.list.map((val, i) => {
          const cls = picked === null
            ? ''
            : i === checkItem.correctIdx
              ? 'is-right'
              : picked === i
                ? 'is-miss'
                : ''
          return (
            <button key={i} type="button" className={`lesson-check-opt ${cls}`} disabled={picked!==null} onClick={() => choose(i)}>
              <span>{formatNum(val)}{checkItem.q.unit ? ` ${checkItem.q.unit}` : ''}</span>
            </button>
          )
        })}
      </div>
      {picked !== null && (
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
          <strong>Разбор:</strong> {checkItem.q.steps[0]}{checkItem.q.steps[1] ? ` ${checkItem.q.steps[1]}` : ''}
        </p>
      )}
    </section>
  )
}

export function Learn({ topic: t }: { topic: Topic }) {
  const state = useData(), s = state.session, assigned = s?.stage === 'learn' && s.focus === t.id
  const game = getGame()
  const [method, set] = useState('Текст')
  const region = REGIONS.find(r => r.topicIds.includes(t.id)) || REGIONS[0]
  const nextTopics = topics.filter(k => k.prereq.includes(t.id)).slice(0, 4)
  const begin = () => {
    emitGame({ id: `lesson:${t.id}`, type: 'lesson_completed', topicId: t.id })
    if (assigned) save({ session: { ...s, stage: 'solve' } })
    issue(t.id, 1, assigned ? 'session' : 'practice', method)
  }
  return (
    <div className="reading stack">
      <div className="row">
        <a href="#theory" className="back-link"><ArrowLeft size={16} /> Атлас · {region.title}</a>
        <a href={`#map/${t.id}`} className="back-link"><Network size={15} /> На карте созвездий</a>
      </div>

      {/* Biome-tinted editorial hero */}
      <header
        className="lesson-banner"
        style={{
          ['--lb-bg' as string]: region.palette.bg,
          ['--lb-accent' as string]: region.palette.accent,
          ['--lb-ink' as string]: region.palette.ink
        }}
      >
        <div className="lesson-banner-top">
          <div className="stack" style={{ gap: 6 }}>
            <span className="pill-soft" style={{ background: 'rgba(255,255,255,0.75)', color: region.palette.accent }}>
              {region.title} · № {t.numbers.join(', ')} ОГЭ
            </span>
            <h1>{t.title}</h1>
          </div>
          <RegionBadgeArt biome={region.biome} color={region.palette.accent} size={64} />
        </div>

        {(t.prereq.length > 0 || nextTopics.length > 0) && (
          <div className="stack" style={{ gap: 8 }}>
            {t.prereq.length > 0 && (
              <div className="lesson-path-strip">
                <span className="lesson-path-label">Опирается на:</span>
                {t.prereq.map(k => <a key={k} className="topic-chip" href={`#lesson/${k}`}>{find(k).title}</a>)}
              </div>
            )}
            {nextTopics.length > 0 && (
              <div className="lesson-path-strip">
                <span className="lesson-path-label">Открывает дальше:</span>
                {nextTopics.map(k => <a key={k.id} className="topic-chip" href={`#lesson/${k.id}`}>{k.title}</a>)}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Intuition + Formula Showcase */}
      <section className="lesson-intuition">
        <div className="lesson-ori-note">
          {game.mode !== 'focus' && (
            <Ori body={game.pet.body} mood="curious" size={76} />
          )}
          <div className="stack" style={{ gap: 6 }}>
            <h2 style={{ margin: 0 }}>Как это устроено</h2>
            <p>{t.intuition}</p>
          </div>
        </div>

        <div className="formula-stage">
          <small style={{ textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: 700 }}>Главное соотношение</small>
          <div className="formula katex-scroll" style={{ padding: '6px 0' }}>
            <MathTex tex={formulaToLatex(t.formula)} display />
          </div>
          <p style={{ margin: 0, color: 'var(--muted)', maxWidth: '60ch', marginInline: 'auto' }}><MathText text={t.math} /></p>
          {t.id === 'ohm' && <FormulaCheck formula={t.formula} />}
        </div>
      </section>

      {/* Inviting Interactive Experiment */}
      {hasConceptLab(t.id)?<ConceptLab key={t.id} id={t.id}/>:['reaction','text','psychrometer'].includes(t.id)?<p className="pill-note">Эта тема разбирается в примерах ниже. Отдельной интерактивной установки для неё пока нет.</p>:<details className="lesson-lab-shell" onToggle={e => { if (e.currentTarget.open) set('Опыт') }}>
        <summary>
          <span className="lesson-lab-summary-left">
            <span className="lesson-lab-icon"><FlaskConical size={20} /></span>
            <span>Провести опыт</span>
          </span>
          <span className="pill-soft">Интерактивная модель</span>
        </summary>
        <Lab id={t.lab} embedded onSelect={id => go('lab/' + id)} onRecord={(id, text) => {
          save({ notes: [{ at: Date.now(), id, text }, ...get().notes] })
          emitGame({ id: `lab-note:${id}:${Math.floor(Date.now() / 60000)}`, type: 'experiment_completed', topicId: id })
        }} />
      </details>}

      {/* Interactive Quick Check */}
      <LessonQuickCheck key={t.id} topic={t} />

      {/* Worked Examples */}
      <section className="stack" style={{ gap: 14 }}>
        <h2 style={{ margin: 0 }}>Разберём на примерах</h2>
        <div className="example-list">
          {t.example.split('\n\n').map((ex, i) => (
            <div key={i} className="example-block">
              <span className="example-num">Пример {i + 1} · {ex.split('\n')[0]}</span>
              <p><MathText text={ex.split('\n').slice(1).join('\n')} /></p>
            </div>
          ))}
        </div>
        <p className="pill-note">Попробуй мысленно объяснить своими словами, почему здесь работает именно этот закон.</p>
      </section>

      {/* Asymmetrical OGE & Space Engineering Split */}
      <section className="lesson-duo">
        <div className="lesson-exam-box">
          <h3 style={{ margin: 0 }}>На ОГЭ · № {t.numbers.join(', ')}</h3>
          <p style={{ margin: 0 }}>{t.exam}</p>
          <p className="trap-note"><AlertTriangle size={15} style={{ marginRight: 6 }} />{t.trap}</p>
        </div>

        <aside className="lesson-cosmos-box">
          <h3><Rocket size={17} /> В космосе и инженерии</h3>
          <p>{t.deep}</p>
        </aside>
      </section>

      {/* Primary Lesson Actions */}
      <div className="flex" style={{ paddingTop: 6 }}>
        <button className="primary big-cta" onClick={begin}>Решить самостоятельно <ArrowRight size={18} /></button>
        <button onClick={() => issue(t.id, 1, 'fact')}>Проверить память</button>
      </div>
    </div>
  )
}

export function Solve() {
  const state = useData(), d = state.draft, s = state.session
  const game = getGame()
  const [message, setMessage] = useState('')
  if (!d) return <div className="cozy-card"><a href="#practice">Выбрать задание →</a></div>
  const { id, seed, kind, level, checked: c } = d, t = find(id), fact = kind === 'fact', inSession = kind === 'session' || kind === 'diagnostic'
  const q = question(id, seed, level)
  const branch=d.hintBranch||suggestBranch([...state.log].reverse().find(x=>x.id===id&&!x.ok)?.error)
  const trail=d.hintTrail||q.hints.slice(0,d.hints)
  const totalSteps = inSession && s ? sessionLimit('physics', s.minutes, s.diagnostic) : 0
  const update = (patch: Partial<Draft>) => save({ draft: { ...get().draft!, ...patch } })

  function mark(ok: boolean, error?: Entry['error'], skipped = false) {
    flush()
    const draft = get().draft!
    const prevLogs = get().log.filter(x => x.id === id)
    const wasOpenError = unresolved(get().log).some(x => x.id === id)
    const hadPrevOk = prevLogs.some(x => x.ok && Date.now() - x.at >= 2 * 86400000)
    const prevSkill = skills(topics, get().log)[id]

    const e: Entry = { at: Date.now(), id, seed, task: fact ? id + '-fact-' + seed % 5 : q.id, template: fact ? 'fact' : q.template, kind, ok, hints: draft.hints, confidence: draft.confidence, seconds: draft.seconds, difficulty: level, n: q.number, error, method: draft.method,
      ...(!fact && !ok ? { skipped, review: { prompt: q.text, response: skipped ? '' : draft.value.slice(0, 1200), expected: [q.answer, q.unit].filter(x => x !== '').join(' '), steps: q.steps } } : {}) }
    save({ draft: { ...draft, checked: e }, log: [...get().log, e] })

    const nextSkill = skills(topics, get().log)[id]
    if (ok) {
      playCorrect()
      if (!draft.hints) {
        emitGame({ id: `sol:${e.at}`, type: 'independent_solution', topicId: id, difficulty: level, template: e.template, at: e.at })
        if (!fact && wasOpenError && !unresolved(get().log).some(x => x.id === id)) emitGame({ id: `repair:${id}:${e.at}`, type: 'misconception_resolved', topicId: id, at: e.at })
        if (hadPrevOk) emitGame({ id: `retain:${id}:${calendar(e.at)}`, type: 'knowledge_retained', topicId: id, at: e.at })
      } else {
        emitGame({ id: `asst:${e.at}`, type: 'assisted_solution', topicId: id, difficulty: level, at: e.at })
      }
      if (!prevSkill?.mastered && nextSkill?.mastered) {
        emitGame({ id: `master:${id}`, type: 'skill_mastered', topicId: id, at: e.at })
      }
    } else {
      playGentle()
    }
  }

  const cards = [
    ['Вспомни формулу или соотношение', t.formula],
    ['Объясни явление своими словами', t.intuition],
    ['Вспомни единицу или обозначение', t.unit || t.math],
    ['Назови ловушку и способ проверки', t.trap],
    ['Как действовать на экзамене?', t.exam]
  ]
  const card = cards[seed % cards.length]
  const next = () => {
    setMessage('')
    if (inSession) advance()
    else if (fact) go('review')
    else issue(id, c?.ok && !c.hints ? Math.min(level + 1, 3) : level, kind)
  }

  const oriLine = c
    ? c.ok
      ? c.hints ? ORI_LINES.solvedHint[seed % ORI_LINES.solvedHint.length] : ORI_LINES.solvedSolo[seed % ORI_LINES.solvedSolo.length]
      : ORI_LINES.errorSupport[seed % ORI_LINES.errorSupport.length]
    : ''

  return (
    <div className="solve-focus stack narrow" key={seed}>
      <div className="solve-topbar row">
        <a href={inSession ? '#today' : '#practice'} className="back-link"><ArrowLeft size={16} /> Выйти с сохранением</a>
        {inSession && s ? (
          <div className="solve-prog">
            <span>{s.diagnostic ? 'Диагностика' : 'Занятие'} · {s.count + 1} из {totalSteps}</span>
            <div className="mini-bar" style={{ width: 96 }}><i style={{ width: `${Math.min(100, ((s.count + (c ? 1 : 0)) / Math.max(1, totalSteps)) * 100)}%` }} /></div>
          </div>
        ) : <span className="muted">{t.section}</span>}
      </div>

      <section className="cozy-card stack solve-card">
        <div className="row">
          <span className="pill-soft">{fact ? 'По памяти' : kind === 'diagnostic' ? 'Без подсказок' : t.title}</span>
          {!fact && <small>Навык к № {q.number} ОГЭ · уровень {level}</small>}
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
                    <button onClick={() => mark(false, 'Формула')}>Нужно повторить</button>
                    <button className="primary" onClick={() => mark(true)}>Вспомнила</button>
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <>
            <p className="solve-prompt"><MathText text={q.text} /></p>
            {q.illustration && <div className="solveArt" dangerouslySetInnerHTML={{ __html: q.illustration }} />}
            <form className="stack" onSubmit={e => {
              e.preventDefault(); if (c) return
              try {
                const r = check(d.value, q); setMessage(r.reason || ''); mark(r.ok, r.error)
              } catch (e) { setMessage((e as Error).message) }
            }}>
              <label>Ответ{q.unit && ', ' + q.unit}<input aria-label="Ответ" value={d.value} maxLength={150} readOnly={!!c} required placeholder="Число или выражение" onChange={e => { setMessage(''); update({ value: e.target.value }) }} /></label>
              {message && <span role="alert">{message}</span>}
              {!c && (
                <>
                  <div className="flex">
                    <small>Уверенность:</small>
                    {['Низкая', 'Средняя', 'Высокая'].map((v, i) => (
                      <button type="button" key={v} aria-pressed={i + 1 === d.confidence} onClick={() => update({ confidence: i + 1 })}>{v}</button>
                    ))}
                  </div>
                  {kind!=='diagnostic'&&<label>Что подсказать?<select value={branch} onChange={e=>update({hintBranch:e.target.value as HintBranch})}>{Object.entries(branchLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>}
                  <div className="flex">
                    <button className="primary">Проверить</button>
                    {kind !== 'diagnostic' && d.hints < 7 && (
                      <button type="button" onClick={() => { update({ hints: d.hints + 1,hintTrail:[...trail,branchHint(q,branch,d.hints+1)] }); playTap() }}><Lightbulb size={18} />Подсказка {d.hints + 1}/7</button>
                    )}
                    <button type="button" onClick={() => mark(false, 'Неясно', true)}>Не знаю</button>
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
              <h2 className={c.ok ? 'ok' : 'accent'} style={{ margin: 0 }}>{c.ok ? (c.hints ? 'Верно с поддержкой' : 'Верно!') : (fact ? 'Вернёмся к карточке' : 'Разберём решение')}</h2>
              {game.mode !== 'focus' && <p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>{game.pet.name}: {oriLine}</p>}
            </div>
            {game.mode !== 'focus' && <Ori body={game.pet.body} hat={game.pet.hat} neck={game.pet.neck} prop={game.pet.prop} mood={c.ok ? 'happy' : 'support'} size={76} />}
          </div>

          {!fact && (
            <>
              <div className="formula-card">{Number(q.answer.toPrecision(10)).toLocaleString('ru', { maximumSignificantDigits: 10 })} {q.unit}</div>
              {!c.ok && (
                <>
                  <label>Что помешало?<select value={c.error} onChange={e => {
                    const checked = { ...c, error: e.target.value as Entry['error'] }
                    save({ draft: { ...d, checked }, log: state.log.map(x => x.at === c.at ? checked : x) })
                  }}>{Object.keys(errors).map(k => <option key={k}>{k}</option>)}</select></label>
                  <p style={{ margin: 0 }}>{errors[c.error || 'Неясно']}</p>
                </>
              )}
              <ol className="solve-steps">{q.steps.map((v, i) => <li key={i}><MathText text={v} /></li>)}</ol>
              <small>{q.source} · {q.criteria}</small>
            </>
          )}
          <div className="flex">
            <button className="primary" onClick={next}>{inSession ? 'Дальше' : fact ? 'К повторению' : 'Новая задача'} <ArrowRight size={18} /></button>
            {!inSession && <a className="btn" href={'#lesson/' + id}>К теории</a>}
          </div>
        </section>
      )}
    </div>
  )
}

export function Summary() {
  const { session: s, log } = useData()
  const game = getGame()
  if (!s) return <a href="#today">На главную</a>
  const entries = log.slice(s.base).filter(e => e.kind === 'session' || e.kind === 'diagnostic').slice(0, s.count)
  const solo = entries.filter(e => e.ok && !e.hints).length
  return (
    <section className="narrow stack">
      <div className="cozy-card summary-hero">
        {game.mode !== 'focus' && <Ori body={game.pet.body} hat={game.pet.hat} neck={game.pet.neck} prop={game.pet.prop} mood="happy" size={102} />}
        <div>
          <h1 style={{ margin: '0 0 6px' }}>{s.diagnostic ? 'Диагностика завершена' : 'Итоги занятия'}</h1>
          <p style={{ margin: 0 }}>Самостоятельно решено <strong>{solo} из {entries.length}</strong>. Маршрут мягко обновлён по твоим ответам.</p>
        </div>
      </div>
      <div className="cozy-card list">
        {entries.map(e => (
          <a key={e.at} href={'#lesson/' + e.id}>
            <div>{find(e.id).title}<sub>{!e.ok ? 'Вернуться к разбору' : e.hints ? 'Решено с помощью' : 'Самостоятельно'}</sub></div>
            <ChevronRight />
          </a>
        ))}
      </div>
      <div className="flex">
        <a href="#stats" className="btn primary">Мой прогресс</a>
        <a href="#today" className="btn">На мою планету</a>
        <a href="#theory" className="btn">Атлас миров</a>
      </div>
    </section>
  )
}

const labels = { theory: 'Атлас миров физики', practice: 'Практика', formulas: 'Справочник формул', route: 'Маршрут по мирам' }

export function Browse({ page }: { page: keyof typeof labels }) {
  const state = useData(), [search, set] = useState(''), [section, pick] = useState(''), [level, choose] = useState(0)
  const [ogeNum, setOge] = useState(0)
  const [atlasView, setAtlasView] = useState<'atlas' | 'catalog'>('atlas')
  const plan = rank(topics, state, spec)
  const isJourney = page === 'theory' || page === 'route'
  const practice = page === 'practice'
  const recommendedRegion = REGIONS.find(r => r.topicIds.includes(plan[0]?.topic.id))?.id

  // Instant search or section filter automatically shows catalog results
  const showAtlas = isJourney && atlasView === 'atlas' && !search.trim() && !section

  const items = (page === 'route' ? plan : [...plan].sort((a, b) => a.i - b.i)).filter(({ topic: t }) =>
    (!section || t.section === section) &&
    (!ogeNum || t.numbers.includes(ogeNum)) &&
    [t.title, t.formula, t.section, ...t.numbers.map(n => '№' + n)].join(' ').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="stack">
      {practice ? <PracticeTabs active="practice" /> : <LearnTabs active={page} />}

      <div className="atlas-header">
        <div>
          <span className="page-eyebrow">
            {isJourney ? '10 миров · 80 тем физики' : practice ? 'Закрепление и задачи' : 'Все законы под рукой'}
          </span>
          <h1 style={{ margin: 0 }}>{labels[page]}</h1>
        </div>
        {isJourney && (
          <div className="view-switch" role="group" aria-label="Режим учебника">
            <button type="button" aria-pressed={showAtlas} onClick={() => { setAtlasView('atlas'); set(''); pick('') }}>
              <Compass size={14} /> Атлас миров
            </button>
            <button type="button" aria-pressed={!showAtlas} onClick={() => setAtlasView('catalog')}>
              <Layers size={14} /> Каталог 80 тем
            </button>
          </div>
        )}
      </div>

      {/* Fast universal search on Textbook & Route — typing jumps straight to matching topics */}
      {isJourney && (
        <div className="atlas-search-bar">
          <div className="atlas-search-input">
            <Search size={17} />
            <input
              placeholder="Быстрый поиск по всем 80 темам, формуле или № ОГЭ..."
              aria-label="Поиск"
              value={search}
              onChange={e => set(e.target.value)}
            />
          </div>
          <select aria-label="Раздел" value={section} onChange={e => pick(e.target.value)} style={{ borderRadius: 999, minHeight: 44, paddingInline: 14 }}>
            <option value="">Все разделы</option>
            {[...new Set(topics.map(t => t.section))].map(v => <option key={v}>{v}</option>)}
          </select>
        </div>
      )}

      {page === 'route' && (
        <section className="cozy-card row" style={{ gap: 16 }}>
          <div className="stack" style={{ gap: 4 }}>
            <h2 style={{ margin: 0, fontSize: 19 }}>Занятие в твоём темпе</h2>
            <small>Все миры и темы открыты свободно — начни с шага дня или выбери любой мир ниже.</small>
          </div>
          <div className="flex">
            {[5, 10, 15, 30, 45].map(m => <button key={m} onClick={() => start(false, m)}>{m} мин</button>)}
            <button className="primary" onClick={() => start(false)}>Начать · {state.profile.duration} мин</button>
          </div>
        </section>
      )}

      {showAtlas ? (
        <WorldMap recommendedRegionId={recommendedRegion} />
      ) : (
        <>
          {practice && (
            <>
              <div className="practice-banner">
                <div>
                  <strong>Нужны задания в реальном формате ОГЭ?</strong>
                  <small>Открой упражнения по №1–22. Для проверки готовности есть отдельные незнакомые контрольные работы.</small>
                </div>
                <div className="flex">
                  <a className="btn primary" href="#exam/bank">Задания № 1–22</a>
                  <a className="btn" href="#exam">Учебные варианты и контроль</a>
                </div>
              </div>
              <div className="flex">
                <button className="primary" onClick={() => start(true)}>Диагностика</button>
                <a className="btn" href="#missions">Игровые миссии →</a>
                {state.draft && !state.draft.checked && <a className="btn" href="#solve">Вернуться к задаче</a>}
              </div>
            </>
          )}

          {!isJourney && (
            <div className="filter-bar flex">
              <input placeholder="Тема, формула, №" aria-label="Поиск" value={search} onChange={e => set(e.target.value)} />
              <select aria-label="Раздел" value={section} onChange={e => pick(e.target.value)}>
                <option value="">Все разделы</option>
                {[...new Set(topics.map(t => t.section))].map(v => <option key={v}>{v}</option>)}
              </select>
              {practice && (
                <>
                  <select aria-label="Номер ОГЭ" value={ogeNum} onChange={e => setOge(+e.target.value)}>
                    <option value={0}>Все № ОГЭ</option>
                    {Array.from({ length: 22 }, (_, i) => i + 1).map(n => <option key={n} value={n}>№ {n}</option>)}
                  </select>
                  <select aria-label="Сложность" value={level} onChange={e => choose(+e.target.value)}>
                    {['По уровню', 'Базовая', 'Средняя', 'Сложная'].map((v, i) => <option key={v} value={i}>{v}</option>)}
                  </select>
                </>
              )}
            </div>
          )}

          {!!bank.length && practice && (
            <details className="cozy-card">
              <summary>Добавленные задания ({bank.length})</summary>
              <div className="flex" style={{ marginTop: 10 }}>
                {bank.map(q => (
                  <button key={q.id} onClick={() => {
                    issue(q.topic, q.difficulty)
                    const pool = bank.filter(k => k.topic === q.topic && k.difficulty === q.difficulty)
                    save({ draft: { ...get().draft!, seed: 2 * pool.indexOf(q) + 1 } })
                  }}>{q.id}</button>
                ))}
              </div>
            </details>
          )}

          {!items.length ? (
            <p className="muted">Ничего не нашлось — проверь запрос или выбери другой раздел.</p>
          ) : page === 'formulas' ? (
            <div className="br-formula-grid">
              {items.map(({ topic: t }) => (
                <a key={t.id} href={'#lesson/' + t.id} className="br-formula-tile">
                  <div className="br-formula-tile-head">
                    <strong>{t.title}</strong>
                    <span className="br-badge is-purple" style={{ padding: '2px 7px', fontSize: 10 }}>№ {t.numbers[0]}</span>
                  </div>
                  <div className="br-formula-tile-tex">
                    <MathTex tex={formulaToLatex(t.formula)} display />
                  </div>
                  <small className="muted">{t.section}</small>
                </a>
              ))}
            </div>
          ) : (
            <div className="br-topic-grid">
              {items.map(({ topic: t, s, reason, level: recommended }, i) => {
                const body = (
                  <>
                    <span className="br-topic-num">{s.mastered ? <Check size={16} /> : page === 'route' ? i + 1 : <BookOpen size={15} />}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ display: 'block', fontSize: 14, lineHeight: 1.3 }}>{t.title}</strong>
                      <small className="muted">{t.section} · № {t.numbers.join(', ')} · {page === 'route' ? reason : s.count ? (s.mastered ? 'Освоено' : s.due ? 'Пора повторить' : 'В работе') : 'Новая тема'}</small>
                    </div>
                    <ChevronRight size={17} color="var(--muted)" />
                  </>
                )
                return practice
                  ? <button key={t.id} type="button" className={`br-topic-card ${s.mastered ? 'is-mastered' : ''}`} onClick={() => issue(t.id, level || recommended)}>{body}</button>
                  : <a key={t.id} href={'#lesson/' + t.id} className={`br-topic-card ${s.mastered ? 'is-mastered' : ''}`}>{body}</a>
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export function Review({ page }: { page: string }) {
  const state = useData(), { log } = state, repair = page === 'errors'
  const open = unresolved(log), facts = skills(topics, log, Date.now(), true), tasks = skills(topics, log)
  const order = topics.filter(t => tasks[t.id].count || facts[t.id].count).sort((a, b) => tasks[a.id].next - tasks[b.id].next)
  return (
    <div className="stack">
      <PracticeTabs active={repair ? 'errors' : 'review'} />
      <div>
        <span className="page-eyebrow">{repair ? 'Учимся на ошибках' : 'Интервальное повторение'}</span>
        <h1 style={{ margin: 0 }}>{repair ? 'Мои ошибки' : 'Повторение'}</h1>
      </div>
      {repair ? (
        <>
          {!open.length && <div className="cozy-card"><p style={{ margin: 0 }}>Сейчас нет неразобранных ошибок. После самостоятельного решения новой задачи тема уйдёт из этого списка.</p></div>}
          {open.map(e => {
            const key = e.error || 'Неясно', id = ({ Единицы: 'units', Алгебра: 'algebra', График: 'graph', Эксперимент: 'scale' } as Record<string, string>)[key] || e.id
            return (
              <section key={e.id} className="cozy-card stack">
                <h2 style={{ margin: 0 }}>{find(e.id).title} · {key}</h2>
                <p style={{ margin: 0 }}>{errors[key]}</p>
                <p className="muted" style={{ margin: 0 }}>Таких ошибок по теме · {log.filter(x => x.id === e.id && x.error === key).length}</p>
                <details><summary>Исходный разбор</summary><p>{question(e.id, e.seed, e.difficulty).text}</p><p>{question(e.id, e.seed, e.difficulty).steps.join(' ')}</p></details>
                <div className="flex">
                  <a className="btn" href={'#lesson/' + e.id}>Теория</a>
                  <button onClick={() => issue(id, 1, key === 'Формула' ? 'fact' : 'repair')}>Микротренировка</button>
                  <button className="primary" onClick={() => issue(e.id, e.difficulty, 'repair')}>Проверить снова</button>
                </div>
              </section>
            )
          })}
        </>
      ) : (
        <>
          <p className="muted" style={{ margin: 0 }}>Сначала попробуй вспомнить правило, а затем проверь себя в новых условиях.</p>
          {!order.length && <div className="cozy-card"><a href="#practice">Реши первую задачу, чтобы получить план повторения →</a></div>}
          {order.map(t => (
            <div className="cozy-card row" key={t.id}>
              <div>
                <b>{t.title}</b>
                <sub>Карточка · {facts[t.id].due || !facts[t.id].count ? 'сегодня' : calendar(facts[t.id].next)}<br />Задача · {tasks[t.id].due || !tasks[t.id].count ? 'сегодня' : calendar(tasks[t.id].next)}</sub>
              </div>
              <div className="flex">
                <button onClick={() => issue(t.id, 1, 'fact')}>Карточка</button>
                <button className="primary" onClick={() => issue(t.id, tasks[t.id].p > .55 ? 2 : 1)}>Новая задача</button>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  )
}

export function MapPage({ id }: { id: string }) {
  const state = useData(), t = find(id || 'ohm'), model = skills(topics, state.log)
  const children = topics.filter(k => k.prereq.includes(t.id))
  const nodes = [...t.prereq.map(find), t, ...children]
  const rows = [t.prereq.map(find), [t], children]
  const height = Math.max(320, ...rows.map(r => r.length * 78))
  return (
    <div className="stack">
      <LearnTabs active="map" />
      <div className="row page-head">
        <div>
          <span className="page-eyebrow">Граф зависимостей знаний</span>
          <h1>Карта созвездий</h1>
        </div>
        <select aria-label="Центр карты" value={t.id} onChange={e => go('map/' + e.target.value)} style={{ borderRadius: 999 }}>
          {topics.map(v => <option key={v.id} value={v.id}>{v.section} · {v.title}</option>)}
        </select>
      </div>

      <div className="constellation-sky">
        <div className="smallMap">
          {rows.map((row, i) => row.length > 0 && (
            <div key={i} className="stack">
              <small className="muted">{['Сначала пригодятся', 'Выбранная звезда', 'Открывает дальше'][i]}</small>
              <div className="flex">
                {row.map(n => (
                  <a
                    className={`star-node ${model[n.id].mastered ? 'is-mastered' : i === 1 ? 'is-focus' : ''}`}
                    style={{ width: 'auto', height: 'auto', padding: '9px 14px' }}
                    key={n.id}
                    href={'#map/' + n.id}
                  >
                    {n.title}
                  </a>
                ))}
              </div>
              {i < 2 && rows[i + 1].length > 0 && <span style={{ opacity: 0.6 }}>↓</span>}
            </div>
          ))}
        </div>
        <div className="bigMap">
          <p className="muted" style={{ marginBottom: 14 }}>От базовых звёзд слева к новым открытиям справа. Мятные звёзды — уже освоенные навыки.</p>
          <svg width="100%" viewBox={'0 0 600 ' + height} style={{ minWidth: 540 }}>
            {/* Ambient background starlight specks */}
            {[[42, 34], [188, 28], [412, 40], [546, 26], [84, height - 32], [492, height - 28], [304, 22]].map(([sx, sy], idx) => (
              <circle key={idx} cx={sx} cy={sy} r={idx % 2 ? 1.8 : 1.2} fill="#FFF6D4" opacity="0.55" />
            ))}
            {rows.map((row, i) => row.map((node, j) => (
              <path
                key={node.id}
                d={'M300 ' + height / 2 + ' L' + (100 + i * 200) + ' ' + (height * (j + .5) / row.length)}
                stroke={model[node.id].mastered ? '#7AE6BA' : '#C5B6FA'}
                opacity=".55"
                strokeWidth="2.2"
                strokeDasharray="5 7"
              />
            )))}
            {rows.map((row, i) => row.map((node, j) => (
              <foreignObject key={node.id} x={10 + i * 200} y={height * (j + .5) / row.length - 32} width={180} height={64}>
                <a href={'#map/' + node.id} className={`star-node ${model[node.id].mastered ? 'is-mastered' : i === 1 ? 'is-focus' : ''}`}>
                  {node.title}
                </a>
              </foreignObject>
            )))}
          </svg>
        </div>
      </div>

      <section className="cozy-card stack">
        <div className="row"><h2 style={{ margin: 0 }}>{t.title}</h2><a className="btn primary" href={'#lesson/' + t.id}>Открыть урок →</a></div>
        <p style={{ margin: 0 }}>{t.intuition}</p>
        <small>Попыток · {model[t.id].count} · Самостоятельных решений · {model[t.id].independent}</small>
        <div className="flex">{nodes.filter(n => n !== t).map(n => <a key={n.id} className="topic-chip" href={'#map/' + n.id}>{n.title}</a>)}</div>
      </section>
    </div>
  )
}
