import { useEffect, useState } from 'react'
import { Zap, RotateCcw, Clock3, ShieldCheck, Lightbulb } from 'lucide-react'
import { evalMathExpr } from '../cas'
import { getMath, saveMath, emitGame } from '../../../store'
import { Math as MathTex, MathText } from '../../../core/MathText'
import { BrilliantFeedbackBanner, BrilliantProgressBar, BrilliantStepCard } from '../../../core/BrilliantUI'

type Category =
  | 'mental'
  | 'squares'
  | 'roots'
  | 'negatives'
  | 'fractions'
  | 'percents'
  | 'powers'
  | 'fsu'

const CATEGORIES: { id: Category; title: string; tip: string }[] = [
  { id: 'mental', title: 'Устный счёт и таблица', tip: 'Разбивай второй множитель: например, $13 \\cdot 8 = 10 \\cdot 8 + 3 \\cdot 8 = 80 + 24 = 104$.' },
  { id: 'squares', title: 'Квадраты 11²–30²', tip: 'Удобно помнить пятёрки: $(n5)^2 = n(n+1)$ и в конце $25$! Например, $25^2 = (2\\cdot3)25 = 625$.' },
  { id: 'roots', title: 'Квадратные корни', tip: 'Смотри на последнюю цифру! Если число кончается на $9$ — корень кончается на $3$ или $7$.' },
  { id: 'negatives', title: 'Отрицательные числа', tip: 'Два минуса рядом превращаются в плюс: $a - (-b) = a + b$. Минус на минус = плюс!' },
  { id: 'fractions', title: 'Дроби → десятичные', tip: 'Запомни «тройку друзей»: $\\frac{1}{2}=0{,}5$, $\\frac{1}{4}=0{,}25$, $\\frac{1}{8}=0{,}125$. Остальные — умножаем!' },
  { id: 'percents', title: 'Проценты в уме', tip: 'Сначала найди $10\\%$ (просто убери ноль!). Тогда $20\\%$ — это вдвое больше, а $15\\%$ — $10\\%$ + половина от $10\\%$.' },
  { id: 'powers', title: 'Степени 2, 3, 5', tip: 'Степени двойки удваиваются: $2^4=16, 2^5=32, 2^6=64, 2^7=128, 2^8=256$.' },
  { id: 'fsu', title: 'Быстрый счёт через ФСУ', tip: 'Не возводи в квадрат! Используй $a^2 - b^2 = (a-b)(a+b)$ — в уме считается за 2 секунды!' }
]

interface DrillItem {
  tex: string
  answer: number
  explain: string
}

function makeDrill(cat: Category): DrillItem {
  const r = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
  switch (cat) {
    case 'squares': {
      const n = r(11, 29)
      return { tex: `${n}^2 = \\ ?`, answer: n * n, explain: `$${n} \\cdot ${n} = ${n * n}$` }
    }
    case 'roots': {
      const n = r(11, 29)
      return { tex: `\\sqrt{${n * n}} = \\ ?`, answer: n, explain: `Потому что $${n}^2 = ${n * n}$` }
    }
    case 'negatives': {
      const a = r(-14, -2), b = r(-12, -2)
      return Math.random() > 0.5
        ? { tex: `${a} - (${b}) = \\ ?`, answer: a - b, explain: `$${a} + ${-b} = ${a - b}$` }
        : { tex: `(${a}) \\cdot (${b}) = \\ ?`, answer: a * b, explain: `Минус на минус даёт плюс: $${a * b}$` }
    }
    case 'fractions': {
      const pairs: [string, number][] = [['1/2', 0.5], ['1/4', 0.25], ['3/4', 0.75], ['1/5', 0.2], ['2/5', 0.4], ['3/5', 0.6], ['4/5', 0.8], ['1/8', 0.125], ['3/8', 0.375], ['5/8', 0.625]]
      const [s, v] = pairs[r(0, pairs.length - 1)]
      const [num, den] = s.split('/')
      return { tex: `\\frac{${num}}{${den}} = \\ ?`, answer: v, explain: `$\\frac{${num}}{${den}} = ${String(v).replace('.', '{,}')}$` }
    }
    case 'percents': {
      const p = [10, 15, 20, 25, 50][r(0, 4)]
      const base = r(2, 12) * 40
      return { tex: `${p}\\% \\text{ от } ${base} = \\ ?`, answer: (base * p) / 100, explain: `$${base} \\cdot ${(p / 100).toString().replace('.', '{,}')} = ${(base * p) / 100}$` }
    }
    case 'powers': {
      const choices: [string, number][] = [['2^4', 16], ['2^5', 32], ['2^6', 64], ['2^7', 128], ['2^8', 256], ['3^3', 27], ['3^4', 81], ['5^3', 125], ['4^3', 64]]
      const [s, v] = choices[r(0, choices.length - 1)]
      return { tex: `${s} = \\ ?`, answer: v, explain: `$${s} = ${v}$` }
    }
    case 'fsu': {
      const k = r(1, 7)
      const a = 20 + k, b = 20 - k
      return { tex: `${a}^2 - ${b}^2 = \\ ?`, answer: a * a - b * b, explain: `$(${a}-${b})(${a}+${b}) = ${2 * k}\\cdot 40 = ${a * a - b * b}$` }
    }
    default: {
      const a = r(6, 15), b = r(6, 12)
      return { tex: `${a} \\cdot ${b} = \\ ?`, answer: a * b, explain: `$${a} \\cdot ${b} = ${a * b}$` }
    }
  }
}

