import { comparableControls,predictionTopics } from '../../core/controlEvidence'
/**
 * Цифровая модель ученицы, поиск первопричин ошибок, адаптивный планировщик,
 * вероятностный прогноз Монте-Карло (с учётом обязательного минимума геометрии ≥ 2)
 * и анализ персональных N-of-1 экспериментов для ORBIT Math.
 */
import { calendar, clamp, day, daysLeft, random } from '../../model'
import { MATH_TOPICS, findMathTopic } from './curriculum'
import { mathExamSpec, mathMarkFromScores } from './examSpec'
import type {
  KnowledgeDiagnosis,
  MathEntry,
  MathSubjectState,
  MathTopic,
  Nof1Observation
} from './types'

export interface MathSkillEstimate {
  count: number
  p: number
  loss: number
  stability: number
  independent: number
  transfer: number
  holdoutOk: number
  holdoutCount: number
  uncertainty: number
  last: number
  due: boolean
  next: number
  mastered: boolean
  seconds: number
  hints: number
  confidence: number
  recent?: MathEntry
  diagnosis: KnowledgeDiagnosis
}

export function diagnoseMathSkill(est: Omit<MathSkillEstimate, 'diagnosis'>, log: MathEntry[]): KnowledgeDiagnosis {
  if (est.count < 2) {
    return { code: 'insufficient_data', label: 'Пока мало данных', advice: 'Реши 2–3 задачи разных типов для точной оценки.' }
  }
  if (est.mastered && est.seconds <= 120) {
    return { code: 'mastered', label: 'Понимает и применяет', advice: 'Устойчивый навык — достаточно редкого интервального повторения.' }
  }
  if (est.hints >= 2.2) {
    return { code: 'needs_hints', label: 'Нуждается в подсказках', advice: 'Постепенно убираем опоры: попробуй следующую задачу с не более чем 1 подсказкой.' }
  }
  const calcSlips = log.filter(e => !e.ok && (e.error === 'Арифметика' || e.error === 'Знак' || e.error === 'Дроби')).length
  const totalFails = log.filter(e => !e.ok).length
  if (totalFails >= 1 && calcSlips / totalFails >= 0.6 && est.p >= 0.45) {
    return { code: 'concept_ok_calc_slip', label: 'Идею понимает, ошибки в счёте', advice: 'Поможет 5-минутная разминка в Тренажёре вычислений.' }
  }
  if (est.independent >= 2 && est.transfer === 0) {
    return { code: 'familiar_only', label: 'Решает знакомые шаблоны', advice: 'Нужна проверка переноса на контрольном семействе задач.' }
  }
  if (est.p >= 0.65 && est.seconds > 140) {
    return { code: 'accurate_slow', label: 'Верно, но медленно', advice: 'Точность уже есть — теперь мягко ускоряем распознавание метода.' }
  }
  if (est.holdoutCount > 0 && est.holdoutOk === 0 && est.independent >= 2) {
    return { code: 'rote_algorithm', label: 'Алгоритм без переноса', advice: 'Открой визуальную модель («Почему это работает»), чтобы увидеть смысл правила.' }
  }
  if (est.confidence >= 2.4 && est.p < 0.55) {
    return { code: 'formula_no_trigger', label: 'Путает момент применения', advice: 'Смешанная практика (interleaving) научит узнавать нужный метод с первого взгляда.' }
  }
  return { code: 'needs_hints', label: 'В процессе освоения', advice: 'Продолжай короткие самостоятельные шаги.' }
}

