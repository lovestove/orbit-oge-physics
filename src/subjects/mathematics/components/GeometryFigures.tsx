import type { GeometryTheoremId } from './GeometryLab'

export const GEO_BLUE = '#2B6CF6'
export const GEO_GREEN = '#2EB84A'
export const GEO_AMBER = '#F5A623'
export const GEO_PURPLE = '#7C5CFA'
export const GEO_CORAL = '#F05252'

export interface Pt { x: number; y: number }

export interface GeoState {
  legA: number
  legB: number
  tri: { A: Pt; B: Pt; C: Pt }
  circleB: number
  arcHalf: number
  chordShift: number
  chordAngle: number
  simK: number
  trapA: number
  trapB: number
  trapH: number
  paraSlide: number
  trapCopy: boolean
  congMode: 'SSS' | 'SAS' | 'ASA' | 'AAA'
  congScale: number
  isoHalf: number
  isoH: number
}

function tickMark(x1: number, y1: number, x2: number, y2: number, count: number, color: string) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
  const len = Math.hypot(x2 - x1, y2 - y1) || 1
  const nx = -(y2 - y1) / len, ny = (x2 - x1) / len
  const tx = (x2 - x1) / len, ty = (y2 - y1) / len
  const lines = []
  for (let i = 0; i < count; i++) {
    const off = (i - (count - 1) / 2) * 5
    lines.push(
      <line
        key={i}
        x1={mx + tx * off - nx * 5.5}
        y1={my + ty * off - ny * 5.5}
        x2={mx + tx * off + nx * 5.5}
        y2={my + ty * off + ny * 5.5}
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    )
  }
  return <g>{lines}</g>
}

function angleArc(vx: number, vy: number, p1: Pt, p2: Pt, r: number, color: string, fillAlpha = 0.22) {
  const a1 = Math.atan2(p1.y - vy, p1.x - vx)
  const a2 = Math.atan2(p2.y - vy, p2.x - vx)
  let diff = a2 - a1
  while (diff > Math.PI) diff -= 2 * Math.PI
  while (diff < -Math.PI) diff += 2 * Math.PI
  const start = a1
  const end = a1 + diff
  const sx = vx + r * Math.cos(start), sy = vy + r * Math.sin(start)
  const ex = vx + r * Math.cos(end), ey = vy + r * Math.sin(end)
  const sweep = diff >= 0 ? 1 : 0
  return (
    <path
      d={`M ${vx} ${vy} L ${sx} ${sy} A ${r} ${r} 0 0 ${sweep} ${ex} ${ey} Z`}
      fill={color}
      fillOpacity={fillAlpha}
      stroke={color}
      strokeWidth="2"
    />
  )
}

function parallelArrow(mx: number, my: number, color: string) {
  return <polyline points={`${mx - 6},${my - 4} ${mx + 2},${my} ${mx - 6},${my + 4}`} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
}