export function FluencyTrainer() {
  const m = getMath()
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
  const [sessionId, setSessionId] = useState<number>(() => Date.now())
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null)
  const [timedMode, setTimedMode] = useState(false)
  const [secLeft, setSecLeft] = useState(60)
  const [showTip, setShowTip] = useState(false)

  const accuracy = done ? Math.round((okCount / done) * 100) : 0
  const canUseTimer = done >= 5 && accuracy >= 85
  const catMeta = CATEGORIES.find(c => c.id === cat) || CATEGORIES[0]

  useEffect(() => {
    if (!timedMode) return
    if (secLeft <= 0) { setTimedMode(false); return }
    const t = setTimeout(() => setSecLeft(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [timedMode, secLeft])

  const changeCategory = (c: Category) => {
    setCat(c)
    setItem(makeDrill(c))
    setInput('')
    setFeedback(null)
    setDone(0)
    setOkCount(0)
    setTimedMode(false)
    setShowTip(false)
    const now = Date.now()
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
      setFeedback({ ok: isOk, text: item.explain })
      setInput('')
      setItem(makeDrill(cat))

      const avgSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000 / nextDone))
      const curRec = { at: sessionId, category: cat, total: nextDone, correct: nextOk, avgSeconds: avgSec, timed: timedMode }
      const existing = getMath().fluency
      const updated = existing.some(r => r.at === sessionId)
        ? existing.map(r => (r.at === sessionId ? curRec : r))
        : [...existing, curRec]
      saveMath({ fluency: updated })
      if (nextDone % 5 === 0 && nextOk / nextDone >= 0.8) {
        emitGame({ id: `fluency:${cat}:${Math.floor(Date.now() / 60000)}`, type: 'independent_solution', topicId: cat, difficulty: 1 })
      }
    } catch {
      setFeedback({ ok: false, text: 'Введи число или дробь (например, 0,25).' })
    }
  }

  return (
    <div className="stack narrow">
      <div className="row page-head">
        <div>
          <h2 style={{ margin: 0 }}>Тренажёр вычислительной беглости</h2>
          <small className="muted">На ОГЭ калькулятор запрещён — сначала точность без стресса, потом скорость.</small>
        </div>
        <span className="br-badge is-amber"><Zap size={13} /> Совет: {CATEGORIES.find(c => c.id === recommendedCat)?.title}</span>
      </div>

      <div className="flex">
        {CATEGORIES.map(c => (
          <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => changeCategory(c.id)}>
            {c.title}
          </button>
        ))}
      </div>

      <BrilliantStepCard badge={catMeta.title} badgeTone="blue">
        <BrilliantProgressBar
          current={Math.min(5, done)}
          total={5}
          label={`Серия: ${done} · Точность: ${done ? `${accuracy}%` : '—'}`}
        />

        <div className="row" style={{ gap: 8 }}>
          <button type="button" onClick={() => setShowTip(t => !t)}>
            <Lightbulb size={15} /> {showTip ? 'Скрыть лайфхак' : 'Секрет быстрого счёта'}
          </button>
          <div className="flex">
            {canUseTimer ? (
              <button type="button" aria-pressed={timedMode} onClick={() => { setTimedMode(t => !t); setSecLeft(60) }}>
                <Clock3 size={15} /> {timedMode ? `Спринт: ${secLeft} с` : 'На скорость (60 с)'}
              </button>
            ) : (
              <small className="muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <ShieldCheck size={14} /> Таймер после ≥ 85% на 5 примерах
              </small>
            )}
            <button type="button" onClick={() => changeCategory(cat)}><RotateCcw size={14} /> Сброс</button>
          </div>
        </div>

        {showTip && (
          <div className="br-callout is-amber"><MathText text={catMeta.tip} /></div>
        )}

        <div className="br-fluency-prompt">
          <MathTex tex={item.tex} display />
        </div>

        <form className="flex" onSubmit={submit}>
          <input
            aria-label="Ответ тренажёра"
            placeholder="Введи ответ и нажми Enter"
            value={input}
            style={{ flex: 1, fontSize: 18, minWidth: 140 }}
            autoComplete="off"
            onChange={e => setInput(e.target.value)}
          />
          <button className="primary">Проверить</button>
        </form>

        {feedback && (
          <BrilliantFeedbackBanner
            ok={feedback.ok}
            title={feedback.ok ? 'Верно!' : 'Почти! Запомни приём'}
            summary={feedback.text}
          />
        )}
      </BrilliantStepCard>
    </div>
  )
}
