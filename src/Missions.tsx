import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, BookOpen, Check, Play, RotateCcw, Sparkles, Trophy } from 'lucide-react'
import { MISSION_META, type MissionId } from './gameData'
import { emitGame, getGame, updateGame, useData } from './store'
import { go } from './actions'
import { playCorrect, playGentle } from './sound'

const INK = '#2F264A'

export function MissionsHub() {
  useData()
  const game = getGame()
  return (
    <div className="stack">
      <div className="page-intro">
        <span className="page-eyebrow">7 физических мини-игр</span>
        <h1>Игровые миссии</h1>
        <p className="muted" style={{ margin: 0 }}>Экспериментируй, проверяй гипотезы и наблюдай, как законы физики работают в космосе и на Земле.</p>
      </div>
      <div className="missions-grid">
        {MISSION_META.map(m => {
          const st = game.missions[m.id]
          return (
            <button key={m.id} type="button" className="mission-card" onClick={() => go(`mission/${m.id}`)} style={{ ['--mc' as string]: m.color }}>
              <div className="row" style={{ width: '100%' }}>
                <span className="mission-pill">{m.skillLabel}</span>
                {st?.completedAt && <span className="pill-ok"><Check size={14} /> Пройдено</span>}
              </div>
              <h3>{m.title}</h3>
              <p>{m.subtitle}</p>
              <div className="row" style={{ width: '100%', marginTop: 'auto' }}>
                <span className="formula-chip">{m.formula}</span>
                <span className="mission-reward">+{m.rewardStardust} пыли</span>
              </div>
            </button>
          )
        })}
        <a href="#lab" className="mission-card mission-more" style={{ ['--mc' as string]: '#4D96A6', color: 'inherit' }}>
          <div className="row" style={{ width: '100%' }}>
            <span className="mission-pill">47 симуляций</span>
          </div>
          <h3>Виртуальная лаборатория</h3>
          <p>Свободные опыты по всем разделам физики — от цепей и линз до реактивного движения.</p>
          <div className="row" style={{ width: '100%', marginTop: 'auto' }}>
            <span className="formula-chip">Открыть опыты →</span>
          </div>
        </a>
      </div>
    </div>
  )
}

