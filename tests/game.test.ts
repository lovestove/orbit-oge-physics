import test from 'node:test'
import assert from 'node:assert/strict'
import { topics } from '../src/course'
import { REGIONS, WORLD_ITEMS, STORY_CHAPTERS, MISSION_META, COLLECTION_ITEMS, ACHIEVEMENTS } from '../src/gameData'
import { applyGameEvent, buyItem, buyPart, buyTheme, defaultGame, getWeeklyRhythm, levelFromXp, normalizeGame, syncDerived, upgradeItem } from '../src/game'
import { empty, estimate, rank } from '../src/model'
import { examSpec } from '../src/examSpec'

test('Все 80 тем покрыты 10 регионами без дублей и пропусков', () => {
  assert.equal(REGIONS.length, 10)
  assert.equal(STORY_CHAPTERS.length, 10)
  assert.equal(MISSION_META.length, 7)
  const seen = new Set<string>()
  for (const r of REGIONS) {
    for (const id of r.topicIds) {
      assert.ok(!seen.has(id), `дубль темы ${id}`)
      seen.add(id)
    }
  }
  const missing = topics.map(t => t.id).filter(id => !seen.has(id))
  assert.deepEqual(missing, [], `не распределены темы: ${missing.join(', ')}`)
  assert.ok(WORLD_ITEMS.length >= 20)
  assert.ok(COLLECTION_ITEMS.length >= 20)
  assert.ok(ACHIEVEMENTS.length >= 15)
})

test('Идемпотентность событий и защита от повторного начисления', () => {
  const g0 = defaultGame()
  const ev = { id: 'sol:1', type: 'independent_solution' as const, topicId: 'ohm', difficulty: 2, at: 1700000000000 }
  const r1 = applyGameEvent(g0, ev)
  const r2 = applyGameEvent(r1.game, ev)
  assert.ok(r1.game.xp > g0.xp)
  assert.ok(r1.game.stardust > g0.stardust)
  assert.equal(r2.game.xp, r1.game.xp)
  assert.equal(r2.game.stardust, r1.game.stardust)
  assert.equal(r2.toast, undefined)
})

test('Антифарм: повтор однотипных простых задач даёт меньше пыли, чем новые и освоение', () => {
  let g = defaultGame()
  const rewards: number[] = []
  for (let i = 0; i < 4; i++) {
    const before = g.stardust
    g = applyGameEvent(g, { id: `farm:${i}`, type: 'independent_solution', topicId: 'speed', difficulty: 1, at: 1700000000000 + i * 1000 }).game
    rewards.push(g.stardust - before)
  }
  assert.ok(rewards[0] > rewards[2] && rewards[2] > rewards[3], `ожидалось убывание: ${rewards.join(', ')}`)
  const beforeMaster = g.stardust
  g = applyGameEvent(g, { id: 'master:speed', type: 'skill_mastered', topicId: 'speed', at: 1700000005000 }).game
  assert.ok(g.stardust - beforeMaster > rewards[0], 'освоение навыка должно цениться выше одиночной простой задачи')
})

test('Игровая экономика не искажает математическую модель знаний', () => {
  const base = empty()
  const rich = { ...empty(), game: { ...defaultGame(), xp: 9999, stardust: 9999 } }
  const p1 = rank(topics, base, examSpec, 1700000000000)
  const p2 = rank(topics, rich, examSpec, 1700000000000)
  assert.deepEqual(p1.slice(0, 5).map(x => x.topic.id), p2.slice(0, 5).map(x => x.topic.id))
  assert.equal(estimate([], 1700000000000).mastered, false)
})

test('Магазин, улучшения, темы, части Ори и совместимость старых сохранений', () => {
  const legacy = normalizeGame(undefined)
  assert.equal(legacy.pet.name, 'Ори')
  assert.equal(legacy.mode, 'full')
  const broke = { ...legacy, stardust: 5 }
  assert.equal(buyItem(broke, 'observatory', 85).world.unlockedItems.includes('observatory'), false)
  const funded = { ...legacy, stardust: 200 }
  const bought = buyItem(funded, 'bench', 30)
  assert.equal(bought.stardust, 170)
  assert.ok(bought.world.unlockedItems.includes('bench'))
  assert.equal(buyItem(bought, 'bench', 30).stardust, 170) // no double-charge
  const up = upgradeItem(bought, 'bench')
  assert.equal(up.world.upgraded.bench, 2)
  const themed = buyTheme(up, 'peach', 50)
  assert.equal(themed.world.theme, 'peach')
  const parted = buyPart(themed, 'hat', 'beret', 30)
  assert.equal(parted.pet.hat, 'beret')
  assert.ok(levelFromXp(500).level >= 3)
})

test('Производные достижения и гибкий ритм без штрафа за пропуски', () => {
  let g = defaultGame()
  g = { ...g, pet: { ...g.pet, pets: 3 }, photosTaken: 1, secrets: ['s1', 's2', 's3'] }
  const state = empty()
  state.log = [
    { at: 1700000000000, id: 'ohm', task: 'ohm-1', template: 't1', kind: 'practice', ok: false, hints: 0, confidence: 2, seconds: 20, difficulty: 1, n: 1, seed: 1, error: 'Формула' },
    { at: 1700000060000, id: 'ohm', task: 'ohm-2', template: 't2', kind: 'repair', ok: true, hints: 0, confidence: 3, seconds: 25, difficulty: 1, n: 1, seed: 2 }
  ]
  const res = syncDerived(g, topics, state, 1700000100000)
  assert.ok(res.newBadges.includes('first_discovery'))
  assert.ok(res.newBadges.includes('sherlock'))
  assert.ok(res.newBadges.includes('secret_hunter'))
  assert.ok(res.newBadges.includes('ori_friend'))
  assert.ok(res.game.collection['c-secret-cat'])
  assert.ok(res.game.collection['c-secret-comet'])
  assert.ok(res.game.collection['c-secret-tea'])
  const rhythm = getWeeklyRhythm(res.game, state, 1700000100000)
  assert.equal(rhythm.week.length, 7)
  assert.equal(rhythm.goal, 4)
})