export function estimateMathSkill(log: MathEntry[], now = Date.now()): MathSkillEstimate {
  let a = 1, b = 1, stability = 1, independent = 0, transfer = 0, last = 0, seconds = 0, hints = 0, confidence = 0
  let holdoutOk = 0, holdoutCount = 0
  const seen = new Set<string>(), families = new Set<string>(), dates = new Set<string>()

  for (const e of log) {
    const fresh = !seen.has(e.task), delayed = e.at - last >= day * 0.7
    const weight = (fresh ? 1 : 0.25) * (delayed ? 1 : 0.65) * (e.kind==='lesson'?0.22:1)
    const solo = e.ok && !e.hints && e.kind!=='lesson'
    if (e.holdout && e.family?.startsWith('verified-control:')) {
      holdoutCount++
      if (solo) holdoutOk++
    }
    if (e.ok) {
      a += weight * (1 - e.hints / 7) * (e.confidence === 1 ? 0.65 : 1)
      b += weight * (e.hints / 14)
    } else {
      b += weight * 0.85
    }
    if (solo) {
      independent++
      const fam = e.template // the same structure with different seed or pool label is not transfer
      if (fresh && families.size && !families.has(fam)) transfer++
      dates.add(calendar(e.at))
      families.add(fam)
    }
    if(e.kind!=='lesson') stability = clamp(stability * (solo ? (delayed && fresh ? 2.2 : 1.15) : e.ok ? 0.9 : 0.55), 0.5, 90)
    last = e.at
    seen.add(e.task)
    seconds += e.seconds
    hints += e.hints
    confidence += e.confidence
  }

  const count = log.length
  const age = last ? Math.max(0, (now - last) / day) : 0
  const loss = 1 - Math.exp(-0.18 * age / stability)
  const p = (a / (a + b)) * (1 - loss)
  const base = {
    count, p, loss, stability, independent, transfer, holdoutOk, holdoutCount,
    uncertainty: Math.sqrt((a * b) / ((a + b) ** 2 * (a + b + 1))),
    last,
    due: Boolean(count) && age >= stability,
    next: last + stability * day,
    mastered: (!log.some(e=>e.id==='geometry-proofs')||log.some(e=>e.kind==='proof'&&e.ok&&!e.hints)) && p >= 0.67 && dates.size >= 2 && seen.size >= 3 && independent >= 3 && (transfer > 0 || holdoutOk > 0),
    seconds: seconds / (count || 1),
    hints: hints / (count || 1),
    confidence: confidence / (count || 1),
    recent: log.at(-1)
  }
  return { ...base, diagnosis: diagnoseMathSkill(base, log) }
}

export function mathSkills(log: MathEntry[], now = Date.now(), factsOnly = false): Record<string, MathSkillEstimate> {
  const groups = new Map<string, MathEntry[]>()
  for (const e of log) {
    if ((e.kind === 'fact') === factsOnly) {
      if (!groups.has(e.id)) groups.set(e.id, [])
      groups.get(e.id)!.push(e)
    }
  }
  return Object.fromEntries(MATH_TOPICS.map(t => [t.id, estimateMathSkill(groups.get(t.id) || [], now)]))
}

export function unresolvedMath(log: MathEntry[]): MathEntry[] {
  const open = new Map<string, MathEntry>()
  for (const e of log) {
    if (e.kind === 'fact' || e.kind==='lesson') continue
    if (!e.ok) open.set(e.id, e)
    else if (!e.hints && open.get(e.id)?.task !== e.task) open.delete(e.id)
  }
  return [...open.values()].reverse()
}

/**
 * Поиск первопричины ошибки по графу предварительных навыков и категории ошибки.
 */
export interface RootCauseResult {
  suspectedTopicId: string
  suspectedTitle: string
  reason: string
  needsDiagnosticProbe: boolean
}

export function findRootCause(topicId: string, log: MathEntry[], now = Date.now()): RootCauseResult {
  const model = mathSkills(log, now)
  const topic = findMathTopic(topicId)
  const topicFails = log.filter(e => e.id === topicId && !e.ok)
  const lastErr = topicFails.at(-1)?.error

  // Direct error-category mapping to foundational skill
  const directMap: Partial<Record<string, string>> = {
    'Знак': 'negatives',
    'Дроби': 'fractions-ops',
    'Порядок действий': 'order-ops',
    'Раскрытие скобок': 'brackets-factoring',
    'ОДЗ': 'alg-fractions',
    'Направление неравенства': 'linear-ineq',
    'Чтение графика': 'coord-plane'
  }
  if (lastErr && directMap[lastErr] && directMap[lastErr] !== topicId) {
    const target = findMathTopic(directMap[lastErr]!)
    const s = model[target.id]
    if (!s.mastered) {
      return {
        suspectedTopicId: target.id,
        suspectedTitle: target.title,
        reason: `Последняя ошибка («${lastErr}») часто уходит корнями в базовый навык «${target.title}».`,
        needsDiagnosticProbe: s.count === 0
      }
    }
  }

  // BFS backward through prerequisites to find weakest unmastered ancestor
  const visited = new Set<string>([topicId])
  const queue = [...topic.prereq]
  let weakest: { id: string; p: number; count: number } | null = null
  while (queue.length) {
    const pid = queue.shift()!
    if (visited.has(pid)) continue
    visited.add(pid)
    const s = model[pid]
    if (s && s.p < 0.64 && (!weakest || s.p < weakest.p)) {
      weakest = { id: pid, p: s.p, count: s.count }
    }
    const pt = findMathTopic(pid)
    for (const gp of pt.prereq) queue.push(gp)
  }

  if (weakest) {
    const wt = findMathTopic(weakest.id)
    return {
      suspectedTopicId: wt.id,
      suspectedTitle: wt.title,
      reason: `Предварительный навык «${wt.title}» ещё не закреплён (${Math.round(weakest.p * 100)}%) — короткая разминка по нему облегчит тему «${topic.title}».`,
      needsDiagnosticProbe: weakest.count === 0
    }
  }

  return {
    suspectedTopicId: topicId,
    suspectedTitle: topic.title,
    reason: 'Предварительные навыки в порядке — ошибка локализована внутри самой темы.',
    needsDiagnosticProbe: false
  }
}