export function MissionRunner({ id }: { id: MissionId }) {
  useData()
  const meta = MISSION_META.find(m => m.id === id) || MISSION_META[0]
  const game = getGame()
  const st = game.missions[meta.id]
  const [won, setWon] = useState(false)
  const [msg, setMsg] = useState('')
  const [quizPick, setQuizPick] = useState<number | null>(null)
  const [quizOk, setQuizOk] = useState(Boolean(st?.answered))

  const complete = (score: number, feedback: string) => {
    setWon(true)
    setMsg(feedback)
    playCorrect()
    updateGame(g => {
      const prev = g.missions[meta.id]
      return {
        ...g,
        missions: {
          ...g.missions,
          [meta.id]: {
            best: Math.max(prev?.best || 0, score),
            completedAt: prev?.completedAt || Date.now(),
            attempts: (prev?.attempts || 0) + 1,
            answered: prev?.answered || quizOk
          }
        }
      }
    })
    emitGame({ id: `mission:${meta.id}:${Date.now()}`, type: 'mission_completed', topicId: meta.id, score })
  }

  const fail = (feedback: string) => {
    setWon(false)
    setMsg(feedback)
    playGentle()
  }

  const answerQuiz = (idx: number) => {
    setQuizPick(idx)
    if (idx === meta.question.answer) {
      setQuizOk(true)
      playCorrect()
      updateGame(g => ({
        ...g,
        missions: {
          ...g.missions,
          [meta.id]: { ...(g.missions[meta.id] || { best: 0, completedAt: 0, attempts: 0 }), answered: true }
        }
      }))
      emitGame({ id: `mission-quiz:${meta.id}`, type: 'independent_solution', topicId: meta.topicId, difficulty: 2 })
    } else playGentle()
  }

  return (
    <div className="stack narrow mission-shell">
      <div className="row">
        <a href="#missions" className="back-link"><ArrowLeft size={16} /> Все миссии</a>
        <a href={`#lesson/${meta.topicId}`} className="back-link"><BookOpen size={16} /> Теория темы</a>
      </div>

      <section className="cozy-card stack" style={{ borderColor: meta.color + '55' }}>
        <div className="row">
          <div>
            <span className="mission-pill" style={{ background: meta.color + '20', color: meta.color }}>{meta.skillLabel}</span>
            <h1 style={{ margin: '8px 0 4px', fontSize: 'clamp(24px, 3vw, 32px)' }}>{meta.title}</h1>
            <p style={{ margin: 0, color: 'var(--muted)' }}>{meta.subtitle}</p>
          </div>
          <span className="formula-chip">{meta.formula}</span>
        </div>

        {meta.id === 'lander' && <LanderGame onWin={complete} onFail={fail} />}
        {meta.id === 'satellite' && <SatelliteGame onWin={complete} onFail={fail} />}
        {meta.id === 'circuit' && <CircuitGame onWin={complete} onFail={fail} />}
        {meta.id === 'greenhouse' && <GreenhouseGame onWin={complete} onFail={fail} />}
        {meta.id === 'submarine' && <SubmarineGame onWin={complete} onFail={fail} />}
        {meta.id === 'telescope' && <TelescopeGame onWin={complete} onFail={fail} />}
        {meta.id === 'cargo' && <CargoGame onWin={complete} onFail={fail} />}

        {msg && (
          <div className={`mission-feedback ${won ? 'is-win' : 'is-try'}`} role="status">
            {won ? <Trophy size={18} /> : <Sparkles size={18} />}
            <span>{msg}</span>
          </div>
        )}
      </section>

      <section className="cozy-card stack">
        <h3 style={{ margin: 0 }}>Мини-вопрос на понимание</h3>
        <p style={{ margin: 0 }}>{meta.question.text}</p>
        <div className="quiz-options">
          {meta.question.options.map((opt, idx) => (
            <button
              key={opt}
              type="button"
              className={`quiz-opt ${quizPick === idx ? (idx === meta.question.answer ? 'is-ok' : 'is-wrong') : ''} ${quizOk && idx === meta.question.answer ? 'is-ok' : ''}`}
              onClick={() => answerQuiz(idx)}
            >
              {opt}
            </button>
          ))}
        </div>
        {quizPick !== null && (
          <p style={{ margin: 0, color: quizPick === meta.question.answer ? 'var(--mint-ink)' : 'var(--peach-ink)' }}>
            {quizPick === meta.question.answer ? 'Верно! ' : 'Почти! '}
            {meta.question.explain}
          </p>
        )}
      </section>
    </div>
  )
}

interface GameCB { onWin: (score: number, msg: string) => void; onFail: (msg: string) => void }

