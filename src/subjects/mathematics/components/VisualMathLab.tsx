import { useState, type ReactNode } from 'react'
import {
  RotateCcw,
  Sparkles,
  Scale,
  Percent,
  Grid3X3,
  TrendingUp,
  Dices,
  ArrowLeftRight,
  Divide,
  Equal,
  Lightbulb,
  ArrowRight
} from 'lucide-react'
import { Math as MathTex, MathText } from '../../../core/MathText'
import {
  BrilliantChoiceGrid,
  BrilliantFeedbackBanner,
  BrilliantStepCard
} from '../../../core/BrilliantUI'

export type VisualModelId =
  | 'fractions'
  | 'negatives'
  | 'percents'
  | 'balance'
  | 'short-mult'
  | 'quadratic'
  | 'inequalities'
  | 'progressions'
  | 'probability'

export const VISUAL_MODELS: { id: VisualModelId; title: string; subtitle: string }[] = [
  { id: 'fractions', title: 'Дроби и доли', subtitle: 'Пицца, полоски, сетка умножения и деление «сколько поместится»' },
  { id: 'negatives', title: 'Отрицательные числа', subtitle: 'Прыжки по прямой и почему минус на минус = плюс' },
  { id: 'percents', title: 'Проценты (сетка 10×10)', subtitle: '1% = 1 клеточка из 100 и ловушка +20% / −20%' },
  { id: 'balance', title: 'Весы уравнений', subtitle: 'Настоящие весы: всё, что меняем — меняем с обеих сторон' },
  { id: 'short-mult', title: 'Формулы ФСУ', subtitle: 'Разрезаем квадраты: откуда берутся 2ab и (a−b)(a+b)' },
  { id: 'quadratic', title: 'Квадратные уравнения', subtitle: 'Живая парабола и смысл дискриминанта D' },
  { id: 'inequalities', title: 'Неравенства и интервалы', subtitle: 'Змейка знаков и разворот стрелки при ×(−1)' },
  { id: 'progressions', title: 'Прогрессии', subtitle: 'Лестница +d против ракеты ×q и трюк Гаусса' },
  { id: 'probability', title: 'Симулятор вероятности', subtitle: 'Монетка, кубик, урна и закон больших чисел' }
]

const BLUE = '#2B6CF6'
const GREEN = '#2EB84A'
const AMBER = '#F5A623'
const PURPLE = '#7C5CFA'
const CORAL = '#F05252'

function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b)
  while (b) { const t = a % b; a = b; b = t }
  return a || 1
}

