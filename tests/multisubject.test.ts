import test from 'node:test'
import assert from 'node:assert/strict'
import { empty, type Entry } from '../src/model'
import { migrateState, pack, unpack, defaultMathState } from '../src/store'
import { defaultGame, syncDerived } from '../src/game'
import { topics } from '../src/course'
import { detectCrossSubjectGaps } from '../src/core/crossSubject'
import { buildUnifiedPlan } from '../src/core/planner'
import { mathSkills } from '../src/subjects/mathematics/model'
import { CROSS_SUBJECT_PROJECTS, WORLD_ITEMS } from '../src/gameData'

test('Безопасная миграция v1 -> v2 сохраняет весь прогресс по физике и добавляет независимую математику', () => {
  const legacyV1 = empty()
  legacyV1.setup = true
  legacyV1.profile = { goal: 5, date: '2027-06-05', available: 40, duration: 20, level: 2 }
  legacyV1.log = [
    { at: 1700000000000, id: 'ohm', task: 'ohm-1', template: 't1', kind: 'practice', ok: true, hints: 0, confidence: 3, seconds: 35, difficulty: 1, n: 9, seed: 10 }
  ]
  legacyV1.exams = [{ at: 1700000500000, scores: Array(22).fill(1), total: 22, seconds: 5400 }]
  legacyV1.notes = [{ at: 1700000600000, id: 'ohm', text: 'I пропорционален U' }]
  legacyV1.game = { ...defaultGame(), xp: 240, stardust: 180 }

  // Pack as legacy v1 and unpack
  const unpacked = unpack(pack(legacyV1))
  const { state: migrated, migrated: didMigrate } = migrateState(unpacked)
  assert.equal(didMigrate, true)
  assert.equal(migrated.schemaVersion, 2)
  // Physics data 100% preserved
  assert.deepEqual(migrated.log, legacyV1.log)
  assert.deepEqual(migrated.exams, legacyV1.exams)
  assert.deepEqual(migrated.notes, legacyV1.notes)
  assert.equal(migrated.game?.xp, 240)
  assert.equal(migrated.game?.stardust, 180)
  // Independent math module initialized empty
  assert.ok(migrated.subjects?.mathematics)
  assert.equal(migrated.subjects!.mathematics!.log.length, 0)
  assert.equal(migrated.subjects!.mathematics!.exams.length, 0)
})

test('Межпредметный граф знаний: ошибка алгебры в физике выявляет пробел в математике и не завышает физику', () => {
  const now = Date.now()
  const physicsLog: Entry[] = [
    { at: now - 10000, id: 'ohm', task: 'ohm-1', template: 't1', kind: 'practice', ok: false, hints: 0, confidence: 2, seconds: 60, difficulty: 1, n: 9, seed: 1, error: 'Алгебра' }
  ]
  const mathLog = defaultMathState().log
  const gaps = detectCrossSubjectGaps(physicsLog, mathLog, mathSkills(mathLog, now))
  assert.ok(gaps.length > 0)
  assert.ok(gaps.some(g => g.link.mathTopicId === 'proportions' || g.link.mathTopicId === 'algebra-transform'))

  // After practicing math, gap still prompts return to Physics until Physics transfer is verified!
  const drilledMathLog = [
    { at: now, id: gaps[0].link.mathTopicId, task: 'm1', template: 'tm', kind: 'cross_repair' as const, ok: true, hints: 0, confidence: 3, seconds: 30, difficulty: 1, n: 12, seed: 2 }
  ]
  const afterDrill = detectCrossSubjectGaps(physicsLog, drilledMathLog, mathSkills(drilledMathLog, now))
  assert.ok(afterDrill.some(g => g.message.includes('перенос')))

  // Once solved cleanly in Physics AFTER failure, the gap clears
  const physicsResolved: Entry[] = [
    ...physicsLog,
    { at: now + 5000, id: 'ohm', task: 'ohm-2', template: 't2', kind: 'practice', ok: true, hints: 0, confidence: 3, seconds: 40, difficulty: 1, n: 9, seed: 3 }
  ]
  const cleared = detectCrossSubjectGaps(physicsResolved, drilledMathLog, mathSkills(drilledMathLog, now + 5000))
  assert.equal(cleared.length, 0)
})