/**
 * Интеллектуальный ранжировщик следующего образовательного действия по математике.
 * Отдельно отслеживает и приоритизирует обязательный порог по геометрии (≥ 2 балла)!
 */
export function rankMath(state: MathSubjectState, now = Date.now(), diagnostic = false) {
  const { profile, log, exams } = state
  const model = mathSkills(log, now)
  const recent = log.slice(-4)
  const remaining = daysLeft(profile, now) ?? 150
  // Other modes store a full-length zero-padded array, not full-paper evidence.
  const lastExam = exams.filter(x => x.mode === 'full').at(-1)
  const rush = 1 - clamp(remaining / 120)
  const goalMult = profile.goal === 5 ? 1 : profile.goal === 4 ? 0.72 : 0.42
  const geoTopicsMastered = MATH_TOPICS.filter(t => t.isGeometry && model[t.id].p >= 0.65).length
  const geoRisk = geoTopicsMastered < 3 || (lastExam && !lastExam.geoPassed)

  const used = new Set(recent.map(e => e.id))
  const weak = recent.at(-1)
  const rootCause = weak && !weak.ok ? findRootCause(weak.id, log, now) : null

  return MATH_TOPICS.map((topic, i) => {
    const s = model[topic.id]
    const ready = topic.prereq.length ? Math.min(...topic.prereq.map(k => (model[k]?.count ? model[k].p : 0.45))) : 1
    const unlocked = MATH_TOPICS.filter(t => t.prereq.includes(topic.id)).length
    const examValue = Math.max(
      1,
      ...topic.numbers.map(n => {
        const specTask = mathExamSpec.tasks[n - 1]
        if (!specTask) return 1
        const levelFactor = specTask.level === 'В' ? goalMult : specTask.level === 'П' ? Math.max(0.6, goalMult) : 1
        const failedBonus = lastExam && (lastExam.scores[n - 1] ?? specTask.max) < specTask.max ? 1.4 : 1
        return specTask.max * levelFactor * failedBonus
      })
    )
    const time = 1 + (topic.level - 1) * 0.2 + Math.min(2, s.seconds / 260)
    const info = s.count ? s.uncertainty : 0.42
    const isRootPriority = rootCause?.suspectedTopicId === topic.id && s.p < 0.68 && !used.has(topic.id)
    const geoBoost = geoRisk && topic.isGeometry && topic.level <= 2 ? 0.65 : 0
    const diversity = used.has(topic.id) ? 0.4 : recent.some(e => findMathTopic(e.id).section === topic.section) ? 0.85 : 1

    const value = (1 - s.p + 0.3 * info + 0.65 * Number(s.due) + 0.25 * s.loss + geoBoost) *
      (1 + Math.log1p(unlocked) * 0.25 + examValue * (0.18 + 0.28 * rush)) *
      (0.35 + 0.65 * ready) / time

    const target = clamp((profile.level || 1) + (weak ? (weak.ok ? 1 : -1) : 0), 1, 3) as 1 | 2 | 3
    const exposure = Math.pow(1 + s.count, 0.78)
    const benefit = (value + 0.28 * info + (s.count === 0 ? 0.32 : 0) + Number(isRootPriority) * 0.95) / exposure

    const score = diagnostic
      ? (used.has(topic.id) ? -1 : (info * 4 + 0.25 * Math.log1p(unlocked) + 0.3 * examValue - Math.abs(target - topic.level) * 0.3) * diversity)
      : benefit * diversity + (!log.length && topic.id === 'quadratic-eq' && profile.level >= 2 ? 1.5 : 0)

    const reason = isRootPriority
      ? `Первопричина последней ошибки: укрепим «${topic.title}»`
      : geoBoost > 0 && !s.mastered
        ? 'Важно для обязательного порога ОГЭ по геометрии (≥ 2 балла)'
        : s.due
          ? 'Пора проверить, что сохранилось в памяти'
          : s.recent && !s.recent.ok
            ? 'Закрепим тему после разбора ошибки'
            : !s.count && unlocked
              ? `Фундамент для ${unlocked} следующих тем`
              : s.mastered
                ? 'Проверим перенос на контрольной задаче'
                : diagnostic
                  ? 'Уточним уровень по новому разделу'
                  : `Подготовка к № ${topic.numbers.slice(0, 3).join(', ')} ОГЭ`

    const level = (s.count ? (s.p > 0.74 ? 3 : s.p > 0.55 ? 2 : 1) : diagnostic ? target : 1) as 1 | 2 | 3
    return { topic, s, score, reason, i, level }
  }).sort((a, b) => b.score - a.score || a.i - b.i)
}