function LanderGame({ onWin, onFail }: GameCB) {
  const g = 1.62
  const [alt, setAlt] = useState(110)
  const [vel, setVel] = useState(-3)
  const [fuel, setFuel] = useState(100)
  const [thrustPct, setThrust] = useState(35)
  const [running, setRunning] = useState(false)
  const ref = useRef({ alt: 110, vel: -3, fuel: 100, thrustPct: 35, onWin, onFail })
  ref.current = { alt, vel, fuel, thrustPct, onWin, onFail }

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      const s = ref.current
      const dt = 0.08
      const useThrust = s.fuel > 0 ? (s.thrustPct / 100) * g * 2.0 : 0
      const acc = useThrust - g
      const nv = s.vel + acc * dt
      const na = s.alt + nv * dt
      const nf = Math.max(0, s.fuel - (s.thrustPct / 100) * dt * 11)
      if (na <= 0) {
        setAlt(0); setVel(nv); setFuel(nf); setRunning(false)
        if (Math.abs(nv) <= 2.6) {
          s.onWin(Math.round(60 + nf * 0.4), `Мягкое касание! Скорость ${Math.abs(nv).toFixed(1)} м/с, топлива осталось ${Math.round(nf)}%.`)
        } else {
          s.onFail(`Касание вышло жестковатым: ${Math.abs(nv).toFixed(1)} м/с (нужно ≤ 2,6 м/с). Попробуй чуть раньше увеличить тягу!`)
        }
      } else {
        setAlt(na); setVel(nv); setFuel(nf)
      }
    }, 60)
    return () => clearInterval(timer)
  }, [running])

  const reset = () => { setRunning(false); setAlt(110); setVel(-3); setFuel(100); setThrust(35) }
  const y = Math.max(24, Math.min(206, 206 - (alt / 120) * 165))
  const safeSpeed = Math.abs(vel) <= 2.6

  return (
    <div className="stack">
      <svg viewBox="0 0 560 250" className="mission-canvas" aria-label="Симуляция посадки на Луну">
        <rect width="560" height="250" rx="18" fill="#232142" />
        {[40, 120, 210, 320, 420, 510].map((sx, i) => <circle key={sx} cx={sx} cy={30 + (i % 3) * 28} r="2" fill="#FFF7D4" opacity="0.7" />)}
        <path d="M0 218 Q180 202 360 218 T560 215 V250 H0 Z" fill="#CFC7DE" stroke={INK} strokeWidth="2" />
        <rect x="235" y="213" width="90" height="8" rx="4" fill="#F2C879" />
        <g transform={`translate(280, ${y})`}>
          {running && thrustPct > 5 && fuel > 0 && (
            <polygon points={`-7,16 7,16 0,${22 + thrustPct * 0.25}`} fill="#FFCA7A" />
          )}
          <path d="M-12 16 L-18 24 M12 16 L18 24" stroke="#E5E1F2" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M0 -18 C14 -6, 14 8, 12 16 H-12 C-14 8, -14 -6, 0 -18 Z" fill="#FBF5EB" stroke={INK} strokeWidth="2.3" />
          <circle cx="0" cy="-2" r="5" fill="#8BC4E6" stroke={INK} strokeWidth="1.8" />
        </g>
        <text x="16" y="28" fill="#EAE4FB" fontSize="13">Высота: {alt.toFixed(1)} м{alt > 125 ? ' ↑ (выше камеры)' : ''}</text>
        <text x="16" y="48" fill={safeSpeed ? '#8CE0B8' : '#FFB997'} fontSize="13">Скорость: {vel.toFixed(1)} м/с {safeSpeed ? '(безопасно)' : '(нужно ≤ 2,6)'}</text>
        <text x="415" y="28" fill="#F7DC88" fontSize="13">Топливо: {Math.round(fuel)}%</text>
        <rect x="415" y="38" width="120" height="8" rx="4" fill="#37345C" />
        <rect x="415" y="38" width={Math.max(0, Math.min(120, fuel * 1.2))} height="8" rx="4" fill="#F7DC88" />
      </svg>
      <label className="slider-row">
        <span>Тяга двигателя ({thrustPct}% от зависания → {((thrustPct / 100) * g * 2 - g).toFixed(2)} м/с²)</span>
        <input type="range" min="0" max="100" value={thrustPct} onChange={e => setThrust(+e.target.value)} />
      </label>
      <div className="flex">
        <button type="button" className="primary" onClick={() => { if (alt === 0) reset(); setRunning(!running) }}>
          <Play size={16} /> {running ? 'Пауза' : alt === 0 ? 'Заново' : 'Старт'}
        </button>
        <button type="button" onClick={() => setThrust(50)}>Зависание (50%)</button>
        <button type="button" onClick={() => setThrust(95)}>Тормоз (95%)</button>
        <button type="button" onClick={reset}><RotateCcw size={16} /> Сброс</button>
      </div>
      <small>Подсказка: на 50% тяги сила двигателя точно равна лунной тяжести mg — ускорение 0.</small>
    </div>
  )
}

