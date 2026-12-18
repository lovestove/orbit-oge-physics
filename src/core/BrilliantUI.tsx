import { useState, type ReactNode } from 'react'
import { Check, X, HelpCircle, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react'
import { Math as MathTex, MathText } from './MathText'

export type BrilliantTone = 'blue' | 'green' | 'amber' | 'purple' | 'coral'

export function BrilliantProgressBar({
  current,
  total,
  label,
  className = ''
}: {
  current: number
  total: number
  label?: string
  className?: string
}) {
  const safeTotal = Math.max(1, total)
  return (
    <div className={`br-progress ${className}`.trim()}>
      <div className="br-progress-head">
        <span>{label || `Шаг ${Math.min(current + 1, safeTotal)} из ${safeTotal}`}</span>
        <span>{Math.round(((Math.min(current, safeTotal)) / safeTotal) * 100)}%</span>
      </div>
      <div
        className="br-progress-track"
        style={{ gridTemplateColumns: `repeat(${safeTotal}, minmax(0, 1fr))` }}
        role="progressbar"
        aria-valuenow={Math.min(current + 1, safeTotal)}
        aria-valuemin={1}
        aria-valuemax={safeTotal}
      >
        {Array.from({ length: safeTotal }, (_, i) => (
          <span
            key={i}
            className={`br-progress-seg ${i < current ? 'is-done' : i === current ? 'is-active' : ''}`}
          />
        ))}
      </div>
    </div>
  )
}

export function BrilliantStepCard({
  badge,
  badgeTone = 'blue',
  title,
  icon,
  children,
  className = ''
}: {
  badge?: string
  badgeTone?: BrilliantTone
  title?: string
  icon?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`br-step-card br-step-anim ${className}`.trim()}>
      {badge && (
        <span className={`br-badge is-${badgeTone}`}>
          {icon}
          {badge}
        </span>
      )}
      {title && <h3 style={{ margin: 0, fontSize: 19 }}>{title}</h3>}
      {children}
    </section>
  )
}

export interface ChoiceOption {
  label: string
  tex?: string
}

export function BrilliantChoiceGrid({
  options,
  selected,
  correct,
  revealed = false,
  onSelect,
  disabled = false
}: {
  options: (string | ChoiceOption)[]
  selected: number | null
  correct?: number
  revealed?: boolean
  onSelect: (index: number) => void
  disabled?: boolean
}) {
  return (
    <div className="br-choices" role="group">
      {options.map((opt, idx) => {
        const isSel = selected === idx
        const isCor = revealed && correct === idx
        const isWrg = revealed && isSel && correct !== undefined && idx !== correct
        const cls = [
          'br-choice',
          isCor ? 'is-correct' : isWrg ? 'is-wrong' : isSel ? 'is-selected' : ''
        ]
          .filter(Boolean)
          .join(' ')
        const text = typeof opt === 'string' ? opt : opt.label
        const tex = typeof opt === 'string' ? undefined : opt.tex
        return (
          <button
            key={idx}
            type="button"
            className={cls}
            disabled={disabled}
            aria-pressed={isSel}
            onClick={() => onSelect(idx)}
          >
            <span className="br-choice-key">{isCor ? <Check size={14} /> : isWrg ? <X size={14} /> : idx + 1}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              {tex ? <MathTex tex={tex} /> : <MathText text={text} />}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export function BrilliantFeedbackBanner({
  ok,
  title,
  summary,
  why,
  onNext,
  nextLabel = 'Дальше'
}: {
  ok: boolean
  title: string
  summary?: string
  why?: string
  onNext?: () => void
  nextLabel?: string
}) {
  const [showWhy, setShowWhy] = useState(Boolean(why && !ok))
  return (
    <div className={`br-feedback-sheet ${ok ? '' : 'is-miss'}`} role="status">
      <div className="br-feedback-top">
        <div className="stack" style={{ gap: 4, flex: 1, minWidth: 0 }}>
          <span className="br-feedback-title">
            {ok ? <Check size={20} strokeWidth={3} /> : <X size={20} strokeWidth={3} />}
            {title}
          </span>
          {summary && (
            <span style={{ fontSize: 14, color: 'var(--text)' }}>
              <MathText text={summary} />
            </span>
          )}
        </div>
        <div className="flex" style={{ gap: 8 }}>
          {why && (
            <button type="button" onClick={() => setShowWhy(v => !v)}>
              <HelpCircle size={15} /> {showWhy ? 'Скрыть «почему»' : 'Почему так?'} {showWhy ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          )}
          {onNext && (
            <button type="button" className={ok ? 'primary' : 'br-btn-dark'} onClick={onNext}>
              {nextLabel} <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
      {why && showWhy && (
        <div className="br-feedback-why">
          <MathText text={why} />
        </div>
      )}
    </div>
  )
}

export function BrilliantFormulaChip({
  tex,
  label,
  color = 'blue'
}: {
  tex: string
  label: string
  color?: BrilliantTone
}) {
  return (
    <div className={`br-sym-chip is-${color}`}>
      <span className="br-sym-tex">
        <MathTex tex={tex} />
      </span>
      <span className="br-sym-label">{label}</span>
    </div>
  )
}
