/**
 * Исследование эффективности адаптивных алгоритмов ORBIT Math на 10 профилях виртуальных учеников
 * при равном бюджете времени (сравнение 7 образовательных стратегий).
 * Запуск: npx tsx scripts/mathBenchmark.ts
 *
 * ВАЖНО: успех на синтетических моделях выявляет слабые места алгоритмов,
 * но НЕ доказывает эффективность на реальном человеке.
 */
import { MATH_TOPICS } from '../src/subjects/mathematics/curriculum'
import { rankMath, forecastMath } from '../src/subjects/mathematics/model'
import { defaultMathState } from '../src/store'
import { clamp, day, random } from '../src/model'

interface StudentProfile {
  name: string
  baseAlgebra: number
  baseGeometry: number
  baseArithmetic: number
  forgetRate: number
  slipRate: number
  learnRate: number
  anxietyPenalty: number
}

const PROFILES: StudentProfile[] = [
  { name: 'Слабая арифметика', baseAlgebra: 0.45, baseGeometry: 0.45, baseArithmetic: 0.15, forgetRate: 0.05, slipRate: 0.12, learnRate: 0.22, anxietyPenalty: 0.05 },
  { name: 'Проблемы со знаками', baseAlgebra: 0.35, baseGeometry: 0.5, baseArithmetic: 0.25, forgetRate: 0.04, slipRate: 0.18, learnRate: 0.24, anxietyPenalty: 0.04 },
  { name: 'Сильная алгебра, слабая геометрия', baseAlgebra: 0.78, baseGeometry: 0.15, baseArithmetic: 0.8, forgetRate: 0.04, slipRate: 0.08, learnRate: 0.25, anxietyPenalty: 0.03 },
  { name: 'Хорошая теория, слабая практика', baseAlgebra: 0.42, baseGeometry: 0.38, baseArithmetic: 0.65, forgetRate: 0.05, slipRate: 0.14, learnRate: 0.26, anxietyPenalty: 0.05 },
  { name: 'Быстрое забывание', baseAlgebra: 0.5, baseGeometry: 0.4, baseArithmetic: 0.6, forgetRate: 0.14, slipRate: 0.08, learnRate: 0.24, anxietyPenalty: 0.04 },
  { name: 'Медленный счёт', baseAlgebra: 0.52, baseGeometry: 0.48, baseArithmetic: 0.35, forgetRate: 0.04, slipRate: 0.1, learnRate: 0.2, anxietyPenalty: 0.06 },
  { name: 'Частые случайные описки', baseAlgebra: 0.62, baseGeometry: 0.55, baseArithmetic: 0.7, forgetRate: 0.04, slipRate: 0.24, learnRate: 0.24, anxietyPenalty: 0.03 },
  { name: 'Неравномерные знания', baseAlgebra: 0.6, baseGeometry: 0.25, baseArithmetic: 0.3, forgetRate: 0.06, slipRate: 0.1, learnRate: 0.24, anxietyPenalty: 0.05 },
  { name: 'Высокий уровень (цель 5)', baseAlgebra: 0.82, baseGeometry: 0.72, baseArithmetic: 0.9, forgetRate: 0.03, slipRate: 0.06, learnRate: 0.28, anxietyPenalty: 0.01 },
  { name: 'Высокая тревожность (параметр симуляции)', baseAlgebra: 0.4, baseGeometry: 0.3, baseArithmetic: 0.45, forgetRate: 0.06, slipRate: 0.15, learnRate: 0.22, anxietyPenalty: 0.14 }
]

type Strategy = 'random' | 'sequential' | 'mock_only' | 'weak_only' | 'spaced' | 'graph_dag' | 'orbit_adaptive'

