import { useMemo, useState } from 'react'
import { ArrowRight, ArrowLeft, Check, X as XIcon, Lightbulb, Minus, Plus, Sparkles, RotateCcw } from 'lucide-react'
import { type Model, type Control } from './physics'
import { Diagram, fmt } from './LabDrawing'
import { observations } from './observations'
import { stories } from './labStories'
import { Chart, snap } from './Lab'
import './labguide.css'
import { Math as MathTex } from './core/MathText'
import { formulaToLatex } from './core/katex'

const STEPS = ['Загадка', 'Потрогай', 'Закономерность', 'Проверь себя']
const kinds = ['Последовательно', 'Параллельно']

const cleanName = (c: Control) => c[0].split(',')[0].trim()
const unitOf = (c: Control) => (c[0].includes(', ') ? c[0].split(', ').slice(1).join(', ') : '')
const isSelect = (l: Model, i: number) => l.id === 'network' && i > 3
const ratioText = (k: number) => {
  if (Math.abs(k - 1) < 0.02) return 'не изменилась'
  const r = k > 1 ? k : 1 / k
  const rr = Math.abs(r - Math.round(r)) < 0.04 ? String(Math.round(r)) : r.toFixed(2).replace('.', ',')
  return (k > 1 ? 'выросла в ' : 'уменьшилась в ') + rr + ' раза'
}
function resultText(l: Model, y: number) {
  if (!Number.isFinite(y)) return l.id === 'lens' ? 'лучи параллельны' : 'полное внутреннее отражение'
  const [sym, unit] = l.axis.split(', ')
  return `${sym} = ${fmt(y)}${unit ? ' ' + unit : ''}`
}

const OPTIONS = [
  ['quarter', 'уменьшится ровно в 4 раза'],
  ['half', 'уменьшится ровно в 2 раза'],
  ['down', 'уменьшится, но не в 2 и не в 4 раза'],
  ['same', 'не изменится'],
  ['lt2', 'вырастет, но меньше чем в 2 раза'],
  ['eq2', 'вырастет ровно в 2 раза'],
  ['mid', 'вырастет больше чем в 2 раза, но не в 4'],
  ['eq4', 'вырастет ровно в 4 раза'],
  ['gt4', 'вырастет больше чем в 4 раза'],
] as const
function classify(r: number): string {
  if (r < 0) return 'neg'
  if (Math.abs(r - 0.25) < 0.01) return 'quarter'
  if (Math.abs(r - 0.5) < 0.02) return 'half'
  if (r < 0.98) return 'down'
  if (r < 1.02) return 'same'
  if (r < 1.96) return 'lt2'
  if (r < 2.04) return 'eq2'
  if (r < 3.9) return 'mid'
  if (r < 4.1) return 'eq4'
  return 'gt4'
}

/** Подбор базовой точки x0 так, чтобы и x0, и 2·x0 лежали на сетке ползунка. */
function findBase(l: Model, fi: number, others: number[]) {
  const c = l.controls[fi]
  const [, min, max, init, step] = c
  const n = Math.round((max - min) / step)
  let best: { x0: number; x2: number } | null = null
  for (let i = 0; i <= n; i++) {
    const x0 = snap(min + i * step, c)
    const x2 = 2 * x0
    if (x0 <= 0 || x2 > max + 1e-9) continue
    if (Math.abs(snap(x2, c) - x2) > 1e-6) continue
    const va = others.slice(); va[fi] = x0
    const vb = others.slice(); vb[fi] = x2
    const ya = l.calc(...va), yb = l.calc(...vb)
    if (!Number.isFinite(ya) || !Number.isFinite(yb) || Math.abs(ya) < 1e-9) continue
    if (!best || Math.abs(x0 - init) < Math.abs(best.x0 - init)) best = { x0, x2 }
  }
  return best
}

