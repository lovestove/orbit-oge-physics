import { useMemo, useState } from 'react'
import { ZoomIn, ZoomOut, RotateCcw, Plus, Trash2, Check, Compass, Sparkles } from 'lucide-react'
import { parseAst, evalAst, type AstNode } from '../cas'
import { Math as MathTex, MathText } from '../../../core/MathText'
import { normalizeFormulaToLatex } from '../../../core/katex'
import { BrilliantFeedbackBanner, BrilliantStepCard } from '../../../core/BrilliantUI'

interface FnItem {
  id: string
  expr: string
  color: string
  visible: boolean
}

const COLORS = ['#2B6CF6', '#2EB84A', '#F5A623', '#7C5CFA']

const CHALLENGES = [
  {
    id: 'one-root',
    title: 'Один корень параболы',
    prompt: 'Подбери параметры $a, b, c$ для $y = ax^2 + bx + c$ так, чтобы парабола коснулась оси $Ox$ ровно в одной точке ($D = 0$).',
    preset: 'a*x^2 + b*x + c',
    check: (a: number, b: number, c: number) => a !== 0 && Math.abs(b * b - 4 * a * c) < 1e-6,
    hint: 'Например, $a = 1, b = -2, c = 1$ (или $a = 1, b = 4, c = 4$) $\\implies D = b^2 - 4ac = 0$.'
  },
  {
    id: 'vertex-target',
    title: 'Перемести вершину в (2; −1)',
    prompt: 'Измени параметры $a, b, c$ так, чтобы вершина параболы оказалась точно в точке $(2; -1)$.',
    preset: 'a*x^2 + b*x + c',
    check: (a: number, b: number, c: number) => {
      if (a === 0) return false
      const x0 = -b / (2 * a), y0 = a * x0 * x0 + b * x0 + c
      return Math.abs(x0 - 2) < 1e-6 && Math.abs(y0 + 1) < 1e-6
    },
    hint: 'При $a = 1$: $x_0 = -\\frac{b}{2} = 2 \\implies b = -4$; $y_0 = 4 - 8 + c = -1 \\implies c = 3$.'
  },
  {
    id: 'parallel-lines',
    title: 'Две параллельные прямые',
    prompt: 'Сделай так, чтобы прямая $y = kx + b$ никогда не пересеклась с прямой $y = 2x - 1$.',
    preset: 'k*x + b',
    second: '2*x - 1',
    check: (_a: number, b: number, _c: number, k: number) => Math.abs(k - 2) < 1e-6 && Math.abs(b + 1) > 1e-6,
    hint: 'Наклоны должны совпасть ($k = 2$), а высота старта различаться ($b \\neq -1$).'
  }
] as const

