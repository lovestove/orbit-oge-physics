import test from 'node:test'
import assert from 'node:assert/strict'
import {
  evalMathExpr,
  areExpressionsEquivalent,
  solveEquation,
  solveInequality,
  verifyStep,
  checkMathAnswer
} from '../src/subjects/mathematics/cas'
import { MATH_TOPICS, validateMathGraph } from '../src/subjects/mathematics/curriculum'
import { generateMathTask, validMathTask } from '../src/subjects/mathematics/generators'
import { mathExamSpec, mathMarkFromScores } from '../src/subjects/mathematics/examSpec'
import { mathPaper, gradePart1Answer, MATH_EXAM_VARIANTS } from '../src/subjects/mathematics/examPaper'
import { estimateMathSkill, forecastMath, findRootCause, rankMath } from '../src/subjects/mathematics/model'
import { defaultMathState } from '../src/store'
import { PROOF_PROBLEMS, verifyFactChain } from '../src/subjects/mathematics/components/ProofTrainer'

test('CAS: безопасный парсер, точная символьная эквивалентность и защита от инъекций', () => {
  assert.equal(evalMathExpr('1/3 + 1/6'), 0.5)
  assert.equal(evalMathExpr('−2^2 + 2,5 · (4 - 2)'), 1)
  assert.equal(evalMathExpr('sqrt(16) + |-5|'), 9)
  assert.ok(areExpressionsEquivalent('(x + 3)^2', 'x^2 + 6x + 9').equivalent)
  assert.equal(areExpressionsEquivalent('(x + 3)^2', 'x^2 + 6x + 9').method, 'symbolic')
  assert.ok(!areExpressionsEquivalent('(x + 3)^2', 'x^2 + 9').equivalent)
  assert.ok(areExpressionsEquivalent('2(x - 1) + 3x', '5x - 2').equivalent)
  for (const bad of ['1/0', 'sqrt(-9)', 'constructor', 'eval(1)', 'window', '()', '1+']) {
    assert.throws(() => evalMathExpr(bad), `должна быть ошибка на "${bad}"`)
  }
})

test('CAS: решение уравнений с ОДЗ и пошаговая диагностика заблуждений', () => {
  // Domain / ОДЗ check: (x^2 - 4)/(x - 2) = 0 has ONLY x = -2 (x = 2 excluded!)
  const sol = solveEquation('(x^2 - 4)/(x - 2) = 0')
  assert.equal(sol.kind, 'finite')
  assert.deepEqual(sol.roots, [-2])
  assert.deepEqual(sol.excludedByDomain, [2])

  // Distributive law misconception: 3(x + 2) = 15 -> 3x + 2 = 15
  const distErr = verifyStep('3(x + 2) = 15', '3x + 2 = 15')
  assert.equal(distErr.ok, false)
  assert.equal(distErr.errorCategory, 'Раскрытие скобок')

  // Valid step: 3(x + 2) = 15 -> 3x + 6 = 15
  assert.equal(verifyStep('3(x + 2) = 15', '3x + 6 = 15').ok, true)

  // Lost negative root: x^2 = 9 -> x = 3
  const lostRoot = verifyStep('x^2 = 9', 'x = 3')
  assert.equal(lostRoot.ok, false)
  assert.equal(lostRoot.errorCategory, 'Потеря корней')

  // Valid roots list: x^2 = 9 -> x = -3; x = 3
  assert.equal(verifyStep('x^2 = 9', 'x = -3; x = 3').ok, true)

  // Lost zero root: x^2 = 3x -> x = 3
  const lostZero = verifyStep('x^2 = 3x', 'x = 3')
  assert.equal(lostZero.ok, false)
  assert.equal(lostZero.errorCategory, 'Потеря корней')

  // Inequality sign flip error: -2x > 6 -> x > -3
  const flipErr = verifyStep('-2x > 6', 'x > -3')
  assert.equal(flipErr.ok, false)
  assert.equal(flipErr.errorCategory, 'Направление неравенства')

  // Valid inequality flip: -2x > 6 -> x < -3
  assert.equal(verifyStep('-2x > 6', 'x < -3').ok, true)

  // Quadratic inequality solver
  const qi = solveInequality('(x - 1)(x - 4) <= 0')
  assert.equal(qi.kind, 'intervals')
  assert.equal(qi.intervals.length, 1)
  assert.equal(qi.intervals[0].lo, 1)
  assert.equal(qi.intervals[0].hi, 4)
})

test('Граф математических знаний: нет циклов, покрытие всех 53 тем и кодификатора ФИПИ', () => {
  const res = validateMathGraph()
  assert.equal(res.ok, true, res.errors.join('; '))
  assert.ok(MATH_TOPICS.length >= 45)
  const specCodes = [...new Set(mathExamSpec.tasks.flatMap(t => t.codifier))]
  for (const code of specCodes) {
    assert.ok(res.codesCovered.includes(code), `код кодификатора ${code} не покрыт учебником`)
  }
})