/** Общая мини-обёртка в стиле Brilliant: 3 шага (Идея -> Покрути -> Проверь себя). */
function MicroLessonShell({
  idea,
  quiz,
  children
}: {
  idea: ReactNode
  quiz: {
    prompt: string
    options: (string | { label: string; tex?: string })[]
    correct: number
    okText: string
    missText: string
    why: string
  }
  children: ReactNode
}) {
  const [step, setStep] = useState<'explore' | 'idea' | 'quiz'>('explore')
  const [picked, setPicked] = useState<number | null>(null)

  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="br-mini-steps" role="tablist" aria-label="Шаги разбора модели">
        <button type="button" role="tab" aria-selected={step === 'idea'} className={`br-mini-step ${step === 'idea' ? 'is-active' : ''}`} onClick={() => setStep('idea')}>
          1. Идея на пальцах
        </button>
        <button type="button" role="tab" aria-selected={step === 'explore'} className={`br-mini-step ${step === 'explore' ? 'is-active' : ''}`} onClick={() => setStep('explore')}>
          2. Покрути руками
        </button>
        <button type="button" role="tab" aria-selected={step === 'quiz'} className={`br-mini-step ${step === 'quiz' ? 'is-active' : ''}`} onClick={() => setStep('quiz')}>
          3. Проверь себя
        </button>
      </div>

      {step === 'idea' && (
        <div className="br-callout is-blue stack br-step-anim" style={{ gap: 8 }}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Lightbulb size={16} color={BLUE} /> Главное — без сложных терминов:
          </strong>
          <div style={{ fontSize: 15 }}>{idea}</div>
          <div>
            <button type="button" className="br-btn-blue" onClick={() => setStep('explore')}>
              Попробовать руками <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      {step === 'explore' && (
        <div className="stack br-step-anim" style={{ gap: 12 }}>
          {children}
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="primary" onClick={() => setStep('quiz')}>
              Проверить догадку <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      {step === 'quiz' && (
        <div className="stack br-step-anim" style={{ gap: 12 }}>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 15.5 }}>
            <MathText text={quiz.prompt} />
          </p>
          <BrilliantChoiceGrid
            options={quiz.options}
            selected={picked}
            correct={quiz.correct}
            revealed={picked !== null}
            onSelect={setPicked}
          />
          {picked !== null && (
            <BrilliantFeedbackBanner
              ok={picked === quiz.correct}
              title={picked === quiz.correct ? 'Точно в цель!' : 'Почти! Давай разберёмся'}
              summary={picked === quiz.correct ? quiz.okText : quiz.missText}
              why={quiz.why}
              onNext={() => setStep('explore')}
              nextLabel="Вернуться к модели"
            />
          )}
        </div>
      )}
    </div>
  )
}

// ── 1. Fractions Visualizer ──────────────────────────────────────────────────
function FractionsModel() {
  const [n1, setN1] = useState(1)
  const [d1, setD1] = useState(4)
  const [n2, setN2] = useState(1)
  const [d2, setD2] = useState(3)
  const [op, setOp] = useState<'add' | 'mul' | 'div'>('add')

  const lcm = (d1 * d2) / gcd(d1, d2)
  const a1 = n1 * (lcm / d1), a2 = n2 * (lcm / d2)
  const resN = op === 'add' ? a1 + a2 : op === 'mul' ? n1 * n2 : n1 * d2
  const resD = op === 'add' ? lcm : op === 'mul' ? d1 * d2 : d1 * n2
  const g = gcd(resN, resD)
  const simpN = resN / g, simpD = resD / g
  const val1 = n1 / d1, val2 = n2 / d2

  const renderPie = (num: number, den: number, color: string, onPick: (k: number) => void) => (
    <svg width="108" height="108" viewBox="0 0 100 100" role="img" aria-label={`Дробь ${num} из ${den}`}>
      {Array.from({ length: den }, (_, i) => {
        const a0 = (i / den) * 2 * Math.PI - Math.PI / 2
        const a1 = ((i + 1) / den) * 2 * Math.PI - Math.PI / 2
        const x0 = 50 + 42 * Math.cos(a0), y0 = 50 + 42 * Math.sin(a0)
        const x1 = 50 + 42 * Math.cos(a1), y1 = 50 + 42 * Math.sin(a1)
        const large = 1 / den > 0.5 ? 1 : 0
        return (
          <path
            key={i}
            d={`M50,50 L${x0},${y0} A42,42 0 ${large} 1 ${x1},${y1} Z`}
            fill={i < num ? color : 'var(--surface)'}
            stroke="var(--panel)"
            strokeWidth="2.4"
            style={{ cursor: 'pointer', transition: 'fill 0.15s ease' }}
            onClick={() => onPick(i + 1)}
          />
        )
      })}
    </svg>
  )

  const formulaTex =
    op === 'add'
      ? `\\textcolor{${BLUE}}{\\frac{${n1}}{${d1}}} + \\textcolor{${GREEN}}{\\frac{${n2}}{${d2}}} = \\textcolor{${BLUE}}{\\frac{${a1}}{${lcm}}} + \\textcolor{${GREEN}}{\\frac{${a2}}{${lcm}}} = \\frac{${resN}}{${lcm}} = \\frac{${simpN}}{${simpD}}`
      : op === 'mul'
        ? `\\textcolor{${BLUE}}{\\frac{${n1}}{${d1}}} \\cdot \\textcolor{${GREEN}}{\\frac{${n2}}{${d2}}} = \\frac{${n1}\\cdot${n2}}{${d1}\\cdot${d2}} = \\frac{${simpN}}{${simpD}}`
        : `\\textcolor{${BLUE}}{\\frac{${n1}}{${d1}}} : \\textcolor{${GREEN}}{\\frac{${n2}}{${d2}}} = \\textcolor{${BLUE}}{\\frac{${n1}}{${d1}}} \\cdot \\textcolor{${PURPLE}}{\\frac{${d2}}{${n2}}} = \\frac{${simpN}}{${simpD}}`

  return (
    <MicroLessonShell
      idea={
        <p style={{ margin: 0 }}>
          Представь две пиццы. <strong>Нижнее число</strong> (знаменатель) — на сколько равных кусков разрезали.
          <strong> Верхнее число</strong> (числитель) — сколько кусков ты взял.
          Складывать можно только <strong>одинаковые по размеру</strong> куски — поэтому мы сначала разрезаем обе пиццы на одинаковую сетку!
        </p>
      }
      quiz={{
        prompt: 'Почему $\\frac{1}{2} + \\frac{1}{3}$ НЕ равно $\\frac{2}{5}$?',
        options: [
          'Потому что нельзя складывать куски разного размера — нужен общий знаменатель',
          'Потому что верхнее число всегда должно быть больше нижнего',
          'На самом деле равно, просто сократили',
          'Потому что знаменатели всегда перемножаются на 2'
        ],
        correct: 0,
        okText: 'Половина пиццы + треть пиццы = это больше половины (5/6), а 2/5 даже меньше половины!',
        missText: 'Сравни с половиной: 2/5 = 0,4 (меньше половины), а мы к половине ещё прибавили треть!',
        why: 'Приводим к шестым долям: $\\frac{1}{2} = \\frac{3}{6}$ и $\\frac{1}{3} = \\frac{2}{6}$. Вместе: $\\frac{3+2}{6} = \\frac{5}{6} \\approx 0{,}83$.'
      }}
    >
      <div className="flex">
        {([['add', 'Сложение (+)'], ['mul', 'Умножение (площадь)'], ['div', 'Деление (:)']] as const).map(([k, lbl]) => (
          <button key={k} type="button" aria-pressed={op === k} onClick={() => setOp(k)}>{lbl}</button>
        ))}
      </div>

      <div className="two-col">
        <div className="br-card stack" style={{ padding: 14, gap: 8 }}>
          <div className="row">
            <strong style={{ color: BLUE }}>Дробь A</strong>
            <MathTex tex={`\\textcolor{${BLUE}}{\\frac{${n1}}{${d1}}} = ${(val1 * 100).toFixed(0)}\\%`} />
          </div>
          <div className="flex" style={{ justifyContent: 'center' }}>{renderPie(n1, d1, BLUE, setN1)}</div>
          <small className="muted" style={{ textAlign: 'center' }}>Нажми на кусочек пиццы или двигай ползунки</small>
          <label>Взяли кусков ({n1})<input type="range" min={1} max={d1} value={n1} onChange={e => setN1(+e.target.value)} /></label>
          <label>Разрезали на ({d1})<input type="range" min={2} max={10} value={d1} onChange={e => { const nd = +e.target.value; setD1(nd); if (n1 > nd) setN1(nd) }} /></label>
        </div>

        <div className="br-card stack" style={{ padding: 14, gap: 8 }}>
          <div className="row">
            <strong style={{ color: GREEN }}>Дробь B</strong>
            <MathTex tex={`\\textcolor{${GREEN}}{\\frac{${n2}}{${d2}}} = ${(val2 * 100).toFixed(0)}\\%`} />
          </div>
          <div className="flex" style={{ justifyContent: 'center' }}>{renderPie(n2, d2, GREEN, setN2)}</div>
          <small className="muted" style={{ textAlign: 'center' }}>Попробуй одинаковые и разные знаменатели</small>
          <label>Взяли кусков ({n2})<input type="range" min={1} max={d2} value={n2} onChange={e => setN2(+e.target.value)} /></label>
          <label>Разрезали на ({d2})<input type="range" min={2} max={10} value={d2} onChange={e => { const nd = +e.target.value; setD2(nd); if (n2 > nd) setN2(nd) }} /></label>
        </div>
      </div>

      {op === 'add' && (
        <div className="br-canvas stack" style={{ gap: 8 }}>
          <small style={{ fontWeight: 700 }}>Разрезаем обе полоски на одинаковые доли ({lcm} штук):</small>
          <svg viewBox="0 0 320 66" width="100%" style={{ maxWidth: 480 }}>
            {Array.from({ length: lcm }, (_, i) => (
              <rect
                key={`a-${i}`}
                x={6 + i * (308 / lcm)}
                y={6}
                width={Math.max(2, 308 / lcm - 2)}
                height={22}
                rx={4}
                fill={i < a1 ? BLUE : 'var(--surface)'}
                stroke="var(--panel)"
              />
            ))}
            {Array.from({ length: lcm }, (_, i) => (
              <rect
                key={`b-${i}`}
                x={6 + i * (308 / lcm)}
                y={36}
                width={Math.max(2, 308 / lcm - 2)}
                height={22}
                rx={4}
                fill={i < a2 ? GREEN : 'var(--surface)'}
                stroke="var(--panel)"
              />
            ))}
          </svg>
          <small className="muted">
            Теперь кусочки одинаковые! В синей полоске <b>{a1}</b> шт., в зелёной <b>{a2}</b> шт. → всего <b>{resN}</b> из {lcm}.
          </small>
        </div>
      )}

      {op === 'mul' && (
        <div className="br-canvas stack" style={{ gap: 8 }}>
          <small style={{ fontWeight: 700 }}>Умножение = «часть от части»: пересечение строк и столбцов ({d1}×{d2} = {d1 * d2} клеток)</small>
          <svg viewBox="0 0 280 120" width="100%" style={{ maxWidth: 360, margin: '0 auto' }}>
            {Array.from({ length: d1 }, (_, r) =>
              Array.from({ length: d2 }, (_, c) => {
                const in1 = r < n1, in2 = c < n2
                const fill = in1 && in2 ? PURPLE : in1 ? '#DBEAFE' : in2 ? '#DCFCE7' : 'var(--surface)'
                return (
                  <rect
                    key={`${r}-${c}`}
                    x={10 + c * (260 / d2)}
                    y={10 + r * (100 / d1)}
                    width={Math.max(4, 260 / d2 - 2)}
                    height={Math.max(4, 100 / d1 - 2)}
                    rx={3}
                    fill={fill}
                    stroke="var(--line-strong)"
                    strokeWidth="0.9"
                  />
                )
              })
            )}
          </svg>
          <small className="muted">Фиолетовое пересечение: {n1} · {n2} = {n1 * n2} клеток из {d1 * d2}.</small>
        </div>
      )}

      {op === 'div' && (
        <div className="br-callout is-purple">
          <strong>Смысл деления:</strong> «Сколько раз кусок B ({n2}/{d2}) целиком помещается внутри куска A ({n1}/{d1})?»
          — Ответ: примерно <b>{(resN / resD).toFixed(2)}</b> раза! Поэтому вторую дробь переворачиваем и умножаем.
        </div>
      )}

      <div className="br-formula-box">
        <div className="br-formula-main"><MathTex tex={formulaTex} display /></div>
        <div style={{ textAlign: 'center', marginTop: 6 }}>
          <small className="muted">Десятичная запись: ≈ {(simpN / simpD).toFixed(3).replace('.', ',')}</small>
        </div>
      </div>

      <div className="br-canvas">
        <svg viewBox="0 0 320 52" width="100%" style={{ maxWidth: 480, margin: '0 auto' }}>
          <line x1="20" y1="30" x2="300" y2="30" stroke="var(--line-strong)" strokeWidth="3" strokeLinecap="round" />
          {[0, 0.5, 1, 1.5, 2].map(v => (
            <g key={v}>
              <line x1={20 + v * 140} y1="24" x2={20 + v * 140} y2="36" stroke="var(--muted)" strokeWidth="2" />
              <text x={20 + v * 140} y="49" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--muted)">{String(v).replace('.', ',')}</text>
            </g>
          ))}
          <circle cx={20 + Math.min(2, val1) * 140} cy="30" r="7" fill={BLUE} stroke="var(--panel)" strokeWidth="2" />
          <text x={20 + Math.min(2, val1) * 140} y="16" textAnchor="middle" fontSize="11" fontWeight="800" fill={BLUE}>A</text>
          <circle cx={20 + Math.min(2, val2) * 140} cy="30" r="7" fill={GREEN} stroke="var(--panel)" strokeWidth="2" />
          <text x={20 + Math.min(2, val2) * 140} y="16" textAnchor="middle" fontSize="11" fontWeight="800" fill={GREEN}>B</text>
        </svg>
      </div>
    </MicroLessonShell>
  )
}