function SatelliteGame({ onWin, onFail }: GameCB) {
  const GM = 400000
  const r0 = 140
  const vIdeal = Math.sqrt(GM / r0) // ~53.45
  const [vel, setVel] = useState(44)
  const [trail, setTrail] = useState<[number, number][]>([[r0, 0]])
  const [pos, setPos] = useState<[number, number]>([r0, 0])
  const [running, setRunning] = useState(false)
  const sim = useRef({ x: r0, y: 0, vx: 0, vy: 44, t: 0, trail: [[r0, 0]] as [number, number][] })

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      const s = sim.current
      for (let k = 0; k < 4; k++) {
        const dt = 0.08
        const r = Math.hypot(s.x, s.y)
        if (r < 54) {
          setRunning(false)
          onFail(`Спутник задел атмосферу (скорость ${vel} меньше первой космической ${vIdeal.toFixed(1)}). Добавь разгон!`)
          return
        }
        const ax = -GM * s.x / (r ** 3)
        const ay = -GM * s.y / (r ** 3)
        s.vx += ax * dt; s.vy += ay * dt
        s.x += s.vx * dt; s.y += s.vy * dt
        s.t += dt
      }
      s.trail.push([s.x, s.y])
      if (s.trail.length > 260) s.trail.shift()
      setPos([s.x, s.y]); setTrail([...s.trail])
      if (s.t > 17) {
        setRunning(false)
        const rs = s.trail.map(([x, y]) => Math.hypot(x, y))
        const spread = Math.max(...rs) - Math.min(...rs)
        if (spread < 32 && Math.max(...rs) < 190) {
          onWin(Math.max(60, Math.round(100 - spread)), `Устойчивая орбита! Колебание высоты всего ${Math.round(spread)} км. Первая космическая здесь ≈ ${vIdeal.toFixed(1)}.`)
        } else {
          onFail(`Орбита вышла слишком вытянутой (разброс ${Math.round(spread)} км). Попробуй приблизиться к v₁ = √(GM/R) ≈ ${vIdeal.toFixed(1)}.`)
        }
      }
    }, 35)
    return () => clearInterval(timer)
  }, [running, vel, vIdeal, onWin, onFail])

  const launch = () => {
    sim.current = { x: r0, y: 0, vx: 0, vy: vel, t: 0, trail: [[r0, 0]] }
    setPos([r0, 0]); setTrail([[r0, 0]]); setRunning(true)
  }

  return (
    <div className="stack">
      <svg viewBox="0 0 560 320" className="mission-canvas" aria-label="Симуляция орбиты спутника">
        <rect width="560" height="320" rx="18" fill="#1F1D3A" />
        <g transform="translate(280,160)">
          <circle r={r0} fill="none" stroke="#8CE0B8" strokeWidth="1.5" strokeDasharray="5 7" opacity="0.55" />
          <circle r="52" fill="#8CC0DF" stroke="#EAE6FA" strokeWidth="2.5" />
          <path d="M-24 -12 Q-4 -28 18 -10 Q8 16 -22 10 Z" fill="#8CD2B2" opacity="0.8" />
          <polyline points={trail.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#F8D67A" strokeWidth="2.2" />
          <circle cx={pos[0]} cy={pos[1]} r="7" fill="#FFF3D2" stroke="#9B82DA" strokeWidth="2.5" />
        </g>
        <text x="16" y="26" fill="#E6E0FA" fontSize="13">Целевая орбита: R = {r0} · v₁ = √(GM/R)</text>
      </svg>
      <label className="slider-row">
        <span>Стартовая скорость: {vel} усл. ед.</span>
        <input type="range" min="30" max="80" step="0.5" value={vel} onChange={e => setVel(+e.target.value)} />
      </label>
      <div className="flex">
        <button type="button" className="primary" onClick={launch}><Play size={16} /> Запустить спутник</button>
        <button type="button" onClick={() => { setRunning(false); setTrail([[r0, 0]]); setPos([r0, 0]) }}><RotateCcw size={16} /> Сброс</button>
      </div>
    </div>
  )
}

