import { useEffect, useState } from 'react'
import { Zap, Check, RotateCcw, Clock3, ShieldCheck } from 'lucide-react'
import { evalMathExpr } from '../cas'
import { getMath, saveMath, emitGame } from '../../../store'

type Category =
  | 'mental'
  | 'squares'
  | 'roots'
  | 'negatives'
  | 'fractions'
  | 'percents'
  | 'powers'
  | 'fsu'

const CATEGORIES: { id: Category; title: string; desc: string }[] = [
  { id: 'mental', title: 'Устный счёт и таблица', desc: 'Быстрое умножение, деление и сложение' },
  { id: 'squares', title: 'Квадраты 11²–30²', desc: 'Таблица квадратов для дискриминанта и Пифагора' },
  { id: 'roots', title: 'Квадратные корни', desc: '√121 .. √900 мгновенно' },
  { id: 'negatives', title: 'Отрицательные числа', desc: 'Знаки без единой ошибки' },
  { id: 'fractions', title: 'Дроби → десятичные', desc: '1/4, 3/8, 2/5 и сложение дробей' },
  { id: 'percents', title: 'Проценты в уме', desc: '10%, 15%, 20%, 25% от числа' },
  { id: 'powers', title: 'Степени 2, 3, 5', desc: '2⁵, 3⁴, 5³ и свойства' },
  { id: 'fsu', title: 'Быстрый счёт через ФСУ', desc: 'Разность квадратов a² − b²' }
]

interface DrillItem {
  prompt: string
  answer: number
  explain: string
}

function makeDrill(cat: Category): DrillItem {
  const r = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
  switch (cat) {
    case 'squares': {
      const n = r(11, 29)
      return { prompt: `${n}² = ?`, answer: n * n, explain: `${n} · ${n} = ${n * n}` }
    }
    case 'roots': {
      const n = r(11, 29)
      return { prompt: `√${n * n} = ?`, answer: n, explain: `${n}² = ${n * n}` }
    }
    case 'negatives': {
      const a = r(-14, -2), b = r(-12, -2)
      const sub = Math.random() > 0.5
      return sub
        ? { prompt: `${a} − (${b}) = ?`, answer: a - b, explain: `${a} + ${-b} = ${a - b}` }
        : { prompt: `(${a}) · (${b}) = ?`, answer: a * b, explain: `Минус на минус даёт плюс: ${a * b}` }
    }
    case 'fractions': {
      const pairs: [string, number][] = [['1/2', 0.5], ['1/4', 0.25], ['3/4', 0.75], ['1/5', 0.2], ['2/5', 0.4], ['3/5', 0.6], ['4/5', 0.8], ['1/8', 0.125], ['3/8', 0.375], ['5/8', 0.625]]
      const [s, v] = pairs[r(0, pairs.length - 1)]
      return { prompt: `Запиши ${s} десятичной дробью:`, answer: v, explain: `${s} = ${String(v).replace('.', ',')}` }
    }
    case 'percents': {
      const p = [10, 15, 20, 25, 50][r(0, 4)]
      const base = r(2, 12) * 40
      return { prompt: `${p}% от ${base} = ?`, answer: (base * p) / 100, explain: `${base} · ${p / 100} = ${(base * p) / 100}` }
    }
    case 'powers': {
      const choices: [string, number][] = [['2⁴', 16], ['2⁵', 32], ['2⁶', 64], ['2⁷', 128], ['2⁸', 256], ['3³', 27], ['3⁴', 81], ['5³', 125], ['4³', 64]]
      const [s, v] = choices[r(0, choices.length - 1)]
      return { prompt: `${s} = ?`, answer: v, explain: `${s} = ${v}` }
    }
    case 'fsu': {
      const k = r(1, 7)
      const a = 20 + k, b = 20 - k
      return { prompt: `${a}² − ${b}² = ?`, answer: a * a - b * b, explain: `(${a} − ${b})(${a} + ${b}) = ${2 * k} · 40 = ${a * a - b * b}` }
    }
    default: {
      const a = r(6, 15), b = r(6, 12)
      return { prompt: `${a} · ${b} = ?`, answer: a * b, explain: `${a} · ${b} = ${a * b}` }
    }
  }
}

