import { memo } from 'react'

/** Фирменная векторная иллюстрация в стиле Brilliant для главного баннера. */
export const BrilliantHeroArt = memo(function BrilliantHeroArt({
  subject
}: {
  subject: 'mathematics' | 'physics'
}) {
  if (subject === 'mathematics') {
    return (
      <svg viewBox="0 0 220 160" width="220" height="160" className="br-hero-art" aria-hidden="true">
        {/* Background crisp dot card */}
        <rect x="10" y="10" width="200" height="140" rx="22" fill="#EBF2FF" stroke="#2B6CF6" strokeWidth="2.5" />
        {/* Subtle coordinate axes */}
        <line x1="28" y1="122" x2="192" y2="122" stroke="#93B4FA" strokeWidth="2" strokeLinecap="round" />
        <line x1="68" y1="26" x2="68" y2="136" stroke="#93B4FA" strokeWidth="2" strokeLinecap="round" />
        {/* Right triangle + colored squares */}
        <rect x="34" y="78" width="34" height="34" rx="5" fill="#FDE68A" stroke="#F5A623" strokeWidth="2" opacity="0.92" />
        <polygon points="68,122 142,122 68,62" fill="#FFFFFF" stroke="#111827" strokeWidth="2.8" strokeLinejoin="round" />
        <polyline points="68,110 80,110 80,122" fill="none" stroke="#F05252" strokeWidth="2.2" />
        {/* Tilted curve parabola arc */}
        <path d="M 98 30 Q 140 132 186 38" fill="none" stroke="#2B6CF6" strokeWidth="4" strokeLinecap="round" />
        {/* Intersection / vertex glowing dots */}
        <circle cx="142" cy="81" r="7" fill="#2EB84A" stroke="#FFFFFF" strokeWidth="2.5" />
        <circle cx="68" cy="62" r="6" fill="#7C5CFA" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="142" cy="122" r="6" fill="#F5A623" stroke="#FFFFFF" strokeWidth="2" />
        {/* Tiny crisp math badge */}
        <rect x="122" y="20" width="72" height="24" rx="12" fill="#17191E" />
        <text x="158" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="800" fontFamily="serif">a²+b²=c²</text>
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 220 160" width="220" height="160" className="br-hero-art" aria-hidden="true">
      <rect x="10" y="10" width="200" height="140" rx="22" fill="#F1EDFF" stroke="#6A4AF7" strokeWidth="2.5" />
      {/* Orbital rings */}
      <ellipse cx="110" cy="86" rx="68" ry="26" transform="rotate(-18 110 86)" fill="none" stroke="#6A4AF7" strokeWidth="2.6" />
      <ellipse cx="110" cy="86" rx="68" ry="26" transform="rotate(24 110 86)" fill="none" stroke="#2B6CF6" strokeWidth="2.2" strokeDasharray="6 5" />
      {/* Core planet/atom */}
      <circle cx="110" cy="86" r="18" fill="#6A4AF7" stroke="#FFFFFF" strokeWidth="3" />
      <circle cx="104" cy="80" r="5" fill="#A18AFF" />
      {/* Orbiting electrons */}
      <circle cx="166" cy="64" r="7" fill="#2EB84A" stroke="#FFFFFF" strokeWidth="2.2" />
      <circle cx="52" cy="62" r="6.5" fill="#F5A623" stroke="#FFFFFF" strokeWidth="2.2" />
      {/* Formula badge */}
      <rect x="128" y="20" width="66" height="24" rx="12" fill="#17191E" />
      <text x="161" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800" fontFamily="serif">I = U/R</text>
    </svg>
  )
})

/** Малые векторные превью для карточек «Попробуй за 1 минуту». */
export const PlayMiniArt = memo(function PlayMiniArt({
  kind
}: {
  kind: 'balance' | 'pythagoras' | 'parabola' | 'proofs' | 'ohm' | 'lab' | 'formulas' | 'missions'
}) {
  switch (kind) {
    case 'balance':
      return (
        <svg viewBox="0 0 88 56" width="88" height="56" aria-hidden="true">
          <polygon points="36,50 52,50 44,34" fill="#EBF2FF" stroke="#2B6CF6" strokeWidth="2" />
          <line x1="12" y1="34" x2="76" y2="30" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
          <rect x="10" y="18" width="18" height="14" rx="4" fill="#2B6CF6" />
          <text x="19" y="29" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="800">x</text>
          <rect x="58" y="14" width="18" height="14" rx="4" fill="#2EB84A" />
          <text x="67" y="25" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="800">6</text>
        </svg>
      )
    case 'pythagoras':
      return (
        <svg viewBox="0 0 88 56" width="88" height="56" aria-hidden="true">
          <rect x="18" y="22" width="16" height="16" rx="2" fill="#DBEAFE" stroke="#2B6CF6" strokeWidth="1.6" />
          <rect x="34" y="38" width="24" height="14" rx="2" fill="#DCFCE7" stroke="#2EB84A" strokeWidth="1.6" />
          <polygon points="34,38 58,38 34,22" fill="#fff" stroke="#111827" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="34,22 58,38 69,21 45,5" fill="#F2EEFF" stroke="#7C5CFA" strokeWidth="1.6" />
        </svg>
      )
    case 'parabola':
      return (
        <svg viewBox="0 0 88 56" width="88" height="56" aria-hidden="true">
          <line x1="8" y1="40" x2="80" y2="40" stroke="#CBD0D8" strokeWidth="1.8" />
          <line x1="44" y1="8" x2="44" y2="50" stroke="#CBD0D8" strokeWidth="1.8" />
          <path d="M 18 10 Q 44 64 70 10" fill="none" stroke="#F5A623" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="29" cy="40" r="4" fill="#2EB84A" />
          <circle cx="59" cy="40" r="4" fill="#2EB84A" />
        </svg>
      )
    case 'proofs':
      return (
        <svg viewBox="0 0 88 56" width="88" height="56" aria-hidden="true">
          <polygon points="14,44 58,44 74,12 30,12" fill="#F2EEFF" stroke="#7C5CFA" strokeWidth="2" />
          <line x1="30" y1="12" x2="58" y2="44" stroke="#7C5CFA" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="44" cy="28" r="5" fill="#2EB84A" />
        </svg>
      )
    case 'ohm':
      return (
        <svg viewBox="0 0 88 56" width="88" height="56" aria-hidden="true">
          <rect x="14" y="14" width="60" height="28" rx="6" fill="none" stroke="#6A4AF7" strokeWidth="2.4" />
          <rect x="30" y="9" width="28" height="10" rx="3" fill="#2EB84A" />
          <circle cx="14" cy="28" r="6" fill="#F5A623" stroke="#fff" strokeWidth="1.8" />
        </svg>
      )
    case 'lab':
      return (
        <svg viewBox="0 0 88 56" width="88" height="56" aria-hidden="true">
          <path d="M36 8 H52 M39 8 V22 L24 44 Q22 48 26 48 H62 Q66 48 64 44 L49 22 V8" fill="#EBF2FF" stroke="#2B6CF6" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M30 36 H58 L62 44 H26 Z" fill="#2EB84A" opacity="0.7" />
        </svg>
      )
    case 'formulas':
      return (
        <svg viewBox="0 0 88 56" width="88" height="56" aria-hidden="true">
          <rect x="10" y="10" width="68" height="36" rx="10" fill="#FEF5E3" stroke="#F5A623" strokeWidth="2" />
          <text x="44" y="34" textAnchor="middle" fill="#8C5506" fontSize="16" fontWeight="800" fontFamily="serif">Σ F = ma</text>
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 88 56" width="88" height="56" aria-hidden="true">
          <polygon points="44,8 56,34 32,34" fill="#FDECEC" stroke="#F05252" strokeWidth="2" strokeLinejoin="round" />
          <rect x="38" y="34" width="12" height="10" rx="2" fill="#17191E" />
          <path d="M40 46 L44 52 L48 46" fill="#F5A623" />
        </svg>
      )
  }
})