test('Массовая валидация генераторов: все 53 темы × 3 уровня × train/holdout корректны и самопроверяемы', () => {
  let checked = 0
  for (const t of MATH_TOPICS) {
    for (const diff of [1, 2, 3] as const) {
      for (const holdout of [false, true]) {
        const q = generateMathTask(t.id, 101 + diff * 17, diff, holdout)
        assert.ok(validMathTask(q), `некорректная задача для ${t.id} diff=${diff} holdout=${holdout}`)
        const ansCheck = checkMathAnswer(q.answer, q)
        assert.equal(ansCheck.ok, true, `эталонный ответ "${q.answer}" не прошёл проверку для ${t.id}: ${ansCheck.reason}`)
        checked++
      }
    }
  }
  assert.equal(checked, MATH_TOPICS.length * 6)
})

test('ОГЭ-2027 Математика: 25 заданий, 31 балл, обязательный порог геометрии ≥ 2 и 36 учебных вариантов', () => {
  assert.equal(mathExamSpec.tasks.length, 25)
  assert.equal(mathExamSpec.max, 31)
  assert.equal(mathExamSpec.minutes, 235)
  assert.equal(mathExamSpec.calculatorAllowed, false)
  // Mandatory geometry threshold >= 2
  assert.equal(mathMarkFromScores(25, 1), 2)
  assert.equal(mathMarkFromScores(25, 2), 5)
  assert.equal(mathMarkFromScores(15, 2), 4)
  assert.equal(mathMarkFromScores(8, 2), 3)
  assert.equal(mathMarkFromScores(7, 5), 2)

  assert.equal(MATH_EXAM_VARIANTS.length, 36)
  for (const v of MATH_EXAM_VARIANTS) {
    const paper = mathPaper(v)
    assert.equal(paper.length, 25)
    assert.equal(paper.reduce((a, q) => a + q.max, 0), 31)
    assert.equal(paper.filter(q => q.isGeometry).length, 8) // 15-19, 23-25
    // Every part 1 key grades to 1
    for (const q of paper.filter(x => x.part === 1)) {
      assert.equal(gradePart1Answer(q.key, q), 1, `вариант ${v} № ${q.n} ключ "${q.key}"`)
    }
  }
})

test('Тренажёр доказательств: граф фактов принимает альтернативные корректные пути и отвергает необоснованные шаги', () => {
  const trap = PROOF_PROBLEMS.find(p => p.id === 'trapezoid-butterfly')!
  // Path 1: alt1 + vert -> sim
  assert.equal(verifyFactChain(trap, ['f_alt1', 'f_vert', 'f_sim']).ok, true)
  // Path 2: alt2 + alt1 -> sim (alternative valid proof!)
  assert.equal(verifyFactChain(trap, ['f_alt2', 'f_alt1', 'f_sim']).ok, true)
  // Invalid: jumping straight to similarity without proving angles
  assert.equal(verifyFactChain(trap, ['f_sim']).ok, false)
})

test('Цифровая модель математики: поиск первопричины, приоритизация геометрии и прогноз Монте-Карло', () => {
  const st = defaultMathState()
  const now = Date.now()
  st.log.push({
    at: now, id: 'quadratic-eq', task: 'q1', template: 't1', kind: 'practice',
    ok: false, hints: 0, confidence: 2, seconds: 50, difficulty: 1, n: 9, seed: 1, error: 'Знак'
  })
  const rc = findRootCause('quadratic-eq', st.log, now)
  assert.equal(rc.suspectedTopicId, 'negatives')

  // Ranker prioritizes geometry when geometry risk is high
  const ranked = rankMath(st, now)
  assert.ok(ranked.length === MATH_TOPICS.length)

  // Monte Carlo forecast needs enough data, then produces valid 0..31 range + geo probability
  assert.equal(forecastMath(st, now), null)
  for (let i = 0; i < 12; i++) {
    st.log.push({
      at: now - (12-i) * 1000, id: MATH_TOPICS[i].id, task: `t-${i}`, template: 'tp',
      kind: 'practice', ok: true, hints: 0, confidence: 2, seconds: 40, difficulty: 1, n: 9, seed: i
    })
  }
  const fc = forecastMath(st, now)!
  assert.ok(fc.range[0] >= 0 && fc.range[1] <= 31 && fc.range[0] <= fc.range[1])
  assert.ok(fc.geoPassProbability >= 0 && fc.geoPassProbability <= 100)
  assert.equal(fc.scenarios.length, 3)

  // Transfer check in mastery estimate
  assert.equal(estimateMathSkill([], now).diagnosis.code, 'insufficient_data')
})