function CircuitGame({ onWin, onFail }: GameCB) {
  const targetI = 1.5
  const [u, setU] = useState(12)
  const [r1, setR1] = useState(6)
  const [r2, setR2] = useState(6)
  const [mode, setMode] = useState<'series' | 'parallel'>('series')
  const req = mode === 'series' ? r1 + r2 : (r1 * r2) / (r1 + r2)
  const i = u / req
  const p = u * i
  const state = i > 2.1 ? 'over' : Math.abs(i - targetI) <= 0.15 ? 'ok' : 'low'

  const check = () => {
    if (state === 'ok') onWin(95, `Маяк засиял ровно! I = ${i.toFixed(2)} А, Rобщ = ${req.toFixed(2)} Ом, мощность P = ${p.toFixed(1)} Вт.`)
    else if (state === 'over') onFail(`Ток ${i.toFixed(2)} А великоват — сработал мягкий предохранитель! Увеличь сопротивление или снизь напряжение.`)
    else onFail(`Ток ${i.toFixed(2)} А пока маловат для маяка (нужно около 1,5 А).`)
  }

  return (
    <div className="stack">
      <svg viewBox="0 0 560 220" className="mission-canvas" aria-label="Сборка цепи станции">
        <rect width="560" height="220" rx="18" fill="#F4F0FC" />
        {mode === 'series' ? (
          <>
            <rect x="65" y="45" width="430" height="130" rx="18" fill="none" stroke="#4F46E5" strokeWidth="3.5" />
            <rect x="145" y="158" width="90" height="34" rx="9" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
            <text x="190" y="180" textAnchor="middle" fill={INK} fontSize="13">R₁ = {r1} Ом</text>
            <rect x="325" y="158" width="90" height="34" rx="9" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
            <text x="370" y="180" textAnchor="middle" fill={INK} fontSize="13">R₂ = {r2} Ом</text>
          </>
        ) : (
          <>
            <path d="M65 100 V45 H495 V100 M65 100 V184 H495 V100 M120 144 H440" fill="none" stroke="#4F46E5" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M120 144 V184 M440 144 V184" fill="none" stroke="#4F46E5" strokeWidth="3.5" />
            <circle cx="120" cy="184" r="4" fill="#4F46E5" />
            <circle cx="440" cy="184" r="4" fill="#4F46E5" />
            <rect x="235" y="127" width="90" height="32" rx="9" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
            <text x="280" y="148" textAnchor="middle" fill={INK} fontSize="13">R₁ = {r1} Ом</text>
            <rect x="235" y="168" width="90" height="32" rx="9" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
            <text x="280" y="189" textAnchor="middle" fill={INK} fontSize="13">R₂ = {r2} Ом</text>
          </>
        )}
        <circle cx="280" cy="45" r={state === 'ok' ? 30 : 18} fill={state === 'ok' ? '#FFE48C' : state === 'over' ? '#F5A996' : '#DCE2EC'} opacity={state === 'ok' ? 0.58 : 0.9} />
        <circle cx="280" cy="45" r="14" fill={state === 'ok' ? '#FFF5B8' : state === 'over' ? '#EF8972' : '#E7E9F2'} stroke={INK} strokeWidth="2.2" />
        <text x="280" y="92" textAnchor="middle" fill={INK} fontSize="17" fontWeight="700">I = {i.toFixed(2)} А · P = {p.toFixed(1)} Вт</text>
        <text x="280" y="114" textAnchor="middle" fill="#475569" fontSize="12.5">Цель: ≈ 1,50 А (1,35–1,65 А) · Rобщ = {req.toFixed(2)} Ом · U = {u} В</text>
      </svg>
      <div className="flex">
        <button type="button" aria-pressed={mode === 'series'} onClick={() => setMode('series')}>Последовательно</button>
        <button type="button" aria-pressed={mode === 'parallel'} onClick={() => setMode('parallel')}>Параллельно</button>
      </div>
      <label className="slider-row"><span>Напряжение источника: {u} В</span><input type="range" min="3" max="24" step="1" value={u} onChange={e => setU(+e.target.value)} /></label>
      <label className="slider-row"><span>Резистор R₁: {r1} Ом</span><input type="range" min="2" max="16" step="1" value={r1} onChange={e => setR1(+e.target.value)} /></label>
      <label className="slider-row"><span>Резистор R₂: {r2} Ом</span><input type="range" min="2" max="16" step="1" value={r2} onChange={e => setR2(+e.target.value)} /></label>
      <button type="button" className="primary" onClick={check}><Play size={16} /> Включить маяк станции</button>
    </div>
  )
}

