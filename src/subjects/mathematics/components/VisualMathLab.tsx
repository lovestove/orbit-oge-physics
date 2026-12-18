import { useState } from 'react'
import { RotateCcw, Sparkles, Scale, Percent, Grid3X3, TrendingUp, Dices, ArrowLeftRight, Divide, Equal } from 'lucide-react'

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
  { id: 'fractions', title: 'Дроби и доли', subtitle: 'Круг, прямоугольник, умножение площадей и числовая прямая' },
  { id: 'negatives', title: 'Отрицательные числа', subtitle: 'Прыжки по прямой и правило знаков' },
  { id: 'percents', title: 'Проценты (сетка 10×10)', subtitle: 'Доли целого и ловушка +20% / −20%' },
  { id: 'balance', title: 'Весы уравнений', subtitle: 'Сохранение равенства и перенос слагаемых' },
  { id: 'short-mult', title: 'Формулы ФСУ', subtitle: 'Геометрическое доказательство (a+b)², (a−b)², a²−b²' },
  { id: 'quadratic', title: 'Квадратные уравнения', subtitle: 'Парабола, дискриминант и полный квадрат' },
  { id: 'inequalities', title: 'Неравенства и интервалы', subtitle: 'Метод интервалов и разворот знака при ×(−1)' },
  { id: 'progressions', title: 'Прогрессии', subtitle: 'Линейный vs экспоненциальный рост и сумма Гаусса' },
  { id: 'probability', title: 'Симулятор вероятности', subtitle: 'Монеты, кубик, урна и закон больших чисел' }
]

function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b)
  while (b) { const t = a % b; a = b; b = t }
  return a || 1
}

