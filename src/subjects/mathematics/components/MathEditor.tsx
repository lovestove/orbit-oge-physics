import { useRef, useState } from 'react'
import { Check, AlertTriangle, HelpCircle, Undo2, Plus, Trash2, Keyboard, Sparkles } from 'lucide-react'
import { verifyStep, type StepCheckResult } from '../cas'
import { Math } from '../../../core/MathText'
import { normalizeFormulaToLatex } from '../../../core/katex'

interface MathEditorProps {
  value: string
  onChange: (val: string) => void
  placeholder?: string
  readOnly?: boolean
  /** Если задано исходное выражение/уравнение, активируется пошаговая CAS-проверка преобразований */
  initialExpression?: string
  steps?: string[]
  onStepsChange?: (steps: string[]) => void
  label?: string
  ariaLabel?: string
}

const KEYS: { tex: string; insert: string; cursorBack?: number; title: string }[] = [
  { tex: '\\tfrac{a}{b}', insert: '()/()', cursorBack: 4, title: 'Обыкновенная дробь' },
  { tex: 'x^2', insert: '^2', title: 'В квадрате' },
  { tex: 'x^n', insert: '^', title: 'Степень' },
  { tex: '\\sqrt{\\square}', insert: '√()', cursorBack: 1, title: 'Квадратный корень' },
  { tex: '(\\ )', insert: '()', cursorBack: 1, title: 'Скобки' },
  { tex: '|x|', insert: '||', cursorBack: 1, title: 'Модуль' },
  { tex: 'x', insert: 'x', title: 'Переменная x' },
  { tex: 'y', insert: 'y', title: 'Переменная y' },
  { tex: '=', insert: ' = ', title: 'Равно' },
  { tex: '\\le', insert: ' ≤ ', title: 'Меньше или равно' },
  { tex: '\\ge', insert: ' ≥ ', title: 'Больше или равно' },
  { tex: '-', insert: '-', title: 'Минус' },
  { tex: '\\cdot', insert: '*', title: 'Умножить' },
  { tex: ',', insert: ',', title: 'Десятичная запятая' },
  { tex: ';', insert: '; ', title: 'Разделитель корней или интервала' },
  { tex: '\\infty', insert: '∞', title: 'Бесконечность' }
]

/** Красивый живой предпросмотр через локальный KaTeX (никогда не падает при неполном вводе). */
export function MathPretty({ expr }: { expr: string }) {
  if (!expr.trim()) return null
  const tex = normalizeFormulaToLatex(expr)
  return (
    <span className="math-pretty">
      <Math tex={tex} />
    </span>
  )
}