// ── 2. Negative Numbers Visualizer ───────────────────────────────────────────
function NegativesModel() {
  const [a, setA] = useState(-3)
  const [b, setB] = useState(-4)
  const [mode, setMode] = useState<'add' | 'sub' | 'mul'>('sub')
  const res = mode === 'add' ? a + b : mode === 'sub' ? a - b : a * b
  const toX = (v: number) => 160 + Math.max(-10, Math.min(10, v)) * 13
  const tex =
    mode === 'add'
      ? `\\textcolor{${BLUE}}{(${a})} + \\textcolor{${AMBER}}{(${b})} = \\textcolor{${GREEN}}{${res}}`
      : mode === 'sub'
        ? `\\textcolor{${BLUE}}{(${a})} - \\textcolor{${CORAL}}{(${b})} = \\textcolor{${BLUE}}{(${a})} + \\textcolor{${GREEN}}{(${-b})} = \\textcolor{${GREEN}}{${res}}`
        : `\\textcolor{${BLUE}}{(${a})} \\cdot \\textcolor{${CORAL}}{(${b})} = \\textcolor{${GREEN}}{${res}}`

  return (
    <MicroLessonShell
      idea={
        <p style={{ margin: 0 }}>
          Думай о знаке «минус» как о команде <strong>«развернись на 180°»</strong> (как в игре).
          Взял один минус — повернулся назад. Взял <strong>второй минус</strong> (вычитаешь отрицательное или умножаешь минус на минус) —
          повернулся ещё раз и <strong>снова смотришь в плюс!</strong>
        </p>
      }
      quiz={{
        prompt: 'Чему равно $-5 - (-3)$?',
        options: [
          { label: '-8', tex: '-8' },
          { label: '-2', tex: '-2' },
          { label: '2', tex: '2' },
          { label: '8', tex: '8' }
        ],
        correct: 1,
        okText: 'Стоим на −5 и разворачиваемся назад-назад → шагаем ВПРАВО на 3 и попадаем в −2!',
        missText: 'Два минуса подряд (−(−3)) превращаются в +3! Получаем −5 + 3.',
        why: '$-5 - (-3) = -5 + 3 = -2$. На числовой прямой от $-5$ двигаемся вправо на 3 шага: $-4, -3, -2$.'
      }}
    >
      <div className="flex">
        {([['add', 'a + b (шаги)'], ['sub', 'a − b (разворот)'], ['mul', 'a · b (два знака)']] as const).map(([k, l]) => (
          <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)}>{l}</button>
        ))}
      </div>
      <div className="two-col">
        <label>Старт <strong style={{ color: BLUE }}>a = {a}</strong><input type="range" min={-8} max={8} value={a} onChange={e => setA(+e.target.value)} /></label>
        <label>Шаг <strong style={{ color: CORAL }}>b = {b}</strong><input type="range" min={-8} max={8} value={b} onChange={e => setB(+e.target.value)} /></label>
      </div>
      <div className="br-canvas">
        <svg viewBox="0 0 320 96" width="100%" style={{ maxWidth: 500, margin: '0 auto' }}>
          <line x1="14" y1="58" x2="306" y2="58" stroke="var(--line-strong)" strokeWidth="3" strokeLinecap="round" />
          {Array.from({ length: 21 }, (_, i) => i - 10).map(v => (
            <g key={v}>
              <line x1={toX(v)} y1={v === 0 ? 46 : 53} x2={toX(v)} y2={v === 0 ? 70 : 63} stroke={v === 0 ? 'var(--text)' : 'var(--muted)'} strokeWidth={v === 0 ? 2.8 : 1.2} />
              {v % 2 === 0 && <text x={toX(v)} y="84" textAnchor="middle" fontSize="10" fontWeight={v === 0 ? 800 : 500} fill="var(--muted)">{v}</text>}
            </g>
          ))}
          <path d={`M ${toX(0)} 58 Q ${(toX(0) + toX(a)) / 2} 26 ${toX(a)} 58`} fill="none" stroke={BLUE} strokeWidth="2.8" />
          <circle cx={toX(a)} cy="58" r="6" fill={BLUE} stroke="var(--panel)" strokeWidth="2" />
          {mode !== 'mul' && (
            <path d={`M ${toX(a)} 58 Q ${(toX(a) + toX(res)) / 2} 14 ${toX(res)} 58`} fill="none" stroke={CORAL} strokeWidth="2.8" strokeDasharray="6 3" />
          )}
          <circle cx={toX(res)} cy="58" r="7.5" fill={GREEN} stroke="var(--panel)" strokeWidth="2" />
          <text x={toX(res)} y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill={GREEN}>{res}</text>
        </svg>
      </div>
      <div className="br-formula-box">
        <div className="br-formula-main"><MathTex tex={tex} display /></div>
      </div>
      <div className={`br-callout ${mode === 'sub' && b < 0 ? 'is-green' : mode === 'mul' && a < 0 && b < 0 ? 'is-purple' : 'is-blue'}`}>
        {mode === 'sub' && b < 0
          ? `Два минуса рядом (−(${b})) = разворот туда-обратно → прыгаем ВПРАВО на ${Math.abs(b)}!`
          : mode === 'mul' && a < 0 && b < 0
            ? 'Минус × минус: два поворота на 180° возвращают стрелку в плюс (+).'
            : mode === 'mul' && (a < 0) !== (b < 0)
              ? 'Разные знаки = один разворот на 180° → итог отрицательный (−).'
              : 'Попробуй сдвинуть оба ползунка влево от нуля и посмотри, куда прыгнет зелёная точка.'}
      </div>
    </MicroLessonShell>
  )
}

// ── 3. Percents 10x10 Grid & Sequential Trap ─────────────────────────────────
function PercentsModel() {
  const [p, setP] = useState(20)
  const [base, setBase] = useState(1000)
  const up = base * (1 + p / 100)
  const upThenDown = up * (1 - p / 100)
  const netPct = Math.round((upThenDown / base) * 1000) / 10

  return (
    <MicroLessonShell
      idea={
        <p style={{ margin: 0 }}>
          Слово «процент» переводится буквально как <strong>«на сотню»</strong>. Представь плитку 10×10 = 100 клеточек.
          <strong> 1% — это всегда ровно 1 клеточка.</strong> А главная ловушка ОГЭ в том, что вторая скидка считается от <strong>новой (уже большей!)</strong> плитки.
        </p>
      }
      quiz={{
        prompt: 'Цену подняли на $20\\%$, а потом снизили на $20\\%$. Как она изменилась?',
        options: [
          'Осталась прежней (0%)',
          'Уменьшилась на 4%',
          'Выросла на 4%',
          'Уменьшилась на 20%'
        ],
        correct: 1,
        okText: 'Именно! 1000 → 1200 → 960 ₽. Потеряли 40 ₽, то есть ровно 4%!',
        missText: 'Проверь на 100 ₽: +20% даст 120 ₽. А 20% от 120 — это 24 ₽! 120 − 24 = 96 ₽.',
        why: 'Множители перемножаются: $1{,}2 \\cdot 0{,}8 = 0{,}96$. Это $96\\%$ от начала — значит цена **упала на $4\\%$**.'
      }}
    >
      <div className="two-col">
        <label>Процент <strong style={{ color: BLUE }}>p = {p}%</strong><input type="range" min={5} max={50} step={5} value={p} onChange={e => setP(+e.target.value)} /></label>
        <label>Старт <strong style={{ color: AMBER }}>{base} ₽</strong><input type="range" min={200} max={2000} step={100} value={base} onChange={e => setBase(+e.target.value)} /></label>
      </div>
      <div className="two-col" style={{ alignItems: 'center' }}>
        <div className="br-canvas" style={{ display: 'flex', justifyContent: 'center' }}>
          <svg viewBox="0 0 210 210" width="188" height="188" aria-label="Сетка 10 на 10 процентов">
            {Array.from({ length: 100 }, (_, i) => {
              const r = Math.floor(i / 10), c = i % 10
              const active = i < p
              return (
                <rect
                  key={i}
                  x={5 + c * 20}
                  y={5 + r * 20}
                  width="17"
                  height="17"
                  rx="4"
                  fill={active ? BLUE : 'var(--surface)'}
                  stroke={active ? BLUE : 'var(--line)'}
                  style={{ cursor: 'pointer', transition: 'fill 0.12s ease' }}
                  onClick={() => setP(Math.max(5, Math.min(50, Math.round((i + 1) / 5) * 5)))}
                />
              )
            })}
          </svg>
        </div>
        <div className="stack" style={{ gap: 10 }}>
          <div className="br-formula-box" style={{ padding: 12 }}>
            <small style={{ fontWeight: 700, color: GREEN, display: 'block' }}>Шаг 1: сначала +{p}%</small>
            <MathTex tex={`${base} \\cdot ${(1 + p / 100).toFixed(2).replace('.', '{,}')} = \\mathbf{${Math.round(up)}}\\text{ ₽}`} />
          </div>
          <div className="br-formula-box" style={{ padding: 12 }}>
            <small style={{ fontWeight: 700, color: CORAL, display: 'block' }}>Шаг 2: −{p}% уже от {Math.round(up)} ₽!</small>
            <MathTex tex={`${Math.round(up)} \\cdot ${(1 - p / 100).toFixed(2).replace('.', '{,}')} = \\mathbf{${Math.round(upThenDown)}}\\text{ ₽}`} />
          </div>
          <div className="trap-note" style={{ margin: 0 }}>
            Осталось <b>{String(netPct).replace('.', ',')}%</b> — потеряли <b>{(100 - netPct).toFixed(1).replace('.', ',')}%</b>!
            (Множитель <MathTex tex={`(${(1 + p / 100).toFixed(2).replace('.', '{,}')})\\cdot(${(1 - p / 100).toFixed(2).replace('.', '{,}')}) = ${(netPct / 100).toFixed(2).replace('.', '{,}')}`} />)
          </div>
        </div>
      </div>
    </MicroLessonShell>
  )
}