// 1. Fractions Visualizer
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

  const renderPie = (num: number, den: number, color: string) => {
    const slices = []
    for (let i = 0; i < den; i++) {
      const a0 = (i / den) * 2 * Math.PI - Math.PI / 2
      const a1 = ((i + 1) / den) * 2 * Math.PI - Math.PI / 2
      const x0 = 50 + 42 * Math.cos(a0), y0 = 50 + 42 * Math.sin(a0)
      const x1 = 50 + 42 * Math.cos(a1), y1 = 50 + 42 * Math.sin(a1)
      const large = 1 / den > 0.5 ? 1 : 0
      slices.push(
        <path
          key={i}
          d={`M50,50 L${x0},${y0} A42,42 0 ${large} 1 ${x1},${y1} Z`}
          fill={i < num ? color : 'var(--surface)'}
          stroke="var(--panel)"
          strokeWidth="2"
        />
      )
    }
    return <svg width="104" height="104" viewBox="0 0 100 100">{slices}</svg>
  }

  return (
    <div className="stack">
      <div className="flex">
        {([['add', 'Сложение (+)'], ['mul', 'Умножение (площадь)'], ['div', 'Деление (:)']] as const).map(([k, lbl]) => (
          <button key={k} type="button" aria-pressed={op === k} onClick={() => setOp(k)}>{lbl}</button>
        ))}
      </div>

      <div className="two-col">
        <div className="cozy-card stack" style={{ gap: 8 }}>
          <strong>Дробь A: {n1}/{d1} = {(val1 * 100).toFixed(1)}% ({val1.toFixed(3)})</strong>
          <div className="flex" style={{ justifyContent: 'center' }}>{renderPie(n1, d1, 'var(--accent)')}</div>
          <label>Числитель ({n1})<input type="range" min={1} max={d1} value={n1} onChange={e => setN1(+e.target.value)} /></label>
          <label>Знаменатель ({d1})<input type="range" min={2} max={10} value={d1} onChange={e => { const nd = +e.target.value; setD1(nd); if (n1 > nd) setN1(nd) }} /></label>
        </div>

        <div className="cozy-card stack" style={{ gap: 8 }}>
          <strong>Дробь B: {n2}/{d2} = {(val2 * 100).toFixed(1)}% ({val2.toFixed(3)})</strong>
          <div className="flex" style={{ justifyContent: 'center' }}>{renderPie(n2, d2, 'var(--cyan)')}</div>
          <label>Числитель ({n2})<input type="range" min={1} max={d2} value={n2} onChange={e => setN2(+e.target.value)} /></label>
          <label>Знаменатель ({d2})<input type="range" min={2} max={10} value={d2} onChange={e => { const nd = +e.target.value; setD2(nd); if (n2 > nd) setN2(nd) }} /></label>
        </div>
      </div>

      {op === 'mul' && (
        <div className="cozy-card stack" style={{ gap: 8 }}>
          <strong>Геометрический смысл умножения {n1}/{d1} · {n2}/{d2}: сетка {d1}×{d2} = {d1 * d2} ячеек</strong>
          <svg viewBox="0 0 280 120" width="100%" style={{ maxWidth: 320 }}>
            {Array.from({ length: d1 }, (_, r) =>
              Array.from({ length: d2 }, (_, c) => {
                const in1 = r < n1, in2 = c < n2
                const fill = in1 && in2 ? 'var(--accent)' : in1 ? 'var(--accent-soft)' : in2 ? 'var(--mint)' : 'var(--surface)'
                return (
                  <rect
                    key={`${r}-${c}`}
                    x={10 + c * (260 / d2)}
                    y={10 + r * (100 / d1)}
                    width={260 / d2 - 2}
                    height={100 / d1 - 2}
                    rx={3}
                    fill={fill}
                    stroke="var(--line-strong)"
                    strokeWidth="1"
                  />
                )
              })
            )}
          </svg>
          <small>Закрашено в пересечении: {n1} · {n2} = {n1 * n2} из {d1 * d2} частей → {simpN}/{simpD}.</small>
        </div>
      )}

      <div className="formula-card">
        {op === 'add' && `${n1}/${d1} + ${n2}/${d2} = ${a1}/${lcm} + ${a2}/${lcm} = ${resN}/${lcm} = ${simpN}/${simpD} ≈ ${(simpN / simpD).toFixed(3)}`}
        {op === 'mul' && `${n1}/${d1} · ${n2}/${d2} = ${resN}/${resD} = ${simpN}/${simpD} ≈ ${(simpN / simpD).toFixed(3)}`}
        {op === 'div' && `${n1}/${d1} : ${n2}/${d2} = ${n1}/${d1} · ${d2}/${n2} = ${resN}/${resD} = ${simpN}/${simpD} ≈ ${(simpN / simpD).toFixed(3)}`}
      </div>

      {/* Number line 0..2 */}
      <svg viewBox="0 0 320 52" width="100%" style={{ maxWidth: 460 }}>
        <line x1="20" y1="28" x2="300" y2="28" stroke="var(--line-strong)" strokeWidth="2.5" />
        {[0, 0.5, 1, 1.5, 2].map(v => (
          <g key={v}>
            <line x1={20 + v * 140} y1="22" x2={20 + v * 140} y2="34" stroke="var(--muted)" strokeWidth="2" />
            <text x={20 + v * 140} y="48" textAnchor="middle" fontSize="11" fill="var(--muted)">{v}</text>
          </g>
        ))}
        <circle cx={20 + Math.min(2, val1) * 140} cy="28" r="6" fill="var(--accent)" />
        <text x={20 + Math.min(2, val1) * 140} y="15" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">A</text>
        <circle cx={20 + Math.min(2, val2) * 140} cy="28" r="6" fill="var(--cyan)" />
        <text x={20 + Math.min(2, val2) * 140} y="15" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--cyan)">B</text>
      </svg>
    </div>
  )
}