function GreenhouseGame({ onWin, onFail }: GameCB) {
  const [temp, setTemp] = useState(14)
  const [heater, setHeater] = useState(400) // W
  const [panes, setPanes] = useState(1)
  const [held, setHeld] = useState(0)
  const [running, setRunning] = useState(false)
  const ref = useRef({ temp: 14, heater: 400, panes: 1, held: 0 })
  ref.current = { temp, heater, panes, held }
  const tOut = -18
  const k = panes === 1 ? 20 : panes === 2 ? 14 : 10 // W/K loss coeff

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      const s = ref.current
      const loss = (s.panes === 1 ? 20 : s.panes === 2 ? 14 : 10) * (s.temp - tOut)
      const nt = s.temp + ((s.heater - loss) / 1400) * 1.4
      const ok = nt >= 19 && nt <= 25
      const nh = ok ? s.held + 0.12 : Math.max(0, s.held - 0.1)
      setTemp(nt); setHeld(nh)
      if (nh >= 6) {
        setRunning(false)
        onWin(90, `Теплица цветёт! При ${nt.toFixed(1)} °C мощность нагрева (${s.heater} Вт) почти равна потерям (${Math.round(loss)} Вт).`)
      } else if (nt < -5 || nt > 45) {
        setRunning(false)
        onFail(`Температура ушла до ${nt.toFixed(1)} °C. Уравновесь нагрев и потери: P ≈ k·(22 − (−18)) = ${40 * k} Вт.`)
      }
    }, 100)
    return () => clearInterval(timer)
  }, [running, k, onWin, onFail])

  return (
    <div className="stack">
      <svg viewBox="0 0 560 220" className="mission-canvas" aria-label="Баланс тепла в космической теплице">
        <rect width="560" height="220" rx="18" fill="#E9F5F0" />
        <path d="M160 185 C160 65, 400 65, 400 185 Z" fill={temp > 26 ? '#FCD5C5' : temp < 15 ? '#D4EAF8' : '#C8EFDA'} stroke={INK} strokeWidth="2.6" />
        <circle cx="245" cy="148" r="22" fill="#7DC79E" stroke={INK} strokeWidth="2" />
        <circle cx="315" cy="142" r="26" fill="#95D6AE" stroke={INK} strokeWidth="2" />
        <text x="280" y="102" textAnchor="middle" fill={INK} fontSize="22" fontWeight="700">{temp.toFixed(1)} °C</text>
        <text x="280" y="122" textAnchor="middle" fill="#4A5568" fontSize="12">Снаружи −18 °C · Потери сейчас: {Math.round(k * (temp - tOut))} Вт</text>
        <text x="280" y="206" textAnchor="middle" fill={INK} fontSize="13">Удержание в уютной зоне (19–25 °C): {held.toFixed(1)} / 6,0 с</text>
      </svg>
      <label className="slider-row"><span>Мощность обогревателя: {heater} Вт</span><input type="range" min="0" max="1000" step="20" value={heater} onChange={e => setHeater(+e.target.value)} /></label>
      <div className="flex">
        <span>Слоёв стекла (утепление):</span>
        {[1, 2, 3].map(n => <button key={n} type="button" aria-pressed={panes === n} onClick={() => setPanes(n)}>{n} сл.</button>)}
      </div>
      <div className="flex">
        <button type="button" className="primary" onClick={() => setRunning(!running)}><Play size={16} /> {running ? 'Пауза' : 'Запустить'}</button>
        <button type="button" onClick={() => { setRunning(false); setTemp(14); setHeld(0) }}><RotateCcw size={16} /> Сброс</button>
      </div>
    </div>
  )
}

