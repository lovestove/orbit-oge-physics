import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import type { PetMood } from './game'
import { asset } from './asset'

interface OriProps {
  body?: string
  hat?: string
  neck?: string
  prop?: string
  mood?: PetMood
  size?: number
  className?: string
  onPet?: () => void
  title?: string
}

const BODY_FILTER: Record<string, string> = {
  lavender: 'none',
  milk: 'saturate(0.86) brightness(1.03)',
  mint: 'hue-rotate(115deg) saturate(0.9)',
  peach: 'hue-rotate(-18deg) saturate(1.08)',
  sky: 'hue-rotate(175deg) saturate(0.92)'
}

/**
 * Hand-drawn Ori companion mascot using transparent PNG sprites
 * with gentle breathing float and celebratory sparkle on pet.
 */
export function Ori({
  body = 'lavender',
  mood = 'wave',
  size = 112,
  className = '',
  onPet,
  title = 'Ори'
}: OriProps) {
  const [boop, setBoop] = useState(false)

  const click = () => {
    setBoop(true)
    onPet?.()
    setTimeout(() => setBoop(false), 680)
  }

  const src =
    boop || mood === 'happy'
      ? asset('art/ori-happy.png')
      : mood === 'support' || mood === 'sleepy' || mood === 'reading' || mood === 'stargaze' || mood === 'curious'
        ? asset('art/ori-think.png')
        : asset('art/ori-wave.png')

  const filter = BODY_FILTER[body] || 'none'

  return (
    <span
      className={`ori-wrap ori-svg ${boop ? 'ori-boop' : 'ori-float'} ori-mood-${mood} ${className}`}
      role={onPet ? 'button' : 'img'}
      aria-label={title}
      tabIndex={onPet ? 0 : undefined}
      onClick={onPet ? click : undefined}
      onKeyDown={onPet ? e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); click() } } : undefined}
      style={{
        width: size,
        height: size,
        cursor: onPet ? 'pointer' : 'default'
      }}
    >
      <img
        src={src}
        alt={title}
        width={size}
        height={size}
        draggable={false}
        className="ori-img"
        style={filter !== 'none' ? { filter } : undefined}
      />
      {boop && (
        <span className="ori-spark-burst" aria-hidden="true">
          <Sparkles size={Math.max(16, Math.round(size * 0.22))} />
        </span>
      )}
    </span>
  )
}