function rightAngleSq(vx: number, vy: number, ux: number, uy: number, wx: number, wy: number, size: number, color: string) {
  const p1 = { x: vx + ux * size, y: vy + uy * size }
  const p2 = { x: vx + ux * size + wx * size, y: vy + uy * size + wy * size }
  const p3 = { x: vx + wx * size, y: vy + wy * size }
  return <polyline points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`} fill="none" stroke={color} strokeWidth="2" />
}

function handle(cx: number, cy: number, color: string, label: string, onDown: (e: React.PointerEvent<SVGCircleElement>) => void, lyOff = -16, lxOff = 0) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="17" fill="transparent" style={{ cursor: 'grab' }} onPointerDown={onDown} />
      <circle cx={cx} cy={cy} r="9.5" fill={color} stroke="#fff" strokeWidth="2.8" className="br-geo-handle" onPointerDown={onDown} />
      <text x={cx + lxOff} y={cy + lyOff} textAnchor="middle" fontSize="12.5" fontWeight="800" fill="var(--text)">{label}</text>
    </g>
  )
}

export function renderGeometryFigure(
  id: GeometryTheoremId,
  s: GeoState,
  uScale: number,
  startDrag: (name: string) => (e: React.PointerEvent<SVGCircleElement>) => void
) {
  const { tri, legA, legB, circleB, arcHalf, chordShift, chordAngle, simK, trapA, trapB, trapH, paraSlide, trapCopy, congMode, congScale, isoHalf, isoH } = s

  // 1. PYTHAGORAS — 3 real squares (including rotated square on hypotenuse!)
  if (id === 'pythagoras') {
    const cx = 166, cy = 204
    const ax = cx + legB, ay = cy
    const bx = cx, by = cy - legA
    // Outward normal from hypotenuse AB (from A to B)
    const dx = bx - ax, dy = by - ay
    const hyp = Math.hypot(dx, dy)
    const nx = -dy, ny = dx
    const c2x = bx + nx, c2y = by + ny
    const d2x = ax + nx, d2y = ay + ny
    const pa = legA / uScale, pb = legB / uScale, pc = hyp / uScale
    const fitB = Math.min(68, legB)
    return (
      <g>
        {/* Square on vertical leg a */}
        <rect x={cx - legA} y={by} width={legA} height={legA} fill="#DBEAFE" fillOpacity="0.85" stroke={GEO_BLUE} strokeWidth="2" rx="2" />
        <text x={cx - legA / 2} y={by + legA / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill={GEO_BLUE}>a²={(pa * pa).toFixed(1)}</text>
        {/* Square on horizontal leg b */}
        <rect x={cx} y={cy} width={legB} height={fitB} fill="#DCFCE7" fillOpacity="0.85" stroke={GEO_GREEN} strokeWidth="2" rx="2" />
        <text x={cx + legB / 2} y={cy + fitB / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#146326">b²={(pb * pb).toFixed(1)}</text>
        {/* Rotated square on hypotenuse c */}
        <polygon points={`${ax},${ay} ${bx},${by} ${c2x},${c2y} ${d2x},${d2y}`} fill="#F2EEFF" fillOpacity="0.72" stroke={GEO_PURPLE} strokeWidth="2" strokeLinejoin="round" />
        <text x={(ax + bx + c2x + d2x) / 4} y={(ay + by + c2y + d2y) / 4 + 4} textAnchor="middle" fontSize="11.5" fontWeight="800" fill={GEO_PURPLE}>c²={(pc * pc).toFixed(1)}</text>
        {/* Triangle */}
        <polygon points={`${cx},${cy} ${ax},${ay} ${bx},${by}`} fill="var(--panel)" fillOpacity="0.92" stroke="var(--text)" strokeWidth="2.8" strokeLinejoin="round" />
        {rightAngleSq(cx, cy, 1, 0, 0, -1, 13, GEO_CORAL)}
        <text x={cx - 14} y={cy + 15} fontSize="11.5" fontWeight="800" fill="var(--text)">C</text>
        {handle(ax, ay, GEO_GREEN, 'A', startDrag('pythA'), 20, 14)}
        {handle(bx, by, GEO_BLUE, 'B', startDrag('pythB'), -14, -4)}
      </g>
    )
  }

  // 2. TRIANGLE SUM — Parallel line through B with colored alternate angles forming 180°
  if (id === 'triangle-sum') {
    const baseDx = tri.C.x - tri.A.x, baseDy = tri.C.y - tri.A.y
    const blen = Math.hypot(baseDx, baseDy) || 1
    const ux = baseDx / blen, uy = baseDy / blen
    const L1 = { x: tri.B.x - ux * 150, y: tri.B.y - uy * 150 }
    const L2 = { x: tri.B.x + ux * 150, y: tri.B.y + uy * 150 }
    return (
      <g>
        <line x1={L1.x} y1={L1.y} x2={L2.x} y2={L2.y} stroke={GEO_PURPLE} strokeWidth="2" strokeDasharray="6 4" />
        <polygon points={`${tri.A.x},${tri.A.y} ${tri.B.x},${tri.B.y} ${tri.C.x},${tri.C.y}`} fill="var(--accent-soft)" fillOpacity="0.35" stroke="var(--text)" strokeWidth="2.6" strokeLinejoin="round" />
        {/* Colored angles at A, B, C */}
        {angleArc(tri.A.x, tri.A.y, tri.B, tri.C, 26, GEO_BLUE)}
        {angleArc(tri.C.x, tri.C.y, tri.A, tri.B, 26, GEO_AMBER)}
        {angleArc(tri.B.x, tri.B.y, tri.A, tri.C, 24, GEO_GREEN)}
        {/* Alternate interior copies along parallel line at B */}
        {angleArc(tri.B.x, tri.B.y, L1, tri.A, 28, GEO_BLUE)}
        {angleArc(tri.B.x, tri.B.y, tri.C, L2, 28, GEO_AMBER)}
        {parallelArrow((tri.A.x + tri.C.x) / 2, (tri.A.y + tri.C.y) / 2, GEO_PURPLE)}
        {parallelArrow(tri.B.x - ux * 75, tri.B.y - uy * 75, GEO_PURPLE)}
        <text x={tri.B.x} y={Math.max(18, tri.B.y - 28)} textAnchor="middle" fontSize="11.5" fontWeight="800" fill={GEO_PURPLE}>α + β + γ = 180°</text>
        {handle(tri.A.x, tri.A.y, GEO_BLUE, 'A', startDrag('triA'), 22)}
        {handle(tri.B.x, tri.B.y, GEO_GREEN, 'B', startDrag('triB'), -15)}
        {handle(tri.C.x, tri.C.y, GEO_AMBER, 'C', startDrag('triC'), 22)}
      </g>
    )
  }

  // 3. CONGRUENCE — Two triangles with SSS / SAS / ASA / AAA (scalable counterexample!)
  if (id === 'congruence') {
    const t1 = { A: { x: 42, y: 215 }, B: { x: 96, y: 112 }, C: { x: 176, y: 215 } }
    const k = congMode === 'AAA' ? congScale : 1
    const ox = 240, oy = 215
    const t2 = {
      A: { x: ox, y: oy },
      B: { x: ox + (96 - 42) * k, y: oy + (112 - 215) * k },
      C: { x: ox + (176 - 42) * k, y: oy }
    }
    return (
      <g>
        <polygon points={`${t1.A.x},${t1.A.y} ${t1.B.x},${t1.B.y} ${t1.C.x},${t1.C.y}`} fill="#DBEAFE" fillOpacity="0.65" stroke={GEO_BLUE} strokeWidth="2.6" strokeLinejoin="round" />
        <polygon points={`${t2.A.x},${t2.A.y} ${t2.B.x},${t2.B.y} ${t2.C.x},${t2.C.y}`} fill={congMode === 'AAA' && Math.abs(k - 1) > 0.05 ? '#FDECEC' : '#DCFCE7'} fillOpacity="0.65" stroke={congMode === 'AAA' && Math.abs(k - 1) > 0.05 ? GEO_CORAL : GEO_GREEN} strokeWidth="2.6" strokeLinejoin="round" />
        {(congMode === 'SSS' || congMode === 'SAS') && (
          <>
            {tickMark(t1.A.x, t1.A.y, t1.B.x, t1.B.y, 1, GEO_BLUE)}
            {tickMark(t2.A.x, t2.A.y, t2.B.x, t2.B.y, 1, GEO_GREEN)}
            {tickMark(t1.A.x, t1.A.y, t1.C.x, t1.C.y, 2, GEO_BLUE)}
            {tickMark(t2.A.x, t2.A.y, t2.C.x, t2.C.y, 2, GEO_GREEN)}
          </>
        )}
        {congMode === 'SSS' && (
          <>
            {tickMark(t1.B.x, t1.B.y, t1.C.x, t1.C.y, 3, GEO_BLUE)}
            {tickMark(t2.B.x, t2.B.y, t2.C.x, t2.C.y, 3, GEO_GREEN)}
          </>
        )}
        {(congMode === 'SAS' || congMode === 'ASA' || congMode === 'AAA') && (
          <>
            {angleArc(t1.A.x, t1.A.y, t1.B, t1.C, 22, GEO_AMBER)}
            {angleArc(t2.A.x, t2.A.y, t2.B, t2.C, 22, GEO_AMBER)}
          </>
        )}
        {(congMode === 'ASA' || congMode === 'AAA') && (
          <>
            {angleArc(t1.C.x, t1.C.y, t1.A, t1.B, 22, GEO_PURPLE)}
            {angleArc(t2.C.x, t2.C.y, t2.A, t2.B, 22, GEO_PURPLE)}
          </>
        )}
        {congMode === 'ASA' && (
          <>
            {tickMark(t1.A.x, t1.A.y, t1.C.x, t1.C.y, 1, GEO_BLUE)}
            {tickMark(t2.A.x, t2.A.y, t2.C.x, t2.C.y, 1, GEO_GREEN)}
          </>
        )}
        {congMode === 'AAA' && (
          <>
            {angleArc(t1.B.x, t1.B.y, t1.A, t1.C, 18, GEO_CORAL)}
            {angleArc(t2.B.x, t2.B.y, t2.A, t2.C, 18, GEO_CORAL)}
          </>
        )}
        <text x="108" y="242" textAnchor="middle" fontSize="12" fontWeight="800" fill={GEO_BLUE}>△₁ (образец)</text>
        <text x={ox + (67 * k)} y="242" textAnchor="middle" fontSize="12" fontWeight="800" fill={congMode === 'AAA' && Math.abs(k - 1) > 0.05 ? GEO_CORAL : GEO_GREEN}>
          {congMode === 'AAA' && Math.abs(k - 1) > 0.05 ? `△₂ (×${k.toFixed(1)} ≠ △₁!)` : '△₂ (= △₁)'}
        </text>
      </g>
    )
  }

  // 4. SIMILARITY — Matching colored angles + live scale ratios
  if (id === 'similarity') {
    const t1 = { A: { x: 40, y: 222 }, B: { x: 75, y: 158 }, C: { x: 122, y: 222 } }
    const k = Math.min(2.4, simK)
    const ox = 185, oy = 222
    const t2 = { A: { x: ox, y: oy }, B: { x: ox + 35 * k, y: oy - 64 * k }, C: { x: ox + 82 * k, y: oy } }
    return (
      <g>
        <polygon points={`${t1.A.x},${t1.A.y} ${t1.B.x},${t1.B.y} ${t1.C.x},${t1.C.y}`} fill="#DBEAFE" fillOpacity="0.6" stroke={GEO_BLUE} strokeWidth="2.5" strokeLinejoin="round" />
        {angleArc(t1.A.x, t1.A.y, t1.B, t1.C, 18, GEO_AMBER)}
        {angleArc(t1.C.x, t1.C.y, t1.A, t1.B, 18, GEO_PURPLE)}
        <polygon points={`${t2.A.x},${t2.A.y} ${t2.B.x},${t2.B.y} ${t2.C.x},${t2.C.y}`} fill="#DCFCE7" fillOpacity="0.6" stroke={GEO_GREEN} strokeWidth="2.5" strokeLinejoin="round" />
        {angleArc(t2.A.x, t2.A.y, t2.B, t2.C, 22, GEO_AMBER)}
        {angleArc(t2.C.x, t2.C.y, t2.A, t2.B, 22, GEO_PURPLE)}
        <text x="81" y="242" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={GEO_BLUE}>a = 4, b = 3</text>
        <text x={ox + 41 * k} y="242" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#146326">
          a₁ = {(4 * simK).toFixed(1)}, b₁ = {(3 * simK).toFixed(1)} (×{simK.toFixed(1)})
        </text>
      </g>
    )
  }

  // 5. ISOSCELES — Symmetric triangle with CM median=bisector=altitude + ticks
  if (id === 'isosceles') {
    const M = { x: 230, y: 222 }
    const A = { x: M.x - isoHalf, y: 222 }
    const B = { x: M.x + isoHalf, y: 222 }
    const C = { x: M.x, y: 222 - isoH }
    return (
      <g>
        <polygon points={`${A.x},${A.y} ${C.x},${C.y} ${B.x},${B.y}`} fill="#DBEAFE" fillOpacity="0.45" stroke={GEO_BLUE} strokeWidth="2.8" strokeLinejoin="round" />
        <line x1={C.x} y1={C.y} x2={M.x} y2={M.y} stroke={GEO_GREEN} strokeWidth="2.6" strokeDasharray="6 4" />
        {rightAngleSq(M.x, M.y, 1, 0, 0, -1, 13, GEO_CORAL)}
        {tickMark(A.x, A.y, C.x, C.y, 2, GEO_BLUE)}
        {tickMark(B.x, B.y, C.x, C.y, 2, GEO_BLUE)}
        {tickMark(A.x, A.y, M.x, M.y, 1, GEO_GREEN)}
        {tickMark(M.x, M.y, B.x, B.y, 1, GEO_GREEN)}
        {angleArc(C.x, C.y, A, M, 24, GEO_PURPLE)}
        {angleArc(C.x, C.y, M, B, 24, GEO_PURPLE)}
        {angleArc(A.x, A.y, C, B, 22, GEO_AMBER)}
        {angleArc(B.x, B.y, A, C, 22, GEO_AMBER)}
        <text x={A.x - 12} y="230" fontSize="12" fontWeight="800" fill="var(--text)">A</text>
        <text x={B.x + 12} y="230" fontSize="12" fontWeight="800" fill="var(--text)">B</text>
        <text x={C.x} y={C.y - 12} textAnchor="middle" fontSize="12.5" fontWeight="800" fill="var(--text)">C</text>
        <text x={M.x} y="242" textAnchor="middle" fontSize="12" fontWeight="800" fill={GEO_GREEN}>M (середина = 90° = бисс.)</text>
      </g>
    )
  }

  // 6. MEDIANS — All 3 medians + highlighted AO (2) : OM (1)
  if (id === 'medians') {
    const M_ab = { x: (tri.A.x + tri.B.x) / 2, y: (tri.A.y + tri.B.y) / 2 }
    const N_bc = { x: (tri.B.x + tri.C.x) / 2, y: (tri.B.y + tri.C.y) / 2 }
    const K_ac = { x: (tri.A.x + tri.C.x) / 2, y: (tri.A.y + tri.C.y) / 2 }
    const O = { x: (tri.A.x + tri.B.x + tri.C.x) / 3, y: (tri.A.y + tri.B.y + tri.C.y) / 3 }
    return (
      <g>
        <polygon points={`${tri.A.x},${tri.A.y} ${tri.B.x},${tri.B.y} ${tri.C.x},${tri.C.y}`} fill="var(--surface)" fillOpacity="0.6" stroke="var(--text)" strokeWidth="2.4" strokeLinejoin="round" />
        <line x1={tri.C.x} y1={tri.C.y} x2={M_ab.x} y2={M_ab.y} stroke="var(--muted)" strokeWidth="1.8" strokeDasharray="5 3" />
        <line x1={tri.B.x} y1={tri.B.y} x2={K_ac.x} y2={K_ac.y} stroke="var(--muted)" strokeWidth="1.8" strokeDasharray="5 3" />
        {/* Highlighted median AN split at O into 2 : 1 */}
        <line x1={tri.A.x} y1={tri.A.y} x2={O.x} y2={O.y} stroke={GEO_BLUE} strokeWidth="3.8" strokeLinecap="round" />
        <line x1={O.x} y1={O.y} x2={N_bc.x} y2={N_bc.y} stroke={GEO_AMBER} strokeWidth="3.8" strokeLinecap="round" />
        {tickMark(tri.B.x, tri.B.y, N_bc.x, N_bc.y, 1, GEO_GREEN)}
        {tickMark(N_bc.x, N_bc.y, tri.C.x, tri.C.y, 1, GEO_GREEN)}
        <circle cx={O.x} cy={O.y} r="6.5" fill={GEO_PURPLE} stroke="#fff" strokeWidth="2" />
        <text x={O.x} y={O.y - 12} textAnchor="middle" fontSize="11.5" fontWeight="800" fill={GEO_PURPLE}>O (центр масс)</text>
        <text x={N_bc.x + 12} y={N_bc.y} fontSize="11.5" fontWeight="800" fill={GEO_AMBER}>M</text>
        <text x={(tri.A.x + O.x) / 2 - 12} y={(tri.A.y + O.y) / 2 - 6} fontSize="11.5" fontWeight="800" fill={GEO_BLUE}>2ч</text>
        <text x={(O.x + N_bc.x) / 2 + 12} y={(O.y + N_bc.y) / 2 - 4} fontSize="11.5" fontWeight="800" fill={GEO_AMBER}>1ч</text>
        {handle(tri.A.x, tri.A.y, GEO_BLUE, 'A', startDrag('triA'), 22)}
        {handle(tri.B.x, tri.B.y, GEO_GREEN, 'B', startDrag('triB'), -15)}
        {handle(tri.C.x, tri.C.y, GEO_AMBER, 'C', startDrag('triC'), 22)}
      </g>
    )
  }

  // 7. BISECTORS — Angle bisectors + incenter + inscribed circle + perpendicular radii!
  if (id === 'bisectors') {
    const a = Math.hypot(tri.B.x - tri.C.x, tri.B.y - tri.C.y)
    const b = Math.hypot(tri.A.x - tri.C.x, tri.A.y - tri.C.y)
    const c = Math.hypot(tri.A.x - tri.B.x, tri.A.y - tri.B.y)
    const perim = a + b + c || 1
    const I = {
      x: (a * tri.A.x + b * tri.B.x + c * tri.C.x) / perim,
      y: (a * tri.A.y + b * tri.B.y + c * tri.C.y) / perim
    }
    const area2 = Math.abs((tri.B.x - tri.A.x) * (tri.C.y - tri.A.y) - (tri.C.x - tri.A.x) * (tri.B.y - tri.A.y))
    const r = Math.max(4, area2 / perim)
    const projOn = (p1: Pt, p2: Pt) => {
      const dx = p2.x - p1.x, dy = p2.y - p1.y
      const t = ((I.x - p1.x) * dx + (I.y - p1.y) * dy) / (dx * dx + dy * dy || 1)
      return { x: p1.x + t * dx, y: p1.y + t * dy }
    }
    const pAB = projOn(tri.A, tri.B), pBC = projOn(tri.B, tri.C), pAC = projOn(tri.A, tri.C)
    return (
      <g>
        <polygon points={`${tri.A.x},${tri.A.y} ${tri.B.x},${tri.B.y} ${tri.C.x},${tri.C.y}`} fill="var(--surface)" fillOpacity="0.45" stroke="var(--text)" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx={I.x} cy={I.y} r={r} fill="#DCFCE7" fillOpacity="0.45" stroke={GEO_GREEN} strokeWidth="2.2" />
        {/* 3 bisectors */}
        <line x1={tri.A.x} y1={tri.A.y} x2={I.x} y2={I.y} stroke={GEO_BLUE} strokeWidth="2" strokeDasharray="5 3" />
        <line x1={tri.B.x} y1={tri.B.y} x2={I.x} y2={I.y} stroke={GEO_BLUE} strokeWidth="2" strokeDasharray="5 3" />
        <line x1={tri.C.x} y1={tri.C.y} x2={I.x} y2={I.y} stroke={GEO_BLUE} strokeWidth="2" strokeDasharray="5 3" />
        {/* Equal perpendicular radii to all 3 sides */}
        {[pAB, pBC, pAC].map((p, i) => (
          <g key={i}>
            <line x1={I.x} y1={I.y} x2={p.x} y2={p.y} stroke={GEO_CORAL} strokeWidth="2" />
            <circle cx={p.x} cy={p.y} r="3.5" fill={GEO_CORAL} />
          </g>
        ))}
        {angleArc(tri.A.x, tri.A.y, tri.B, I, 20, GEO_PURPLE)}
        {angleArc(tri.A.x, tri.A.y, I, tri.C, 20, GEO_PURPLE)}
        <circle cx={I.x} cy={I.y} r="5.5" fill={GEO_GREEN} stroke="#fff" strokeWidth="2" />
        <text x={I.x + 12} y={I.y - 6} fontSize="11.5" fontWeight="800" fill="#146326">I (r = {(r / uScale).toFixed(1)})</text>
        {handle(tri.A.x, tri.A.y, GEO_BLUE, 'A', startDrag('triA'), 22)}
        {handle(tri.B.x, tri.B.y, GEO_PURPLE, 'B', startDrag('triB'), -15)}
        {handle(tri.C.x, tri.C.y, GEO_AMBER, 'C', startDrag('triC'), 22)}
      </g>
    )
  }

  // 8. MIDLINE — Midline MN parallel to AC with ticks & double comparison
  if (id === 'midline') {
    const M = { x: (tri.A.x + tri.B.x) / 2, y: (tri.A.y + tri.B.y) / 2 }
    const N = { x: (tri.B.x + tri.C.x) / 2, y: (tri.B.y + tri.C.y) / 2 }
    return (
      <g>
        <polygon points={`${tri.A.x},${tri.A.y} ${tri.B.x},${tri.B.y} ${tri.C.x},${tri.C.y}`} fill="#DBEAFE" fillOpacity="0.35" stroke="var(--text)" strokeWidth="2.5" strokeLinejoin="round" />
        <line x1={M.x} y1={M.y} x2={N.x} y2={N.y} stroke={GEO_GREEN} strokeWidth="3.5" strokeLinecap="round" />
        {tickMark(tri.A.x, tri.A.y, M.x, M.y, 1, GEO_BLUE)}
        {tickMark(M.x, M.y, tri.B.x, tri.B.y, 1, GEO_BLUE)}
        {tickMark(tri.B.x, tri.B.y, N.x, N.y, 2, GEO_AMBER)}
        {tickMark(N.x, N.y, tri.C.x, tri.C.y, 2, GEO_AMBER)}
        {parallelArrow((M.x + N.x) / 2, (M.y + N.y) / 2, GEO_GREEN)}
        {parallelArrow((tri.A.x + tri.C.x) / 2, (tri.A.y + tri.C.y) / 2, GEO_GREEN)}
        <circle cx={M.x} cy={M.y} r="5" fill={GEO_GREEN} stroke="#fff" strokeWidth="1.5" />
        <circle cx={N.x} cy={N.y} r="5" fill={GEO_GREEN} stroke="#fff" strokeWidth="1.5" />
        <text x={M.x - 14} y={M.y + 4} fontSize="12" fontWeight="800" fill="#146326">M</text>
        <text x={N.x + 14} y={N.y + 4} fontSize="12" fontWeight="800" fill="#146326">N</text>
        {handle(tri.A.x, tri.A.y, GEO_BLUE, 'A', startDrag('triA'), 22)}
        {handle(tri.B.x, tri.B.y, GEO_GREEN, 'B', startDrag('triB'), -15)}
        {handle(tri.C.x, tri.C.y, GEO_AMBER, 'C', startDrag('triC'), 22)}
      </g>
    )
  }

  // 9. TRAPEZOID MIDLINE — Diagonal BD splits MN into b/2 and a/2
  if (id === 'trapezoid-midline') {
    const D = { x: 230 - trapB / 2, y: 220 }
    const C = { x: 230 + trapB / 2, y: 220 }
    const A = { x: 230 - trapA / 2, y: 220 - trapH }
    const B = { x: 230 + trapA / 2, y: 220 - trapH }
    const M = { x: (A.x + D.x) / 2, y: 220 - trapH / 2 }
    const N = { x: (B.x + C.x) / 2, y: 220 - trapH / 2 }
    const K = { x: (D.x + B.x) / 2, y: 220 - trapH / 2 }
    return (
      <g>
        <polygon points={`${D.x},${D.y} ${C.x},${C.y} ${B.x},${B.y} ${A.x},${A.y}`} fill="var(--surface)" fillOpacity="0.6" stroke="var(--text)" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Diagonal */}
        <line x1={D.x} y1={D.y} x2={B.x} y2={B.y} stroke={GEO_PURPLE} strokeWidth="2" strokeDasharray="5 3" />
        {/* Split midline */}
        <line x1={M.x} y1={M.y} x2={K.x} y2={K.y} stroke={GEO_BLUE} strokeWidth="4" strokeLinecap="round" />
        <line x1={K.x} y1={K.y} x2={N.x} y2={N.y} stroke={GEO_GREEN} strokeWidth="4" strokeLinecap="round" />
        <circle cx={K.x} cy={K.y} r="5" fill={GEO_PURPLE} stroke="#fff" strokeWidth="1.5" />
        <text x="230" y={A.y - 10} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={GEO_GREEN}>a = {(trapA / uScale).toFixed(1)}</text>
        <text x="230" y="242" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={GEO_BLUE}>b = {(trapB / uScale).toFixed(1)}</text>
        <text x={(M.x + K.x) / 2} y={M.y - 8} textAnchor="middle" fontSize="11" fontWeight="800" fill={GEO_BLUE}>{(trapB / uScale / 2).toFixed(1)}</text>
        <text x={(K.x + N.x) / 2} y={N.y - 8} textAnchor="middle" fontSize="11" fontWeight="800" fill="#146326">{(trapA / uScale / 2).toFixed(1)}</text>
      </g>
    )
  }

  // 10. AREA TRIANGLE — Horizontal rail parallel to AC + ghost reference triangle
  if (id === 'area-triangle') {
    const baseY = 228
    const bx = Math.max(40, Math.min(420, tri.B.x))
    const by = 84
    const A = { x: 100, y: baseY }
    const C = { x: 350, y: baseY }
    const ghostB = { x: 210, y: by }
    return (
      <g>
        <line x1="20" y1={by} x2="440" y2={by} stroke={GEO_PURPLE} strokeWidth="2" strokeDasharray="6 4" />
        <text x="30" y={by - 8} fontSize="11" fontWeight="700" fill={GEO_PURPLE}>рельс ∥ AC (высота h постоянна!)</text>
        {/* Ghost triangle showing original shape */}
        <polygon points={`${A.x},${A.y} ${ghostB.x},${ghostB.y} ${C.x},${C.y}`} fill="none" stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.6" />
        {/* Active triangle */}
        <polygon points={`${A.x},${A.y} ${bx},${by} ${C.x},${C.y}`} fill="#DBEAFE" fillOpacity="0.65" stroke={GEO_BLUE} strokeWidth="2.8" strokeLinejoin="round" />
        {/* Height */}
        <line x1={bx} y1={by} x2={bx} y2={baseY} stroke={GEO_AMBER} strokeWidth="2.2" strokeDasharray="5 3" />
        {rightAngleSq(bx, baseY, 1, 0, 0, -1, 12, GEO_AMBER)}
        <text x={bx + 8} y={(by + baseY) / 2} fontSize="12" fontWeight="800" fill="#8C5506">h = {((baseY - by) / uScale).toFixed(1)}</text>
        <text x="225" y={baseY + 20} textAnchor="middle" fontSize="12.5" fontWeight="800" fill="var(--text)">a = {((C.x - A.x) / uScale).toFixed(1)}</text>
        {handle(bx, by, GEO_GREEN, 'B (двигай!)', startDrag('triB'), -15)}
      </g>
    )
  }

  // 11. AREA PARALLELOGRAM — Cut left right-triangle and slide it to form rectangle!
  if (id === 'area-parallelogram') {
    const x0 = 64, y0 = 218
    const shift = 58
    const w = trapB
    const h = trapH
    const dx = w * paraSlide
    return (
      <g>
        {/* Remaining trapezoid body */}
        <polygon
          points={`${x0 + shift},${y0} ${x0 + w},${y0} ${x0 + w + shift},${y0 - h} ${x0 + shift},${y0 - h}`}
          fill="#DBEAFE"
          stroke={GEO_BLUE}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Cut-and-slide right triangle */}
        <polygon
          points={`${x0 + dx},${y0} ${x0 + shift + dx},${y0} ${x0 + shift + dx},${y0 - h}`}
          fill="#DCFCE7"
          stroke={GEO_GREEN}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Height */}
        <line x1={x0 + shift} y1={y0 - h} x2={x0 + shift} y2={y0} stroke={GEO_AMBER} strokeWidth="2.2" strokeDasharray="5 3" />
        <text x={x0 + shift + 8} y={y0 - h / 2} fontSize="12" fontWeight="800" fill="#8C5506">h = {(h / uScale).toFixed(1)}</text>
        <text x={x0 + w / 2 + shift * paraSlide} y={y0 + 20} textAnchor="middle" fontSize="12.5" fontWeight="800" fill="var(--text)">
          a = {(w / uScale).toFixed(1)} {paraSlide > 0.9 ? '→ прямоугольник a × h!' : ''}
        </text>
      </g>
    )
  }

  // 12. AREA TRAPEZOID — Diagonal split + flip-copy parallelogram toggle
  if (id === 'area-trapezoid') {
    const y0 = 220
    const cx = trapCopy ? 175 : 230
    const A = { x: cx - trapB / 2, y: y0 }
    const B = { x: cx + trapB / 2, y: y0 }
    const C = { x: cx + trapA / 2, y: y0 - trapH }
    const D = { x: cx - trapA / 2, y: y0 - trapH }
    return (
      <g>
        {/* Two triangles split by diagonal AC */}
        <polygon points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`} fill="#DBEAFE" stroke={GEO_BLUE} strokeWidth="2.3" strokeLinejoin="round" />
        <polygon points={`${A.x},${A.y} ${C.x},${C.y} ${D.x},${D.y}`} fill="#DCFCE7" stroke={GEO_GREEN} strokeWidth="2.3" strokeLinejoin="round" />
        {trapCopy && (
          <polygon
            points={`${B.x},${B.y} ${B.x + trapA},${B.y} ${C.x + trapB},${C.y} ${C.x},${C.y}`}
            fill="#FEF3C7"
            fillOpacity="0.82"
            stroke={GEO_AMBER}
            strokeWidth="2.2"
            strokeDasharray="5 3"
          />
        )}
        <line x1={D.x} y1={D.y} x2={D.x} y2={y0} stroke={GEO_PURPLE} strokeWidth="2" strokeDasharray="4 3" />
        <text x={D.x + 8} y={y0 - trapH / 2} fontSize="11.5" fontWeight="800" fill={GEO_PURPLE}>h</text>
        <text x={cx} y={D.y - 10} textAnchor="middle" fontSize="12" fontWeight="800" fill="#146326">a = {(trapA / uScale).toFixed(1)}</text>
        <text x={cx} y={y0 + 20} textAnchor="middle" fontSize="12" fontWeight="800" fill={GEO_BLUE}>b = {(trapB / uScale).toFixed(1)}</text>
        {trapCopy && (
          <text x={B.x + trapA / 2} y={y0 + 20} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#8C5506">+ a</text>
        )}
      </g>
    )
  }

  // 13. INSCRIBED ANGLE — Highlighted arc AC + central ∠AOC + draggable B
  if (id === 'inscribed-angle') {
    const R = 95, ox = 230, oy = 140
    const aA = Math.PI / 2 + arcHalf, aC = Math.PI / 2 - arcHalf
    const pA = { x: ox + R * Math.cos(aA), y: oy + R * Math.sin(aA) }
    const pC = { x: ox + R * Math.cos(aC), y: oy + R * Math.sin(aC) }
    const pB = { x: ox + R * Math.cos(circleB), y: oy + R * Math.sin(circleB) }
    return (
      <g>
        <circle cx={ox} cy={oy} r={R} fill="none" stroke="var(--line-strong)" strokeWidth="2.4" />
        {/* Highlighted minor arc AC */}
        <path d={`M ${pC.x} ${pC.y} A ${R} ${R} 0 0 1 ${pA.x} ${pA.y}`} fill="none" stroke={GEO_AMBER} strokeWidth="6" strokeLinecap="round" />
        <line x1={ox} y1={oy} x2={pA.x} y2={pA.y} stroke={GEO_PURPLE} strokeWidth="2" strokeDasharray="5 3" />
        <line x1={ox} y1={oy} x2={pC.x} y2={pC.y} stroke={GEO_PURPLE} strokeWidth="2" strokeDasharray="5 3" />
        <line x1={pB.x} y1={pB.y} x2={pA.x} y2={pA.y} stroke={GEO_BLUE} strokeWidth="2.8" />
        <line x1={pB.x} y1={pB.y} x2={pC.x} y2={pC.y} stroke={GEO_BLUE} strokeWidth="2.8" />
        <circle cx={ox} cy={oy} r="4.5" fill={GEO_PURPLE} />
        <circle cx={pA.x} cy={pA.y} r="5" fill={GEO_AMBER} />
        <circle cx={pC.x} cy={pC.y} r="5" fill={GEO_AMBER} />
        <text x={ox} y={oy - 12} textAnchor="middle" fontSize="12" fontWeight="800" fill={GEO_PURPLE}>∠O = {Math.round((2 * arcHalf * 180) / Math.PI)}°</text>
        <text x={pA.x - 14} y={pA.y + 12} fontSize="12" fontWeight="800" fill="var(--text)">A</text>
        <text x={pC.x + 14} y={pC.y + 12} fontSize="12" fontWeight="800" fill="var(--text)">C</text>
        {handle(pB.x, pB.y, GEO_BLUE, 'B', startDrag('circleB'), -15)}
      </g>
    )
  }

  // 14. TANGENT THEOREM — Radius OT ⊥ tangent l + right angle square + OP > R
  if (id === 'tangent-theorem') {
    const R = 88, ox = 230, oy = 140
    const pT = { x: ox + R * Math.cos(circleB), y: oy + R * Math.sin(circleB) }
    const tx = -Math.sin(circleB), ty = Math.cos(circleB)
    const rx = -Math.cos(circleB), ry = -Math.sin(circleB)
    const pP = { x: pT.x + tx * 95, y: pT.y + ty * 95 }
    const opLen = Math.hypot(pP.x - ox, pP.y - oy) / uScale
    return (
      <g>
        <circle cx={ox} cy={oy} r={R} fill="#DBEAFE" fillOpacity="0.22" stroke={GEO_BLUE} strokeWidth="2.5" />
        <circle cx={ox} cy={oy} r="4.5" fill={GEO_BLUE} />
        <line x1={ox} y1={oy} x2={pT.x} y2={pT.y} stroke={GEO_BLUE} strokeWidth="2.8" />
        <line x1={ox} y1={oy} x2={pP.x} y2={pP.y} stroke={GEO_CORAL} strokeWidth="1.8" strokeDasharray="5 4" />
        <line x1={pT.x - tx * 140} y1={pT.y - ty * 140} x2={pT.x + tx * 140} y2={pT.y + ty * 140} stroke={GEO_GREEN} strokeWidth="3" strokeLinecap="round" />
        {rightAngleSq(pT.x, pT.y, tx, ty, rx, ry, 13, GEO_PURPLE)}
        <circle cx={pP.x} cy={pP.y} r="4.5" fill={GEO_CORAL} />
        <text x={(ox + pP.x) / 2 + 8} y={(oy + pP.y) / 2 - 4} fontSize="10.5" fontWeight="700" fill={GEO_CORAL}>OP={opLen.toFixed(1)} &gt; R</text>
        <text x={ox - 12} y={oy - 8} fontSize="12" fontWeight="800" fill={GEO_BLUE}>O</text>
        {handle(pT.x, pT.y, GEO_GREEN, 'T (90°)', startDrag('circleB'), -15)}
      </g>
    )
  }

  // 15. CHORD THEOREM — Two TRUE intersecting chords AB and CD meeting at E!
  if (id === 'chord-theorem') {
    const R = 98, ox = 230, oy = 140
    const E = { x: ox + chordShift, y: oy }
    const intersectLine = (ang: number): [Pt, Pt] => {
      const dx = Math.cos(ang), dy = Math.sin(ang)
      const ex = E.x - ox, ey = E.y - oy
      const b = 2 * (ex * dx + ey * dy)
      const c = ex * ex + ey * ey - R * R
      const disc = Math.max(0, b * b - 4 * c)
      const t1 = (-b - Math.sqrt(disc)) / 2
      const t2 = (-b + Math.sqrt(disc)) / 2
      return [
        { x: E.x + t1 * dx, y: E.y + t1 * dy },
        { x: E.x + t2 * dx, y: E.y + t2 * dy }
      ]
    }
    const [A, B] = intersectLine(-0.22)
    const [C, D] = intersectLine(chordAngle)
    return (
      <g>
        <circle cx={ox} cy={oy} r={R} fill="none" stroke="var(--line-strong)" strokeWidth="2.5" />
        {/* Chord AB colored AE (blue) and EB (cyan) */}
        <line x1={A.x} y1={A.y} x2={E.x} y2={E.y} stroke={GEO_BLUE} strokeWidth="3.5" strokeLinecap="round" />
        <line x1={E.x} y1={E.y} x2={B.x} y2={B.y} stroke="#0EA5A4" strokeWidth="3.5" strokeLinecap="round" />
        {/* Chord CD colored CE (green) and ED (amber) */}
        <line x1={C.x} y1={C.y} x2={E.x} y2={E.y} stroke={GEO_GREEN} strokeWidth="3.5" strokeLinecap="round" />
        <line x1={E.x} y1={E.y} x2={D.x} y2={D.y} stroke={GEO_AMBER} strokeWidth="3.5" strokeLinecap="round" />
        {/* Helper dotted triangles showing similarity */}
        <line x1={A.x} y1={A.y} x2={C.x} y2={C.y} stroke="var(--muted)" strokeWidth="1.2" strokeDasharray="4 4" />
        <line x1={B.x} y1={B.y} x2={D.x} y2={D.y} stroke="var(--muted)" strokeWidth="1.2" strokeDasharray="4 4" />
        {[[A, 'A', GEO_BLUE], [B, 'B', '#0EA5A4'], [C, 'C', GEO_GREEN], [D, 'D', GEO_AMBER], [E, 'E', GEO_PURPLE]].map(([p, lbl, col]) => {
          const pt = p as Pt
          return (
            <g key={lbl as string}>
              <circle cx={pt.x} cy={pt.y} r={lbl === 'E' ? 6 : 5} fill={col as string} stroke="#fff" strokeWidth="1.8" />
              <text x={pt.x + (lbl === 'A' ? -13 : 12)} y={pt.y + (lbl === 'E' ? -10 : 4)} fontSize="12" fontWeight="800" fill={col as string}>{lbl as string}</text>
            </g>
          )
        })}
      </g>
    )
  }

  // 16. SIMILAR AREAS — Large triangle tiled with k² miniature congruent copies!
  const kInt = Math.max(1, Math.min(3, Math.round(simK)))
  const bw = 48, bh = 42
  const tiles = []
  const ox2 = 175, oy2 = 228
  for (let row = 0; row < kInt; row++) {
    const countUp = kInt - row
    for (let j = 0; j < countUp; j++) {
      const lx = ox2 + row * (bw / 2) + j * bw
      const ly = oy2 - row * bh
      tiles.push(
        <polygon
          key={`u-${row}-${j}`}
          points={`${lx},${ly} ${lx + bw},${ly} ${lx + bw / 2},${ly - bh}`}
          fill="#DCFCE7"
          stroke={GEO_GREEN}
          strokeWidth="1.8"
        />
      )
      if (j < countUp - 1) {
        tiles.push(
          <polygon
            key={`d-${row}-${j}`}
            points={`${lx + bw / 2},${ly - bh} ${lx + bw},${ly} ${lx + 1.5 * bw},${ly - bh}`}
            fill="#FEF3C7"
            stroke={GEO_AMBER}
            strokeWidth="1.8"
          />
        )
      }
    }
  }
  return (
    <g>
      <polygon points={`48,228 ${48 + bw},228 ${48 + bw / 2},${228 - bh}`} fill="#DBEAFE" stroke={GEO_BLUE} strokeWidth="2.4" />
      <text x={48 + bw / 2} y="248" textAnchor="middle" fontSize="12" fontWeight="800" fill={GEO_BLUE}>k = 1 → 1 плитка</text>
      {tiles}
      <text x={ox2 + (kInt * bw) / 2} y="248" textAnchor="middle" fontSize="12" fontWeight="800" fill="#146326">
        k = {kInt} → ровно {kInt * kInt} (= {kInt}²) плиток!
      </text>
    </g>
  )
}