// 2. Negative Numbers Visualizer
function NegativesModel() {
  const [a, setA] = useState(-3)
  const [b, setB] = useState(-4)
  const [mode, setMode] = useState<'add' | 'sub' | 'mul'>('sub')
  const res = mode === 'add' ? a + b : mode === 'sub' ? a - b : a * b
  const toX = (v: number) => 160 + Math.max(-10, Math.min(10, v)) * 13

  return (
    <div className="stack">
      <div className="flex">
        {([['add', 'a + b'], ['sub', 'a − b'], ['mul', 'a · b (правило знаков)']] as const).map(([k, l]) => (
          <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)}>{l}</button>
        ))}
      </div>
      <div className="two-col">
        <label>Первое число a = {a}<input type="range" min={-8} max={8} value={a} onChange={e => setA(+e.target.value)} /></label>
        <label>Второе число b = {b}<input type="range" min={-8} max={8} value={b} onChange={e => setB(+e.target.value)} /></label>
      </div>
      <svg viewBox="0 0 320 90" width="100%" style={{ maxWidth: 500 }}>
        <line x1="15" y1="54" x2="305" y2="54" stroke="var(--line-strong)" strokeWidth="2.5" />
        {Array.from({ length: 21 }, (_, i) => i - 10).map(v => (
          <g key={v}>
            <line x1={toX(v)} y1={v === 0 ? 44 : 49} x2={toX(v)} y2={v === 0 ? 64 : 59} stroke={v === 0 ? 'var(--text)' : 'var(--muted)'} strokeWidth={v === 0 ? 2.5 : 1.2} />
            {v % 2 === 0 && <text x={toX(v)} y="78" textAnchor="middle" fontSize="10" fill="var(--muted)">{v}</text>}
          </g>
        ))}
        <path d={`M ${toX(0)} 54 Q ${(toX(0) + toX(a)) / 2} 22 ${toX(a)} 54`} fill="none" stroke="var(--accent)" strokeWidth="2.6" />
        <circle cx={toX(a)} cy="54" r="5" fill="var(--accent)" />
        {mode !== 'mul' && (
          <path d={`M ${toX(a)} 54 Q ${(toX(a) + toX(res)) / 2} 14 ${toX(res)} 54`} fill="none" stroke="var(--cyan)" strokeWidth="2.6" strokeDasharray="5 3" />
        )}
        <circle cx={toX(res)} cy="54" r="6.5" fill="#10B981" />
        <text x={toX(res)} y="15" textAnchor="middle" fontSize="12" fontWeight="700" fill="#10B981">{res}</text>
      </svg>
      <div className="formula-card">
        {mode === 'add' && `(${a}) + (${b}) = ${res}`}
        {mode === 'sub' && `(${a}) − (${b}) = (${a}) + (${-b}) = ${res}`}
        {mode === 'mul' && `(${a}) · (${b}) = ${res}`}
      </div>
      <p className="muted" style={{ margin: 0 }}>
        {mode === 'sub' && b < 0
          ? `Вычитание отрицательного (${b}) разворачивает направление назад-назад → движение ВПРАВО на ${Math.abs(b)}!`
          : mode === 'mul' && a < 0 && b < 0
            ? 'Два поворота на 180° (минус на минус) возвращают стрелку в положительное направление!'
            : 'Попробуй перевести оба ползунка в отрицательную область и посмотри на направление стрелки.'}
      </p>
    </div>
  )
}

// 3. Percents 10x10 Grid & Sequential Trap
function PercentsModel() {
  const [p, setP] = useState(20)
  const [base, setBase] = useState(1000)
  const up = base * (1 + p / 100)
  const upThenDown = up * (1 - p / 100)
  const netPct = Math.round((upThenDown / base) * 1000) / 10

  return (
    <div className="stack">
      <div className="two-col">
        <label>Процент изменения p = {p}%<input type="range" min={5} max={50} step={5} value={p} onChange={e => setP(+e.target.value)} /></label>
        <label>Исходная цена = {base} ₽<input type="range" min={200} max={2000} step={100} value={base} onChange={e => setBase(+e.target.value)} /></label>
      </div>
      <div className="two-col" style={{ alignItems: 'center' }}>
        <svg viewBox="0 0 210 210" width="190" height="190" aria-label="Сетка 10 на 10 процентов">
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
                rx="3"
                fill={active ? 'var(--accent)' : 'var(--surface)'}
                stroke="var(--line)"
              />
            )
          })}
        </svg>
        <div className="stack" style={{ gap: 8 }}>
          <div className="cozy-card" style={{ padding: 12 }}>
            <strong>Сначала +{p}%:</strong> {base} · {(1 + p / 100).toFixed(2)} = <b>{Math.round(up)} ₽</b>
          </div>
          <div className="cozy-card" style={{ padding: 12 }}>
            <strong>Потом −{p}% от НОВОЙ суммы:</strong> {Math.round(up)} · {(1 - p / 100).toFixed(2)} = <b>{Math.round(upThenDown)} ₽</b>
          </div>
          <div className="trap-note" style={{ margin: 0 }}>
            Итог: <b>{netPct}%</b> от исходной суммы (потеряно {(100 - netPct).toFixed(1)}%), потому что вторые {p}% брались от большей суммы {Math.round(up)} ₽!
          </div>
        </div>
      </div>
    </div>
  )
}