/**
 * Вероятностный прогноз ОГЭ по математике методом Монте-Карло (1200 прогонов).
 * Учитывает: структуру 25 заданий (31 балл), обязательный порог геометрии ≥ 2 балла,
 * корреляцию ошибок внутри блоков, самостоятельность и честную неопределённость.
 */
export interface MathForecast {
  median: number
  controlCount: number
  reliable: boolean
  dataPoints: number
  range: [number, number]
  geoRange: [number, number]
  geoPassProbability: number
  targetProbability: number
  markDistribution: Record<2 | 3 | 4 | 5, number>
  risks: { n: number; title: string; isGeometry: boolean; expectedLoss: number }[]
  scenarios: { label: string; minutesPerDay: number; projectedMid: number; note: string }[]
}

export function forecastMath(state: MathSubjectState, now = Date.now()): MathForecast | null {
  const available=state.log.filter(e=>e.at<=now&&e.kind!=='lesson')
  const model = mathSkills(available, now)
  const touched = Object.values(model).filter(s => s.count > 0).length
  const lastExams = comparableControls(state.exams,mathExamSpec.max,now).slice(-3)
  if (predictionTopics(available) < 10) return null

  const reliable = touched >= 10 && lastExams.length >= 1
  const rng = random(available.length * 31 + lastExams.length * 17 + 7)

  const candidates = mathExamSpec.tasks.map(task => {
    const linked = MATH_TOPICS.filter(t => t.numbers.includes(task.n))
    const known = linked.map(t => model[t.id]).filter(s => s.count > 0)
    const skillP = known.length ? known.reduce((acc, s) => acc + s.p, 0) / known.length : 0.42
    const observed = lastExams.length
      ? lastExams.reduce((acc, ex) => acc + (ex.scores[task.n - 1] || 0) / task.max, 0) / lastExams.length
      : null
    const levelPenalty = task.level === 'В' ? 0.1 : task.level === 'П' ? 0.05 : 0
    const baseP = observed !== null ? 0.55 * observed + 0.45 * skillP : skillP
    const p = clamp(baseP - levelPenalty, 0.05, 0.94)
    return { task, p, expectedLoss: (1 - p) * task.max }
  })

  const totals: number[] = []
  const geos: number[] = []
  const marks: Record<2 | 3 | 4 | 5, number> = { 2: 0, 3: 0, 4: 0, 5: 0 }
  let geoPassed = 0
  let goalReached = 0
  const N = 1200

  for (let s = 0; s < N; s++) {
    const dayNoise = (rng() - 0.5) * 0.22
    const blockNoise = new Map<string, number>()
    let total = 0, geo = 0
    for (const { task, p } of candidates) {
      if (!blockNoise.has(task.block)) blockNoise.set(task.block, (rng() - 0.5) * 0.24)
      const q = clamp(p + dayNoise + blockNoise.get(task.block)! + (rng() - 0.5) * 0.26, 0.02, 0.98)
      let pts = 0
      for (let j = 0; j < task.max; j++) pts += Number(rng() < q)
      total += pts
      if (task.isGeometry) geo += pts
    }
    totals.push(total)
    geos.push(geo)
    const m = mathMarkFromScores(total, geo)
    marks[m]++
    if (geo >= mathExamSpec.minGeometryPoints) geoPassed++
    if (m >= state.profile.goal) goalReached++
  }

  totals.sort((a, b) => a - b)
  geos.sort((a, b) => a - b)
  const mid = totals[Math.floor(N / 2)]
  const remDays = daysLeft(state.profile, now) ?? 120

  const scenarios = [15, 30, 45].map(min => {
    const hours = Math.round((remDays * min) / 60)
    // Conservative diminishing gain estimate, honestly labeled as simulation scenario
    const estGain = Math.min(31 - mid, Math.round(Math.log1p(hours / 10) * 3.8))
    return {
      label: `${min} мин/день (${hours} ч)`,
      minutesPerDay: min,
      projectedMid: Math.min(31, mid + estGain),
      note: estGain > 0 ? `ориентир +${estGain} б. при регулярной практике` : 'поддержание высокого уровня'
    }
  })

  return {
    reliable,
    median: mid, controlCount: lastExams.length,
    dataPoints: available.filter(e=>e.kind!=='fact').length + lastExams.length,
    range: [totals[Math.floor(N * 0.1)], totals[Math.floor(N * 0.9)]],
    geoRange: [geos[Math.floor(N * 0.1)], geos[Math.floor(N * 0.9)]],
    geoPassProbability: Math.round((geoPassed / N) * 100),
    targetProbability: Math.round((goalReached / N) * 100),
    markDistribution: {
      2: Math.round((marks[2] / N) * 100),
      3: Math.round((marks[3] / N) * 100),
      4: Math.round((marks[4] / N) * 100),
      5: Math.round((marks[5] / N) * 100)
    },
    risks: candidates.sort((a, b) => b.expectedLoss - a.expectedLoss).slice(0, 5).map(c => ({
      n: c.task.n, title: c.task.title, isGeometry: c.task.isGeometry, expectedLoss: Math.round(c.expectedLoss * 100) / 100
    })),
    scenarios
  }
}

