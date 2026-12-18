import { useState } from 'react'
import { Check, AlertTriangle, ShieldCheck, ArrowUp, ArrowDown, RotateCcw, Sparkles } from 'lucide-react'
import { getMath, saveMath, emitGame } from '../../../store'

export interface ProofFactNode {
  id: string
  statement: string
  rule: string
  /** Список альтернативных допустимых наборов предпосылок (поддержка разных корректных путей!) */
  requiresAnyOf: string[][]
}

export interface ProofProblem {
  id: string
  title: string
  ogeNum: number
  given: string[]
  toProve: string
  givenIds: string[]
  goalId: string
  nodes: ProofFactNode[]
  /** Режим «Найди ошибку» (Erroneous Example, Alemdag et al. 2025) */
  flawedSteps: { text: string; isFlaw: boolean; explanation: string }[]
  justifyTarget: { stepText: string; options: string[]; correct: number; explain: string }
  fillBlank: { before: string; blank: string; after: string; options: string[]; correct: number }
}

export const PROOF_PROBLEMS: ProofProblem[] = [
  {
    id: 'parallelogram-diagonals',
    title: 'Равенство отрезков на диагонали параллелограмма (ОГЭ № 24)',
    ogeNum: 24,
    given: ['ABCD — параллелограмм', 'E, F ∈ BD и BE = DF'],
    toProve: 'AE = CF',
    givenIds: ['g_par', 'g_bedf'],
    goalId: 'f_aecf',
    nodes: [
      { id: 'f_abcd', statement: 'AB = CD и AB ∥ CD', rule: 'Свойство противоположных сторон параллелограмма', requiresAnyOf: [['g_par']] },
      { id: 'f_ang', statement: '∠ABE = ∠CDF', rule: 'Накрест лежащие углы при AB ∥ CD и секущей BD', requiresAnyOf: [['f_abcd']] },
      { id: 'f_tri', statement: '△ABE = △CDF', rule: 'Первый признак равенства треугольников (СУС)', requiresAnyOf: [['f_abcd', 'f_ang', 'g_bedf']] },
      { id: 'f_aecf', statement: 'AE = CF (ч.т.д.)', rule: 'Соответственные стороны равных треугольников', requiresAnyOf: [['f_tri']] }
    ],
    flawedSteps: [
      { text: '1. AB = CD как противоположные стороны параллелограмма.', isFlaw: false, explanation: 'Верно.' },
      { text: '2. ∠ABE = ∠CDF как вертикальные углы.', isFlaw: true, explanation: 'Ошибка! Эти углы НЕ вертикальные — они накрест лежащие при параллельных прямых AB ∥ CD и секущей BD!' },
      { text: '3. BE = DF по условию, значит △ABE = △CDF по СУС.', isFlaw: false, explanation: 'Признак СУС применён верно.' },
      { text: '4. Из равенства треугольников следует AE = CF.', isFlaw: false, explanation: 'Верно.' }
    ],
    justifyTarget: {
      stepText: '△ABE = △CDF (известно: AB = CD, BE = DF и ∠ABE = ∠CDF)',
      options: ['По трём сторонам (ССС)', 'По двум сторонам и углу между ними (СУС)', 'По двум углам (подобие)', 'По гипотенузе и катету'],
      correct: 1,
      explain: 'Углы ∠ABE и ∠CDF лежат ровно между соответствующими равными сторонами — это первый признак (СУС).'
    },
    fillBlank: {
      before: 'Поскольку AB ∥ CD и BD — секущая, то ∠ABE = ∠CDF как ',
      blank: '[выбери пропуск]',
      after: ' углы.',
      options: ['смежные', 'вертикальные', 'накрест лежащие', 'односторонние'],
      correct: 2
    }
  },
  {
    id: 'trapezoid-butterfly',
    title: 'Подобие треугольников, образованных диагоналями трапеции (ОГЭ № 24)',
    ogeNum: 24,
    given: ['ABCD — трапеция с основаниями AD ∥ BC', 'Диагонали AC и BD пересекаются в точке O'],
    toProve: '△AOD ~ △COB',
    givenIds: ['g_trap', 'g_diag'],
    goalId: 'f_sim',
    nodes: [
      { id: 'f_alt1', statement: '∠OAD = ∠OCB', rule: 'Накрест лежащие углы при AD ∥ BC и секущей AC', requiresAnyOf: [['g_trap', 'g_diag']] },
      { id: 'f_alt2', statement: '∠ODA = ∠OBC', rule: 'Накрест лежащие углы при AD ∥ BC и секущей BD', requiresAnyOf: [['g_trap', 'g_diag']] },
      { id: 'f_vert', statement: '∠AOD = ∠COB', rule: 'Вертикальные углы равны', requiresAnyOf: [['g_diag']] },
      {
        id: 'f_sim',
        statement: '△AOD ~ △COB (ч.т.д.)',
        rule: 'Первый признак подобия треугольников (по двум углам)',
        // Принимаем ЛЮБУЮ пару из трёх углов! Альтернативные корректные пути!
        requiresAnyOf: [
          ['f_alt1', 'f_vert'],
          ['f_alt2', 'f_vert'],
          ['f_alt1', 'f_alt2']
        ]
      }
    ],
    flawedSteps: [
      { text: '1. AD ∥ BC по определению трапеции.', isFlaw: false, explanation: 'Верно.' },
      { text: '2. ∠AOD = ∠COB как вертикальные углы.', isFlaw: false, explanation: 'Верно.' },
      { text: '3. ∠OAD = ∠OCB как накрест лежащие при AD ∥ BC.', isFlaw: false, explanation: 'Верно.' },
      { text: '4. Значит △AOD = △COB (равны!) по двум углам.', isFlaw: true, explanation: 'Ошибка! По двум углам треугольники ПОДОБНЫ (~), а не равны! Для равенства нужна ещё равная сторона.' }
    ],
    justifyTarget: {
      stepText: '∠AOD = ∠COB в точке пересечения диагоналей O',
      options: ['Смежные углы', 'Вертикальные углы', 'Накрест лежащие углы', 'Вписанные углы'],
      correct: 1,
      explain: 'При пересечении двух прямых образуются равные вертикальные углы.'
    },
    fillBlank: {
      before: 'Треугольники △AOD и △COB подобны по ',
      blank: '[выбери пропуск]',
      after: ' признаку подобия (по двум углам).',
      options: ['первому', 'второму', 'третьему', 'четвёртому'],
      correct: 0
    }
  },
  {
    id: 'chords-intersect',
    title: 'Теорема о произведении отрезков пересекающихся хорд (ОГЭ № 24)',
    ogeNum: 24,
    given: ['Хорды AB и CD окружности пересекаются в точке E'],
    toProve: 'AE · EB = CE · ED',
    givenIds: ['g_chords'],
    goalId: 'f_prod',
    nodes: [
      { id: 'f_vert', statement: '∠AEC = ∠DEB', rule: 'Вертикальные углы равны', requiresAnyOf: [['g_chords']] },
      { id: 'f_inscr', statement: '∠CAE = ∠BDE', rule: 'Вписанные углы, опирающиеся на одну дугу BC, равны', requiresAnyOf: [['g_chords']] },
      { id: 'f_sim', statement: '△AEC ~ △DEB', rule: 'Подобие по двум углам', requiresAnyOf: [['f_vert', 'f_inscr']] },
      { id: 'f_prop', statement: 'AE / DE = CE / BE', rule: 'Отношение сходственных сторон подобных треугольников', requiresAnyOf: [['f_sim']] },
      { id: 'f_prod', statement: 'AE · EB = CE · ED (ч.т.д.)', rule: 'Основное свойство пропорции', requiresAnyOf: [['f_prop']] }
    ],
    flawedSteps: [
      { text: '1. Соединим точки A с C и B с D, рассмотрим △AEC и △DEB.', isFlaw: false, explanation: 'Верно.' },
      { text: '2. ∠AEC = ∠DEB как вертикальные.', isFlaw: false, explanation: 'Верно.' },
      { text: '3. ∠CAE = ∠BDE как вписанные углы, опирающиеся на одну дугу BC.', isFlaw: false, explanation: 'Верно.' },
      { text: '4. Из подобия △AEC ~ △DEB следует AE / BE = CE / DE.', isFlaw: true, explanation: 'Ошибка в сходственных сторонах! Напротив равных углов ∠C и ∠B лежат стороны AE и DE, поэтому AE / DE = CE / BE!' }
    ],
    justifyTarget: {
      stepText: '∠CAE = ∠BDE для вписанных углов на дугу BC',
      options: ['Теорема о вписанных углах на одну дугу', 'Свойство касательной', 'Теорема Пифагора', 'Сумма углов треугольника'],
      correct: 0,
      explain: 'Все вписанные углы, опирающиеся на одну и ту же дугу окружности, равны между собой.'
    },
    fillBlank: {
      before: 'Из равенства отношений AE / DE = CE / BE по основному свойству ',
      blank: '[выбери пропуск]',
      after: ' получаем AE · EB = CE · ED.',
      options: ['треугольника', 'пропорции', 'медианы', 'биссектрисы'],
      correct: 1
    }
  }
]