// 4. Interactive Equation Balance Scales
function BalanceModel() {
  // Equation: lx * x + lc = rx * x + rc (with true solution x = 3)
  const [lx, setLx] = useState(3)
  const [lc, setLc] = useState(4)
  const [rx, setRx] = useState(1)
  const [rc, setRc] = useState(10)
  const [log, setLog] = useState<string[]>(['Исходно: 3x + 4 = x + 10'])

  const reset = () => {
    setLx(3); setLc(4); setRx(1); setRc(10)
    setLog(['Исходно: 3x + 4 = x + 10'])
  }

  const fmtSide = (x: number, c: number) => {
    const parts: string[] = []
    if (x) parts.push(x === 1 ? 'x' : x === -1 ? '−x' : `${x}x`)
    if (c) parts.push(parts.length ? (c > 0 ? `+ ${c}` : `− ${Math.abs(c)}`) : String(c))
    return parts.join(' ') || '0'
  }

  const applyOp = (label: string, fn: (a: number, b: number, c: number, d: number) => [number, number, number, number]) => {
    const [nlx, nlc, nrx, nrc] = fn(lx, lc, rx, rc)
    setLx(nlx); setLc(nlc); setRx(nrx); setRc(nrc)
    setLog(prev => [...prev, `${label}  ⇒  ${fmtSide(nlx, nlc)} = ${fmtSide(nrx, nrc)}`])
  }

  const solved = (lx === 1 && lc === 0 && rx === 0) || (rx === 1 && rc === 0 && lx === 0)

  return (
    <div className="stack">
      <div className="formula-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>{fmtSide(lx, lc)} = {fmtSide(rx, rc)}</span>
        {solved && <span className="pill-ok">Решено! x = 3</span>}
      </div>

      <svg viewBox="0 0 340 130" width="100%" style={{ maxWidth: 460 }}>
        {/* Fulcrum & Beam */}
        <polygon points="155,118 185,118 170,86" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2" />
        <line x1="50" y1="84" x2="290" y2="84" stroke="var(--text)" strokeWidth="4" strokeLinecap="round" />
        {/* Left pan */}
        <line x1="78" y1="84" x2="78" y2="68" stroke="var(--muted)" strokeWidth="2" />
        <rect x="26" y="62" width="104" height="8" rx="4" fill="var(--accent)" />
        {/* Left weights */}
        {Array.from({ length: Math.min(6, Math.max(0, lx)) }, (_, i) => (
          <g key={`lx-${i}`} transform={`translate(${32 + i * 24}, 34)`}>
            <rect width="20" height="26" rx="5" fill="var(--accent)" />
            <text x="10" y="17" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">x</text>
          </g>
        ))}
        {lc > 0 && (
          <g transform="translate(32, 8)">
            <rect width="46" height="22" rx="6" fill="var(--peach)" stroke="var(--peach-ink)" />
            <text x="23" y="15" textAnchor="middle" fill="var(--peach-ink)" fontSize="11" fontWeight="700">+{lc}</text>
          </g>
        )}
        {/* Right pan */}
        <line x1="262" y1="84" x2="262" y2="68" stroke="var(--muted)" strokeWidth="2" />
        <rect x="210" y="62" width="104" height="8" rx="4" fill="var(--cyan)" />
        {Array.from({ length: Math.min(6, Math.max(0, rx)) }, (_, i) => (
          <g key={`rx-${i}`} transform={`translate(${216 + i * 24}, 34)`}>
            <rect width="20" height="26" rx="5" fill="var(--cyan)" />
            <text x="10" y="17" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">x</text>
          </g>
        ))}
        {rc > 0 && (
          <g transform="translate(262, 8)">
            <rect width="46" height="22" rx="6" fill="var(--mint)" stroke="var(--mint-ink)" />
            <text x="23" y="15" textAnchor="middle" fill="var(--mint-ink)" fontSize="11" fontWeight="700">+{rc}</text>
          </g>
        )}
      </svg>

      <div className="flex">
        <button type="button" onClick={() => applyOp('Вычли x с обеих чаш', (a, b, c, d) => [a - 1, b, c - 1, d])}>− x с обеих</button>
        <button type="button" onClick={() => applyOp('Вычли 4 с обеих чаш', (a, b, c, d) => [a, b - 4, c, d - 4])}>− 4 с обеих</button>
        <button type="button" onClick={() => applyOp('Вычли 1 с обеих чаш', (a, b, c, d) => [a, b - 1, c, d - 1])}>− 1 с обеих</button>
        <button type="button" disabled={lx % 2 !== 0 || lc % 2 !== 0 || rx % 2 !== 0 || rc % 2 !== 0} onClick={() => applyOp('Разделили обе чаши на 2', (a, b, c, d) => [a / 2, b / 2, c / 2, d / 2])}>÷ 2 обе чаши</button>
        <button type="button" onClick={reset}><RotateCcw size={14} /> Сброс</button>
      </div>

      <div className="cozy-card stack" style={{ gap: 4, padding: 12 }}>
        <small style={{ fontWeight: 700 }}>Цепочка равносильных шагов:</small>
        {log.map((l, i) => <small key={i}>{i + 1}. {l}</small>)}
      </div>
    </div>
  )
}