/** Анализ N-of-1 персональных экспериментов с честным учётом размера выборки */
export interface Nof1Summary {
  experimentId: string
  title: string
  armALabel: string
  armBLabel: string
  nA: number
  nB: number
  rateA: number | null
  rateB: number | null
  conclusion: string
}

export const NOF1_CATALOG = [
  { id: 'visual-vs-text', title: 'Визуальная модель vs текстовое объяснение', armA: 'Сначала интерактивная модель', armB: 'Сначала текстовый пример' },
  { id: 'example-vs-attempt', title: 'Разобранный пример vs самостоятельная проба', armA: 'Сначала разобранный пример', armB: 'Сначала самостоятельная попытка' }
] as const

export function summarizeNof1(obs: Nof1Observation[]): Nof1Summary[] {
  return NOF1_CATALOG.map(exp => {
    const rows = obs.filter(o => o.experimentId === exp.id)
    const a = rows.filter(r => r.arm === 'A')
    const b = rows.filter(r => r.arm === 'B')
    const rate = (arr: Nof1Observation[]) => arr.length ? Math.round((arr.filter(x => x.delayedOk ?? x.immediateOk).length / arr.length) * 100) : null
    const rateA = rate(a), rateB = rate(b)
    let conclusion = 'Недостаточно парных наблюдений (нужно минимум по 4 на каждый вариант).'
    if (a.length >= 4 && b.length >= 4 && rateA !== null && rateB !== null) {
      const diff = rateA - rateB
      conclusion = Math.abs(diff) < 12
        ? 'Заметной разницы на текущей выборке не обнаружено — оба формата работают сходно.'
        : diff > 0
          ? `На текущей выборке лидирует «${exp.armA}» (+${diff} п.п.). Рекомендуется проверить отложенный перенос через 7 дней.`
          : `На текущей выборке лидирует «${exp.armB}» (+${-diff} п.п.). Рекомендуется проверить отложенный перенос через 7 дней.`
    }
    return { experimentId: exp.id, title: exp.title, armALabel: exp.armA, armBLabel: exp.armB, nA: a.length, nB: b.length, rateA, rateB, conclusion }
  })
}