/** Тип зависимости по сетке ручки при остальных значениях по умолчанию. */
function pattern(l: Model, fi: number, others: number[]): { kind: string; text: string } {
  const c = l.controls[fi]
  const [, min, max, , step] = c
  const n = Math.round((max - min) / step)
  const pts: [number, number][] = []
  for (let i = 0; i <= n; i++) {
    const x = snap(min + i * step, c)
    const v = others.slice(); v[fi] = x
    const y = l.calc(...v)
    if (Number.isFinite(y) && x > 0) pts.push([x, y])
  }
  const flat = (f: (x: number, y: number) => number) => {
    const a = pts.map(([x, y]) => f(x, y)).filter(Number.isFinite)
    if (a.length < 3) return false
    const m = a.reduce((s, z) => s + z, 0) / a.length
    return Math.abs(m) > 1e-9 && a.every(z => Math.abs(z - m) <= 0.02 * Math.abs(m))
  }
  const X = `«${cleanName(c)}»`, Y = `«${l.axis.split(',')[0]}»`
  if (pts.length < 3) return { kind: 'other', text: `Подвигай ручку и смотри на график: так видно, как ${Y} зависит от ${X}.` }
  if (flat((x, y) => y / x)) return { kind: 'prop', text: `Прямая пропорциональность: ${X} растёт в 2 раза — ${Y} тоже в 2 раза. На графике — прямая линия, выходящая из нуля.` }
  if (flat((x, y) => y * x)) return { kind: 'inv', text: `Обратная пропорциональность: ${X} растёт в 2 раза — ${Y} уменьшается в 2 раза. На графике — плавная кривая вниз.` }
  if (flat((x, y) => y / (x * x))) return { kind: 'sq', text: `Зависимость от квадрата: ${X} вдвое больше — ${Y} вчетверо больше. График — парабола, быстро растущая вверх.` }
  if (flat((x, y) => y / Math.sqrt(x))) return { kind: 'sqrt', text: `Корень: ${X} вчетверо больше — ${Y} только вдвое больше. Рост всё время замедляется.` }
  const [x1, y1] = pts[0], [x2, y2] = pts[pts.length - 1]
  const slope = (y2 - y1) / (x2 - x1)
  if (pts.every(([x, y]) => Math.abs(y - (y1 + slope * (x - x1))) <= 0.02 * (Math.abs(y2 - y1) + 1e-9)))
    return { kind: 'lin', text: `Линейная зависимость: ${X} растёт на одно и то же — ${Y} ${slope >= 0 ? 'растёт' : 'падает'} на одно и то же. График — прямая, но не обязательно из нуля.` }
  return { kind: 'other', text: `Здесь зависимость сложнее простых «в 2 раза — в 2 раза». Поводи ручкой и посмотри на форму графика: именно она рассказывает закономерность.` }
}

// Простой детерминированный генератор для вопросов «проверь себя»
function rng(seed: number) {
  let s = seed * 2654435761 % 4294967296
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296)
}
function makeQuestion(l: Model, seed: number) {
  const rand = rng(seed + l.id.length * 977)
  for (let t = 0; t < 80; t++) {
    const vals = l.controls.map((c, i) => {
      const [, min, max, , step] = c
      if (isSelect(l, i)) return Math.round(rand())
      const n = Math.round((max - min) / step)
      return snap(min + Math.round(rand() * n) * step, c)
    })
    const y = l.calc(...vals)
    if (Number.isFinite(y) && Math.abs(y) > 1e-3 && Math.abs(y) < 1e5 && vals.every((x, i) => i === 0 || isSelect(l, i) || x !== 0)) return { vals, y }
  }
  return null
}

