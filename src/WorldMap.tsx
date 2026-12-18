import { useState } from 'react'
import { ArrowRight, Check, Compass, KeyRound, Network, Play, Sparkles, X } from 'lucide-react'
import { REGIONS, type Region } from './gameData'
import { RegionBadgeArt } from './WorldItems'
import { find, topics } from './content'
import { skills } from './model'
import { emitGame, updateGame, useData, getGame } from './store'
import { go } from './actions'
import { playRegion } from './sound'
import { asset } from './asset'

interface WorldMapProps {
  recommendedRegionId?: string
}

/** Build a gentle cubic-bezier orbital path through the 10 regions */
function smoothOrbitPath(points: Array<[number, number]>) {
  if (!points.length) return ''
  let d = `M ${points[0][0]} ${points[0][1]}`
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]
    const [x1, y1] = points[i]
    const cx = (x0 + x1) / 2
    d += ` Q ${cx} ${y0 - 24} ${x1} ${y1}`
  }
  return d
}

export function WorldMap({ recommendedRegionId }: WorldMapProps) {
  const state = useData()
  const game = getGame()
  const skillMap = skills(topics, state.log)
  const initialRegion = REGIONS.find(r => r.id === recommendedRegionId) || REGIONS[0]
  const [selected, setSelected] = useState<Region | null>(initialRegion)
  const [revealSecret, setRevealSecret] = useState(() => game.secrets.includes(initialRegion.secret.id))

  const openRegion = (r: Region) => {
    setSelected(r)
    setRevealSecret(game.secrets.includes(r.secret.id))
    playRegion()
  }

  const claimSecret = (r: Region) => {
    setRevealSecret(true)
    if (game.secrets.includes(r.secret.id)) return
    updateGame(g => ({ ...g, secrets: g.secrets.includes(r.secret.id) ? g.secrets : [...g.secrets, r.secret.id] }))
    emitGame({ id: `secret:${r.secret.id}`, type: 'secret_found', score: r.secret.stardust })
  }

  const regionStats = (r: Region) => {
    const mastered = r.topicIds.filter(id => skillMap[id]?.mastered).length
    const tried = r.topicIds.filter(id => skillMap[id]?.count > 0).length
    return { total: r.topicIds.length, mastered, tried }
  }

  const pathD = smoothOrbitPath(REGIONS.map(r => [r.x * 10, r.y * 6.2]))

  return (
    <div className="world-map-wrap stack">
      <div className="map-stage" style={{ backgroundImage: `url('${asset('art/map-atlas.jpg')}')` }}>
        <svg viewBox="0 0 1000 620" className="map-paths" aria-hidden="true" preserveAspectRatio="none">
          <defs>
            <radialGradient id="mg1" cx="20%" cy="75%" r="35%"><stop offset="0%" stopColor="#CBEAD8" stopOpacity="0.65" /><stop offset="100%" stopColor="#CBEAD8" stopOpacity="0" /></radialGradient>
            <radialGradient id="mg2" cx="76%" cy="56%" r="38%"><stop offset="0%" stopColor="#FCE4BD" stopOpacity="0.62" /><stop offset="100%" stopColor="#FCE4BD" stopOpacity="0" /></radialGradient>
            <radialGradient id="mg3" cx="56%" cy="22%" r="42%"><stop offset="0%" stopColor="#DED6F8" stopOpacity="0.68" /><stop offset="100%" stopColor="#DED6F8" stopOpacity="0" /></radialGradient>
          </defs>
          <rect width="1000" height="620" fill="url(#mg1)" opacity="0.3" />
          <rect width="1000" height="620" fill="url(#mg2)" opacity="0.3" />
          <rect width="1000" height="620" fill="url(#mg3)" opacity="0.3" />
          <ellipse cx="180" cy="490" rx="145" ry="74" fill="none" stroke="#80BAA3" strokeOpacity="0.24" strokeWidth="2" />
          <ellipse cx="500" cy="330" rx="185" ry="88" fill="none" stroke="#75A6C4" strokeOpacity="0.24" strokeWidth="2" />
          <ellipse cx="780" cy="140" rx="155" ry="82" fill="none" stroke="#8574C8" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="4 6" />
          {[[88, 120], [160, 260], [320, 95], [640, 82], [900, 220], [880, 480], [420, 560], [600, 540]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={i % 2 ? 3.5 : 2.5} fill="#A392DE" opacity="0.52" />
          ))}
          <path d={pathD} fill="none" stroke="#7D68C4" strokeWidth="4" strokeDasharray="9 11" strokeLinecap="round" opacity="0.56" />
        </svg>

        {REGIONS.map(r => {
          const st = regionStats(r)
          const done = st.mastered === st.total && st.total > 0
          const hasSecret = game.secrets.includes(r.secret.id)
          const isRec = recommendedRegionId === r.id
          return (
            <button
              key={r.id}
              type="button"
              className={`map-node ${selected?.id === r.id ? 'is-active' : ''} ${done ? 'is-done' : ''} ${isRec ? 'is-recommended' : ''}`}
              style={{
                left: `${r.x}%`,
                top: `${r.y}%`,
                ['--node-accent' as string]: r.palette.accent,
                ['--node-bg' as string]: r.palette.bg
              }}
              onClick={() => openRegion(r)}
            >
              {isRec && (
                <span className="map-ori-pin" title="Рекомендуемый мир">
                  <Sparkles size={12} color="#6A52C4" />
                </span>
              )}
              <span className="map-node-art">
                <RegionBadgeArt biome={r.biome} color={r.palette.accent} size={50} />
                {hasSecret && <span className="map-secret-dot" title="Секрет найден"><Sparkles size={11} /></span>}
              </span>
              <strong>{r.title}</strong>
              <small>{st.mastered}/{st.total}</small>
            </button>
          )
        })}
      </div>

      {/* Selected World Atelier Drawer — right under the Atlas for effortless browsing */}
      {selected && (
        <section
          className="region-drawer stack"
          style={{
            background: selected.palette.bg,
            border: `1.5px solid ${selected.palette.soft}`,
            color: selected.palette.ink
          }}
        >
          <div className="row">
            <div className="flex" style={{ gap: 14 }}>
              <RegionBadgeArt biome={selected.biome} color={selected.palette.accent} size={60} />
              <div>
                <small style={{ color: selected.palette.accent, fontWeight: 750, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Мир физики · {regionStats(selected).mastered} из {selected.topicIds.length} освоено
                </small>
                <h2 style={{ margin: '2px 0 0', color: selected.palette.ink }}>{selected.title}</h2>
                <span style={{ opacity: 0.78, fontSize: 14 }}>{selected.subtitle}</span>
              </div>
            </div>
            <button type="button" className="icon-btn" aria-label="Закрыть регион" onClick={() => setSelected(null)}><X size={18} /></button>
          </div>

          <p style={{ margin: 0, fontSize: 15 }}><strong>Исследовательская идея:</strong> {selected.research}</p>

          <div>
            <small style={{ fontWeight: 700, opacity: 0.76, display: 'block', marginBottom: 10, color: selected.palette.ink }}>
              Маршрут тем этого мира (любую тему можно открыть свободно)
            </small>
            <div className="topic-trail">
              {selected.topicIds.map(tid => {
                const t = find(tid)
                const s = skillMap[tid]
                return (
                  <a key={tid} href={`#lesson/${tid}`} className={`topic-chip ${s?.mastered ? 'is-mastered' : s?.count ? 'is-started' : ''}`}>
                    {s?.mastered && <Check size={13} />}
                    {t.title}
                    <ArrowRight size={13} />
                  </a>
                )
              })}
            </div>
          </div>

          <div className="region-actions flex">
            {selected.missionId && (
              <button
                type="button"
                className="primary"
                style={{ background: selected.palette.accent, color: '#FFFFFF' }}
                onClick={() => go(`mission/${selected.missionId}`)}
              >
                <Play size={16} /> Игровая миссия
              </button>
            )}
            <a className="btn" href={`#lesson/${selected.capstone}`} style={{ background: 'rgba(255,255,255,0.86)', color: '#261F3D' }}>
              <Compass size={16} /> Главная тема: {find(selected.capstone).title}
            </a>
            <a className="btn" href={`#map/${selected.capstone}`} style={{ background: 'rgba(255,255,255,0.7)', color: '#261F3D' }}>
              <Network size={15} /> Связи тем
            </a>
          </div>

          <div className="region-secret" style={{ background: 'rgba(255, 255, 255, 0.74)', borderColor: selected.palette.soft }}>
            <div className="row">
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: '#261F3D' }}>
                <KeyRound size={16} color={selected.palette.accent} /> {selected.secret.title}
              </strong>
              {game.secrets.includes(selected.secret.id) && <span className="pill-ok"><Check size={14} /> Открыто</span>}
            </div>
            <p style={{ margin: '6px 0', color: '#261F3D' }}>{selected.secret.riddle}</p>
            {revealSecret ? (
              <p style={{ margin: 0, color: selected.palette.ink, fontWeight: 550 }}>{selected.secret.fact}</p>
            ) : (
              <button type="button" onClick={() => claimSecret(selected)} style={{ background: '#FFFFFF', color: '#261F3D' }}>
                <Sparkles size={15} /> Открыть секрет (+{selected.secret.stardust} пыли)
              </button>
            )}
          </div>
        </section>
      )}

      {/* Responsive accessible visual world cards (10 biomes) */}
      <div className="region-grid">
        {REGIONS.map(r => {
          const st = regionStats(r)
          const pct = Math.round(((st.mastered + st.tried * 0.35) / Math.max(1, st.total)) * 100)
          const active = selected?.id === r.id
          return (
            <button
              key={r.id}
              type="button"
              className={`region-card ${active ? 'is-active' : ''}`}
              style={{
                background: r.palette.bg,
                borderColor: active ? r.palette.accent : r.palette.soft,
                color: r.palette.ink
              }}
              onClick={() => openRegion(r)}
            >
              <RegionBadgeArt biome={r.biome} color={r.palette.accent} size={46} />
              <div className="region-card-copy">
                <b>{r.title}</b>
                <span>{r.subtitle}</span>
                <div className="mini-bar"><i style={{ width: `${Math.min(100, pct)}%`, background: r.palette.accent }} /></div>
              </div>
              <small style={{ fontWeight: 750, color: r.palette.accent }}>{st.mastered}/{st.total}</small>
            </button>
          )
        })}
      </div>
    </div>
  )
}
