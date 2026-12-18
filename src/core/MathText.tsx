import { memo } from 'react'
import { formulaToLatex, renderLatex, splitMixedMath } from './katex'

export interface MathProps {
  tex: string
  display?: boolean
  color?: string
  htmlOnly?: boolean
  className?: string
  ariaLabel?: string
}

/**
 * Рендерит чистый LaTeX через локально подключённый KaTeX.
 * Для display-режима оборачивается в .katex-scroll для защиты 320px экранов.
 */
export const Math = memo(function Math({
  tex,
  display = false,
  color,
  htmlOnly = false,
  className = '',
  ariaLabel
}: MathProps) {
  const html = renderLatex(tex, display, htmlOnly)
  if (!html) return null
  const style = color ? { color } : undefined
  if (display) {
    return (
      <span
        className={`katex-scroll ${className}`.trim()}
        style={style}
        aria-label={ariaLabel}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    )
  }
  return (
    <span
      className={`katex-inline ${className}`.trim()}
      style={style}
      aria-label={ariaLabel}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
})

/**
 * Безопасно отображает русский текст со встроенными формулами:
 * поддерживает явную разметку $...$ / $$...$$ и мягкое автораспознавание.
 */
export const MathText = memo(function MathText({
  text,
  className
}: {
  text: string
  className?: string
}) {
  const segments = splitMixedMath(text)
  const nodes: React.ReactNode[] = []
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i]
    if (seg.type === 'math') {
      const next = segments[i + 1]
      // Glue trailing punctuation like ".", ",", ";" directly to inline math so it never wraps alone!
      if (!seg.display && next?.type === 'text') {
        const pm = next.value.match(/^([.,:;!?)]+)/)
        if (pm) {
          nodes.push(
            <span key={i} style={{ whiteSpace: 'nowrap' }}>
              <Math tex={seg.value} />
              {pm[1]}
            </span>
          )
          const rest = next.value.slice(pm[1].length)
          if (rest) nodes.push(<span key={`${i}-r`}>{rest}</span>)
          i++
          continue
        }
      }
      nodes.push(<Math key={i} tex={seg.value} display={seg.display} />)
    } else {
      nodes.push(<span key={i}>{seg.value}</span>)
    }
  }
  return className ? <span className={className}>{nodes}</span> : <>{nodes}</>
})

export interface FormulaChipItem {
  tex: string
  label: string
  color: 'blue' | 'green' | 'amber' | 'purple' | 'coral'
}

/**
 * Карточка формулы в стиле Brilliant с опциональной расшифровкой каждого символа.
 */
export function MathFormula({
  raw,
  tex,
  display = true,
  chips,
  className = ''
}: {
  raw?: string
  tex?: string
  display?: boolean
  chips?: FormulaChipItem[]
  className?: string
}) {
  const finalTex = tex ?? (raw ? formulaToLatex(raw) : '')
  if (!finalTex) return null
  return (
    <div className={`br-formula-box ${className}`.trim()}>
      <div className="br-formula-main">
        <Math tex={finalTex} display={display} />
      </div>
      {chips && chips.length > 0 && (
        <div className="br-formula-chips" role="list" aria-label="Расшифровка символов формулы">
          {chips.map((c, idx) => (
            <div key={idx} role="listitem" className={`br-sym-chip is-${c.color}`}>
              <span className="br-sym-tex">
                <Math tex={c.tex} />
              </span>
              <span className="br-sym-label">{c.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