export function LabGuide({ lab, onRecord, onNext }: { lab: Model; onRecord: (id: string, note: string) => void; onNext?: () => void }) {
  const story = stories[lab.id]
  const init = useMemo(() => { const a = lab.controls.map(c => c[3]); if (lab.id === 'ohm') a.push(12); return a }, [lab])
  const [v, setV] = useState(init)
  const [step, setStep] = useState(0)
  const [touched, setTouched] = useState(false)
  const [pick, setPick] = useState<string | null>(null)
  const [seed, setSeed] = useState(1)
  const [answer, setAnswer] = useState('')
  const [verdict, setVerdict] = useState<null | 'ok' | 'bad'>(null)
  const [hint, setHint] = useState(false)
  const [done, setDone] = useState(false)

  const fi = story?.focus ?? 0
  const fc = lab.controls[fi]
  const base = useMemo(() => (story?.noPredict || lab.id === 'network' ? null : findBase(lab, fi, init)), [lab, fi, init, story])
  const baseY = base ? lab.calc(...init.map((x, i) => (i === fi ? base.x0 : x))) : NaN
  const ratio = base ? lab.calc(...init.map((x, i) => (i === fi ? base.x2 : x))) / baseY : NaN
  const rightKey = base ? classify(ratio) : ''
  const predictable = !!base && rightKey !== 'neg'
  const pat = useMemo(() => pattern(lab, fi, init), [lab, fi, init])
  const q = useMemo(() => makeQuestion(lab, seed), [lab, seed])

  const set = (i: number, n: number) => { setTouched(true); setV(p => p.map((z, j) => (i === j ? snap(n, lab.controls[i]) : z))) }
  const y = lab.calc(...v)

  const wasY = base ? lab.calc(...v.map((x, i) => (i === fi ? base.x0 : x))) : NaN
  const factorX = base ? v[fi] / base.x0 : NaN
  const factorY = base ? y / wasY : NaN
  const atX2 = !!base && Math.abs(v[fi] - base.x2) < 1e-9

  const canNext = step === 0 ? !predictable || !!pick : step === 1 ? (predictable ? atX2 || touched : touched) : true
  const pickedOk = pick === rightKey

  function check() {
    if (!q) return
    const a = parseFloat(answer.replace(',', '.'))
    if (!Number.isFinite(a)) return
    const ok = Math.abs(a - q.y) <= Math.max(0.03 * Math.abs(q.y), 0.011)
    setVerdict(ok ? 'ok' : 'bad')
    if (ok && !done) { setDone(true); onRecord(lab.id, `Пройден пошагово: ${lab.title}`) }
  }
  const again = () => { setSeed(s => s + 1); setAnswer(''); setVerdict(null); setHint(false) }

  const [axisSym] = lab.axis.split(', ')
  const Y = `«${story?.what ?? axisSym}»`
  const X = `«${cleanName(fc)}»`

  return (
    <div className="lg">
      <ol className="lg-steps" aria-label="Шаги опыта">
        {STEPS.map((s, i) => (
          <li key={s} className={i === step ? 'is-now' : i < step ? 'is-done' : ''}>
            <button type="button" onClick={() => i <= step && setStep(i)} disabled={i > step} aria-label={`Шаг ${i + 1}: ${s}`}>
              {i < step ? <Check size={14} /> : i + 1}
            </button>
            <span>{s}</span>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <section className="lg-card">
          <span className="lg-kicker">{lab.group}</span>
          <h2>{lab.title}</h2>
          <p className="lg-hook">{story?.hook ?? lab.experiment}</p>
          {story && (
            <div className="lg-analogy">
              <Lightbulb size={18} />
              <div>
                <strong>Представь так</strong>
                <p>{story.analogy}</p>
                <small>Где образ ломается: {story.limit}</small>
              </div>
            </div>
          )}
          {predictable ? (
            <>
              <h3 className="lg-q">Угадай заранее: если {X} увеличить в 2 раза, а всё остальное не трогать, что станет с {Y}?</h3>
              <div className="lg-options" role="radiogroup" aria-label="Прогноз">
                {OPTIONS.map(([k, t]) => (
                  <button key={k} type="button" role="radio" aria-checked={pick === k} className={pick === k ? 'is-picked' : ''} onClick={() => setPick(k)}>{t}</button>
                ))}
              </div>
              <p className="lg-note">Ошибаться нормально — мозг лучше запоминает, когда сначала пробуешь угадать. Проверим на следующем шаге.</p>
            </>
          ) : (
            <p className="lg-note">В этом опыте всё меняется волнами, поэтому не будем угадывать «во сколько раз». Просто покрути ручки и посмотри.</p>
          )}
        </section>
      )}

      {step === 1 && (
        <section className="lg-card">
          <h2>Потрогай сам</h2>
          <p className="lg-hook">{predictable ? <>Нажми «Поставить старт», потом «Увеличить в 2 раза» — и смотри, что случится с {Y}.</> : <>Двигай ручки внизу и смотри, как меняется {Y}.</>}</p>
          <div className="lg-stage">
            <Diagram l={lab} v={v} onInteract={fx => set(0, lab.controls[0][1] + fx * (lab.controls[0][2] - lab.controls[0][1]))} />
          </div>
          <div className="lg-now" aria-live="polite">
            <span>Сейчас</span>
            <strong>{resultText(lab, y)}</strong>
          </div>

          {predictable && base && (
            <div className="lg-duo">
              <button type="button" className={Math.abs(v[fi] - base.x0) < 1e-9 ? 'is-on' : ''} onClick={() => set(fi, base.x0)}>① Поставить старт: {fmt(base.x0)} {unitOf(fc)}</button>
              <button type="button" className="primary" onClick={() => set(fi, base.x2)}>② Увеличить в 2 раза: {fmt(base.x2)} {unitOf(fc)}</button>
            </div>
          )}

          {predictable && base && (
            <div className={`lg-compare ${atX2 ? 'is-final' : ''}`}>
              <div><small>Старт</small><b>{fmt(base.x0)} {unitOf(fc)}</b><span>{resultText(lab, wasY)}</span></div>
              <ArrowRight size={18} />
              <div><small>Сейчас</small><b>{fmt(v[fi])} {unitOf(fc)}</b><span>{resultText(lab, y)}</span></div>
              <p className="lg-ratio">{X} {ratioText(factorX)} → {Y} {Number.isFinite(factorY) ? ratioText(factorY) : '—'}</p>
            </div>
          )}

          {predictable && atX2 && (
            <div className={`lg-verdict ${pickedOk ? 'ok' : 'miss'}`} role="status">
              {pickedOk ? <Check size={18} /> : <Sparkles size={18} />}
              <div>
                <strong>{pickedOk ? 'Угадано!' : 'Не угадано — и это отлично, теперь запомнится'}</strong>
                <p>Ты ответил(а): «{OPTIONS.find(o => o[0] === pick)?.[1]}». На самом деле {Y} {ratioText(ratio)}.</p>
              </div>
            </div>
          )}

          <div className="lg-controls">
            {lab.controls.map((c, i) => {
              const main = i === fi
              if (isSelect(lab, i)) return (
                <label key={c[0]} className="lg-control">{c[0]}
                  <select value={v[i]} onChange={e => set(i, +e.target.value)}>{kinds.map((k, j) => <option key={k} value={j}>{k}</option>)}</select>
                </label>
              )
              return (
                <div key={c[0]} className={`lg-control ${main ? 'is-main' : ''}`}>
                  <div className="lg-control-head"><span>{main && '★ '}{c[0]}</span><b>{fmt(v[i])}</b></div>
                  <div className="lg-slider">
                    <button type="button" aria-label={`Меньше: ${cleanName(c)}`} disabled={v[i] <= c[1]} onClick={() => set(i, v[i] - c[4])}><Minus size={18} /></button>
                    <input type="range" aria-label={c[0]} min={c[1]} max={c[2]} step={c[4]} value={v[i]} onChange={e => set(i, +e.target.value)} />
                    <button type="button" aria-label={`Больше: ${cleanName(c)}`} disabled={v[i] >= c[2]} onClick={() => set(i, v[i] + c[4])}><Plus size={18} /></button>
                  </div>
                </div>
              )
            })}
            <button type="button" className="lg-reset" onClick={() => { setV(init); setTouched(false) }}><RotateCcw size={14} /> Вернуть как было</button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="lg-card">
          <h2>Что мы выяснили</h2>
          <div className="lg-finding"><Sparkles size={20} /><p>{pat.text}</p></div>
          <div className="lg-chartbox">
            <small>График: по горизонтали — {X}, по вертикали — {Y}. Нажми или потяни по графику.</small>
            <Chart l={lab} v={v} set={set} />
          </div>
          <div className="lg-formula"><span>Формула</span><strong className="katex-scroll"><MathTex tex={formulaToLatex(lab.formula)} htmlOnly /></strong><small>{resultText(lab, y)} при текущих значениях</small></div>
          <details className="lg-more"><summary>Почему так? (подробнее)</summary><p>{observations[lab.id]}</p><small>{lab.limits}</small></details>
        </section>
      )}

      {step === 3 && (
        <section className="lg-card">
          <h2>Проверь себя</h2>
          {q ? (
            <>
              <p className="lg-hook">Вот такие значения. Чему будет равно {Y}?</p>
              <ul className="lg-given">
                {lab.controls.map((c, i) => <li key={c[0]}><span>{c[0].split(',')[0]}</span><b>{isSelect(lab, i) ? kinds[q.vals[i]] : `${fmt(q.vals[i])} ${unitOf(c)}`}</b></li>)}
              </ul>
              <div className="lg-answer">
                <label>Ответ{lab.axis.includes(', ') ? `, ${lab.axis.split(', ')[1]}` : ''}
                  <input inputMode="decimal" value={answer} onChange={e => { setAnswer(e.target.value); setVerdict(null) }} onKeyDown={e => e.key === 'Enter' && check()} placeholder="введи число" />
                </label>
                <button type="button" className="primary" onClick={check} disabled={!answer.trim()}>Проверить</button>
              </div>
              {!hint && verdict !== 'ok' && <button type="button" className="lg-link" onClick={() => setHint(true)}><Lightbulb size={14} /> Нужна подсказка</button>}
              {hint && <p className="lg-hintbox">Формула: <b><MathTex tex={formulaToLatex(lab.formula)} htmlOnly /></b>. Можешь вернуться на шаг 2 и поставить те же значения ручками — установка посчитает сама.</p>}
              {verdict === 'ok' && <div className="lg-verdict ok" role="status"><Check size={18} /><div><strong>Верно!</strong><p>{resultText(lab, q.y)}</p></div></div>}
              {verdict === 'bad' && <div className="lg-verdict miss" role="status"><XIcon size={18} /><div><strong>Пока не сходится</strong><p>Загляни в подсказку или проверь единицы измерения. Попробуй ещё раз — ничего не потеряно.</p></div></div>}
              <div className="lg-actions-end">
                <button type="button" onClick={again}>Другие числа</button>
                {verdict === 'bad' && <button type="button" onClick={() => setVerdict(null)}>Попробовать ещё раз</button>}
                {onNext && done && <button type="button" className="primary" onClick={onNext}>Следующий опыт <ArrowRight size={16} /></button>}
              </div>
            </>
          ) : <p>Для этого опыта нет проверочного вопроса — переходи к следующему.</p>}
        </section>
      )}

      <div className="lg-nav">
        <button type="button" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}><ArrowLeft size={16} /> Назад</button>
        {step < 3 && (
          <button type="button" className="primary" disabled={!canNext} onClick={() => setStep(s => s + 1)}>
            {step === 0 ? 'Проверить на опыте' : step === 1 ? 'Что выяснили?' : 'Проверить себя'} <ArrowRight size={16} />
          </button>
        )}
      </div>
      {!canNext && step < 3 && <p className="lg-wait">{step === 0 ? 'Выбери вариант, чтобы продолжить.' : predictable ? 'Нажми «Увеличить в 2 раза» или подвигай ручку.' : 'Подвигай любую ручку.'}</p>}
    </div>
  )
}
