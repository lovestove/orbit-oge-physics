import { useState } from 'react'
import { ShieldCheck, ArrowUp, ArrowDown, RotateCcw, Sparkles } from 'lucide-react'
import { getMath, saveMath, emitGame } from '../../../store'
import { MathText } from '../../../core/MathText'
import { BrilliantChoiceGrid, BrilliantFeedbackBanner, BrilliantStepCard } from '../../../core/BrilliantUI'

export interface ProofFactNode {
  id: string
  statement: string
  rule: string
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
  flawedSteps: { text: string; isFlaw: boolean; explanation: string }[]
  justifyTarget: { stepText: string; options: string[]; correct: number; explain: string }
  fillBlank: { before: string; blank: string; after: string; options: string[]; correct: number }
}

export const PROOF_PROBLEMS: ProofProblem[] = [
  {
    id: 'parallelogram-diagonals',
    title: 'Равенство отрезков на диагонали параллелограмма (ОГЭ № 24)',
    ogeNum: 24,
    given: ['$ABCD$ — параллелограмм', '$E, F \\in BD$ и $BE = DF$'],
    toProve: '$AE = CF$',
    givenIds: ['g_par', 'g_bedf'],
    goalId: 'f_aecf',
    nodes: [
      { id: 'f_abcd', statement: '$AB = CD$ и $AB \\parallel CD$', rule: 'Свойство противоположных сторон параллелограмма', requiresAnyOf: [['g_par']] },
      { id: 'f_ang', statement: '$\\angle ABE = \\angle CDF$', rule: 'Накрест лежащие углы при $AB \\parallel CD$ и секущей $BD$', requiresAnyOf: [['f_abcd']] },
      { id: 'f_tri', statement: '$\\triangle ABE = \\triangle CDF$', rule: 'Первый признак равенства треугольников (СУС)', requiresAnyOf: [['f_abcd', 'f_ang', 'g_bedf']] },
      { id: 'f_aecf', statement: '$AE = CF$ (ч.т.д.)', rule: 'Соответственные стороны равных треугольников', requiresAnyOf: [['f_tri']] }
    ],
    flawedSteps: [
      { text: '1. $AB = CD$ как противоположные стороны параллелограмма.', isFlaw: false, explanation: 'Верно.' },
      { text: '2. $\\angle ABE = \\angle CDF$ как вертикальные углы.', isFlaw: true, explanation: 'Ошибка! Эти углы НЕ вертикальные — они накрест лежащие при $AB \\parallel CD$ и секущей $BD$!' },
      { text: '3. $BE = DF$ по условию, значит $\\triangle ABE = \\triangle CDF$ по СУС.', isFlaw: false, explanation: 'Признак СУС применён верно.' },
      { text: '4. Из равенства треугольников следует $AE = CF$.', isFlaw: false, explanation: 'Верно.' }
    ],
    justifyTarget: {
      stepText: '$\\triangle ABE = \\triangle CDF$ (известно: $AB = CD$, $BE = DF$ и $\\angle ABE = \\angle CDF$)',
      options: ['По трём сторонам (ССС)', 'По двум сторонам и углу между ними (СУС)', 'По двум углам (подобие)', 'По гипотенузе и катету'],
      correct: 1,
      explain: 'Углы $\\angle ABE$ и $\\angle CDF$ лежат ровно между равными сторонами — это первый признак (СУС).'
    },
    fillBlank: {
      before: 'Поскольку $AB \\parallel CD$ и $BD$ — секущая, то $\\angle ABE = \\angle CDF$ как ',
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
    given: ['$ABCD$ — трапеция с основаниями $AD \\parallel BC$', 'Диагонали $AC$ и $BD$ пересекаются в точке $O$'],
    toProve: '$\\triangle AOD \\sim \\triangle COB$',
    givenIds: ['g_trap', 'g_diag'],
    goalId: 'f_sim',
    nodes: [
      { id: 'f_alt1', statement: '$\\angle OAD = \\angle OCB$', rule: 'Накрест лежащие углы при $AD \\parallel BC$ и секущей $AC$', requiresAnyOf: [['g_trap', 'g_diag']] },
      { id: 'f_alt2', statement: '$\\angle ODA = \\angle OBC$', rule: 'Накрест лежащие углы при $AD \\parallel BC$ и секущей $BD$', requiresAnyOf: [['g_trap', 'g_diag']] },
      { id: 'f_vert', statement: '$\\angle AOD = \\angle COB$', rule: 'Вертикальные углы равны', requiresAnyOf: [['g_diag']] },
      {
        id: 'f_sim',
        statement: '$\\triangle AOD \\sim \\triangle COB$ (ч.т.д.)',
        rule: 'Первый признак подобия треугольников (по двум углам)',
        requiresAnyOf: [['f_alt1', 'f_vert'], ['f_alt2', 'f_vert'], ['f_alt1', 'f_alt2']]
      }
    ],
    flawedSteps: [
      { text: '1. $AD \\parallel BC$ по определению трапеции.', isFlaw: false, explanation: 'Верно.' },
      { text: '2. $\\angle AOD = \\angle COB$ как вертикальные углы.', isFlaw: false, explanation: 'Верно.' },
      { text: '3. $\\angle OAD = \\angle OCB$ как накрест лежащие при $AD \\parallel BC$.', isFlaw: false, explanation: 'Верно.' },
      { text: '4. Значит $\\triangle AOD = \\triangle COB$ (равны!) по двум углам.', isFlaw: true, explanation: 'Ошибка! По двум углам треугольники ПОДОБНЫ ($\\sim$), а не равны! Для равенства нужна ещё равная сторона.' }
    ],
    justifyTarget: {
      stepText: '$\\angle AOD = \\angle COB$ в точке пересечения диагоналей $O$',
      options: ['Смежные углы', 'Вертикальные углы', 'Накрест лежащие углы', 'Вписанные углы'],
      correct: 1,
      explain: 'При пересечении двух прямых образуются равные вертикальные углы.'
    },
    fillBlank: {
      before: 'Треугольники $\\triangle AOD$ и $\\triangle COB$ подобны по ',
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
    given: ['Хорды $AB$ и $CD$ окружности пересекаются в точке $E$'],
    toProve: '$AE \\cdot EB = CE \\cdot ED$',
    givenIds: ['g_chords'],
    goalId: 'f_prod',
    nodes: [
      { id: 'f_vert', statement: '$\\angle AEC = \\angle DEB$', rule: 'Вертикальные углы равны', requiresAnyOf: [['g_chords']] },
      { id: 'f_inscr', statement: '$\\angle CAE = \\angle BDE$', rule: 'Вписанные углы на одну дугу $BC$ равны', requiresAnyOf: [['g_chords']] },
      { id: 'f_sim', statement: '$\\triangle AEC \\sim \\triangle DEB$', rule: 'Подобие по двум углам', requiresAnyOf: [['f_vert', 'f_inscr']] },
      { id: 'f_prop', statement: '$AE / DE = CE / BE$', rule: 'Сходственные стороны подобных треугольников', requiresAnyOf: [['f_sim']] },
      { id: 'f_prod', statement: '$AE \\cdot EB = CE \\cdot ED$ (ч.т.д.)', rule: 'Основное свойство пропорции', requiresAnyOf: [['f_prop']] }
    ],
    flawedSteps: [
      { text: '1. Соединим $A$ с $C$ и $B$ с $D$, рассмотрим $\\triangle AEC$ и $\\triangle DEB$.', isFlaw: false, explanation: 'Верно.' },
      { text: '2. $\\angle AEC = \\angle DEB$ как вертикальные.', isFlaw: false, explanation: 'Верно.' },
      { text: '3. $\\angle CAE = \\angle BDE$ как вписанные углы на одну дугу $BC$.', isFlaw: false, explanation: 'Верно.' },
      { text: '4. Из подобия $\\triangle AEC \\sim \\triangle DEB$ следует $AE / BE = CE / DE$.', isFlaw: true, explanation: 'Ошибка в сходственных сторонах! Напротив равных углов $\\angle C$ и $\\angle B$ лежат $AE$ и $DE$, поэтому $\\frac{AE}{DE} = \\frac{CE}{BE}$.' }
    ],
    justifyTarget: {
      stepText: '$\\angle CAE = \\angle BDE$ для вписанных углов на дугу $BC$',
      options: ['Теорема о вписанных углах на одну дугу', 'Свойство касательной', 'Теорема Пифагора', 'Сумма углов треугольника'],
      correct: 0,
      explain: 'Все вписанные углы, опирающиеся на одну и ту же дугу окружности, равны между собой.'
    },
    fillBlank: {
      before: 'Из равенства $\\frac{AE}{DE} = \\frac{CE}{BE}$ по основному свойству ',
      blank: '[выбери пропуск]',
      after: ' получаем $AE \\cdot EB = CE \\cdot ED$.',
      options: ['треугольника', 'пропорции', 'медианы', 'биссектрисы'],
      correct: 1
    }
  }
]

function ProofDiagram({ problemId }: { problemId: string }) {
  if (problemId === 'parallelogram-diagonals') {
    return (
      <svg viewBox="0 0 300 150" width="290" height="145" role="img" aria-label="Чертёж параллелограмма ABCD с точками E и F на диагонали BD">
        <polygon points="36,120 198,120 264,34 102,34" fill="var(--surface)" stroke="var(--text)" strokeWidth="2.4" strokeLinejoin="round" />
        {/* Highlighted triangles △ABE and △CDF snapped precisely to E(134,63) and F(166,91) */}
        <polygon points="36,120 102,34 134,63" fill="#DBEAFE" fillOpacity="0.82" stroke="#2B6CF6" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="198,120 264,34 166,91" fill="#DCFCE7" fillOpacity="0.82" stroke="#2EB84A" strokeWidth="2.2" strokeLinejoin="round" />
        {/* Diagonal BD */}
        <line x1="102" y1="34" x2="198" y2="120" stroke="#7C5CFA" strokeWidth="2.2" strokeDasharray="5 3" />
        <circle cx="134" cy="63" r="4.5" fill="#2B6CF6" />
        <circle cx="166" cy="91" r="4.5" fill="#2EB84A" />
        <text x="22" y="128" fontSize="12" fontWeight="800" fill="var(--text)">A</text>
        <text x="92" y="24" fontSize="12" fontWeight="800" fill="var(--text)">B</text>
        <text x="269" y="34" fontSize="12" fontWeight="800" fill="var(--text)">C</text>
        <text x="204" y="130" fontSize="12" fontWeight="800" fill="var(--text)">D</text>
        <text x="142" y="54" fontSize="11.5" fontWeight="800" fill="#2B6CF6">E</text>
        <text x="148" y="106" fontSize="11.5" fontWeight="800" fill="#146326">F</text>
      </svg>
    )
  }
  if (problemId === 'trapezoid-butterfly') {
    return (
      <svg viewBox="0 0 300 150" width="290" height="145" role="img" aria-label="Чертёж трапеции ABCD с пересекающимися диагоналями">
        <polygon points="34,124 266,124 206,30 94,30" fill="var(--surface)" stroke="var(--text)" strokeWidth="2.4" strokeLinejoin="round" />
        {/* Butterfly triangles △AOD and △COB */}
        <polygon points="34,124 266,124 150,65" fill="#DBEAFE" fillOpacity="0.82" stroke="#2B6CF6" strokeWidth="2" />
        <polygon points="94,30 206,30 150,65" fill="#FEF3C7" fillOpacity="0.85" stroke="#F5A623" strokeWidth="2" />
        <circle cx="150" cy="65" r="4.8" fill="#7C5CFA" />
        <text x="22" y="130" fontSize="12" fontWeight="800" fill="var(--text)">A</text>
        <text x="82" y="24" fontSize="12" fontWeight="800" fill="var(--text)">B</text>
        <text x="211" y="24" fontSize="12" fontWeight="800" fill="var(--text)">C</text>
        <text x="272" y="130" fontSize="12" fontWeight="800" fill="var(--text)">D</text>
        <text x="150" y="53" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7C5CFA">O</text>
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 300 155" width="290" height="150" role="img" aria-label="Окружность с пересекающимися хордами AB и CD">
      <circle cx="150" cy="78" r="62" fill="none" stroke="var(--text)" strokeWidth="2.2" />
      <polygon points="96,48 164,78 118,128" fill="#DBEAFE" fillOpacity="0.7" stroke="#2B6CF6" strokeWidth="1.6" strokeDasharray="4 3" />
      <polygon points="210,98 164,78 186,28" fill="#DCFCE7" fillOpacity="0.7" stroke="#2EB84A" strokeWidth="1.6" strokeDasharray="4 3" />
      <line x1="96" y1="48" x2="210" y2="98" stroke="#2B6CF6" strokeWidth="2.8" />
      <line x1="118" y1="128" x2="186" y2="28" stroke="#2EB84A" strokeWidth="2.8" />
      <circle cx="164" cy="78" r="5" fill="#7C5CFA" />
      <text x="82" y="46" fontSize="12" fontWeight="800" fill="#2B6CF6">A</text>
      <text x="215" y="102" fontSize="12" fontWeight="800" fill="#2B6CF6">B</text>
      <text x="106" y="138" fontSize="12" fontWeight="800" fill="#146326">C</text>
      <text x="190" y="24" fontSize="12" fontWeight="800" fill="#146326">D</text>
      <text x="172" y="72" fontSize="12" fontWeight="800" fill="#7C5CFA">E</text>
    </svg>
  )
}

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
        message: `Шаг ${i + 1} («${node.statement}») пока не обоснован! Сначала нужно получить факты-предпосылки.`
      }
    }
    known.add(id)
  }
  if (!known.has(problem.goalId)) {
    return { ok: false, message: 'Пока всё логично, но до финального вывода (ч.т.д.) ещё не дошли!' }
  }
  return { ok: true, message: 'Блестяще! Логическая цепочка доказательства математически безупречна (проверено по графу фактов).' }
}