export function MathEditor({
  value,
  onChange,
  placeholder = 'Число, дробь, корни через ; или интервал',
  readOnly = false,
  initialExpression,
  steps = [],
  onStepsChange,
  label = 'Ответ',
  ariaLabel = 'Ответ'
}: MathEditorProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [showPad, setShowPad] = useState(false)
  const [history, setHistory] = useState<string[]>([])
  const [stepDraft, setStepDraft] = useState('')
  const [stepFeedback, setStepFeedback] = useState<Record<number, StepCheckResult>>({})
  const [activeTarget, setActiveTarget] = useState<'answer' | 'step'>('answer')

  const insertToken = (insert: string, cursorBack = 0) => {
    if (readOnly) return
    if (activeTarget === 'step' && onStepsChange) {
      setStepDraft(prev => prev + insert)
      return
    }
    const el = inputRef.current
    const start = el?.selectionStart ?? value.length
    const end = el?.selectionEnd ?? value.length
    setHistory(h => [...h.slice(-19), value])
    const next = value.slice(0, start) + insert + value.slice(end)
    onChange(next)
    requestAnimationFrame(() => {
      if (el) {
        const pos = start + insert.length - cursorBack
        el.focus()
        el.setSelectionRange(pos, pos)
      }
    })
  }

  const undo = () => {
    if (!history.length || readOnly) return
    const prev = history[history.length - 1]
    setHistory(h => h.slice(0, -1))
    onChange(prev)
  }

  const addAndCheckStep = () => {
    if (!onStepsChange || !stepDraft.trim() || !initialExpression) return
    const prevValid = [...steps].reverse().find((_, revIdx) => {
      const idx = steps.length - 1 - revIdx
      return stepFeedback[idx]?.ok !== false
    }) || initialExpression
    const res = verifyStep(prevValid, stepDraft.trim())
    const nextIdx = steps.length
    onStepsChange([...steps, stepDraft.trim()])
    setStepFeedback(fb => ({ ...fb, [nextIdx]: res }))
    setStepDraft('')
  }

  const removeStep = (idx: number) => {
    if (!onStepsChange) return
    const next = steps.filter((_, i) => i !== idx)
    onStepsChange(next)
    setStepFeedback({})
  }

  return (
    <div className="math-editor stack" style={{ gap: 10 }}>
      <div className="row" style={{ gap: 8 }}>
        <label style={{ flex: 1 }}>
          {label}
          <input
            ref={inputRef}
            aria-label={ariaLabel}
            value={value}
            maxLength={180}
            readOnly={readOnly}
            placeholder={placeholder}
            onFocus={() => setActiveTarget('answer')}
            onChange={e => {
              setHistory(h => [...h.slice(-19), value])
              onChange(e.target.value)
            }}
          />
        </label>
        {!readOnly && (
          <div className="flex" style={{ alignSelf: 'end' }}>
            <button
              type="button"
              aria-pressed={showPad}
              title="Математическая клавиатура"
              onClick={() => setShowPad(p => !p)}
            >
              <Keyboard size={16} /> Клавиатура
            </button>
            <button
              type="button"
              disabled={!history.length}
              title="Отменить последнее изменение"
              onClick={undo}
            >
              <Undo2 size={16} />
            </button>
          </div>
        )}
      </div>

      {value.trim() && (
        <div className="math-preview-bar">
          <span className="br-badge is-blue" style={{ padding: '2px 8px', fontSize: 11 }}>KaTeX</span>
          <MathPretty expr={value} />
        </div>
      )}

      {showPad && !readOnly && (
        <div className="math-keypad" role="group" aria-label="Математическая клавиатура">
          {KEYS.map(k => (
            <button
              key={k.title}
              type="button"
              className="math-key"
              title={k.title}
              aria-label={k.title}
              onClick={() => insertToken(k.insert, k.cursorBack)}
            >
              <Math tex={k.tex} />
            </button>
          ))}
        </div>
      )}

      {initialExpression && onStepsChange && !readOnly && (
        <div className="br-step-card" style={{ gap: 10, padding: 14 }}>
          <div className="row">
            <span className="br-badge is-purple">
              <Sparkles size={13} /> Пошаговая проверка решения (CAS без ИИ)
            </span>
            <small className="muted">Исходно: <MathPretty expr={initialExpression} /></small>
          </div>

          {steps.length > 0 && (
            <div className="cas-step-list stack" style={{ gap: 7 }}>
              {steps.map((st, idx) => {
                const fb = stepFeedback[idx]
                return (
                  <div key={idx} className={`cas-step-item ${fb?.ok ? 'is-ok' : fb?.status === 'error' ? 'is-err' : ''}`}>
                    <div className="row" style={{ gap: 8 }}>
                      <div className="flex" style={{ gap: 8, alignItems: 'center' }}>
                        <span className="cas-step-num">{idx + 1}</span>
                        <MathPretty expr={st} />
                      </div>
                      <button type="button" className="icon-mini" aria-label="Удалить шаг" onClick={() => removeStep(idx)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                    {fb && (
                      <div className="cas-step-fb" style={{ marginTop: 6 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700, fontSize: 13 }}>
                          {fb.ok ? <Check size={14} /> : fb.status === 'unsupported' ? <HelpCircle size={14} /> : <AlertTriangle size={14} />}
                          {fb.errorCategory ? `[${fb.errorCategory}] ` : ''}{fb.message}
                        </span>
                        {fb.guidingQuestion && <small style={{ display: 'block', marginTop: 3 }}>{fb.guidingQuestion}</small>}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          <div className="flex" style={{ gap: 8 }}>
            <input
              aria-label="Следующий шаг преобразования"
              placeholder="Запиши шаг, например: 3x + 6 = 15"
              value={stepDraft}
              style={{ flex: 1 }}
              onFocus={() => setActiveTarget('step')}
              onChange={e => setStepDraft(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addAndCheckStep()
                }
              }}
            />
            <button type="button" className="br-btn-blue" onClick={addAndCheckStep} disabled={!stepDraft.trim()}>
              <Plus size={15} /> Проверить шаг
            </button>
          </div>
          {stepDraft.trim() && (
            <div className="math-preview-bar">
              <small className="muted">Предпросмотр шага:</small>
              <MathPretty expr={stepDraft} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