function SubmarineGame({ onWin, onFail }: GameCB) {
  const [mass, setMass] = useState(500) // kg
  const [vol, setVol] = useState(0.5) // m^3
  const fa = 1000 * 9.81 * vol
  const fg = mass * 9.81
  const net = (fg - fa) / 1000 // kN downward
  const depth = Math.max(5, Math.min(95, 50 + net * 28))
  const hover = Math.abs(fg - fa) < 180

  const test = () => {
    if (hover) onWin(92, `Идеальное равновесие! FА = ${Math.round(fa)} Н ≈ mg = ${Math.round(fg)} Н — батискаф мягко завис и собрал образцы.`)
    else onFail(net > 0 ? `Батискаф тяжелее выталкивающей силы (mg = ${Math.round(fg)} Н > FА = ${Math.round(fa)} Н) и уходит глубже.` : `Батискаф всплывает (FА = ${Math.round(fa)} Н > mg = ${Math.round(fg)} Н). Подбери равенство!`)
  }

  return (
    <div className="stack">
      <svg viewBox="0 0 560 220" className="mission-canvas" aria-label="Симуляция батискафа">
        <rect width="560" height="220" rx="18" fill="#CDECF2" />
        <rect x="0" y="96" width="560" height="44" fill="#90D6E0" opacity="0.45" />
        <text x="16" y="122" fill="#18515B" fontSize="12">Зона кристаллов (равенство FА и mg)</text>
        <g transform={`translate(280, ${depth * 1.9 + 15})`}>
          <ellipse rx="36" ry="20" fill="#F6D57E" stroke={INK} strokeWidth="2.4" />
          <circle cx="10" cy="-2" r="8" fill="#BFE7F5" stroke={INK} strokeWidth="2" />
          <rect x="-12" y="-26" width="16" height="8" rx="3" fill="#E69D84" stroke={INK} strokeWidth="1.9" />
        </g>
        <text x="16" y="26" fill="#18515B" fontSize="13">FА = {Math.round(fa)} Н · mg = {Math.round(fg)} Н</text>
      </svg>
      <label className="slider-row"><span>Масса с балластом: {mass} кг</span><input type="range" min="200" max="900" step="10" value={mass} onChange={e => setMass(+e.target.value)} /></label>
      <label className="slider-row"><span>Объём воздушной камеры: {vol.toFixed(2)} м³</span><input type="range" min="0.2" max="0.9" step="0.02" value={vol} onChange={e => setVol(+e.target.value)} /></label>
      <button type="button" className="primary" onClick={test}><Play size={16} /> Проверить зависание</button>
    </div>
  )
}

function TelescopeGame({ onWin, onFail }: GameCB) {
  const d = 120 // object distance
  const [F, setF] = useState(40)
  const [f, setSensor] = useState(90)
  const sharp = d > F ? 1 / (1 / F - 1 / d) : Infinity
  const err = Math.abs(f - sharp)

  const check = () => {
    if (Number.isFinite(sharp) && err <= 4) {
      onWin(95, `Чёткий фокус пойман! f = ${sharp.toFixed(1)} см, увеличение Γ = ${(sharp / d).toFixed(2)}×.`)
    } else onFail(`Изображение пока размыто. По формуле 1/F = 1/d + 1/f при d = ${d} и F = ${F} резкость будет у f = ${sharp.toFixed(1)}.`)
  }

  return (
    <div className="stack">
      <svg viewBox="0 0 560 220" className="mission-canvas" aria-label="Оптическая скамья телескопа">
        <rect width="560" height="220" rx="18" fill="#FFF4F6" />
        <line x1="20" y1="110" x2="540" y2="110" stroke="#9B89A6" strokeWidth="1.8" strokeDasharray="6 6" />
        {/* Object star */}
        <line x1="70" y1="110" x2="70" y2="62" stroke="#D17393" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="70" cy="60" r="6" fill="#F6C85A" stroke={INK} strokeWidth="1.8" />
        {/* Lens */}
        <ellipse cx="230" cy="110" rx="9" ry="62" fill="#BFE2F5" fillOpacity="0.8" stroke={INK} strokeWidth="2.3" />
        {/* Rays */}
        {(() => {
          const focusX = Math.min(532, 230 + Math.min(280, sharp * 1.4))
          const screenX = Math.min(532, 230 + f * 1.4)
          const blurR = Math.max(3, Math.min(18, err * 0.35 + 2.5))
          const yOnScreen = 110 + 50 * ((screenX - 230) / Math.max(1, focusX - 230))
          return (
            <>
              <polyline points={`70,60 230,60 ${focusX},160`} fill="none" stroke="#E08B58" strokeWidth="2" />
              <polyline points={`70,60 230,110 ${focusX},160`} fill="none" stroke="#8574C8" strokeWidth="2" />
              <rect x={screenX - 4} y="48" width="8" height="124" rx="4" fill={err <= 4 ? '#10B981' : '#94A3B8'} stroke={INK} strokeWidth="1.8" />
              <ellipse cx={screenX} cy={Math.max(58, Math.min(162, yOnScreen))} rx="4" ry={blurR} fill={err <= 4 ? '#FACC15' : '#FDE68A'} opacity={err <= 4 ? 0.98 : 0.55} />
            </>
          )
        })()}
        <text x="16" y="28" fill={INK} fontSize="13">d = {d} см · F = {F} см · Экран f = {f} см {err <= 4 ? '· ЧЁТКО' : ''}</text>
      </svg>
      <label className="slider-row"><span>Фокусное расстояние F: {F} см</span><input type="range" min="30" max="65" step="5" value={F} onChange={e => setF(+e.target.value)} /></label>
      <label className="slider-row"><span>Положение экрана f: {f} см</span><input type="range" min="35" max="200" step="1" value={f} onChange={e => setSensor(+e.target.value)} /></label>
      <button type="button" className="primary" onClick={check}><Play size={16} /> Поймать резкость звезды</button>
    </div>
  )
}