function simulate(profile: StudentProfile, strategy: Strategy, seed: number): { finalMastery: number; geoReady: number; forecastMid: number } {
  const rng = random(seed)
  const truth = new Map<string, number>()
  for (const t of MATH_TOPICS) {
    const base = t.section === 'Геометрия' ? profile.baseGeometry : t.section === 'Арифметика' ? profile.baseArithmetic : profile.baseAlgebra
    truth.set(t.id, clamp(base + (rng() - 0.5) * 0.18, 0.08, 0.92))
  }

  const state = defaultMathState()
  let now = 1700000000000
  const steps = 60 // Equal study budget: 60 tasks across 20 simulated days

  for (let s = 0; s < steps; s++) {
    if (s > 0 && s % 3 === 0) {
      now += day
      // Natural forgetting between days
      for (const [k, v] of truth) truth.set(k, clamp(v * (1 - profile.forgetRate * 0.35), 0.05, 0.98))
    }

    let chosen = MATH_TOPICS[0]
    if (strategy === 'random') {
      chosen = MATH_TOPICS[Math.floor(rng() * MATH_TOPICS.length)]
    } else if (strategy === 'sequential') {
      chosen = MATH_TOPICS[s % MATH_TOPICS.length]
    } else if (strategy === 'mock_only') {
      const examTopics = MATH_TOPICS.filter(t => t.numbers.length > 0)
      chosen = examTopics[s % examTopics.length]
    } else if (strategy === 'weak_only') {
      chosen = [...MATH_TOPICS].sort((a, b) => (truth.get(a.id) || 0) - (truth.get(b.id) || 0))[0]
    } else if (strategy === 'spaced') {
      const seen = new Set(state.log.map(e => e.id))
      chosen = s % 2 === 0 && seen.size > 2
        ? MATH_TOPICS.find(t => t.id === state.log[Math.floor(s / 2) % state.log.length].id) || MATH_TOPICS[0]
        : MATH_TOPICS[s % MATH_TOPICS.length]
    } else if (strategy === 'graph_dag') {
      const ready = MATH_TOPICS.filter(t => t.prereq.every(p => (truth.get(p) || 0) >= 0.55))
      chosen = (ready.length ? ready : MATH_TOPICS)[s % Math.max(1, ready.length || MATH_TOPICS.length)]
    } else {
      chosen = rankMath(state, now)[0].topic
    }

    const prereqReady = chosen.prereq.length ? Math.min(...chosen.prereq.map(p => truth.get(p) || 0.4)) : 1
    const effP = clamp((truth.get(chosen.id) || 0.3) * (0.55 + 0.45 * prereqReady) * (1 - profile.slipRate) - (strategy === 'mock_only' ? profile.anxietyPenalty : 0), 0.05, 0.96)
    const ok = rng() < effP

    // Learning gain (stronger when prerequisites are ready)
    const gain = profile.learnRate * (0.4 + 0.6 * prereqReady) * (ok ? 0.9 : 0.6)
    truth.set(chosen.id, clamp((truth.get(chosen.id) || 0.3) + gain * (1 - (truth.get(chosen.id) || 0.3)), 0.05, 0.98))

    state.log.push({
      at: now, id: chosen.id, task: `${chosen.id}-${s}`, template: `t-${s % 3}`,
      kind: 'session', ok, hints: ok ? 0 : 2, confidence: 2, seconds: 50,
      difficulty: chosen.level, n: chosen.numbers[0] || 9, seed: s + 1
    })
  }

  const avgMastery = [...truth.values()].reduce((a, b) => a + b, 0) / MATH_TOPICS.length
  const geoTopics = MATH_TOPICS.filter(t => t.isGeometry)
  const geoReady = geoTopics.reduce((a, t) => a + (truth.get(t.id) || 0), 0) / geoTopics.length
  const fc = forecastMath(state, now)
  const forecastMid = fc ? Math.round((fc.range[0] + fc.range[1]) / 2) : 0
  return { finalMastery: avgMastery, geoReady, forecastMid }
}

const STRATEGIES: Strategy[] = ['random', 'sequential', 'mock_only', 'weak_only', 'spaced', 'graph_dag', 'orbit_adaptive']

console.log('ORBIT Math Synthetic Benchmark (10 profiles × 7 strategies, 60 tasks / 20 days):')
for (const strat of STRATEGIES) {
  let sumM = 0, sumG = 0
  for (let i = 0; i < PROFILES.length; i++) {
    const r = simulate(PROFILES[i], strat, 1000 + i * 37)
    sumM += r.finalMastery
    sumG += r.geoReady
  }
  console.log(
    `  ${strat.padEnd(16)} | avg mastery: ${(sumM / PROFILES.length * 100).toFixed(1)}% | avg geometry: ${(sumG / PROFILES.length * 100).toFixed(1)}%`
  )
}