// ── 4. Interactive Tilting Equation Balance Scales ───────────────────────────
function BalanceModel() {
  const TRUE_X = 3
  const [lx, setLx] = useState(3)
  const [lc, setLc] = useState(4)
  const [rx, setRx] = useState(1)
  const [rc, setRc] = useState(10)
  const [log, setLog] = useState<string[]>(['3x + 4 = x + 10'])

  const reset = () => {
    setLx(3); setLc(4); setRx(1); setRc(10)
    setLog(['3x + 4 = x + 10'])
  }

  const leftWeight = lx * TRUE_X + lc
  const rightWeight = rx * TRUE_X + rc
  const tiltDeg = Math.max(-12, Math.min(12, (rightWeight - leftWeight) * 2.5))

  const fmtSideTex = (x: number, c: number) => {
    const parts: string[] = []
    if (x) parts.push(x === 1 ? 'x' : x === -1 ? '-x' : `${x}x`)
    if (c) parts.push(parts.length ? (c > 0 ? `+ ${c}` : `- ${Math.abs(c)}`) : String(c))
    return parts.join(' ') || '0'
  }

  const applyOp = (
    fn: (a: number, b: number, c: number, d: number) => [number, number, number, number]
  ) => {
    const [nlx, nlc, nrx, nrc] = fn(lx, lc, rx, rc)
    setLx(nlx); setLc(nlc); setRx(nrx); setRc(nrc)
    setLog(prev => [...prev, `${fmtSideTex(nlx, nlc)} = ${fmtSideTex(nrx, nrc)}`])
  }

  const solved = (lx === 1 && lc === 0 && rx === 0) || (rx === 1 && rc === 0 && lx === 0)
  const canDiv2 = lx % 2 === 0 && lc % 2 === 0 && rx % 2 === 0 && rc % 2 === 0

  return (
    <MicroLessonShell
      idea={
        <p style={{ margin: 0 }}>
          Уравнение — это <strong>обычные равновесные весы</strong>. Синие коробки <MathTex tex="x" /> — одинаковые гири неизвестного веса.
          Мы хотим оставить одну коробку <MathTex tex="x" /> в одиночестве. Главное правило:
          <strong> всё, что снимаешь или делишь слева, делай точно так же справа!</strong>
        </p>
      }
      quiz={{
        prompt: 'Как быстрее всего освободить $x$ в уравнении $3x + 4 = x + 10$?',
        options: [
          'Вычесть $x$ с обеих чаш, потом вычесть $4$, потом разделить обе чаши на $2$',
          'Просто перенести $x$ направо и не менять знак',
          'Сразу разделить всё на $3$, оставив $4$ без изменений'
        ],
        correct: 0,
        okText: 'Отлично! Получаем $2x + 4 = 10 \\implies 2x = 6 \\implies x = 3$.',
        missText: 'Весы перекосятся, если менять только одну сторону или не менять знак при переносе!',
        why: 'Вычитание $x$ с обеих сторон даёт $2x+4=10$. Вычитаем $4$: $2x=6$. Делим обе части на $2$: $x=3$.'
      }}
    >
      <div className="br-formula-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <MathTex tex={`\\textcolor{${BLUE}}{${fmtSideTex(lx, lc)}} = \\textcolor{${GREEN}}{${fmtSideTex(rx, rc)}}`} />
        {solved && <span className="pill-ok">Равновесие найдено! x = 3</span>}
      </div>

      <div className="br-canvas">
        <svg viewBox="0 0 340 138" width="100%" style={{ maxWidth: 480, margin: '0 auto' }}>
          {/* Fulcrum */}
          <polygon points="150,126 190,126 170,92" fill="var(--accent-soft)" stroke={BLUE} strokeWidth="2.5" strokeLinejoin="round" />
          <g className="br-balance-beam" style={{ transform: `rotate(${tiltDeg}deg)` }}>
            {/* Beam */}
            <line x1="46" y1="92" x2="294" y2="92" stroke="var(--text)" strokeWidth="5" strokeLinecap="round" />
            <circle cx="170" cy="92" r="5.5" fill={BLUE} stroke="var(--panel)" strokeWidth="2" />
            {/* Left pan */}
            <line x1="78" y1="92" x2="78" y2="70" stroke="var(--muted)" strokeWidth="2.2" />
            <rect x="22" y="64" width="112" height="9" rx="4.5" fill={BLUE} />
            {Array.from({ length: Math.min(4, Math.max(0, lx)) }, (_, i) => (
              <g key={`lx-${i}`} transform={`translate(${28 + i * 25}, 34)`}>
                <rect width="21" height="27" rx="5" fill={BLUE} />
                <text x="10.5" y="18" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">x</text>
              </g>
            ))}
            {lc !== 0 && (
              <g transform="translate(28, 7)">
                <rect width="48" height="22" rx="6" fill={AMBER} />
                <text x="24" y="15" textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="800">{lc > 0 ? `+${lc}` : lc}</text>
              </g>
            )}
            {/* Right pan */}
            <line x1="262" y1="92" x2="262" y2="70" stroke="var(--muted)" strokeWidth="2.2" />
            <rect x="206" y="64" width="112" height="9" rx="4.5" fill={GREEN} />
            {Array.from({ length: Math.min(4, Math.max(0, rx)) }, (_, i) => (
              <g key={`rx-${i}`} transform={`translate(${212 + i * 25}, 34)`}>
                <rect width="21" height="27" rx="5" fill={GREEN} />
                <text x="10.5" y="18" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">x</text>
              </g>
            ))}
            {rc !== 0 && (
              <g transform="translate(264, 7)">
                <rect width="48" height="22" rx="6" fill={PURPLE} />
                <text x="24" y="15" textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="800">{rc > 0 ? `+${rc}` : rc}</text>
              </g>
            )}
          </g>
        </svg>
      </div>

      <div className="flex">
        <button type="button" onClick={() => applyOp((a, b, c, d) => [a - 1, b, c - 1, d])}>− x с обеих</button>
        <button type="button" onClick={() => applyOp((a, b, c, d) => [a, b - 4, c, d - 4])}>− 4 с обеих</button>
        <button type="button" onClick={() => applyOp((a, b, c, d) => [a, b - 1, c, d - 1])}>− 1 с обеих</button>
        <button type="button" disabled={!canDiv2} onClick={() => applyOp((a, b, c, d) => [a / 2, b / 2, c / 2, d / 2])}>÷ 2 обе чаши</button>
        <button type="button" onClick={reset}><RotateCcw size={14} /> Сброс</button>
      </div>

      <div className="br-callout is-blue stack" style={{ gap: 4 }}>
        <small style={{ fontWeight: 800 }}>Цепочка равносильных шагов:</small>
        {log.map((l, i) => (
          <div key={i} style={{ fontSize: 13.5 }}>
            <b>{i + 1}.</b> <MathTex tex={l} />
          </div>
        ))}
      </div>
    </MicroLessonShell>
  )
}