/**
 * Детерминированный верификатор цепочки фактов по графу выводов.
 * Поддерживает альтернативные корректные порядки и пути доказательства!
 */
export function verifyFactChain(problem: ProofProblem, chosenIds: string[]): { ok: boolean; errorAt?: number; message: string } {
  const known = new Set<string>(problem.givenIds)
  for (let i = 0; i < chosenIds.length; i++) {
    const id = chosenIds[i]
    const node = problem.nodes.find(n => n.id === id)
    if (!node) return { ok: false, errorAt: i, message: 'Неизвестное утверждение.' }
    const validNow = node.requiresAnyOf.some(reqSet => reqSet.every(r => known.has(r)))
    if (!validNow) {
      return {
        ok: false,
        errorAt: i,
        message: `Шаг ${i + 1} («${node.statement}») пока не обоснован предыдущими фактами! Сначала нужно получить предпосылки.`
      }
    }
    known.add(id)
  }
  if (!known.has(problem.goalId)) {
    return { ok: false, message: 'Цепочка логически верна, но финальный вывод (ч.т.д.) ещё не достигнут!' }
  }
  return { ok: true, message: 'Блестяще! Логическая цепочка доказательства математически безупречна (проверено по графу фактов).' }
}

type Mode = 'build' | 'order' | 'justify' | 'fill' | 'flaw'