function CargoGame({ onWin, onFail }: GameCB) {
  const m = 40, g = 9.81, h = 3, mu = 0.2
  const [angle, setAngle] = useState(25)
  const [force, setForce] = useState(240)
  const rad = angle * Math.PI / 180
  const len = h / Math.sin(rad)
  const fMin = m * g * (Math.sin(rad) + mu * Math.cos(rad))
  const aUse = m * g * h
  const aTot = fMin * len
  const eta = (aUse / aTot) * 100

  const launch = () => {
    if (force < fMin) onFail(`Не хватает тяги: нужно минимум ${Math.round(fMin)} Н, чтобы преодолеть тяжесть и трение.`)
    else if (force > fMin + 130) onFail(`Груз взлетает слишком резко (${Math.round(force)} Н). Снизь тягу ближе к ${Math.round(fMin)} Н, чтобы не тратить лишнюю энергию!`)
    else onWin(Math.round(eta), `Доставлено! КПД рампы при ${angle}° равен ${eta.toFixed(0)}%, длина пути ${len.toFixed(1)} м.`)
  }

  return (
    <div className="stack">
      <svg viewBox="0 0 560 220" className="mission-canvas" aria-label="Наклонная плоскость и груз">
        <rect width="560" height="220" rx="18" fill="#FDF0E6" />
        {(() => {
          const baseX = 110, baseY = 185, runW = 340
          const riseH = Math.min(130, runW * Math.tan(rad))
          const topX = baseX + riseH / Math.tan(rad)
          const t = 0.45
          const cx = baseX + (topX - baseX) * t
          const cy = baseY - riseH * t
          return (
            <>
              <polygon points={`${baseX},${baseY} ${topX},${baseY} ${topX},${baseY - riseH}`} fill="#F0CBB2" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
              <g transform={`translate(${cx}, ${cy}) rotate(${-angle})`}>
                <rect x="-20" y="-28" width="40" height="28" rx="6" fill="#6366F1" stroke={INK} strokeWidth="2" />
              </g>
            </>
          )
        })()}
        <text x="16" y="28" fill={INK} fontSize="13">Угол α = {angle}° · Путь L = {len.toFixed(1)} м · КПД η ≈ {eta.toFixed(0)}%</text>
        <text x="16" y="48" fill="#6B442A" fontSize="12">Полезная работа mgh = {Math.round(aUse)} Дж</text>
      </svg>
      <label className="slider-row"><span>Угол рампы α: {angle}°</span><input type="range" min="15" max="55" step="5" value={angle} onChange={e => setAngle(+e.target.value)} /></label>
      <label className="slider-row"><span>Сила тяги лебёдки: {force} Н</span><input type="range" min="100" max="460" step="10" value={force} onChange={e => setForce(+e.target.value)} /></label>
      <button type="button" className="primary" onClick={launch}><Play size={16} /> Поднять модуль</button>
    </div>
  )
}