type Mode = 'build' | 'order' | 'justify' | 'fill' | 'flaw'

export function ProofTrainer() {
  const [probIdx, setProbIdx] = useState(0)
  const [started,setStarted]=useState(Date.now)
  const [mode, setMode] = useState<Mode>('build')
  const problem = PROOF_PROBLEMS[probIdx]

  const [chain, setChain] = useState<string[]>([])
  const [orderList, setOrderList] = useState<string[]>(() => [...problem.nodes].reverse().map(n => n.id))
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null)
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)

  const switchProblem = (idx: number) => {
    setProbIdx(idx);setStarted(Date.now())
    setChain([])
    setOrderList([...PROOF_PROBLEMS[idx].nodes].reverse().map(n => n.id))
    setSelectedOpt(null)
    setStatus(null)
  }

  const recordProof = (ok: boolean) => {
    const m = getMath()
    const at=Date.now(),seconds=Math.max(0,Math.floor((at-started)/1000)),task='proof:'+problem.id+':'+mode
    if(m.log.some(e=>e.task===task))return
    saveMath({ proofs: [...m.proofs, { at, proofId: problem.id, mode, ok, seconds }],log:[...m.log,{at,id:'geometry-proofs',task,kind:mode==='build'?'proof':'lesson',template:problem.id,ok,hints:0,confidence:2,seconds,difficulty:3,n:24,seed:probIdx,skipped:false}] })
    if (ok) {
      emitGame({ id: `proof:${problem.id}:${mode}`, type: 'independent_solution', topicId: 'geometry-proofs', difficulty: 3 })
    }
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
      <label>
        Задача на доказательство (ОГЭ № 24)
        <select value={probIdx} onChange={e => switchProblem(+e.target.value)}>
          {PROOF_PROBLEMS.map((p, i) => <option key={p.id} value={i}>{p.title}</option>)}
        </select>
      </label>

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
            onClick={() => { setMode(m);setStarted(Date.now()); setSelectedOpt(null); setStatus(null) }}
          >
            {lbl}
          </button>
        ))}
      </div>

      <BrilliantStepCard badge="Граф фактов · альтернативные пути разрешены" badgeTone="purple" icon={<ShieldCheck size={13} />} title={problem.title}>
        <div className="br-canvas br-proof-diagram">
          <ProofDiagram problemId={problem.id} />
        </div>

        <div className="two-col">
          <div className="br-callout is-blue">
            <small style={{ fontWeight: 800, display: 'block', marginBottom: 4 }}>ДАНО:</small>
            {problem.given.map((g, i) => <div key={i} style={{ fontSize: 14 }}>• <MathText text={g} /></div>)}
          </div>
          <div className="br-callout is-green">
            <small style={{ fontWeight: 800, display: 'block', marginBottom: 4 }}>ДОКАЗАТЬ:</small>
            <strong style={{ fontSize: 17 }}><MathText text={problem.toProve} /></strong>
          </div>
        </div>

        {mode === 'build' && (
          <div className="stack" style={{ gap: 10 }}>
            <small className="muted">Нажимай на карточки-кирпичики ниже, чтобы собрать цепочку. Любой логически верный порядок засчитывается!</small>
            <div className="flex">
              {problem.nodes.map(n => (
                <button
                  key={n.id}
                  type="button"
                  disabled={chain.includes(n.id)}
                  onClick={() => { setChain(c => [...c, n.id]); setStatus(null) }}
                >
                  + <MathText text={n.statement} />
                </button>
              ))}
            </div>
            <div className="br-canvas stack" style={{ gap: 7 }}>
              <small style={{ fontWeight: 800 }}>Твоя цепочка ({chain.length} шагов):</small>
              {!chain.length && <small className="muted">Выбери первый факт, который прямо вытекает из «Дано».</small>}
              {chain.map((id, i) => {
                const n = problem.nodes.find(x => x.id === id)!
                return (
                  <div key={id} className="cas-step-item row" style={{ gap: 8 }}>
                    <span style={{ fontSize: 14 }}>
                      <span className="cas-step-num" style={{ marginRight: 8 }}>{i + 1}</span>
                      <MathText text={n.statement} /> <small className="muted">(<MathText text={n.rule} />)</small>
                    </span>
                    <button type="button" onClick={() => setChain(c => c.filter(x => x !== id))}>Убрать</button>
                  </div>
                )
              })}
            </div>
            <div className="flex">
              <button type="button" className="primary" disabled={!chain.length} onClick={() => { const r = verifyFactChain(problem, chain); setStatus({ ok: r.ok, text: r.message }); recordProof(r.ok) }}>
                Проверить доказательство
              </button>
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
                <div key={id} className="br-card row" style={{ padding: '10px 14px' }}>
                  <span><span className="cas-step-num" style={{ marginRight: 8 }}>{idx + 1}</span><MathText text={n.statement} /></span>
                  <div className="flex">
                    <button type="button" disabled={idx === 0} aria-label="Вверх" onClick={() => moveOrder(idx, -1)}><ArrowUp size={14} /></button>
                    <button type="button" disabled={idx === orderList.length - 1} aria-label="Вниз" onClick={() => moveOrder(idx, 1)}><ArrowDown size={14} /></button>
                  </div>
                </div>
              )
            })}
            <button type="button" className="primary" style={{ alignSelf: 'start' }} onClick={() => { const r = verifyFactChain(problem, orderList); setStatus({ ok: r.ok, text: r.message }); recordProof(r.ok) }}>
              Проверить порядок
            </button>
          </div>
        )}

        {mode === 'justify' && (
          <div className="stack" style={{ gap: 10 }}>
            <p style={{ margin: 0 }}>Выбери точное обоснование для шага: <b><MathText text={problem.justifyTarget.stepText} /></b></p>
            <BrilliantChoiceGrid
              options={problem.justifyTarget.options}
              selected={selectedOpt}
              correct={problem.justifyTarget.correct}
              revealed={selectedOpt !== null}
              onSelect={idx => {
                setSelectedOpt(idx)
                const ok = idx === problem.justifyTarget.correct
                setStatus({ ok, text: ok ? 'Верно! ' + problem.justifyTarget.explain : 'Не совсем. ' + problem.justifyTarget.explain })
                recordProof(ok)
              }}
            />
          </div>
        )}

        {mode === 'fill' && (
          <div className="stack" style={{ gap: 10 }}>
            <p style={{ margin: 0, fontSize: 15.5 }}>
              <MathText text={problem.fillBlank.before} />
              <strong style={{ color: 'var(--br-blue-ink)', padding: '2px 9px', background: 'var(--br-blue-soft)', border: '1.5px solid var(--br-blue)', borderRadius: 8 }}>
                {selectedOpt !== null ? problem.fillBlank.options[selectedOpt] : problem.fillBlank.blank}
              </strong>
              <MathText text={problem.fillBlank.after} />
            </p>
            <BrilliantChoiceGrid
              options={problem.fillBlank.options}
              selected={selectedOpt}
              correct={problem.fillBlank.correct}
              revealed={selectedOpt !== null}
              onSelect={idx => {
                setSelectedOpt(idx)
                const ok = idx === problem.fillBlank.correct
                setStatus({ ok, text: ok ? 'Точно в цель!' : `Верный термин: «${problem.fillBlank.options[problem.fillBlank.correct]}».` })
                recordProof(ok)
              }}
            />
          </div>
        )}

        {mode === 'flaw' && (
          <div className="stack" style={{ gap: 8 }}>
            <small className="muted"><Sparkles size={14} /> В этом доказательстве спрятана ОДНА логическая ошибка. Нажми на ошибочный шаг!</small>
            {problem.flawedSteps.map((st, idx) => (
              <button
                key={idx}
                type="button"
                className={`br-choice ${selectedOpt === idx ? (st.isFlaw ? 'is-correct' : 'is-wrong') : ''}`}
                onClick={() => {
                  setSelectedOpt(idx)
                  setStatus({ ok: st.isFlaw, text: st.isFlaw ? 'Ошибка найдена! ' + st.explanation : 'Этот шаг на самом деле верен. ' + st.explanation })
                  recordProof(st.isFlaw)
                }}
              >
                <MathText text={st.text} />
              </button>
            ))}
          </div>
        )}

        {status && (
          <BrilliantFeedbackBanner
            ok={status.ok}
            title={status.ok ? 'Логика безупречна!' : 'Проверь цепочку'}
            summary={status.text}
          />
        )}
      </BrilliantStepCard>
    </div>
  )
}
