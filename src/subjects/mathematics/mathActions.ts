import { getMath, saveMath, save, flushTime } from '../../store'
import { generateMathTask } from './generators'
import { rankMath } from './model'
import { sessionLimit } from '../../core/sessionPlan'
import type { MathEntry, MathSession } from './types'

export const goHash = (path: string) => {
  location.hash = path
  window.scrollTo(0, 0)
}

export function issueMath(
  id: string,
  level: 1 | 2 | 3 = 1,
  kind: MathEntry['kind'] = 'practice',
  opts?: { method?: string; holdout?: boolean; experimentArm?: string }
) {
  flushTime()
  const m = getMath()
  const last = m.log.filter(e => e.id === id).at(-1)
  let seed = Math.floor(Math.random() * 500000) + 1
  if (last && kind !== 'fact') {
    const prev = generateMathTask(id, last.seed, (last.difficulty as 1 | 2 | 3) || 1, Boolean(last.holdout))
    for (let i = 0; i < 20; i++) {
      const next = generateMathTask(id, seed, level, Boolean(opts?.holdout))
      if (next.text !== prev.text) break
      seed++
    }
  }
  saveMath({
    draft: {
      id,
      level,
      kind,
      seed,
      value: '',
      stepLines: [],
      hints: 0,
      confidence: 2,
      seconds: 0,
      method: opts?.method,
      holdout: opts?.holdout,
      experimentArm: opts?.experimentArm
    }
  })
  goHash('solve')
}

export function startMath(diagnostic: boolean, minutes = getMath().profile.duration): void {
  if (getMath().session && getMath().session!.stage !== 'done') return resumeMath()
  goHash('plan/' + (diagnostic ? 'diagnostic-' : '') + minutes)
}
export function beginMath(
  diagnostic: boolean,
  minutes = getMath().profile.duration,
  mode: MathSession['mode'] = 'normal',
  returnToPhysicsTopic?: string
) {
  if (getMath().session && getMath().session!.stage !== 'done') return resumeMath()
  save({ activeSubject: 'mathematics' })
  const session: MathSession = {
    start: Date.now(),
    minutes,
    seconds: 0,
    count: 0,
    base: getMath().log.length,
    diagnostic,
    focus: '',
    visited: [],
    stage: 'solve',
    mode,
    returnToPhysicsTopic
  }
  saveMath({ session })
  advanceMath()
}

export function startCrossSubjectRepair(mathTopicId: string, physicsTopicId: string) {
  if (getMath().session && getMath().session!.stage !== 'done') {
    save({ activeSubject: 'mathematics' })
    return resumeMath()
  }
  save({ activeSubject: 'mathematics' })
  const session: MathSession = {
    start: Date.now(),
    minutes: 5,
    seconds: 0,
    count: 0,
    base: getMath().log.length,
    diagnostic: false,
    focus: mathTopicId,
    visited: [mathTopicId],
    stage: 'solve',
    mode: 'light',
    returnToPhysicsTopic: physicsTopicId
  }
  saveMath({ session })
  issueMath(mathTopicId, 1, 'cross_repair', { method: 'Межпредметная тренировка' })
}

export function advanceMath() {
  flushTime()
  const m = getMath()
  const s = m.session
  if (!s) return
  const recent = m.log.slice(s.base).filter(e => ['diagnostic', 'session', 'cross_repair'].includes(e.kind))
  const count = recent.length
  const targetCount = s.returnToPhysicsTopic ? 2 : sessionLimit('mathematics', s.minutes, s.diagnostic)

  if (
    count >= targetCount ||
    (count > 0 && s.seconds >= s.minutes * 60) ||
    (!s.diagnostic && count >= 3 && recent.slice(-3).every(e => !e.ok))
  ) {
    saveMath({ session: { ...s, count, stage: 'done' }, draft: undefined })
    goHash('summary')
    return
  }

  // If cross-subject repair, keep focused on that math topic
  if (s.returnToPhysicsTopic) {
    saveMath({ session: { ...s, count, stage: 'solve' } })
    issueMath(s.focus, Math.min(2, count + 1) as 1 | 2 | 3, 'cross_repair')
    return
  }

  const plan = rankMath(m, Date.now(), s.diagnostic)
  const tail = recent.at(-1)
  const item =
    (tail && tail.hints === 7 && recent.at(-2)?.id !== tail.id ? plan.find(r => r.topic.id === tail.id) : null) ||
    plan.find(r => !s.diagnostic || !recent.some(e => e.id === r.topic.id)) ||
    plan[0]

  const id = item.topic.id
  const learn = !s.diagnostic && s.mode !== 'intensive' && !s.visited.includes(id) && (!item.s.count || item.s.p < 0.48) && (!count || count % 3 === 0)
  // For mastered skills, test transfer on holdout family!
  const holdout = !s.diagnostic && item.s.independent >= 2 && item.s.holdoutOk === 0

  saveMath({ session: { ...s, count, stage: learn ? 'learn' : 'solve', focus: id, visited: [...s.visited, id] } })
  if (learn) goHash('lesson/' + id)
  else issueMath(id, item.level, s.diagnostic ? 'diagnostic' : 'session', { holdout })
}

export function resumeMath(): void {
  const { session: s, draft } = getMath()
  if (!s || s.stage === 'done') return startMath(false)
  if (s.stage === 'learn') goHash('lesson/' + s.focus)
  else if (draft && ['diagnostic', 'session', 'cross_repair'].includes(draft.kind)) goHash('solve')
  else advanceMath()
}
