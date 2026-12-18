import { useMemo, useRef, useState } from 'react'
import { WORLD_SLOTS, WORLD_THEMES, WORLD_ITEMS, type WorldSlot } from './gameData'
import { timePeriod, type GameState, type PetMood } from './game'
import { Ori } from './Ori'
import { WorldItemArt } from './WorldItems'
import { asset } from './asset'

interface PlanetSceneProps {
  game: GameState
  mood?: PetMood
  speech?: string
  compact?: boolean
  editable?: boolean
  selectedSlot?: string | null
  onSelectSlot?: (slotId: string) => void
  onPet?: () => void
  onExportPhoto?: () => void
  forcePeriod?: 'morning' | 'day' | 'evening' | 'night'
  preferNight?: boolean
  masteredCount?: number
  className?: string
  svgRef?: React.RefObject<SVGSVGElement | null>
}

export async function exportPlanetSnapshot(svg: SVGSVGElement, period: 'morning' | 'day' | 'evening' | 'night') {
  const w = 1280, h = 760
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d')!
  const skySrc = period === 'night' ? asset('art/sky-night.jpg') : period === 'evening' ? asset('art/sky-evening.jpg') : asset('art/sky-day.jpg')
  await new Promise<void>(resolve => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => { ctx.drawImage(img, 0, 0, w, h); resolve() }
    img.onerror = () => {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, period === 'night' ? '#232044' : '#DCE9FA')
      g.addColorStop(1, period === 'night' ? '#584870' : '#FCE9DC')
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); resolve()
    }
    img.src = skySrc
  })
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('width', String(w))
  clone.setAttribute('height', String(h))
  const xml = new XMLSerializer().serializeToString(clone)
  const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  await new Promise<void>(resolve => {
    const img = new Image()
    img.onload = () => { ctx.drawImage(img, 0, 0, w, h); URL.revokeObjectURL(url); resolve() }
    img.onerror = () => { URL.revokeObjectURL(url); resolve() }
    img.src = url
  })
  ctx.fillStyle = period === 'night' ? 'rgba(255,248,232,0.85)' : 'rgba(47,38,74,0.72)'
  ctx.font = '600 22px system-ui, sans-serif'
  ctx.fillText('ORBIT · Моя планета', 40, h - 32)
  return new Promise<Blob | null>(r => canvas.toBlob(b => r(b), 'image/png'))
}

const CONSTELLATION_ARCS: Array<{ points: [number, number][]; threshold: number }> = [
  { threshold: 0, points: [[110, 88], [156, 62], [208, 76], [244, 48]] },
  { threshold: 4, points: [[332, 46], [386, 64], [434, 42], [478, 68]] },
  { threshold: 10, points: [[540, 56], [588, 38], [626, 66], [674, 48]] },
  { threshold: 20, points: [[138, 152], [182, 134], [224, 156]] }
]