export function ProofTrainer() {
  const [probIdx, setProbIdx] = useState(0)
  const [mode, setMode] = useState<Mode>('build')
  const problem = PROOF_PROBLEMS[probIdx]

  const [chain, setChain] = useState<string[]>([])
  const [orderList, setOrderList] = useState<string[]>(() => [...problem.nodes].reverse().map(n => n.id))
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null)
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)

  const switchProblem = (idx: number) => {
    setProbIdx(idx)
    setChain([])
    setOrderList([...PROOF_PROBLEMS[idx].nodes].reverse().map(n => n.id))
    setSelectedOpt(null)
    setStatus(null)
  }

  const recordProof = (ok: boolean) => {
    const m = getMath()
    saveMath({ proofs: [...m.proofs, { at: Date.now(), proofId: problem.id, mode, ok, seconds: 45 }] })
    if (ok) {
      emitGame({ id: `proof:${problem.id}:${mode}`, type: 'independent_solution', topicId: 'geometry-proofs', difficulty: 3 })
    }
  }

  const checkBuild = () => {
    const res = verifyFactChain(problem, chain)
    setStatus({ ok: res.ok, text: res.message })
    recordProof(res.ok)
  }

  const checkOrder = () => {
    const res = verifyFactChain(problem, orderList)
    setStatus({ ok: res.ok, text: res.message })
    recordProof(res.ok)
  }

  const moveOrder = (idx: number, dir: -1 | 1) => {
    const ni = idx + dir
    if (ni < 0 || ni >= orderList.length) return
    const copy = [...orderList]
    ;[copy[idx], copy[ni]] = [copy[ni], copy[idx]]
    setOrderList(copy)
    setStatus(null)
  }

  return (
    <div className="stack">
      <div className="row">
        <label style={{ flex: 1 }}>
          Задача на доказательство (ОГЭ № 24)
          <select value={probIdx} onChange={e => switchProblem(+e.target.value)}>
            {PROOF_PROBLEMS.map((p, i) => <option key={p.id} value={i}>{p.title}</option>)}
          </select>
        </label>
      </div>

      <div className="subtabs" role="tablist" aria-label="Режимы тренажёра доказательств">
        {([
          ['build', 'Собрать из фактов'],
          ['order', 'Порядок шагов'],
          ['justify', 'Выбрать теорему'],
          ['fill', 'Заполнить пропуск'],
          ['flaw', 'Найти ошибку']
        ] as [Mode, string][]).map(([m, lbl]) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            className={mode === m ? 'is-active' : ''}
            onClick={() => { setMode(m); setSelectedOpt(null); setStatus(null) }}
          >
            {lbl}
          </button>
        ))}
      </div>

      <section className="cozy-card stack" style={{ gap: 10 }}>
        <div className="row">
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={17} color="var(--accent)" /> {problem.title}
          </strong>
          <span className="pill-soft">Граф фактов · альтернативные пути разрешены</span>
        </div>
        <div className="two-col">
          <div className="cozy-card" style={{ padding: 10, background: 'var(--surface)' }}>
            <small style={{ fontWeight: 700, display: 'block' }}>ДАНО:</small>
            {problem.given.map((g, i) => <div key={i} style={{ fontSize: 14 }}>• {g}</div>)}
          </div>
          <div className="cozy-card" style={{ padding: 10, background: 'var(--accent-soft)' }}>
            <small style={{ fontWeight: 700, color: 'var(--accent)', display: 'block' }}>ДОКАЗАТЬ:</small>
            <strong style={{ fontSize: 16 }}>{problem.toProve}</strong>
          </div>
        </div>

        {mode === 'build' && (
          <div className="stack" style={{ gap: 10 }}>
            <small className="muted">Нажимай на утверждения ниже, чтобы добавить их в цепочку доказательства. Альтернативные корректные порядки и пути засчитываются автоматически!</small>
            <div className="flex">
              {problem.nodes.map(n => {
                const used = chain.includes(n.id)
                return (
                  <button
                    key={n.id}
                    type="button"
                    disabled={used}
                    onClick={() => { setChain(c => [...c, n.id]); setStatus(null) }}
                  >
                    + {n.statement}
                  </button>
                )
              })}
            </div>
            <div className="cozy-card stack" style={{ gap: 6, background: 'var(--surface)' }}>
              <small style={{ fontWeight: 700 }}>Твоя цепочка ({chain.length} шагов):</small>
              {!chain.length && <small className="muted">Пока пусто — выбери первый факт, который следует прямо из «Дано».</small>}
              {chain.map((id, i) => {
                const n = problem.nodes.find(x => x.id === id)!
                return (
                  <div key={id} className="row" style={{ fontSize: 14 }}>
                    <span><b>{i + 1}.</b> {n.statement} <small className="muted">({n.rule})</small></span>
                    <button type="button" onClick={() => setChain(c => c.filter(x => x !== id))}>Убрать</button>
                  </div>
                )
              })}
            </div>
            <div className="flex">
              <button type="button" className="primary" disabled={!chain.length} onClick={checkBuild}>Проверить доказательство</button>
              <button type="button" onClick={() => { setChain([]); setStatus(null) }}><RotateCcw size={14} /> Очистить</button>
            </div>
          </div>
        )}

        {mode === 'order' && (
          <div className="stack" style={{ gap: 8 }}>
            <small className="muted">Переставь шаги в логически допустимом порядке (сверху вниз):</small>
            {orderList.map((id, idx) => {
              const n = problem.nodes.find(x => x.id === id)!
              return (
                <div key={id} className="cozy-card row" style={{ padding: '10px 14px' }}>
                  <span><b>{idx + 1}.</b> {n.statement}</span>
                  <div className="flex">
                    <button type="button" disabled={idx === 0} aria-label="Вверх" onClick={() => moveOrder(idx, -1)}><ArrowUp size={14} /></button>
                    <button type="button" disabled={idx === orderList.length - 1} aria-label="Вниз" onClick={() => moveOrder(idx, 1)}><ArrowDown size={14} /></button>
                  </div>
                </div>
              )
            })}
            <button type="button" className="primary" style={{ justifySelf: 'start' }} onClick={checkOrder}>Проверить порядок</button>
          </div>
        )}

        {mode === 'justify' && (
          <div className="stack" style={{ gap: 10 }}>
            <p style={{ margin: 0 }}>Выбери точное обоснование для шага: <b>{problem.justifyTarget.stepText}</b></p>
            <div className="stack" style={{ gap: 8 }}>
              {problem.justifyTarget.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={selectedOpt === idx}
                  onClick={() => {
                    setSelectedOpt(idx)
                    const ok = idx === problem.justifyTarget.correct
                    setStatus({ ok, text: ok ? 'Верно! ' + problem.justifyTarget.explain : 'Не совсем. ' + problem.justifyTarget.explain })
                    recordProof(ok)
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === 'fill' && (
          <div className="stack" style={{ gap: 10 }}>
            <p style={{ margin: 0 }}>
              {problem.fillBlank.before}
              <strong style={{ color: 'var(--accent)', padding: '2px 8px', background: 'var(--accent-soft)', borderRadius: 6 }}>
                {selectedOpt !== null ? problem.fillBlank.options[selectedOpt] : problem.fillBlank.blank}
              </strong>
              {problem.fillBlank.after}
            </p>
            <div className="flex">
              {problem.fillBlank.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={selectedOpt === idx}
                  onClick={() => {
                    setSelectedOpt(idx)
                    const ok = idx === problem.fillBlank.correct
                    setStatus({ ok, text: ok ? 'Точно в цель!' : `Верный термин: «${problem.fillBlank.options[problem.fillBlank.correct]}».` })
                    recordProof(ok)
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === 'flaw' && (
          <div className="stack" style={{ gap: 8 }}>
            <small className="muted"><Sparkles size={14} /> В этом доказательстве спрятана ОДНА логическая ошибка. Нажми на ошибочный шаг!</small>
            {problem.flawedSteps.map((st, idx) => (
              <button
                key={idx}
                type="button"
                style={{ justifyContent: 'flex-start', textAlign: 'left' }}
                aria-pressed={selectedOpt === idx}
                onClick={() => {
                  setSelectedOpt(idx)
                  setStatus({ ok: st.isFlaw, text: st.isFlaw ? 'Ошибка найдена! ' + st.explanation : 'Этот шаг на самом деле корректен. ' + st.explanation })
                  recordProof(st.isFlaw)
                }}
              >
                {st.text}
              </button>
            ))}
          </div>
        )}

        {status && (
          <div className={`cozy-card ${status.ok ? 'is-ok' : ''}`} role="status" style={{ borderColor: status.ok ? 'var(--mint-ink)' : 'var(--error)' }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: status.ok ? 'var(--mint-ink)' : 'var(--error)' }}>
              {status.ok ? <Check size={16} /> : <AlertTriangle size={16} />}
              {status.text}
            </strong>
          </div>
        )}
      </section>
    </div>
  )
}