export function FunctionLab({ embedded = false }: { embedded?: boolean }) {
  const [fns, setFns] = useState<FnItem[]>([
    { id: 'f1', expr: 'a*x^2 + b*x + c', color: COLORS[0], visible: true },
    { id: 'f2', expr: 'k*x + 1', color: COLORS[1], visible: false }
  ])
  const [a, setA] = useState(1)
  const [b, setB] = useState(-2)
  const [c, setC] = useState(-3)
  const [k, setK] = useState(1)
  const [scanM, setScanM] = useState<number | null>(null)
  const [zoom, setZoom] = useState(28)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [drag, setDrag] = useState<{ x: number; y: number; px: number; py: number } | null>(null)
  const [challengeIdx, setChallengeIdx] = useState<number | null>(null)
  const [showHint, setShowHint] = useState(false)

  const W = 520, H = 340
  const cx = W / 2 + pan.x, cy = H / 2 + pan.y
  const toSvgX = (x: number) => cx + x * zoom
  const toSvgY = (y: number) => cy - y * zoom
  const fromSvgX = (sx: number) => (sx - cx) / zoom

  const env = useMemo(() => ({ a, b, c, k }), [a, b, c, k])

  const compiled = useMemo(() => {
    return fns.map(f => {
      try {
        return { ...f, ast: parseAst(f.expr) as AstNode | null, err: '' }
      } catch (e) {
        return { ...f, ast: null as AstNode | null, err: (e as Error).message }
      }
    })
  }, [fns])

  const paths = useMemo(() => {
    const xMin = fromSvgX(0) - 0.5
    const xMax = fromSvgX(W) + 0.5
    const step = (xMax - xMin) / 260
    return compiled.map(f => {
      if (!f.visible || !f.ast) return { id: f.id, color: f.color, segments: [] as string[], zeros: [] as number[], scanHits: [] as number[] }
      const segments: string[] = []
      const zeros: number[] = []
      const scanHits: number[] = []
      let cur = ''
      let prevY: number | null = null
      let prevX: number | null = null
      for (let x = xMin; x <= xMax; x += step) {
        try {
          const y = evalAst(f.ast, { ...env, x })
          if (!Number.isFinite(y) || Math.abs(y) > 40) {
            if (cur) { segments.push(cur); cur = '' }
            prevY = null; prevX = null
            continue
          }
          if (prevY !== null && Math.abs(y - prevY) > 12 / (zoom / 28)) {
            if (cur) { segments.push(cur); cur = '' }
          } else if (prevY !== null && prevX !== null) {
            if (prevY * y <= 0 && Math.abs(y - prevY) < 6) {
              const t = Math.abs(y - prevY) < 1e-9 ? 0.5 : Math.abs(prevY) / Math.abs(y - prevY)
              const root = prevX + t * (x - prevX)
              if (!zeros.some(z => Math.abs(z - root) < 0.15)) zeros.push(root)
            }
            if (scanM !== null) {
              const d0 = prevY - scanM, d1 = y - scanM
              if (d0 * d1 <= 0 && Math.abs(d1 - d0) < 6) {
                const t = Math.abs(d1 - d0) < 1e-9 ? 0.5 : Math.abs(d0) / Math.abs(d1 - d0)
                const hx = prevX + t * (x - prevX)
                if (!scanHits.some(z => Math.abs(z - hx) < 0.15)) scanHits.push(hx)
              }
            }
          }
          cur += (cur ? ' L ' : 'M ') + `${toSvgX(x).toFixed(1)} ${toSvgY(y).toFixed(1)}`
          prevY = y; prevX = x
        } catch {
          if (cur) { segments.push(cur); cur = '' }
          prevY = null; prevX = null
        }
      }
      if (cur) segments.push(cur)
      return { id: f.id, color: f.color, segments, zeros, scanHits }
    })
  }, [compiled, env, zoom, pan, scanM])

  const intersections = useMemo(() => {
    const vis = compiled.filter(f => f.visible && f.ast)
    if (vis.length < 2) return []
    const [f1, f2] = vis
    const pts: { x: number; y: number }[] = []
    const xMin = fromSvgX(0), xMax = fromSvgX(W)
    const step = (xMax - xMin) / 240
    let prevD: number | null = null, prevX = xMin
    for (let x = xMin; x <= xMax; x += step) {
      try {
        const y1 = evalAst(f1.ast!, { ...env, x }), y2 = evalAst(f2.ast!, { ...env, x })
        const d = y1 - y2
        if (prevD !== null && prevD * d <= 0 && Math.abs(d - prevD) < 8) {
          const t = Math.abs(d - prevD) < 1e-9 ? 0.5 : Math.abs(prevD) / Math.abs(d - prevD)
          const ix = prevX + t * (x - prevX)
          const iy = evalAst(f1.ast!, { ...env, x: ix })
          if (Number.isFinite(iy) && !pts.some(p => Math.abs(p.x - ix) < 0.15)) pts.push({ x: ix, y: iy })
        }
        prevD = d; prevX = x
      } catch {
        prevD = null
      }
    }
    return pts
  }, [compiled, env, zoom, pan])

  const activeChallenge = challengeIdx !== null ? CHALLENGES[challengeIdx] : null
  const challengePassed = activeChallenge ? activeChallenge.check(a, b, c, k) : false

  const startChallenge = (idx: number) => {
    const ch = CHALLENGES[idx]
    setChallengeIdx(idx)
    setShowHint(false)
    setPan({ x: 0, y: 0 }); setZoom(28)
    setFns([
      { id: 'f1', expr: ch.preset, color: COLORS[0], visible: true },
      ...('second' in ch && ch.second ? [{ id: 'f2', expr: ch.second, color: COLORS[1], visible: true }] : [])
    ])
    setA(1); setB(-1); setC(-2); setK(-1)
  }

  const addFn = () => {
    if (fns.length >= 4) return
    setFns([...fns, { id: 'f' + Date.now(), expr: '6/x', color: COLORS[fns.length % COLORS.length], visible: true }])
  }

  const tableXs = [-3, -2, -1, 0, 1, 2, 3]
  const firstAst = compiled.find(f => f.visible && f.ast)?.ast
  const isQuadraticPrimary = fns[0]?.expr.includes('a*x^2')
  const disc = b * b - 4 * a * c
  const vx = a !== 0 ? -b / (2 * a) : null
  const vy = vx !== null ? a * vx * vx + b * vx + c : null
  const primaryScanHits = paths[0]?.scanHits || []

  return (
    <div className="stack">
      {!embedded && (
        <div className="flex">
          <button type="button" aria-pressed={challengeIdx === null} onClick={() => setChallengeIdx(null)}>
            <Compass size={15} /> Свободное исследование
          </button>
          {CHALLENGES.map((ch, i) => (
            <button key={ch.id} type="button" aria-pressed={challengeIdx === i} onClick={() => startChallenge(i)}>
              <Sparkles size={15} /> {ch.title}
            </button>
          ))}
        </div>
      )}

      {activeChallenge && (
        <BrilliantStepCard badge="Миссия" badgeTone={challengePassed ? 'green' : 'amber'} title={activeChallenge.title}>
          <p style={{ margin: 0 }}><MathText text={activeChallenge.prompt} /></p>
          {challengePassed ? (
            <BrilliantFeedbackBanner ok title="Выполнено!" summary="Ты подобрал(а) точные параметры графика!" />
          ) : (
            <div className="flex">
              <button type="button" onClick={() => setShowHint(h => !h)}>
                {showHint ? 'Скрыть подсказку' : 'Нужна подсказка'}
              </button>
            </div>
          )}
          {showHint && !challengePassed && (
            <div className="br-callout is-amber"><MathText text={activeChallenge.hint} /></div>
          )}
        </BrilliantStepCard>
      )}

      <BrilliantStepCard badge="Живой график" badgeTone="blue">
        <div className="row">
          <div className="flex">
            <button type="button" onClick={() => setZoom(z => Math.min(64, z + 6))} aria-label="Приблизить"><ZoomIn size={16} /></button>
            <button type="button" onClick={() => setZoom(z => Math.max(12, z - 6))} aria-label="Отдалить"><ZoomOut size={16} /></button>
            <button type="button" onClick={() => { setPan({ x: 0, y: 0 }); setZoom(28) }}><RotateCcw size={15} /> Центр</button>
            <button type="button" aria-pressed={scanM !== null} onClick={() => setScanM(m => (m === null ? 0 : null))}>
              Прямая y = m (№ 22)
            </button>
          </div>
          <div className="flex">
            {([['a*x^2 + b*x + c', 'ax^2+bx+c'], ['k/x', '\\tfrac{k}{x}'], ['sqrt(x)', '\\sqrt{x}'], ['|x - 2| - 1', '|x-2|-1']] as const).map(([preset, tex]) => (
              <button key={preset} type="button" className="topic-chip" onClick={() => setFns(prev => prev.map((f, idx) => idx === 0 ? { ...f, expr: preset, visible: true } : f))}>
                <MathTex tex={tex} />
              </button>
            ))}
          </div>
        </div>

        <div className="br-canvas" style={{ padding: 6 }}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width="100%"
            style={{ touchAction: 'none', cursor: drag ? 'grabbing' : 'grab', userSelect: 'none' }}
            onPointerDown={e => {
              e.currentTarget.setPointerCapture(e.pointerId)
              setDrag({ x: e.clientX, y: e.clientY, px: pan.x, py: pan.y })
            }}
            onPointerMove={e => {
              if (!drag) return
              const rect = e.currentTarget.getBoundingClientRect()
              setPan({ x: drag.px + (e.clientX - drag.x) * (W / rect.width), y: drag.py + (e.clientY - drag.y) * (H / rect.height) })
            }}
            onPointerUp={() => setDrag(null)}
          >
            {Array.from({ length: 33 }, (_, i) => i - 16).map(v => (
              <g key={v}>
                <line x1={toSvgX(v)} y1={0} x2={toSvgX(v)} y2={H} stroke="var(--line)" strokeWidth={v === 0 ? 0 : 1} />
                <line x1={0} y1={toSvgY(v)} x2={W} y2={toSvgY(v)} stroke="var(--line)" strokeWidth={v === 0 ? 0 : 1} />
                {v !== 0 && v % 2 === 0 && (
                  <>
                    <text x={toSvgX(v)} y={Math.min(H - 6, Math.max(14, cy + 14))} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--muted)">{v}</text>
                    <text x={Math.min(W - 14, Math.max(14, cx - 10))} y={toSvgY(v) + 3} textAnchor="end" fontSize="10" fontWeight="600" fill="var(--muted)">{v}</text>
                  </>
                )}
              </g>
            ))}
            <line x1={0} y1={cy} x2={W} y2={cy} stroke="var(--text)" strokeWidth="2" opacity="0.7" />
            <line x1={cx} y1={0} x2={cx} y2={H} stroke="var(--text)" strokeWidth="2" opacity="0.7" />

            {scanM !== null && (
              <g>
                <line x1={0} y1={toSvgY(scanM)} x2={W} y2={toSvgY(scanM)} stroke="#F5A623" strokeWidth="2.6" strokeDasharray="7 4" />
                <text x={10} y={Math.max(14, toSvgY(scanM) - 7)} fontSize="12" fontWeight="800" fill="#C77F0B">
                  y = {scanM} ({primaryScanHits.length} пересеч.)
                </text>
                {primaryScanHits.map((hx, i) => (
                  <circle key={i} cx={toSvgX(hx)} cy={toSvgY(scanM)} r="5.5" fill="#F5A623" stroke="#fff" strokeWidth="2" />
                ))}
              </g>
            )}

            {paths.map(p => (
              <g key={p.id}>
                {p.segments.map((d, idx) => (
                  <path key={idx} d={d} fill="none" stroke={p.color} strokeWidth="3.2" strokeLinecap="round" />
                ))}
                {p.zeros.map((z, idx) => (
                  <circle key={idx} cx={toSvgX(z)} cy={cy} r="5" fill={p.color} stroke="#fff" strokeWidth="2" />
                ))}
              </g>
            ))}

            {isQuadraticPrimary && vx !== null && vy !== null && (
              <g>
                <circle cx={toSvgX(vx)} cy={toSvgY(vy)} r="6" fill="#7C5CFA" stroke="#fff" strokeWidth="2" />
                <text x={toSvgX(vx) + 9} y={toSvgY(vy) - 7} fontSize="11.5" fontWeight="800" fill="#7C5CFA">({vx.toFixed(1)}; {vy.toFixed(1)})</text>
              </g>
            )}

            {intersections.map((pt, i) => (
              <g key={i}>
                <circle cx={toSvgX(pt.x)} cy={toSvgY(pt.y)} r="6" fill="#F05252" stroke="#fff" strokeWidth="2" />
                <text x={toSvgX(pt.x) + 9} y={toSvgY(pt.y) + 15} fontSize="11.5" fontWeight="800" fill="#F05252">({pt.x.toFixed(1)}; {pt.y.toFixed(1)})</text>
              </g>
            ))}
          </svg>
        </div>

        {/* Function inputs with live KaTeX badges */}
        <div className="stack" style={{ gap: 8 }}>
          {compiled.map((f, idx) => (
            <div key={f.id} className="stack" style={{ gap: 4 }}>
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                <input
                  type="checkbox"
                  checked={f.visible}
                  aria-label={`Показать функцию ${idx + 1}`}
                  onChange={e => setFns(prev => prev.map(x => x.id === f.id ? { ...x, visible: e.target.checked } : x))}
                />
                <span style={{ width: 14, height: 14, borderRadius: 99, background: f.color, flexShrink: 0 }} />
                <MathTex tex="y =" />
                <input
                  value={f.expr}
                  aria-label={`Формула функции ${idx + 1}`}
                  style={{ flex: 1, minWidth: 120 }}
                  onChange={e => setFns(prev => prev.map(x => x.id === f.id ? { ...x, expr: e.target.value } : x))}
                />
                {fns.length > 1 && (
                  <button type="button" onClick={() => setFns(prev => prev.filter(x => x.id !== f.id))} aria-label="Удалить функцию">
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
              {f.expr.trim() && !f.err && (
                <div style={{ paddingLeft: 28, fontSize: 13.5, color: f.color }}>
                  <MathTex tex={`y = ${normalizeFormulaToLatex(f.expr)}`} color={f.color} />
                </div>
              )}
              {f.err && <small className="error">{f.err}</small>}
            </div>
          ))}
          {fns.length < 4 && (
            <button type="button" onClick={addFn} style={{ alignSelf: 'start' }}><Plus size={15} /> Добавить график</button>
          )}
        </div>

        {/* Plain-Russian Parameter Sliders */}
        <div className="two-col">
          <label><strong>a = {a}</strong> <small className="muted">(ветви вверх/вниз и ширина)</small><input type="range" min={-3} max={3} step={0.5} value={a} onChange={e => setA(+e.target.value)} /></label>
          <label><strong>b = {b}</strong> <small className="muted">(сдвигает вершину вбок)</small><input type="range" min={-6} max={6} step={0.5} value={b} onChange={e => setB(+e.target.value)} /></label>
          <label><strong>c = {c}</strong> <small className="muted">(высота пересечения оси Oy)</small><input type="range" min={-6} max={6} step={0.5} value={c} onChange={e => setC(+e.target.value)} /></label>
          <label><strong>k = {k}</strong> <small className="muted">(крутизна наклона / гипербола)</small><input type="range" min={-4} max={4} step={0.5} value={k} onChange={e => setK(+e.target.value)} /></label>
        </div>

        {scanM !== null && (
          <div className="br-callout is-amber stack" style={{ gap: 6 }}>
            <div className="row">
              <strong>Линейка <MathTex tex={`y = ${scanM}`} /></strong>
              <span className="pill-ok"><Check size={13} /> Пересечений: {primaryScanHits.length}</span>
            </div>
            <input type="range" min={-6} max={6} step={0.5} value={scanM} onChange={e => setScanM(+e.target.value)} aria-label="Положение прямой y = m" />
          </div>
        )}

        <div className="two-col">
          <div className="br-callout is-blue stack" style={{ gap: 4 }}>
            <strong style={{ fontSize: 14 }}>Что видно прямо сейчас</strong>
            {isQuadraticPrimary && vx !== null && vy !== null && (
              <small>Вершина: <MathTex tex={`(${vx.toFixed(1)};\\,${vy.toFixed(1)})`} /> · <MathTex tex={`D = ${disc.toFixed(1)}`} /></small>
            )}
            <small>Нули (где <MathTex tex="y = 0" />): {paths[0]?.zeros.length ? paths[0].zeros.map(z => z.toFixed(2)).join(', ') : 'нет в кадре'}</small>
            {intersections.length > 0 && (
              <small>Пересечения графиков: {intersections.map(p => `(${p.x.toFixed(1)}; ${p.y.toFixed(1)})`).join(', ')}</small>
            )}
          </div>
          {firstAst && (
            <div className="br-scroll-x">
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '4px 6px', borderBottom: '2px solid var(--line)' }}><MathTex tex="x" /></th>
                    {tableXs.map(x => <th key={x} style={{ padding: '4px 6px', borderBottom: '2px solid var(--line)' }}>{x}</th>)}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 700, padding: '4px 6px' }}><MathTex tex="y" /></td>
                    {tableXs.map(x => {
                      let txt = '—'
                      try {
                        const y = evalAst(firstAst, { ...env, x })
                        if (Number.isFinite(y)) txt = String(Math.round(y * 100) / 100)
                      } catch {}
                      return <td key={x} style={{ textAlign: 'center', padding: '4px 6px' }}>{txt}</td>
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </BrilliantStepCard>
    </div>
  )
}