export function PlanetScene({
  game,
  mood = 'wave',
  speech,
  compact = false,
  editable = false,
  selectedSlot = null,
  onSelectSlot,
  onPet,
  forcePeriod,
  preferNight = false,
  masteredCount = 0,
  className = '',
  svgRef
}: PlanetSceneProps) {
  const internalRef = useRef<SVGSVGElement | null>(null)
  const ref = svgRef || internalRef
  const [hovered, setHovered] = useState<string | null>(null)
  const period = forcePeriod || (preferNight ? 'night' : timePeriod())
  const isEvening = period === 'evening' || period === 'night'
  const isNight = period === 'night'
  const theme = WORLD_THEMES.find(t => t.id === game.world.theme) || WORLD_THEMES[0]
  const skyImg = isNight ? asset('art/sky-night.jpg') : period === 'evening' ? asset('art/sky-evening.jpg') : asset('art/sky-day.jpg')
  const skyGrad = isNight ? theme.skyNight : period === 'evening' ? theme.skyEvening : theme.skyDay

  const placedMap = useMemo(() => {
    const m = new Map<string, { itemId: string; flip?: boolean }>()
    for (const p of game.world.placed) m.set(p.slotId, p)
    return m
  }, [game.world.placed])

  const visibleSlots: WorldSlot[] = WORLD_SLOTS.filter(s => {
    if (s.territory === 'meadow') return true
    if (editable) return true
    return game.world.territories.includes(s.territory) || placedMap.has(s.id)
  })

  const stars = useMemo(
    () =>
      [
        [8, 16, 2.3], [16, 28, 1.5], [27, 11, 2.6], [39, 20, 1.8], [52, 9, 2.1],
        [63, 18, 1.6], [74, 12, 2.4], [85, 22, 1.9], [92, 14, 2.2], [11, 42, 1.4],
        [88, 40, 1.7], [31, 30, 1.3], [68, 28, 1.5]
      ] as [number, number, number][],
    []
  )

  return (
    <div
      className={`planet-scene ${isNight ? 'is-night' : isEvening ? 'is-evening' : 'is-day'} ${compact ? 'is-compact' : ''} ${className}`}
      style={{
        backgroundImage: `linear-gradient(180deg, ${skyGrad[0]}26 0%, ${skyGrad[1]}08 55%, ${skyGrad[2]}2E 100%), url('${skyImg}')`
      }}
    >
      <svg
        ref={ref}
        className="planet-svg"
        viewBox="0 0 800 440"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Твоя маленькая планета"
      >
        <defs>
          <radialGradient id="pl-body" cx="42%" cy="22%" r="72%">
            <stop offset="0%" stopColor={theme.planetTop} />
            <stop offset="56%" stopColor={theme.planetMid} />
            <stop offset="100%" stopColor={theme.planetBottom} />
          </radialGradient>
          <radialGradient id="pl-halo" cx="50%" cy="62%" r="48%">
            <stop offset="0%" stopColor={theme.glow} stopOpacity={isNight ? '0.32' : '0.48'} />
            <stop offset="100%" stopColor={theme.glow} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="celestial" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFFDF0" />
            <stop offset="100%" stopColor={isEvening ? '#F7DFA0' : '#FCE49D'} />
          </radialGradient>
          <linearGradient id="aurora-band" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#A592F5" stopOpacity="0" />
            <stop offset="35%" stopColor="#8AD9C6" stopOpacity={isNight ? '0.22' : '0.12'} />
            <stop offset="68%" stopColor="#C7B6FA" stopOpacity={isNight ? '0.24' : '0.14'} />
            <stop offset="100%" stopColor="#F5C97E" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Soft ambient halo & evolving sky aurora */}
        <ellipse cx="400" cy="390" rx="355" ry="188" fill="url(#pl-halo)" />
        {(masteredCount >= 2 || isNight) && (
          <path
            d="M70 156 Q260 88 440 132 T740 108"
            fill="none"
            stroke="url(#aurora-band)"
            strokeWidth="36"
            strokeLinecap="round"
          />
        )}

        {/* Evolving constellations reflecting physics discoveries */}
        {CONSTELLATION_ARCS.map((arc, idx) => {
          const lit = masteredCount >= arc.threshold
          if (!lit && !isNight) return null
          const d = arc.points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')
          return (
            <g key={idx} opacity={lit ? (isNight ? 0.72 : 0.44) : 0.2}>
              <path
                d={d}
                fill="none"
                stroke={isNight ? '#F8E7B2' : '#7564B8'}
                strokeWidth="1.2"
                strokeDasharray="3 5"
              />
              {arc.points.map(([x, y], j) => (
                <circle
                  key={j}
                  cx={x}
                  cy={y}
                  r={j === 1 ? 3 : 2.1}
                  fill={isNight ? '#FFF5CC' : '#7E6BC4'}
                  className="twinkle"
                  style={{ animationDelay: `${(idx * 0.7 + j * 0.4) % 3}s` }}
                />
              ))}
            </g>
          )
        })}

        {/* Subtle twinkling stars */}
        {isEvening && stars.map(([x, y, r], i) => (
          <g key={i} className="twinkle" style={{ animationDelay: `${(i * 0.43) % 3}s` }}>
            <circle cx={x * 8} cy={y * 3.8} r={r} fill="#FFF8DC" opacity={isNight ? 0.92 : 0.52} />
            {r > 2 && (
              <path
                d={`M${x * 8} ${y * 3.8 - r * 2.4} v${r * 4.8} M${x * 8 - r * 2.4} ${y * 3.8} h${r * 4.8}`}
                stroke="#FFF7D4"
                strokeWidth="0.9"
                opacity="0.7"
              />
            )}
          </g>
        ))}

        {/* Gentle comet when exploring */}
        {(isNight || masteredCount >= 3) && (
          <g className="comet-glide" opacity="0.75">
            <line x1="255" y1="92" x2="292" y2="108" stroke="#FFF4C8" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.65" />
            <circle cx="294" cy="109" r="3" fill="#FFFDF2" />
          </g>
        )}

        {/* Moon or gentle pastel Sun */}
        {isNight ? (
          <g transform="translate(658, 86)" className="gentle-float">
            <circle cx="0" cy="0" r="36" fill="#FFF2C2" opacity="0.18" />
            <path d="M8 -22 A24 24 0 1 0 22 16 A18 18 0 1 1 8 -22 Z" fill="url(#celestial)" />
          </g>
        ) : (
          <g transform={`translate(${period === 'evening' ? 635 : 655}, ${period === 'evening' ? 124 : 84})`} className="gentle-float">
            <circle cx="0" cy="0" r="48" fill={theme.glow} opacity="0.34" />
            <circle cx="0" cy="0" r="24" fill="url(#celestial)" />
          </g>
        )}

        {/* Subtle orbital path ring around the planet */}
        <ellipse
          cx="400"
          cy="322"
          rx="344"
          ry="152"
          fill="none"
          stroke={isNight ? '#D9D0FA' : '#6A5B9D'}
          strokeOpacity={game.world.territories.includes('orbit') || editable ? (isNight ? 0.36 : 0.24) : 0.12}
          strokeWidth="1.8"
          strokeDasharray="6 9"
        />

        {/* Soft pastel drifting clouds (day & evening) */}
        {!isNight && (
          <g opacity={period === 'evening' ? 0.16 : 0.32} className="cloud-drift">
            <path d="M96 112 h72 a16 16 0 0 0 0 -32 a22 22 0 0 0 -42 -7 a15 15 0 0 0 -30 9 a15 15 0 0 0 0 30 Z" fill="#FFFFFF" />
            <path d="M558 148 h58 a13 13 0 0 0 0 -26 a17 17 0 0 0 -32 -4 a12 12 0 0 0 -26 7 a12 12 0 0 0 0 23 Z" fill="#FFF9F2" />
          </g>
        )}

        {/* Orbiting items (satellite / mini_planet) */}
        {visibleSlots.filter(s => s.territory === 'orbit').map(slot => {
          const placed = placedMap.get(slot.id)
          const unlocked = game.world.territories.includes(slot.territory)
          const active = selectedSlot === slot.id
          if (!placed && !editable) return null
          return (
            <g
              key={slot.id}
              transform={`translate(${slot.x * 8}, ${slot.y * 4.4}) rotate(${slot.rotate})`}
              className={placed ? 'gentle-float' : ''}
              style={{ cursor: editable ? 'pointer' : 'default' }}
              onClick={editable ? () => onSelectSlot?.(slot.id) : undefined}
            >
              {editable && (
                <circle
                  r="34"
                  fill={active ? '#FDE9A688' : '#FFFFFF33'}
                  stroke={active ? '#E09A24' : unlocked ? '#7A68C4' : '#9B94B3'}
                  strokeWidth={active ? 3 : 2}
                  strokeDasharray={placed ? undefined : '5 5'}
                />
              )}
              {placed && (
                <g transform="translate(-38, -38)">
                  <WorldItemArt id={placed.itemId} level={game.world.upgraded[placed.itemId] || 1} evening={isEvening} size={76} />
                </g>
              )}
            </g>
          )
        })}

        {/* Main Little Planet Sphere */}
        <g>
          <circle cx="400" cy="472" r="250" fill="url(#pl-body)" stroke="#2F264A" strokeWidth="3.2" />
          {/* Soft meadow cap highlight */}
          <path
            d="M174 366 C244 248, 556 248, 626 366 C550 314, 250 314, 174 366 Z"
            fill={theme.grass}
            opacity="0.78"
          />
          {/* Subtle craters & Ori ground shadow */}
          <ellipse cx="298" cy="396" rx="34" ry="11" fill="#2F264A" opacity="0.06" />
          <ellipse cx="508" cy="404" rx="44" ry="13" fill="#2F264A" opacity="0.05" />
          <ellipse cx="402" cy="416" rx="42" ry="10" fill="#2F264A" opacity="0.11" />
          {/* Top sunlight rim */}
          <path d="M212 316 C300 226, 500 226, 588 316" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity={isNight ? 0.16 : 0.55} />
        </g>

        {/* Ground Placed Items */}
        {visibleSlots.filter(s => s.territory !== 'orbit').map(slot => {
          const placed = placedMap.get(slot.id)
          const unlocked = game.world.territories.includes(slot.territory)
          const active = selectedSlot === slot.id
          const def = placed ? WORLD_ITEMS.find(i => i.id === placed.itemId) : null
          const scale = def?.id === 'house' || def?.id === 'observatory' || def?.id === 'greenhouse' ? 1.28 : 1.02
          const sz = Math.round(78 * scale)
          const sx = slot.x * 8
          const sy = slot.y * 4.4
          if (!placed && !editable) return null
          return (
            <g
              key={slot.id}
              transform={`translate(${sx}, ${sy}) rotate(${slot.rotate})`}
              style={{ cursor: editable ? 'pointer' : 'default' }}
              onClick={editable ? () => onSelectSlot?.(slot.id) : undefined}
              onMouseEnter={() => editable && setHovered(slot.id)}
              onMouseLeave={() => editable && setHovered(null)}
            >
              {editable && (
                <ellipse
                  cx="0"
                  cy="2"
                  rx={active ? 34 : 26}
                  ry={active ? 14 : 10}
                  fill={active ? '#FCE28Dbb' : hovered === slot.id ? '#FFFFFFaa' : '#FFFFFF55'}
                  stroke={active ? '#D9941E' : unlocked ? '#6F5DB8' : '#8D87A3'}
                  strokeWidth={active ? 3 : 2}
                  strokeDasharray={placed ? undefined : '4 4'}
                />
              )}
              {placed && (
                <g transform={`translate(${-sz / 2}, ${-sz + 13}) ${placed.flip ? `scale(-1,1) translate(${-sz},0)` : ''}`}>
                  <WorldItemArt id={placed.itemId} level={game.world.upgraded[placed.itemId] || 1} evening={isEvening} size={sz} />
                </g>
              )}
              {editable && !placed && (
                <text y="6" textAnchor="middle" fill={unlocked ? '#2F264A' : '#6A6280'} fontSize="14" fontWeight="700">
                  {unlocked ? '+' : '🔒'}
                </text>
              )}
            </g>
          )
        })}
      </svg>

      {/* Live interactive Ori companion standing on the planet */}
      <div className="planet-ori-anchor">
        <Ori
          body={game.pet.body}
          hat={game.pet.hat}
          neck={game.pet.neck}
          prop={game.pet.prop}
          mood={mood}
          size={compact ? 110 : 132}
          onPet={onPet}
          title={`Погладить ${game.pet.name}`}
        />
        {speech && (
          <div className="ori-bubble" role="status">
            <strong>{game.pet.name}</strong>
            <span>{speech}</span>
          </div>
        )}
      </div>
    </div>
  )
}