// 5. Short Multiplication Formulas Geometric Area Proof
function ShortMultModel() {
  const [formula, setFormula] = useState<'sum' | 'diff' | 'sqdiff'>('sum')
  const [a, setA] = useState(6)
  const [b, setB] = useState(3)
  const scale = 18
  const A = a * scale, B = b * scale

  return (
    <div className="stack">
      <div className="flex">
        <button type="button" aria-pressed={formula === 'sum'} onClick={() => setFormula('sum')}>(a + b)²</button>
        <button type="button" aria-pressed={formula === 'diff'} onClick={() => setFormula('diff')}>(a − b)²</button>
        <button type="button" aria-pressed={formula === 'sqdiff'} onClick={() => setFormula('sqdiff')}>a² − b²</button>
      </div>
      <div className="two-col">
        <label>Сторона a = {a}<input type="range" min={4} max={8} value={a} onChange={e => { const na = +e.target.value; setA(na); if (b >= na) setB(na - 1) }} /></label>
        <label>Сторона b = {b}<input type="range" min={1} max={a - 1} value={b} onChange={e => setB(+e.target.value)} /></label>
      </div>

      {formula === 'sum' && (
        <div className="two-col" style={{ alignItems: 'center' }}>
          <svg viewBox="0 0 220 220" width="205" height="205">
            <rect x="10" y="10" width={A} height={A} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2" />
            <text x={10 + A / 2} y={10 + A / 2 + 5} textAnchor="middle" fontWeight="700" fill="var(--accent)" fontSize="14">a² = {a * a}</text>
            <rect x={10 + A} y="10" width={B} height={A} fill="var(--mint)" stroke="var(--mint-ink)" strokeWidth="2" />
            <text x={10 + A + B / 2} y={10 + A / 2 + 4} textAnchor="middle" fontWeight="700" fill="var(--mint-ink)" fontSize="11">ab={a * b}</text>
            <rect x="10" y={10 + A} width={A} height={B} fill="var(--mint)" stroke="var(--mint-ink)" strokeWidth="2" />
            <text x={10 + A / 2} y={10 + A + B / 2 + 4} textAnchor="middle" fontWeight="700" fill="var(--mint-ink)" fontSize="11">ab={a * b}</text>
            <rect x={10 + A} y={10 + A} width={B} height={B} fill="var(--peach)" stroke="var(--peach-ink)" strokeWidth="2" />
            <text x={10 + A + B / 2} y={10 + A + B / 2 + 4} textAnchor="middle" fontWeight="700" fill="var(--peach-ink)" fontSize="11">b²={b * b}</text>
          </svg>
          <div className="stack" style={{ gap: 8 }}>
            <div className="formula-card">({a} + {b})² = {a}² + 2·{a}·{b} + {b}²</div>
            <p style={{ margin: 0 }}>Общий квадрат: <b>{(a + b) ** 2}</b></p>
            <p style={{ margin: 0 }}>Сумма 4 частей: <b>{a * a} + {a * b} + {a * b} + {b * b} = {(a + b) ** 2}</b></p>
            <small className="muted">Сразу видно, откуда берутся ДВА зелёных прямоугольника ab — поэтому (a+b)² ≠ a² + b²!</small>
          </div>
        </div>
      )}

      {formula === 'diff' && (
        <div className="two-col" style={{ alignItems: 'center' }}>
          <svg viewBox="0 0 200 200" width="195" height="195">
            <rect x="12" y="12" width={A} height={A} fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2" />
            <rect x="12" y="12" width={A - B} height={A - B} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2.4" />
            <text x={12 + (A - B) / 2} y={12 + (A - B) / 2 + 4} textAnchor="middle" fontWeight="700" fill="var(--accent)" fontSize="12">(a−b)²={(a - b) ** 2}</text>
            <rect x={12 + A - B} y={12 + A - B} width={B} height={B} fill="var(--peach)" stroke="var(--peach-ink)" strokeDasharray="3 2" />
            <text x={12 + A - B / 2} y={12 + A - B / 2 + 4} textAnchor="middle" fontSize="10" fill="var(--peach-ink)">+b²</text>
          </svg>
          <div className="stack" style={{ gap: 8 }}>
            <div className="formula-card">({a} − {b})² = {a}² − 2·{a}·{b} + {b}² = {(a - b) ** 2}</div>
            <small className="muted">Из большого квадрата a² мы вырезаем две полоски ab, но угловой квадратик b² вычитается ДВАЖДЫ — поэтому его возвращаем (+b²)!</small>
          </div>
        </div>
      )}

      {formula === 'sqdiff' && (
        <div className="two-col" style={{ alignItems: 'center' }}>
          <svg viewBox="0 0 240 160" width="230" height="150">
            <rect x="10" y="16" width={A} height={A - B} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2" />
            <text x={10 + A / 2} y={16 + (A - B) / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">a(a−b)</text>
            <rect x={10 + A} y="16" width={B} height={A - B} fill="var(--mint)" stroke="var(--mint-ink)" strokeWidth="2" />
            <text x={10 + A + B / 2} y={16 + (A - B) / 2 + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--mint-ink)">b(a−b)</text>
          </svg>
          <div className="stack" style={{ gap: 8 }}>
            <div className="formula-card">{a}² − {b}² = ({a} − {b})({a} + {b}) = {a - b} · {a + b} = {a * a - b * b}</div>
            <small className="muted">Вырезав из a² уголок b², оставшуюся Г-образную фигуру разрезаем и складываем в один прямоугольник со сторонами (a − b) и (a + b)!</small>
          </div>
        </div>
      )}
    </div>
  )
}

// 6. Quadratic Equation + Discriminant + Parabola Link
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
  for (let px = -6; px <= 6; px += 0.15) {
    const py = a * px * px + b * px + c
    if (py >= -8 && py <= 8) path += (path ? ' L ' : 'M ') + `${toX(px).toFixed(1)} ${toY(py).toFixed(1)}`
  }

  return (
    <div className="stack">
      <div className="formula-card">
        y = {a === 1 ? '' : a === -1 ? '−' : a}x² {b >= 0 ? `+ ${b}x` : `− ${Math.abs(b)}x`} {c >= 0 ? `+ ${c}` : `− ${Math.abs(c)}`} · D = {D}
      </div>
      <div className="two-col" style={{ alignItems: 'center' }}>
        <svg viewBox="0 0 320 220" width="100%" style={{ background: 'var(--surface)', borderRadius: 12 }}>
          <line x1="0" y1="110" x2="320" y2="110" stroke="var(--line-strong)" strokeWidth="1.6" />
          <line x1="160" y1="0" x2="160" y2="220" stroke="var(--line-strong)" strokeWidth="1.6" />
          <line x1={toX(x0)} y1="0" x2={toX(x0)} y2="220" stroke="var(--cyan)" strokeDasharray="4 4" strokeWidth="1.2" />
          {path && <path d={path} fill="none" stroke="var(--accent)" strokeWidth="2.8" />}
          <circle cx={toX(x0)} cy={toY(y0)} r="5" fill="var(--cyan)" />
          {roots.map((r, i) => (
            <g key={i}>
              <circle cx={toX(r)} cy={110} r="5.5" fill="#10B981" />
              <text x={toX(r)} y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill="#10B981">{r.toFixed(1)}</text>
            </g>
          ))}
        </svg>
        <div className="stack" style={{ gap: 8 }}>
          <label>a = {a} (ветви {a > 0 ? 'вверх' : 'вниз'})<input type="range" min={-2} max={2} step={1} value={a} onChange={e => { const v = +e.target.value; if (v !== 0) setA(v) }} /></label>
          <label>b = {b} (сдвиг вершины)<input type="range" min={-6} max={6} step={1} value={b} onChange={e => setB(+e.target.value)} /></label>
          <label>c = {c} (пересечение с Oy)<input type="range" min={-5} max={5} step={1} value={c} onChange={e => setC(+e.target.value)} /></label>
          <small>Вершина: ({x0.toFixed(2)}; {y0.toFixed(2)})</small>
          <small style={{ fontWeight: 700, color: D > 0 ? 'var(--mint-ink)' : D === 0 ? 'var(--accent)' : 'var(--error)' }}>
            {D > 0 ? `D > 0 → 2 корня: ${roots.map(r => r.toFixed(2)).join(' и ')}` : D === 0 ? `D = 0 → 1 корень (касание): ${x0.toFixed(2)}` : 'D < 0 → нет пересечений с осью Ox'}
          </small>
        </div>
      </div>
    </div>
  )
}