export function FluencyTrainer() {
  const m = getMath()
  // Auto-detect recommended category from math error history
  const recommendedCat: Category = (() => {
    const errs = m.log.filter(e => !e.ok).slice(-20)
    if (errs.some(e => e.error === 'Знак')) return 'negatives'
    if (errs.some(e => e.error === 'Дроби')) return 'fractions'
    return 'squares'
  })()

  const [cat, setCat] = useState<Category>(recommendedCat)
  const [item, setItem] = useState<DrillItem>(() => makeDrill(recommendedCat))
  const [input, setInput] = useState('')
  const [done, setDone] = useState(0)
  const [okCount, setOkCount] = useState(0)
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [sessionId, setSessionId] = useState(() => Date.now())
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null)
  const [timedMode, setTimedMode] = useState(false)
  const [secLeft, setSecLeft] = useState(60)

  const accuracy = done ? Math.round((okCount / done) * 100) : 0
  // Pedagogical guardrail (Codding et al., 2023): timer unlocks ONLY after steady accuracy ≥ 85%!
  const canUseTimer = done >= 5 && accuracy >= 85

  useEffect(() => {
    if (!timedMode) return
    if (secLeft <= 0) { setTimedMode(false); return }
    const t = setTimeout(() => setSecLeft(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [timedMode, secLeft])

  const changeCategory = (c: Category) => {
    const now = Date.now()
    setCat(c)
    setItem(makeDrill(c))
    setInput('')
    setFeedback(null)
    setDone(0)
    setOkCount(0)
    setTimedMode(false)
    setStartedAt(now)
    setSessionId(now)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    try {
      const val = evalMathExpr(input)
      const isOk = Math.abs(val - item.answer) < 1e-6
      const nextDone = done + 1
      const nextOk = okCount + (isOk ? 1 : 0)
      setDone(nextDone)
      setOkCount(nextOk)
      setFeedback({ ok: isOk, text: isOk ? `Верно! ${item.explain}` : `Не совсем: ${item.explain}` })
      setInput('')
      setItem(makeDrill(cat))

      const avgSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000 / nextDone))
      const entry = { at: sessionId, category: cat, total: nextDone, correct: nextOk, avgSeconds: avgSec, timed: timedMode }
      const existing = getMath().fluency
      const idx = existing.findIndex(f => f.at === sessionId)
      const updated = idx >= 0
        ? existing.map((f, i) => (i === idx ? entry : f))
        : [...existing, entry]
      saveMath({ fluency: updated })

      if (nextDone % 5 === 0 && nextOk / nextDone >= 0.8) {
        emitGame({ id: `fluency:${cat}:${sessionId}:${nextDone}`, type: 'independent_solution', topicId: cat, difficulty: 1 })
      }
    } catch {
      setFeedback({ ok: false, text: 'Введи число или дробь (например 0,25).' })
    }
  }

  return (
    <div className="stack narrow">
      <div className="row page-head">
        <div>
          <h2 style={{ margin: 0 }}>Тренажёр вычислительной беглости</h2>
          <small className="muted">На ОГЭ по математике калькулятор запрещён — сначала вырабатываем точность, затем мягко ускоряем счёт.</small>
        </div>
        <span className="pill-soft"><Zap size={14} /> Рекомендуем: {CATEGORIES.find(c => c.id === recommendedCat)?.title}</span>
      </div>

      <div className="flex">
        {CATEGORIES.map(c => (
          <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => changeCategory(c.id)}>
            {c.title}
          </button>
        ))}
      </div>

      <section className="cozy-card stack" style={{ gap: 14 }}>
        <div className="row">
          <span className="pill-soft">Решено: {done} · Точность: {done ? `${accuracy}%` : '—'}</span>
          <div className="flex">
            {canUseTimer ? (
              <button type="button" aria-pressed={timedMode} onClick={() => { setTimedMode(t => !t); setSecLeft(60) }}>
                <Clock3 size={15} /> {timedMode ? `Спринт: ${secLeft} с` : 'Режим на скорость (60 с)'}
              </button>
            ) : (
              <small className="muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <ShieldCheck size={14} /> Таймер откроется после ≥ 85% точности на 5 примерах (без стресса!)
              </small>
            )}
            <button type="button" onClick={() => changeCategory(cat)}><RotateCcw size={14} /> Сброс</button>
          </div>
        </div>

        <div className="formula-card" style={{ fontSize: 28, textAlign: 'center', padding: '22px 16px' }}>
          {item.prompt}
        </div>

        <form className="flex" onSubmit={submit}>
          <input
            aria-label="Ответ тренажёра"
            placeholder="Введи ответ и нажми Enter"
            value={input}
            style={{ flex: 1, fontSize: 18 }}
            autoComplete="off"
            onChange={e => setInput(e.target.value)}
          />
          <button className="primary">Проверить</button>
        </form>

        {feedback && (
          <div role="status" style={{ fontWeight: 600, color: feedback.ok ? 'var(--mint-ink)' : 'var(--accent)', display: 'flex', alignItems: 'center', gap: 6 }}>
            {feedback.ok && <Check size={16} />} {feedback.text}
          </div>
        )}
      </section>
    </div>
  )
}
