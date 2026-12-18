import { useMemo, useState } from 'react'
import { ZoomIn, ZoomOut, RotateCcw, Plus, Trash2, Check, Compass, Sparkles } from 'lucide-react'
import { parseAst, evalAst, type AstNode } from '../cas'

interface FnItem {
  id: string
  expr: string
  color: string
  visible: boolean
}

const COLORS = ['#0D9488', '#4F46E5', '#EA580C', '#DB2777']

const CHALLENGES = [
  {
    id: 'one-root',
    title: 'Один корень параболы',
    prompt: 'Подбери параметры a, b, c для y = a*x^2 + b*x + c так, чтобы парабола касалась оси Ox ровно в одной точке (D = 0).',
    preset: 'a*x^2 + b*x + c',
    check: (a: number, b: number, c: number) => a !== 0 && Math.abs(b * b - 4 * a * c) < 1e-6,
    hint: 'Например, a = 1, b = -2, c = 1 (или a = 1, b = 4, c = 4) → D = b² − 4ac = 0!'
  },
  {
    id: 'vertex-target',
    title: 'Перемести вершину в (2; −1)',
    prompt: 'Измени параметры a, b, c так, чтобы вершина параболы y = a*x^2 + b*x + c оказалась точно в точке (2; −1).',
    preset: 'a*x^2 + b*x + c',
    check: (a: number, b: number, c: number) => {
      if (a === 0) return false
      const x0 = -b / (2 * a), y0 = a * x0 * x0 + b * x0 + c
      return Math.abs(x0 - 2) < 1e-6 && Math.abs(y0 + 1) < 1e-6
    },
    hint: 'При a = 1: x₀ = −b/2 = 2 ⇒ b = −4; y₀ = 4 − 8 + c = −1 ⇒ c = 3!'
  },
  {
    id: 'parallel-lines',
    title: 'Две параллельные прямые без пересечений',
    prompt: 'Сделай так, чтобы прямая y = k*x + b не имела общих точек с прямой y = 2*x − 1.',
    preset: 'k*x + b',
    second: '2*x - 1',
    check: (_a: number, b: number, _c: number, k: number) => Math.abs(k - 2) < 1e-6 && Math.abs(b + 1) > 1e-6,
    hint: 'Угловые коэффициенты должны совпасть (k = 2), а свободные члены различаться (b ≠ −1).'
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

  // Build SVG polylines with discontinuity/asymptote splitting
  const paths = useMemo(() => {
    const xMin = fromSvgX(0) - 0.5
    const xMax = fromSvgX(W) + 0.5
    const step = (xMax - xMin) / 260
    return compiled.map(f => {
      if (!f.visible || !f.ast) return { id: f.id, color: f.color, segments: [] as string[], zeros: [] as number[] }
      const segments: string[] = []
      const zeros: number[] = []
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
          // Detect vertical asymptote jump
          if (prevY !== null && Math.abs(y - prevY) > 12 / (zoom / 28)) {
            if (cur) { segments.push(cur); cur = '' }
          } else if (prevY !== null && prevX !== null && prevY * y <= 0 && Math.abs(y - prevY) < 6) {
            // Linear root refinement
            const t = Math.abs(y - prevY) < 1e-9 ? 0.5 : Math.abs(prevY) / Math.abs(y - prevY)
            const root = prevX + t * (x - prevX)
            if (!zeros.some(z => Math.abs(z - root) < 0.15)) zeros.push(root)
          }
          const sx = toSvgX(x).toFixed(1), sy = toSvgY(y).toFixed(1)
          cur += (cur ? ' L ' : 'M ') + `${sx} ${sy}`
          prevY = y; prevX = x
        } catch {
          if (cur) { segments.push(cur); cur = '' }
          prevY = null; prevX = null
        }
      }
      if (cur) segments.push(cur)
      return { id: f.id, color: f.color, segments, zeros }
    })
  }, [compiled, env, zoom, pan])

  // Intersections between first two visible functions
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

  // Value table for first visible function
  const tableXs = [-3, -2, -1, 0, 1, 2, 3]
  const firstAst = compiled.find(f => f.visible && f.ast)?.ast
  const isQuadraticPrimary = fns[0]?.expr.includes('a*x^2')
  const disc = b * b - 4 * a * c
  const vx = a !== 0 ? -b / (2 * a) : null
  const vy = vx !== null ? a * vx * vx + b * vx + c : null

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
        <div className={`cozy-card stack ${challengePassed ? 'is-ok' : ''}`} style={{ gap: 8, borderColor: challengePassed ? 'var(--mint-ink)' : 'var(--accent)' }}>
          <div className="row">
            <strong>{activeChallenge.title}</strong>
            {challengePassed ? <span className="pill-ok"><Check size={14} /> Выполнено!</span> : <button type="button" onClick={() => setShowHint(h => !h)}>Подсказка</button>}
          </div>
          <p style={{ margin: 0 }}>{activeChallenge.prompt}</p>
          {showHint && <small className="muted">{activeChallenge.hint}</small>}
        </div>
      )}

      <div className="cozy-card stack" style={{ gap: 12 }}>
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
            {['a*x^2 + b*x + c', 'k/x', 'sqrt(x)', '|x - 2| - 1'].map(preset => (
              <button key={preset} type="button" className="topic-chip" onClick={() => setFns(prev => prev.map((f, idx) => idx === 0 ? { ...f, expr: preset, visible: true } : f))}>
                {preset}
              </button>
            ))}
          </div>
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          style={{ background: 'var(--surface)', borderRadius: 14, touchAction: 'none', cursor: drag ? 'grabbing' : 'grab', userSelect: 'none' }}
          onPointerDown={e => {
            e.currentTarget.setPointerCapture(e.pointerId)
            setDrag({ x: e.clientX, y: e.clientY, px: pan.x, py: pan.y })
          }}
          onPointerMove={e => {
            if (!drag) return
            const rect = e.currentTarget.getBoundingClientRect()
            const sx = W / rect.width, sy = H / rect.height
            setPan({ x: drag.px + (e.clientX - drag.x) * sx, y: drag.py + (e.clientY - drag.y) * sy })
          }}
          onPointerUp={() => setDrag(null)}
        >
          {/* Grid lines */}
          {Array.from({ length: 33 }, (_, i) => i - 16).map(v => (
            <g key={v}>
              <line x1={toSvgX(v)} y1={0} x2={toSvgX(v)} y2={H} stroke="var(--line)" strokeWidth={v === 0 ? 0 : 1} />
              <line x1={0} y1={toSvgY(v)} x2={W} y2={toSvgY(v)} stroke="var(--line)" strokeWidth={v === 0 ? 0 : 1} />
              {v !== 0 && v % 2 === 0 && (
                <>
                  <text x={toSvgX(v)} y={Math.min(H - 6, Math.max(14, cy + 14))} textAnchor="middle" fontSize="10" fill="var(--muted)">{v}</text>
                  <text x={Math.min(W - 14, Math.max(14, cx - 10))} y={toSvgY(v) + 3} textAnchor="end" fontSize="10" fill="var(--muted)">{v}</text>
                </>
              )}
            </g>
          ))}
          {/* Axes */}
          <line x1={0} y1={cy} x2={W} y2={cy} stroke="var(--text)" strokeWidth="1.8" opacity="0.7" />
          <line x1={cx} y1={0} x2={cx} y2={H} stroke="var(--text)" strokeWidth="1.8" opacity="0.7" />

          {/* Optional OGE #22 scanline y = m */}
          {scanM !== null && (
            <g>
              <line x1={0} y1={toSvgY(scanM)} x2={W} y2={toSvgY(scanM)} stroke="#F59E0B" strokeWidth="2" strokeDasharray="6 4" />
              <text x={10} y={toSvgY(scanM) - 6} fontSize="12" fontWeight="700" fill="#F59E0B">y = {scanM}</text>
            </g>
          )}

          {/* Curves */}
          {paths.map(p => (
            <g key={p.id}>
              {p.segments.map((d, idx) => (
                <path key={idx} d={d} fill="none" stroke={p.color} strokeWidth="2.8" strokeLinecap="round" />
              ))}
              {p.zeros.map((z, idx) => (
                <circle key={idx} cx={toSvgX(z)} cy={cy} r="4.5" fill={p.color} stroke="var(--panel)" strokeWidth="1.5" />
              ))}
            </g>
          ))}

          {/* Parabola vertex marker */}
          {isQuadraticPrimary && vx !== null && vy !== null && (
            <g>
              <circle cx={toSvgX(vx)} cy={toSvgY(vy)} r="5.5" fill="#F59E0B" stroke="var(--panel)" strokeWidth="1.5" />
              <text x={toSvgX(vx) + 8} y={toSvgY(vy) - 6} fontSize="11" fontWeight="700" fill="#F59E0B">({vx.toFixed(1)}; {vy.toFixed(1)})</text>
            </g>
          )}

          {/* Intersections */}
          {intersections.map((pt, i) => (
            <g key={i}>
              <circle cx={toSvgX(pt.x)} cy={toSvgY(pt.y)} r="5.5" fill="#EF4444" stroke="#fff" strokeWidth="1.5" />
              <text x={toSvgX(pt.x) + 8} y={toSvgY(pt.y) + 14} fontSize="11" fontWeight="700" fill="#EF4444">({pt.x.toFixed(1)}; {pt.y.toFixed(1)})</text>
            </g>
          ))}
        </svg>

        {/* Function inputs */}
        <div className="stack" style={{ gap: 8 }}>
          {compiled.map((f, idx) => (
            <div key={f.id} className="row" style={{ gap: 8 }}>
              <input
                type="checkbox"
                checked={f.visible}
                aria-label={`Показать функцию ${idx + 1}`}
                onChange={e => setFns(prev => prev.map(x => x.id === f.id ? { ...x, visible: e.target.checked } : x))}
              />
              <span style={{ width: 12, height: 12, borderRadius: 99, background: f.color, flexShrink: 0 }} />
              <span style={{ fontWeight: 700 }}>y =</span>
              <input
                value={f.expr}
                aria-label={`Формула функции ${idx + 1}`}
                style={{ flex: 1 }}
                onChange={e => setFns(prev => prev.map(x => x.id === f.id ? { ...x, expr: e.target.value } : x))}
              />
              {fns.length > 1 && (
                <button type="button" onClick={() => setFns(prev => prev.filter(x => x.id !== f.id))} aria-label="Удалить функцию">
                  <Trash2 size={15} />
                </button>
              )}
              {f.err && <small className="error">{f.err}</small>}
            </div>
          ))}
          {fns.length < 4 && (
            <button type="button" onClick={addFn} style={{ justifySelf: 'start' }}><Plus size={15} /> Добавить график</button>
          )}
        </div>

        {/* Parameter Sliders */}
        <div className="two-col">
          <label>Параметр a = {a}<input type="range" min={-3} max={3} step={0.5} value={a} onChange={e => setA(+e.target.value)} /></label>
          <label>Параметр b = {b}<input type="range" min={-6} max={6} step={0.5} value={b} onChange={e => setB(+e.target.value)} /></label>
          <label>Параметр c = {c}<input type="range" min={-6} max={6} step={0.5} value={c} onChange={e => setC(+e.target.value)} /></label>
          <label>Параметр k = {k}<input type="range" min={-4} max={4} step={0.5} value={k} onChange={e => setK(+e.target.value)} /></label>
        </div>

        {scanM !== null && (
          <label>Горизонтальная прямая y = {scanM}<input type="range" min={-6} max={6} step={0.5} value={scanM} onChange={e => setScanM(+e.target.value)} /></label>
        )}

        {/* Synchronized diagnostics & value table */}
        <div className="two-col">
          <div className="stack" style={{ gap: 4 }}>
            <strong style={{ fontSize: 14 }}>Свойства графика</strong>
            {isQuadraticPrimary && vx !== null && vy !== null && (
              <small>Вершина: ({vx.toFixed(2)}; {vy.toFixed(2)}) · D = {disc.toFixed(2)}</small>
            )}
            <small>Нули f₁(x) = 0: {paths[0]?.zeros.length ? paths[0].zeros.map(z => z.toFixed(2)).join(', ') : 'нет в видимой области'}</small>
            {intersections.length > 0 && (
              <small>Пересечения f₁ и f₂: {intersections.map(p => `(${p.x.toFixed(2)}; ${p.y.toFixed(2)})`).join(', ')}</small>
            )}
          </div>
          {firstAst && (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '2px 6px', borderBottom: '1px solid var(--line)' }}>x</th>
                    {tableXs.map(x => <th key={x} style={{ padding: '2px 6px', borderBottom: '1px solid var(--line)' }}>{x}</th>)}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 700, padding: '2px 6px' }}>y</td>
                    {tableXs.map(x => {
                      let txt = '—'
                      try {
                        const y = evalAst(firstAst, { ...env, x })
                        if (Number.isFinite(y)) txt = String(Math.round(y * 100) / 100)
                      } catch {}
                      return <td key={x} style={{ textAlign: 'center', padding: '2px 6px' }}>{txt}</td>
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