// 7. Inequalities & Interval Method + Sign Flip
function InequalitiesModel() {
  const [r1, setR1] = useState(-2)
  const [r2, setR2] = useState(3)
  const [strict, setStrict] = useState(true)
  const [flipped, setFlipped] = useState(false)
  const lo = Math.min(r1, r2), hi = Math.max(r1, r2)
  const toX = (x: number) => 160 + x * 22

  return (
    <div className="stack">
      <div className="flex">
        <button type="button" aria-pressed={strict} onClick={() => setStrict(s => !s)}>
          {strict ? 'Строгое (< / >) · выколотые точки' : 'Нестрогое (≤ / ≥) · закрашенные точки'}
        </button>
        <button type="button" aria-pressed={flipped} onClick={() => setFlipped(f => !f)}>
          Умножить обе части на (−1) {flipped ? '✓ Знак развёрнут!' : ''}
        </button>
      </div>
      <div className="two-col">
        <label>Корень r₁ = {r1}<input type="range" min={-5} max={4} value={r1} onChange={e => setR1(+e.target.value)} /></label>
        <label>Корень r₂ = {r2}<input type="range" min={-4} max={5} value={r2} onChange={e => setR2(+e.target.value)} /></label>
      </div>
      <div className="formula-card">
        {flipped ? `−(x − ${lo})(x − ${hi}) ${strict ? '>' : '≥'} 0` : `(x − ${lo})(x − ${hi}) ${strict ? '<' : '≤'} 0`}  ⇔  x ∈ {strict ? '(' : '['}{lo}; {hi}{strict ? ')' : ']'}
      </div>
      <svg viewBox="0 0 320 75" width="100%" style={{ maxWidth: 480 }}>
        <line x1="16" y1="42" x2="304" y2="42" stroke="var(--line-strong)" strokeWidth="2.5" />
        <line x1={toX(lo)} y1="42" x2={toX(hi)} y2="42" stroke="var(--accent)" strokeWidth="7" opacity="0.45" />
        <text x={(16 + toX(lo)) / 2} y="26" textAnchor="middle" fontWeight="700" fill="var(--muted)">{flipped ? '−' : '+'}</text>
        <text x={(toX(lo) + toX(hi)) / 2} y="26" textAnchor="middle" fontWeight="700" fill="var(--accent)">{flipped ? '+' : '−'}</text>
        <text x={(toX(hi) + 304) / 2} y="26" textAnchor="middle" fontWeight="700" fill="var(--muted)">{flipped ? '−' : '+'}</text>
        {[lo, hi].map((pt, i) => (
          <g key={i}>
            <circle cx={toX(pt)} cy="42" r="6" fill={strict ? 'var(--panel)' : 'var(--accent)'} stroke="var(--accent)" strokeWidth="2.5" />
            <text x={toX(pt)} y="64" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text)">{pt}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}

// 8. Progressions Comparison (Arithmetic vs Geometric)
function ProgressionsModel() {
  const [n, setN] = useState(6)
  const [d, setD] = useState(3)
  const [q, setQ] = useState(2)
  const ap = Array.from({ length: n }, (_, i) => 2 + i * d)
  const gp = Array.from({ length: n }, (_, i) => Math.round(2 * Math.pow(q, i)))
  const maxVal = Math.max(...ap, ...gp, 1)

  return (
    <div className="stack">
      <div className="two-col">
        <label>Число шагов n = {n}<input type="range" min={4} max={7} value={n} onChange={e => setN(+e.target.value)} /></label>
        <label>Шаг арифм. d = +{d}<input type="range" min={1} max={8} value={d} onChange={e => setD(+e.target.value)} /></label>
      </div>
      <label>Множитель геом. q = ×{q}<input type="range" min={2} max={3} value={q} onChange={e => setQ(+e.target.value)} /></label>
      <svg viewBox="0 0 320 150" width="100%" style={{ maxWidth: 480, background: 'var(--surface)', borderRadius: 12 }}>
        {ap.map((v, i) => {
          const x = 20 + i * (280 / n)
          const hA = (v / maxVal) * 110
          const hG = (gp[i] / maxVal) * 110
          return (
            <g key={i}>
              <rect x={x} y={130 - hA} width="14" height={hA} rx="3" fill="var(--accent)" />
              <rect x={x + 16} y={130 - hG} width="14" height={hG} rx="3" fill="var(--cyan)" />
              <text x={x + 15} y="145" textAnchor="middle" fontSize="10" fill="var(--muted)">n={i + 1}</text>
            </g>
          )
        })}
      </svg>
      <div className="two-col">
        <div className="cozy-card" style={{ padding: 10 }}>
          <strong style={{ color: 'var(--accent)' }}>Арифметическая (a₁=2, d={d}):</strong>
          <small style={{ display: 'block' }}>{ap.join(', ')} · Сумма S = {ap.reduce((a, b) => a + b, 0)}</small>
        </div>
        <div className="cozy-card" style={{ padding: 10 }}>
          <strong style={{ color: 'var(--cyan)' }}>Геометрическая (b₁=2, q={q}):</strong>
          <small style={{ display: 'block' }}>{gp.join(', ')} · Сумма S = {gp.reduce((a, b) => a + b, 0)}</small>
        </div>
      </div>
    </div>
  )
}

// 9. Probability Simulator (Coin / Dice / Urn)
function ProbabilityModel() {
  const [mode, setMode] = useState<'coin' | 'dice' | 'urn'>('coin')
  const [trials, setTrials] = useState(0)
  const [hits, setHits] = useState(0)

  const theory = mode === 'coin' ? 0.5 : mode === 'dice' ? 1 / 6 : 3 / 10
  const label = mode === 'coin' ? 'Выпадение орла (теория 0,500)' : mode === 'dice' ? 'Выпадение «6» на кубике (теория 0,167)' : 'Красный шар из 3 красных и 7 синих (теория 0,300)'

  const run = (count: number) => {
    let h = 0
    for (let i = 0; i < count; i++) {
      if (Math.random() < theory) h++
    }
    setTrials(t => t + count)
    setHits(x => x + h)
  }

  const switchMode = (m: 'coin' | 'dice' | 'urn') => {
    setMode(m); setTrials(0); setHits(0)
  }

  const freq = trials ? hits / trials : 0

  return (
    <div className="stack">
      <div className="flex">
        <button type="button" aria-pressed={mode === 'coin'} onClick={() => switchMode('coin')}>Монета</button>
        <button type="button" aria-pressed={mode === 'dice'} onClick={() => switchMode('dice')}>Кубик</button>
        <button type="button" aria-pressed={mode === 'urn'} onClick={() => switchMode('urn')}>Урна (3/10)</button>
      </div>
      <p className="muted" style={{ margin: 0 }}>{label}</p>
      <div className="flex">
        <button type="button" className="primary" onClick={() => run(1)}>+1 опыт</button>
        <button type="button" onClick={() => run(10)}>+10 опытов</button>
        <button type="button" onClick={() => run(100)}>+100 опытов</button>
        <button type="button" onClick={() => run(1000)}>+1000 опытов</button>
        <button type="button" onClick={() => { setTrials(0); setHits(0) }}><RotateCcw size={14} /> Сброс</button>
      </div>
      <div className="cozy-card stack" style={{ gap: 10 }}>
        <div className="row">
          <span>Испытаний: <b>{trials}</b> · Успехов: <b>{hits}</b></span>
          <span>Частота: <b style={{ color: 'var(--accent)' }}>{trials ? freq.toFixed(4) : '—'}</b> (теория {theory.toFixed(4)})</span>
        </div>
        <div className="stack" style={{ gap: 4 }}>
          <small>Экспериментальная частота</small>
          <div className="mini-bar"><i style={{ width: `${Math.min(100, freq * 100)}%` }} /></div>
          <small>Теоретическая вероятность</small>
          <div className="mini-bar"><i style={{ width: `${theory * 100}%`, background: 'var(--cyan)' }} /></div>
        </div>
      </div>
    </div>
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

      <section className="cozy-card stack">
        <div>
          <h3 style={{ margin: 0 }}>{meta.title}</h3>
          <small className="muted">{meta.subtitle}</small>
        </div>
        {active === 'fractions' && <FractionsModel />}
        {active === 'negatives' && <NegativesModel />}
        {active === 'percents' && <PercentsModel />}
        {active === 'balance' && <BalanceModel />}
        {active === 'short-mult' && <ShortMultModel />}
        {active === 'quadratic' && <QuadraticModel />}
        {active === 'inequalities' && <InequalitiesModel />}
        {active === 'progressions' && <ProgressionsModel />}
        {active === 'probability' && <ProbabilityModel />}
      </section>
    </div>
  )
}