// ── 5. Short Multiplication Formulas (Visual Cut-and-Rearrange) ──────────────
function ShortMultModel() {
  const [formula, setFormula] = useState<'sum' | 'diff' | 'sqdiff'>('sum')
  const [a, setA] = useState(6)
  const [b, setB] = useState(3)
  const [rearranged, setRearranged] = useState(false)
  const scale = 18
  const A = a * scale, B = b * scale

  return (
    <MicroLessonShell
      idea={
        <p style={{ margin: 0 }}>
          Эти формулы не нужно зубрить — это просто <strong>площадь квадрата</strong>!
          Когда сторона увеличивается на <MathTex tex="b" />, вырастают не только два квадрата по углам, но и
          <strong> два одинаковых прямоугольника</strong> по бокам! Вот откуда берётся <MathTex tex="2ab" />.
        </p>
      }
      quiz={{
        prompt: 'Чему равно $(a + b)^2$?',
        options: [
          { label: 'a² + b²', tex: 'a^2 + b^2' },
          { label: 'a² + 2ab + b²', tex: 'a^2 + 2ab + b^2' },
          { label: 'a² + ab + b²', tex: 'a^2 + ab + b^2' }
        ],
        correct: 1,
        okText: 'Ура! Потерять удвоенное произведение 2ab — самая частая ошибка на ОГЭ.',
        missText: 'На рисунке квадрата (a+b)² целых 4 части: a², b² и ДВА прямоугольника ab!',
        why: 'Проверь на числах: $(6+3)^2 = 81$. Сумма $a^2+b^2 = 36+9 = 45$ (не хватает $36 = 2\\cdot6\\cdot3$!).'
      }}
    >
      <div className="flex">
        <button type="button" aria-pressed={formula === 'sum'} onClick={() => setFormula('sum')}><MathTex tex="(a+b)^2" /></button>
        <button type="button" aria-pressed={formula === 'diff'} onClick={() => setFormula('diff')}><MathTex tex="(a-b)^2" /></button>
        <button type="button" aria-pressed={formula === 'sqdiff'} onClick={() => { setFormula('sqdiff'); setRearranged(false) }}><MathTex tex="a^2 - b^2" /></button>
      </div>
      <div className="two-col">
        <label>Сторона <strong style={{ color: BLUE }}>a = {a}</strong><input type="range" min={4} max={8} value={a} onChange={e => { const na = +e.target.value; setA(na); if (b >= na) setB(na - 1) }} /></label>
        <label>Сторона <strong style={{ color: AMBER }}>b = {b}</strong><input type="range" min={1} max={a - 1} value={b} onChange={e => setB(+e.target.value)} /></label>
      </div>

      {formula === 'sum' && (
        <div className="two-col" style={{ alignItems: 'center' }}>
          <div className="br-canvas" style={{ display: 'flex', justifyContent: 'center' }}>
            <svg viewBox="0 0 220 220" width="205" height="205">
              <rect x="10" y="10" width={A} height={A} fill="#DBEAFE" stroke={BLUE} strokeWidth="2.2" rx="3" />
              <text x={10 + A / 2} y={10 + A / 2 + 5} textAnchor="middle" fontWeight="800" fill={BLUE} fontSize="14">a²={a * a}</text>
              <rect x={10 + A} y="10" width={B} height={A} fill="#DCFCE7" stroke={GREEN} strokeWidth="2.2" rx="3" />
              <text x={10 + A + B / 2} y={10 + A / 2 + 4} textAnchor="middle" fontWeight="800" fill="#146326" fontSize="11">ab={a * b}</text>
              <rect x="10" y={10 + A} width={A} height={B} fill="#DCFCE7" stroke={GREEN} strokeWidth="2.2" rx="3" />
              <text x={10 + A / 2} y={10 + A + B / 2 + 4} textAnchor="middle" fontWeight="800" fill="#146326" fontSize="11">ab={a * b}</text>
              <rect x={10 + A} y={10 + A} width={B} height={B} fill="#FEF3C7" stroke={AMBER} strokeWidth="2.2" rx="3" />
              <text x={10 + A + B / 2} y={10 + A + B / 2 + 4} textAnchor="middle" fontWeight="800" fill="#8C5506" fontSize="11">b²={b * b}</text>
            </svg>
          </div>
          <div className="stack" style={{ gap: 8 }}>
            <div className="br-formula-box">
              <MathTex tex={`(\\textcolor{${BLUE}}{${a}} + \\textcolor{${AMBER}}{${b}})^2 = \\textcolor{${BLUE}}{${a * a}} + \\textcolor{${GREEN}}{2\\cdot${a * b}} + \\textcolor{${AMBER}}{${b * b}} = ${(a + b) ** 2}`} display />
            </div>
            <p style={{ margin: 0 }}>Большой квадрат: <b>{(a + b) ** 2}</b>. Сумма 4 цветных частей: <b>{a * a} + {a * b} + {a * b} + {b * b}</b>.</p>
          </div>
        </div>
      )}

      {formula === 'diff' && (
        <div className="two-col" style={{ alignItems: 'center' }}>
          <div className="br-canvas" style={{ display: 'flex', justifyContent: 'center' }}>
            <svg viewBox="0 0 210 210" width="198" height="198">
              <rect x="12" y="12" width={A} height={A} fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2" />
              <rect x="12" y="12" width={A - B} height={A - B} fill="#DBEAFE" stroke={BLUE} strokeWidth="2.4" />
              <text x={12 + (A - B) / 2} y={12 + (A - B) / 2 + 4} textAnchor="middle" fontWeight="800" fill={BLUE} fontSize="12">(a−b)²={(a - b) ** 2}</text>
              <rect x={12 + A - B} y="12" width={B} height={A} fill="#FDECEC" fillOpacity="0.65" stroke={CORAL} strokeWidth="1.4" />
              <rect x="12" y={12 + A - B} width={A} height={B} fill="#FDECEC" fillOpacity="0.65" stroke={CORAL} strokeWidth="1.4" />
              <rect x={12 + A - B} y={12 + A - B} width={B} height={B} fill="#FEF3C7" stroke={AMBER} strokeWidth="2" strokeDasharray="4 2" />
              <text x={12 + A - B / 2} y={12 + A - B / 2 + 4} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#8C5506">+b²</text>
            </svg>
          </div>
          <div className="stack" style={{ gap: 8 }}>
            <div className="br-formula-box">
              <MathTex tex={`(\\textcolor{${BLUE}}{${a}} - \\textcolor{${AMBER}}{${b}})^2 = ${a * a} - 2\\cdot${a * b} + ${b * b} = ${(a - b) ** 2}`} display />
            </div>
            <div className="br-callout is-amber">
              Обе красные полоски <MathTex tex="ab" /> вычитаются, но <b>жёлтый уголок <MathTex tex="b^2" /> попал в вычитание дважды!</b> Поэтому возвращаем <MathTex tex="+b^2" />.
            </div>
          </div>
        </div>
      )}

      {formula === 'sqdiff' && (
        <div className="two-col" style={{ alignItems: 'center' }}>
          <div className="br-canvas" style={{ display: 'flex', justifyContent: 'center' }}>
            <svg viewBox="0 0 250 180" width="235" height="170">
              {!rearranged ? (
                <>
                  <rect x="12" y="14" width={A} height={A - B} fill="#DBEAFE" stroke={BLUE} strokeWidth="2" />
                  <text x={12 + A / 2} y={14 + (A - B) / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill={BLUE}>a(a−b)</text>
                  <rect x="12" y={14 + A - B} width={A - B} height={B} fill="#DCFCE7" stroke={GREEN} strokeWidth="2" />
                  <text x={12 + (A - B) / 2} y={14 + A - B / 2 + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#146326">b(a−b)</text>
                  <rect x={12 + A - B} y={14 + A - B} width={B} height={B} fill="none" stroke={CORAL} strokeWidth="2" strokeDasharray="4 3" />
                  <text x={12 + A - B / 2} y={14 + A - B / 2 + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill={CORAL}>−b²</text>
                </>
              ) : (
                <>
                  <rect x="12" y="26" width={A} height={A - B} fill="#DBEAFE" stroke={BLUE} strokeWidth="2" />
                  <text x={12 + A / 2} y={26 + (A - B) / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill={BLUE}>a(a−b)</text>
                  <rect x={12 + A} y="26" width={B} height={A - B} fill="#DCFCE7" stroke={GREEN} strokeWidth="2" />
                  <text x={12 + A + B / 2} y={26 + (A - B) / 2 + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#146326">b(a−b)</text>
                  <text x={12 + (A + B) / 2} y={26 + A - B + 18} textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--text)">ширина = a + b = {a + b}</text>
                </>
              )}
            </svg>
          </div>
          <div className="stack" style={{ gap: 8 }}>
            <button type="button" className="br-btn-blue" onClick={() => setRearranged(r => !r)}>
              {rearranged ? 'Вернуть уголок на место' : 'Переложить зелёную полоску справа!'}
            </button>
            <div className="br-formula-box">
              <MathTex tex={`${a}^2 - ${b}^2 = (${a}-${b})(${a}+${b}) = ${a - b}\\cdot${a + b} = ${a * a - b * b}`} display />
            </div>
          </div>
        </div>
      )}
    </MicroLessonShell>
  )
}

// ── 6. Quadratic Equation + Discriminant + Parabola Link ─────────────────────
function QuadraticModel() {
  const [a, setA] = useState(1)
  const [b, setB] = useState(-4)
  const [c, setC] = useState(3)
  const D = b * b - 4 * a * c
  const x0 = -b / (2 * a)
  const y0 = a * x0 * x0 + b * x0 + c
  const roots = D > 0 ? [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)] : D === 0 ? [x0] : []

  const toX = (x: number) => 160 + x * 24
  const toY = (y: number) => 110 - y * 16
  let path = ''
  for (let px = -6; px <= 6; px += 0.12) {
    const py = a * px * px + b * px + c
    if (py >= -8.5 && py <= 8.5) path += (path ? ' L ' : 'M ') + `${toX(px).toFixed(1)} ${toY(py).toFixed(1)}`
  }

  const eqTex = `y = \\textcolor{${BLUE}}{${a === 1 ? '' : a === -1 ? '-' : a}}x^2 ${b >= 0 ? `+ \\textcolor{${PURPLE}}{${b}}x` : `- \\textcolor{${PURPLE}}{${Math.abs(b)}}x`} ${c >= 0 ? `+ \\textcolor{${AMBER}}{${c}}` : `- \\textcolor{${AMBER}}{${Math.abs(c)}}`}`

  return (
    <MicroLessonShell
      idea={
        <p style={{ margin: 0 }}>
          Корни квадратного уравнения — это просто <strong>точки, где парабола протыкает горизонтальную ось <MathTex tex="Ox" /></strong>!
          А загадочный дискриминант <MathTex tex="D = b^2 - 4ac" /> всего лишь говорит: «сколько раз кривая задела ось?» (2 раза, 1 раз коснулась или пролетела мимо).
        </p>
      }
      quiz={{
        prompt: 'Если $D < 0$, как ведёт себя парабола?',
        options: [
          'Касается оси Ox ровно в одной точке',
          'Пересекает ось Ox дважды',
          'Вообще не касается оси Ox (целиком выше или ниже)'
        ],
        correct: 2,
        okText: 'Да! Корень из отрицательного числа в обычных числах не извлекается, поэтому пересечений 0.',
        missText: 'Попробуй поднять c вверх (например a=1, b=0, c=2): парабола взлетает над осью!',
        why: 'При $D = 0$ — 1 касание. При $D > 0$ — 2 пересечения. При $D < 0$ — 0 пересечений.'
      }}
    >
      <div className="br-formula-box">
        <div className="br-formula-main">
          <MathTex tex={`${eqTex}, \\quad \\textcolor{${D > 0 ? GREEN : D === 0 ? AMBER : CORAL}}{D = ${D}}`} display />
        </div>
      </div>
      <div className="two-col" style={{ alignItems: 'center' }}>
        <div className="br-canvas">
          <svg viewBox="0 0 320 220" width="100%">
            <line x1="0" y1="110" x2="320" y2="110" stroke="var(--text)" strokeWidth="1.6" opacity="0.55" />
            <line x1="160" y1="0" x2="160" y2="220" stroke="var(--text)" strokeWidth="1.6" opacity="0.55" />
            <line x1={toX(x0)} y1="0" x2={toX(x0)} y2="220" stroke={PURPLE} strokeDasharray="4 4" strokeWidth="1.4" />
            {path && <path d={path} fill="none" stroke={BLUE} strokeWidth="3.2" strokeLinecap="round" />}
            <circle cx={toX(0)} cy={toY(c)} r="5" fill={AMBER} stroke="var(--panel)" strokeWidth="1.5" />
            <circle cx={toX(x0)} cy={toY(y0)} r="5.5" fill={PURPLE} stroke="var(--panel)" strokeWidth="1.5" />
            {roots.map((r, i) => (
              <g key={i}>
                <circle cx={toX(r)} cy={110} r="6.5" fill={GREEN} stroke="var(--panel)" strokeWidth="2" />
                <text x={toX(r)} y="97" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={GREEN}>{r.toFixed(1).replace('.', ',')}</text>
              </g>
            ))}
          </svg>
        </div>
        <div className="stack" style={{ gap: 10 }}>
          <label><strong style={{ color: BLUE }}>a = {a}</strong> — ветви {a > 0 ? 'вверх (улыбка)' : 'вниз (грусть)'}<input type="range" min={-2} max={2} step={1} value={a} onChange={e => { const v = +e.target.value; if (v !== 0) setA(v) }} /></label>
          <label><strong style={{ color: PURPLE }}>b = {b}</strong> — сдвигает вершину<input type="range" min={-6} max={6} step={1} value={b} onChange={e => setB(+e.target.value)} /></label>
          <label><strong style={{ color: AMBER }}>c = {c}</strong> — точка на оси y (жёлтая)<input type="range" min={-5} max={5} step={1} value={c} onChange={e => setC(+e.target.value)} /></label>
          <div className={`br-callout ${D > 0 ? 'is-green' : D === 0 ? 'is-amber' : 'is-coral'}`}>
            <strong>{D > 0 ? `2 корня: ${roots.map(r => r.toFixed(2).replace('.', ',')).join(' и ')}` : D === 0 ? `1 корень (касание): ${x0.toFixed(2).replace('.', ',')}` : '0 корней (нет пересечений с Ox)'}</strong>
            <div style={{ fontSize: 12.5, marginTop: 2 }}>Вершина: ({x0.toFixed(2).replace('.', ',')}; {y0.toFixed(2).replace('.', ',')})</div>
          </div>
        </div>
      </div>
    </MicroLessonShell>
  )
}

// ── 7. Inequalities & Interval Method + Sign Flip ────────────────────────────
function InequalitiesModel() {
  const [r1, setR1] = useState(-2)
  const [r2, setR2] = useState(3)
  const [strict, setStrict] = useState(true)
  const [flipped, setFlipped] = useState(false)
  const lo = Math.min(r1, r2), hi = Math.max(r1, r2)
  const toX = (x: number) => 160 + x * 22

  const ineqTex = flipped
    ? `-(x ${lo >= 0 ? `- ${lo}` : `+ ${-lo}`})(x ${hi >= 0 ? `- ${hi}` : `+ ${-hi}`}) ${strict ? '>' : '\\ge'} 0`
    : `(x ${lo >= 0 ? `- ${lo}` : `+ ${-lo}`})(x ${hi >= 0 ? `- ${hi}` : `+ ${-hi}`}) ${strict ? '<' : '\\le'} 0`

  return (
    <MicroLessonShell
      idea={
        <p style={{ margin: 0 }}>
          Чтобы решить квадратное неравенство, отметь нули на прямой — они делят её на 3 «комнаты» со знаками <b>+, −, +</b>.
          <strong> Пустой кружок</strong> = скобка круглая (точку нельзя брать). <strong>Закрашенный</strong> = квадратная (точку берём!).
          Умножаешь на <MathTex tex="-1" /> — <strong>знак неравенства переворачивается!</strong>
        </p>
      }
      quiz={{
        prompt: 'Что произойдёт с $-2x > 6$, если разделить обе части на $-2$?',
        options: [
          { label: 'x > −3', tex: 'x > -3' },
          { label: 'x < −3', tex: 'x < -3' },
          { label: 'x < 3', tex: 'x < 3' }
        ],
        correct: 1,
        okText: 'Точно! Делим на отрицательное (−2) — знак «>» ОБЯЗАТЕЛЬНО разворачивается в «<».',
        missText: 'Проверь число x = −10: −2·(−10) = 20 > 6 (верно!), а −10 < −3!',
        why: 'На числовой прямой умножение на $-1$ отражает все числа зеркально: то, что было правее, становится левее.'
      }}
    >
      <div className="flex">
        <button type="button" aria-pressed={strict} onClick={() => setStrict(s => !s)}>
          {strict ? 'Строгое (< / >) · выколотые ○' : 'Нестрогое (≤ / ≥) · закрашенные ●'}
        </button>
        <button type="button" className={flipped ? 'br-btn-blue' : ''} aria-pressed={flipped} onClick={() => setFlipped(f => !f)}>
          Умножить на (−1) {flipped ? '✓ Знак развёрнут!' : ''}
        </button>
      </div>
      <div className="two-col">
        <label>Корень <strong style={{ color: BLUE }}>r₁ = {r1}</strong><input type="range" min={-5} max={4} value={r1} onChange={e => setR1(+e.target.value)} /></label>
        <label>Корень <strong style={{ color: BLUE }}>r₂ = {r2}</strong><input type="range" min={-4} max={5} value={r2} onChange={e => setR2(+e.target.value)} /></label>
      </div>
      <div className="br-formula-box">
        <MathTex tex={`${ineqTex} \\iff x \\in ${strict ? '(' : '['}${lo};\\,${hi}${strict ? ')' : ']'}`} display />
      </div>
      <div className="br-canvas">
        <svg viewBox="0 0 320 84" width="100%" style={{ maxWidth: 480, margin: '0 auto' }}>
          {/* Sign wave ("snake") */}
          <path
            d={`M 16 ${flipped ? 52 : 30} Q ${(16 + toX(lo)) / 2} ${flipped ? 64 : 18} ${toX(lo)} 42 Q ${(toX(lo) + toX(hi)) / 2} ${flipped ? 14 : 70} ${toX(hi)} 42 Q ${(toX(hi) + 304) / 2} ${flipped ? 64 : 18} 304 ${flipped ? 52 : 30}`}
            fill="none"
            stroke={PURPLE}
            strokeWidth="2.2"
            strokeDasharray="4 3"
          />
          <line x1="16" y1="42" x2="304" y2="42" stroke="var(--line-strong)" strokeWidth="2.8" />
          <line x1={toX(lo)} y1="42" x2={toX(hi)} y2="42" stroke={GREEN} strokeWidth="9" strokeLinecap="round" opacity="0.55" />
          <text x={(16 + toX(lo)) / 2} y="22" textAnchor="middle" fontSize="14" fontWeight="800" fill="var(--muted)">{flipped ? '−' : '+'}</text>
          <text x={(toX(lo) + toX(hi)) / 2} y="22" textAnchor="middle" fontSize="14" fontWeight="800" fill={GREEN}>{flipped ? '+' : '−'}</text>
          <text x={(toX(hi) + 304) / 2} y="22" textAnchor="middle" fontSize="14" fontWeight="800" fill="var(--muted)">{flipped ? '−' : '+'}</text>
          {[lo, hi].map((pt, i) => (
            <g key={i}>
              <circle cx={toX(pt)} cy="42" r="7" fill={strict ? 'var(--panel)' : BLUE} stroke={BLUE} strokeWidth="2.8" />
              <text x={toX(pt)} y="69" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="var(--text)">{pt}</text>
            </g>
          ))}
        </svg>
      </div>
    </MicroLessonShell>
  )
}

// ── 8. Progressions + Visual Gauss Pairing ───────────────────────────────────
function ProgressionsModel() {
  const [n, setN] = useState(6)
  const [d, setD] = useState(3)
  const [q, setQ] = useState(2)
  const [showGauss, setShowGauss] = useState(false)
  const ap = Array.from({ length: n }, (_, i) => 2 + i * d)
  const gp = Array.from({ length: n }, (_, i) => Math.round(2 * Math.pow(q, i)))
  const maxVal = Math.max(...ap, ...gp, 1)
  const apSum = ap.reduce((s, v) => s + v, 0)
  const gpSum = gp.reduce((s, v) => s + v, 0)
  const pairSum = ap[0] + ap[n - 1]

  return (
    <MicroLessonShell
      idea={
        <p style={{ margin: 0 }}>
          <b>Арифметическая</b> прогрессия — это спокойная <b>лесенка</b> (прибавляем одно и то же число <MathTex tex="+d" />).
          <b> Геометрическая</b> — это <b>ракета</b> (умножаем на <MathTex tex="\\times q" /> — через 6 шагов она взлетает в космос!).
        </p>
      }
      quiz={{
        prompt: 'Чему равна сумма чисел от 1 до 10 по трюку Гаусса?',
        options: [
          { label: '45', tex: '45' },
          { label: '50', tex: '50' },
          { label: '55', tex: '55' },
          { label: '100', tex: '100' }
        ],
        correct: 2,
        okText: 'Блестяще! 5 пар по (1+10) = 5 · 11 = 55!',
        missText: 'Сложи первое с последним: 1 + 10 = 11. Таких пар ровно 10 / 2 = 5!',
        why: '$S_n = \\frac{a_1 + a_n}{2}\\cdot n = \\frac{1+10}{2}\\cdot 10 = 55$.'
      }}
    >
      <div className="two-col">
        <label>Шагов <strong>n = {n}</strong><input type="range" min={4} max={7} value={n} onChange={e => setN(+e.target.value)} /></label>
        <label><strong style={{ color: BLUE }}>Арифм. +d = {d}</strong><input type="range" min={1} max={8} value={d} onChange={e => setD(+e.target.value)} /></label>
      </div>
      <div className="row" style={{ gap: 10 }}>
        <label style={{ flex: 1 }}><strong style={{ color: GREEN }}>Геом. ×q = {q}</strong><input type="range" min={2} max={3} value={q} onChange={e => setQ(+e.target.value)} /></label>
        <button type="button" aria-pressed={showGauss} onClick={() => setShowGauss(g => !g)}>
          {showGauss ? 'Сравнение с ракетой' : 'Показать трюк Гаусса'}
        </button>
      </div>

      <div className="br-canvas">
        {!showGauss ? (
          <svg viewBox="0 0 320 154" width="100%" style={{ maxWidth: 480, margin: '0 auto' }}>
            {ap.map((v, i) => {
              const x = 18 + i * (284 / n)
              const hA = Math.max(4, (v / maxVal) * 112)
              const hG = Math.max(4, (gp[i] / maxVal) * 112)
              return (
                <g key={i}>
                  <rect x={x} y={132 - hA} width="14" height={hA} rx="4" fill={BLUE} />
                  <rect x={x + 17} y={132 - hG} width="14" height={hG} rx="4" fill={GREEN} />
                  <text x={x + 15} y="147" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--muted)">n={i + 1}</text>
                </g>
              )
            })}
          </svg>
        ) : (
          <div className="stack" style={{ gap: 8 }}>
            <svg viewBox="0 0 320 132" width="100%" style={{ maxWidth: 480, margin: '0 auto' }}>
              {ap.map((v, i) => {
                const bw = 280 / n
                const x = 20 + i * bw
                const h1 = (v / pairSum) * 96
                const h2 = ((ap[n - 1 - i]) / pairSum) * 96
                return (
                  <g key={i}>
                    <rect x={x + 2} y={108 - h1} width={bw - 4} height={h1} rx="3" fill={BLUE} />
                    <rect x={x + 2} y={108 - h1 - h2} width={bw - 4} height={h2 - 2} rx="3" fill={AMBER} opacity="0.85" />
                    <text x={x + bw / 2} y={124} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text)">{v}+{ap[n - 1 - i]}</text>
                  </g>
                )
              })}
            </svg>
            <div style={{ textAlign: 'center' }}>
              <MathTex tex={`S_${n} = \\frac{\\textcolor{${BLUE}}{${ap[0]}} + \\textcolor{${AMBER}}{${ap[n - 1]}}}{2} \\cdot ${n} = \\frac{${pairSum}}{2}\\cdot${n} = ${apSum}`} />
            </div>
          </div>
        )}
      </div>

      <div className="two-col">
        <div className="br-callout is-blue">
          <strong style={{ color: BLUE }}>Арифметическая (+{d})</strong>
          <div style={{ fontSize: 13 }}>{ap.join(', ')} · <b>S = {apSum}</b></div>
        </div>
        <div className="br-callout is-green">
          <strong style={{ color: GREEN }}>Геометрическая (×{q})</strong>
          <div style={{ fontSize: 13 }}>{gp.join(', ')} · <b>S = {gpSum}</b></div>
        </div>
      </div>
    </MicroLessonShell>
  )
}

// ── 9. Probability Simulator + Convergence Chart ─────────────────────────────
function ProbabilityModel() {
  const [mode, setMode] = useState<'coin' | 'dice' | 'urn'>('coin')
  const [trials, setTrials] = useState(0)
  const [hits, setHits] = useState(0)
  const [history, setHistory] = useState<number[]>([])

  const theory = mode === 'coin' ? 0.5 : mode === 'dice' ? 1 / 6 : 3 / 10
  const theoryTex = mode === 'coin' ? '\\frac{1}{2} = 0{,}5' : mode === 'dice' ? '\\frac{1}{6} \\approx 0{,}167' : '\\frac{3}{10} = 0{,}3'
  const label =
    mode === 'coin'
      ? 'Выпадение орла'
      : mode === 'dice'
        ? 'Выпадение шестёрки «6» на кубике'
        : 'Красный шар из 3 красных и 7 синих'

  const run = (count: number) => {
    let curT = trials
    let curH = hits
    const nextHist = [...history]
    const step = Math.max(1, Math.floor(count / 12))
    for (let i = 1; i <= count; i++) {
      curT++
      if (Math.random() < theory) curH++
      if (i % step === 0 || i === count) nextHist.push(curH / curT)
    }
    setTrials(curT)
    setHits(curH)
    setHistory(nextHist.slice(-48))
  }

  const switchMode = (m: 'coin' | 'dice' | 'urn') => {
    setMode(m); setTrials(0); setHits(0); setHistory([])
  }

  const freq = trials ? hits / trials : 0
  const linePath = history
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${(16 + (i / Math.max(1, history.length - 1)) * 288).toFixed(1)} ${(100 - v * 84).toFixed(1)}`)
    .join(' ')

  return (
    <MicroLessonShell
      idea={
        <p style={{ margin: 0 }}>
          Вероятность — это простая дробь: <strong>«что нам подходит» ÷ «сколько всего вариантов»</strong>.
          На 5 бросках монетка может выдать хоть 5 орлов подряд, но на 1000 бросках частота почти всегда прилипает к честной линии <MathTex tex="0{,}5" />!
        </p>
      }
      quiz={{
        prompt: 'В урне 3 красных и 7 синих шаров. Какая вероятность НЕ вытащить красный?',
        options: [
          { label: '0,3', tex: '0{,}3' },
          { label: '0,7', tex: '0{,}7' },
          { label: '3/7', tex: '\\tfrac{3}{7}' }
        ],
        correct: 1,
        okText: 'Верно! Синих шаров 7 из 10 (или $1 - 0{,}3 = 0{,}7$).',
        missText: 'Всего шаров 3 + 7 = 10. Не красный = синий = 7 из 10!',
        why: '$P(\\overline{A}) = 1 - P(A) = 1 - \\frac{3}{10} = \\frac{7}{10} = 0{,}7$.'
      }}
    >
      <div className="flex">
        <button type="button" aria-pressed={mode === 'coin'} onClick={() => switchMode('coin')}>Монета</button>
        <button type="button" aria-pressed={mode === 'dice'} onClick={() => switchMode('dice')}>Кубик</button>
        <button type="button" aria-pressed={mode === 'urn'} onClick={() => switchMode('urn')}>Урна (3/10)</button>
      </div>

      <div className="br-formula-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 700 }}>{label}</span>
        <span>Теория: <MathTex tex={`P = ${theoryTex}`} /></span>
      </div>

      {mode === 'urn' && (
        <div className="flex" style={{ justifyContent: 'center', gap: 6 }}>
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              aria-hidden="true"
              style={{
                width: 22,
                height: 22,
                borderRadius: 999,
                background: i < 3 ? CORAL : BLUE,
                border: '2px solid var(--panel)',
                boxShadow: '0 2px 0 rgba(0,0,0,0.16)'
              }}
            />
          ))}
        </div>
      )}

      <div className="flex">
        <button type="button" className="primary" onClick={() => run(1)}>+1 бросок</button>
        <button type="button" onClick={() => run(10)}>+10</button>
        <button type="button" onClick={() => run(100)}>+100</button>
        <button type="button" onClick={() => run(1000)}>+1000</button>
        <button type="button" onClick={() => switchMode(mode)}><RotateCcw size={14} /> Сброс</button>
      </div>

      <div className="br-canvas stack" style={{ gap: 8 }}>
        <div className="row" style={{ fontSize: 13.5 }}>
          <span>Опытов: <b>{trials}</b> · Успехов: <b>{hits}</b></span>
          <span>Частота: <b style={{ color: BLUE }}>{trials ? freq.toFixed(3).replace('.', ',') : '—'}</b></span>
        </div>
        <svg viewBox="0 0 320 112" width="100%" style={{ maxWidth: 480, margin: '0 auto' }}>
          {/* Theoretical dashed line */}
          <line x1="16" y1={100 - theory * 84} x2="304" y2={100 - theory * 84} stroke={GREEN} strokeWidth="2.2" strokeDasharray="6 4" />
          <text x="20" y={Math.max(12, 96 - theory * 84)} fontSize="10.5" fontWeight="800" fill={GREEN}>теория {theory.toFixed(2).replace('.', ',')}</text>
          <line x1="16" y1="100" x2="304" y2="100" stroke="var(--line-strong)" strokeWidth="1.5" />
          {linePath && <path d={linePath} fill="none" stroke={BLUE} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />}
          {history.length === 0 && (
            <text x="160" y="60" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--muted)">Нажми «+10» или «+100», чтобы увидеть линию!</text>
          )}
        </svg>
      </div>
    </MicroLessonShell>
  )
}

export function VisualMathLab({ initial = 'quadratic', embedded = false }: { initial?: VisualModelId; embedded?: boolean }) {
  const [active, setActive] = useState<VisualModelId>(initial)
  const meta = VISUAL_MODELS.find(m => m.id === active) || VISUAL_MODELS[0]

  const icons: Record<VisualModelId, typeof Sparkles> = {
    fractions: Divide,
    negatives: ArrowLeftRight,
    percents: Percent,
    balance: Scale,
    'short-mult': Grid3X3,
    quadratic: Sparkles,
    inequalities: Equal,
    progressions: TrendingUp,
    probability: Dices
  }

  return (
    <div className="stack">
      {!embedded && (
        <div className="visual-model-pills flex">
          {VISUAL_MODELS.map(m => {
            const Icon = icons[m.id]
            return (
              <button key={m.id} type="button" aria-pressed={active === m.id} onClick={() => setActive(m.id)}>
                <Icon size={15} /> {m.title}
              </button>
            )
          })}
        </div>
      )}

      <BrilliantStepCard badge="Интерактивная модель" badgeTone="blue" title={meta.title}>
        <p className="muted" style={{ margin: '-6px 0 0', fontSize: 14 }}>{meta.subtitle}</p>
        {active === 'fractions' && <FractionsModel />}
        {active === 'negatives' && <NegativesModel />}
        {active === 'percents' && <PercentsModel />}
        {active === 'balance' && <BalanceModel />}
        {active === 'short-mult' && <ShortMultModel />}
        {active === 'quadratic' && <QuadraticModel />}
        {active === 'inequalities' && <InequalitiesModel />}
        {active === 'progressions' && <ProgressionsModel />}
        {active === 'probability' && <ProbabilityModel />}
      </BrilliantStepCard>
    </div>
  )
}