test('Единый интеллектуальный планировщик: адаптивное распределение времени, 5 режимов и защита от дробления <12 мин', () => {
  const basePh = {
    id: 'physics' as const, name: 'Физика', examDate: '2027-06-05', targetGoal: 5,
    masteredCount: 40, totalTopics: 80, dueCount: 1, openErrors: 0, recentMinutes7d: 90,
    topTopicId: 'ohm', topTopicTitle: 'Закон Ома', topReason: 'Тренировка'
  }
  const baseMath = {
    id: 'mathematics' as const, name: 'Математика', examDate: '2027-05-28', targetGoal: 5,
    masteredCount: 5, totalTopics: 53, dueCount: 4, openErrors: 3, recentMinutes7d: 10,
    topTopicId: 'pythagoras', topTopicTitle: 'Теорема Пифагора', topReason: 'Геометрия',
    criticalGeometryGap: true
  }

  // Auto plan with 40 min allocates MORE time to higher-urgency Mathematics (not naive 50/50)
  const autoPlan = buildUnifiedPlan(40, 'auto', basePh, baseMath)
  assert.ok(autoPlan.mathMinutes > autoPlan.physicsMinutes, `ожидался приоритет математики: math=${autoPlan.mathMinutes}, phys=${autoPlan.physicsMinutes}`)
  assert.equal(autoPlan.physicsMinutes + autoPlan.mathMinutes, 40)

  // Short budget (<12 min) avoids context-switching overhead
  const shortPlan = buildUnifiedPlan(10, 'auto', basePh, baseMath)
  assert.equal(shortPlan.blocks.length, 1)

  // Single-subject modes respect user choice
  assert.equal(buildUnifiedPlan(25, 'physics', basePh, baseMath).mathMinutes, 0)
  assert.equal(buildUnifiedPlan(25, 'mathematics', basePh, baseMath).physicsMinutes, 0)
  assert.equal(buildUnifiedPlan(20, 'review', basePh, baseMath).blocks.length, 2)
})

test('Единая геймификация: математические награды, межпредметные проекты и значок двух миров', () => {
  assert.ok(WORLD_ITEMS.some(i => i.id === 'math_geo_dome'))
  assert.ok(WORLD_ITEMS.some(i => i.id === 'math_arch_bridge'))
  assert.equal(CROSS_SUBJECT_PROJECTS.length, 5)

  const state = migrateState(empty()).state
  state.log = [
    { at: 1700000000000, id: 'ohm', task: 'p1', template: 'tp', kind: 'practice', ok: true, hints: 0, confidence: 3, seconds: 30, difficulty: 1, n: 9, seed: 1 }
  ]
  state.subjects!.mathematics!.log = [
    { at: 1700000005000, id: 'pythagoras', task: 'm1', template: 'tm', kind: 'practice', ok: true, hints: 0, confidence: 3, seconds: 30, difficulty: 1, n: 15, seed: 2 }
  ]
  const res = syncDerived(defaultGame(), topics, state, 1700000010000)
  assert.ok(res.newBadges.includes('math_pioneer'))
  assert.ok(res.newBadges.includes('dual_scientist'))
  assert.ok(res.game.world.unlockedItems.includes('math_geo_dome'))
  assert.ok(res.game.collection['c-math-pythagoras'])
})

test('Валидация копии отклоняет повреждённые записи математики', () => {
  const s = migrateState(empty()).state
  ;(s.subjects!.mathematics!.log as unknown[]).push({ id: 'x', at: NaN, ok: true, hints: 0, seconds: 1 })
  assert.throws(() => unpack(pack(s)), /Журнал математики повреждён/)

  const s2 = migrateState(empty()).state
  ;(s2.subjects!.mathematics!.exams as unknown[]).push({ at: 1, scores: [1, 2], total: 3 })
  assert.throws(() => unpack(pack(s2)), /Результаты пробников математики повреждены/)
})
