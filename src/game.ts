import type { Topic } from './types'
import { calendar, clamp, skills, unresolved, type Entry, type State, type Spec, rank } from './model'
import { ACHIEVEMENTS, COLLECTION_ITEMS, MISSION_META, WORLD_ITEMS, type MissionId } from './gameData'

export type InterfaceMode = 'full' | 'calm' | 'focus'
export type PetMood = 'idle' | 'happy' | 'curious' | 'reading' | 'magnet' | 'stargaze' | 'sleepy' | 'support' | 'wave'

export interface PlacedItem {
  slotId: string
  itemId: string
  flip?: boolean
}

export interface WorldPreset {
  name: string
  theme: string
  placed: PlacedItem[]
}

export interface GameState {
  xp: number
  stardust: number
  processed: string[]
  farmCount: Record<string, number>
  pet: {
    name: string
    body: string
    hat: string
    neck: string
    prop: string
    pets: number
    unlockedParts: string[]
    lastVisitDay: string
  }
  world: {
    theme: string
    placed: PlacedItem[]
    unlockedItems: string[]
    unlockedThemes: string[]
    territories: string[]
    upgraded: Record<string, number>
    presets: WorldPreset[]
  }
  badges: Record<string, number>
  collection: Record<string, number>
  secrets: string[]
  missions: Record<string, { best: number; completedAt: number; attempts: number; answered: boolean }>
  story: { completed: string[]; skipped: boolean; current: string }
  rhythm: { weeklyGoal: number; activeDays: string[] }
  mode: InterfaceMode
  sound: boolean
  records: { soloStreak: number; currentSolo: number; bestExam: number; fastestSolo: number }
  photosTaken: number
}

export type GameEventType =
  | 'lesson_completed'
  | 'independent_solution'
  | 'assisted_solution'
  | 'skill_mastered'
  | 'knowledge_retained'
  | 'misconception_resolved'
  | 'experiment_completed'
  | 'mission_completed'
  | 'exam_completed'
  | 'personal_record'
  | 'secret_found'
  | 'daily_activity'

export interface GameEvent {
  id: string
  type: GameEventType
  topicId?: string
  difficulty?: number
  template?: string
  at?: number
  score?: number
  maxScore?: number
}

export interface RewardToast {
  title: string
  detail: string
  xp?: number
  stardust?: number
  badgeId?: string
}

export function defaultGame(): GameState {
  return {
    xp: 0,
    stardust: 60,
    processed: [],
    farmCount: {},
    pet: {
      name: 'Ори',
      body: 'lavender',
      hat: 'sprout',
      neck: 'scarf',
      prop: 'book',
      pets: 0,
      unlockedParts: ['body:lavender', 'body:cream', 'hat:none', 'hat:sprout', 'neck:none', 'neck:scarf', 'prop:none', 'prop:book'],
      lastVisitDay: ''
    },
    world: {
      theme: 'lavender',
      placed: [
        { slotId: 'center', itemId: 'house' },
        { slotId: 'left_near', itemId: 'tree_pine' },
        { slotId: 'right_near', itemId: 'telescope' },
        { slotId: 'left_far', itemId: 'flower_patch' },
        { slotId: 'right_far', itemId: 'lantern' }
      ],
      unlockedItems: WORLD_ITEMS.filter(i => i.starter).map(i => i.id),
      unlockedThemes: ['lavender'],
      territories: ['meadow'],
      upgraded: { house: 1, telescope: 1, tree_pine: 1, flower_patch: 1, lantern: 1 },
      presets: [
        {
          name: 'Уютная поляна',
          theme: 'lavender',
          placed: [
            { slotId: 'center', itemId: 'house' },
            { slotId: 'left_near', itemId: 'tree_pine' },
            { slotId: 'right_near', itemId: 'telescope' },
            { slotId: 'left_far', itemId: 'flower_patch' },
            { slotId: 'right_far', itemId: 'lantern' }
          ]
        }
      ]
    },
    badges: {},
    collection: {},
    secrets: [],
    missions: {},
    story: { completed: [], skipped: false, current: 'ch1' },
    rhythm: { weeklyGoal: 4, activeDays: [] },
    mode: 'full',
    sound: false,
    records: { soloStreak: 0, currentSolo: 0, bestExam: 0, fastestSolo: 0 },
    photosTaken: 0
  }
}

export function normalizeGame(raw?: Partial<GameState>): GameState {
  const base = defaultGame()
  if (!raw || typeof raw !== 'object') return base
  return {
    ...base,
    ...raw,
    xp: Number.isFinite(raw.xp) ? Math.max(0, raw.xp!) : base.xp,
    stardust: Number.isFinite(raw.stardust) ? Math.max(0, raw.stardust!) : base.stardust,
    processed: Array.isArray(raw.processed) ? raw.processed.slice(-2000) : base.processed,
    farmCount: raw.farmCount && typeof raw.farmCount === 'object' ? { ...raw.farmCount } : {},
    pet: { ...base.pet, ...(raw.pet || {}) },
    world: {
      ...base.world,
      ...(raw.world || {}),
      placed: Array.isArray(raw.world?.placed) ? raw.world!.placed : base.world.placed,
      unlockedItems: Array.isArray(raw.world?.unlockedItems) ? raw.world!.unlockedItems : base.world.unlockedItems,
      unlockedThemes: Array.isArray(raw.world?.unlockedThemes) ? raw.world!.unlockedThemes : base.world.unlockedThemes,
      territories: Array.isArray(raw.world?.territories) ? raw.world!.territories : base.world.territories,
      upgraded: raw.world?.upgraded && typeof raw.world.upgraded === 'object' ? { ...base.world.upgraded, ...raw.world.upgraded } : base.world.upgraded,
      presets: Array.isArray(raw.world?.presets) ? raw.world!.presets : base.world.presets
    },
    badges: raw.badges && typeof raw.badges === 'object' ? { ...raw.badges } : {},
    collection: raw.collection && typeof raw.collection === 'object' ? { ...raw.collection } : {},
    secrets: Array.isArray(raw.secrets) ? [...raw.secrets] : [],
    missions: raw.missions && typeof raw.missions === 'object' ? { ...raw.missions } : {},
    story: { ...base.story, ...(raw.story || {}) },
    rhythm: {
      weeklyGoal: clamp(raw.rhythm?.weeklyGoal || 4, 1, 7),
      activeDays: Array.isArray(raw.rhythm?.activeDays) ? [...new Set(raw.rhythm!.activeDays)].slice(-180) : []
    },
    mode: raw.mode === 'calm' || raw.mode === 'focus' ? raw.mode : 'full',
    sound: Boolean(raw.sound),
    records: { ...base.records, ...(raw.records || {}) },
    photosTaken: Number.isFinite(raw.photosTaken) ? Math.max(0, raw.photosTaken!) : 0
  }
}

export function levelFromXp(xp: number) {
  let lvl = 1
  let need = 100
  let rem = Math.max(0, Math.floor(xp))
  while (rem >= need && lvl < 50) {
    rem -= need
    lvl++
    need = Math.round(100 + (lvl - 1) * 45)
  }
  const titles = [
    'Наблюдательница звёзд',
    'Хранительница компаса',
    'Инженерка маяка',
    'Исследовательница орбиты',
    'Конструкторка ракет',
    'Астрофизик академии'
  ]
  const title = titles[Math.min(titles.length - 1, Math.floor((lvl - 1) / 3))]
  return { level: lvl, current: rem, need, percent: Math.round((rem / need) * 100), title }
}

export function timePeriod(date = new Date()): 'morning' | 'day' | 'evening' | 'night' {
  const h = date.getHours()
  if (h >= 6 && h < 12) return 'morning'
  if (h >= 12 && h < 18) return 'day'
  if (h >= 18 && h < 23) return 'evening'
  return 'night'
}

// Strict anti-farming: repeating the same topic+template on the same day yields diminishing dust.
export function applyGameEvent(prev: GameState, ev: GameEvent): { game: GameState; toast?: RewardToast } {
  if (prev.processed.includes(ev.id)) return { game: prev }
  const at = ev.at ?? Date.now()
  const dayKey = calendar(at)
  const game: GameState = {
    ...prev,
    processed: [...prev.processed.slice(-1999), ev.id],
    farmCount: { ...prev.farmCount },
    rhythm: { ...prev.rhythm, activeDays: [...prev.rhythm.activeDays] }
  }
  let xp = 0
  let stardust = 0
  let title = ''
  let detail = ''
  const diffMult = ev.difficulty === 3 ? 1.5 : ev.difficulty === 2 ? 1.25 : 1

  switch (ev.type) {
    case 'lesson_completed':
      xp = 16; stardust = 12; title = 'Новая глава открыта'; detail = 'Теория разобрана'
      break
    case 'independent_solution': {
      const fk = `${dayKey}:${ev.topicId || 'x'}:${ev.difficulty || 1}`
      const seen = game.farmCount[fk] || 0
      game.farmCount[fk] = seen + 1
      // First 2 fresh tasks in same topic/diff give full reward, then diminish gently so exploring beats grinding
      const factor = seen === 0 ? 1 : seen === 1 ? 0.7 : seen === 2 ? 0.4 : 0.15
      xp = Math.round(24 * diffMult * factor)
      stardust = Math.round(18 * diffMult * factor)
      title = 'Самостоятельное решение'; detail = factor < 0.7 ? 'Новые темы дают больше пыли' : 'Чисто и без подсказок'
      break
    }
    case 'assisted_solution': {
      const fk = `${dayKey}:a:${ev.topicId || 'x'}`
      const seen = game.farmCount[fk] || 0
      game.farmCount[fk] = seen + 1
      const factor = seen < 2 ? 0.8 : 0.25
      xp = Math.round(12 * factor)
      stardust = Math.round(8 * factor)
      title = 'Шаг с поддержкой'; detail = 'Разбор усиливает понимание'
      break
    }
    case 'skill_mastered':
      xp = 55; stardust = 45; title = 'Навык освоен!'; detail = 'Устойчивое понимание подтверждено'
      break
    case 'knowledge_retained':
      xp = 32; stardust = 28; title = 'Память крепка'; detail = 'Успешное повторение спустя время'
      break
    case 'misconception_resolved':
      xp = 35; stardust = 30; title = 'Ошибка побеждена'; detail = 'Теперь это твоя сильная сторона'
      break
    case 'experiment_completed':
      xp = 22; stardust = 18; title = 'Опыт записан'; detail = 'Наблюдение добавлено в журнал'
      break
    case 'mission_completed': {
      const meta = MISSION_META.find(m => m.id === ev.topicId)
      const first = !prev.missions[ev.topicId || '']?.completedAt
      xp = first ? (meta?.rewardXp ?? 45) : 10
      stardust = first ? (meta?.rewardStardust ?? 35) : 8
      title = first ? 'Миссия выполнена!' : 'Повторный полёт'
      detail = meta?.title || 'Физика в действии'
      break
    }
    case 'exam_completed':
      xp = 90 + Math.round((ev.score || 0) * 1.5)
      stardust = 70 + Math.round((ev.score || 0) * 1.2)
      title = 'Пробник завершён'; detail = `Результат сохранён: ${ev.score ?? 0} из ${ev.maxScore ?? 39}`
      break
    case 'personal_record':
      xp = 28; stardust = 25; title = 'Личный рекорд!'; detail = 'Новый лучший результат'
      break
    case 'secret_found':
      xp = 15; stardust = ev.score ?? 25; title = 'Секрет найден!'; detail = 'Добавлено в энциклопедию'
      break
    case 'daily_activity':
      if (!game.rhythm.activeDays.includes(dayKey)) game.rhythm.activeDays.push(dayKey)
      break
  }

  if (xp > 0 || stardust > 0) {
    if (!game.rhythm.activeDays.includes(dayKey)) game.rhythm.activeDays.push(dayKey)
  }
  game.xp += xp
  game.stardust += stardust
  if (title && (xp > 0 || stardust > 0)) {
    return { game, toast: { title, detail, xp, stardust } }
  }
  return { game }
}

export function syncDerived(prev: GameState, topics: Topic[], state: State, now = Date.now()): { game: GameState; newBadges: string[] } {
  let game = prev
  const newBadges: string[] = []
  const newCollection: string[] = []
  const newItems: string[] = []
  const newTerritories = [...prev.world.territories]
  const skillMap = skills(topics, state.log, now)
  const soloLogs = state.log.filter(e => e.kind !== 'fact' && e.ok && !e.hints)
  const masteredIds = new Set(topics.filter(t => skillMap[t.id]?.mastered).map(t => t.id))
  const studiedIds = new Set(state.log.filter(e => e.ok).map(e => e.id))
  const mathLog = state.subjects?.mathematics?.log || []
  const mathSoloLogs = mathLog.filter(e => e.kind !== 'fact' && e.ok && !e.hints)
  const mathProofsOk = (state.subjects?.mathematics?.proofs || []).some(p => p.ok)
  for (const e of mathLog) if (e.ok) studiedIds.add(`math:${e.id}`)
  const transferTopics = topics.filter(t => skillMap[t.id]?.transfer > 0).length
  const missionDone = Object.entries(prev.missions).filter(([, m]) => m.completedAt > 0).map(([k]) => k)

  // Track if a previously failed topic was later solved cleanly without hints
  const failed = new Set<string>()
  let resolvedAny = false
  let delayedRecall = false
  const lastByTopic = new Map<string, Entry>()
  for (const e of state.log) {
    if (e.kind !== 'fact') {
      if (!e.ok) failed.add(e.id)
      else if (!e.hints && failed.has(e.id)) resolvedAny = true
    }
    const prevE = lastByTopic.get(e.id)
    if (prevE && e.ok && !e.hints && e.at - prevE.at >= 2 * 86400000) delayedRecall = true
    lastByTopic.set(e.id, e)
  }

  // Unlock territories organically with progress
  const ensureTerritory = (id: string) => { if (!newTerritories.includes(id)) newTerritories.push(id) }
  if (prev.xp >= 80 || state.log.length >= 5) ensureTerritory('hill')
  if (missionDone.includes('submarine') || studiedIds.has('archimedes') || prev.xp >= 180) ensureTerritory('cove')
  if (missionDone.includes('satellite') || studiedIds.has('orbit') || prev.xp >= 320) ensureTerritory('orbit')

  // Unlock world items tied to topics / missions / XP (free bonus for learning!)
  for (const item of WORLD_ITEMS) {
    if (prev.world.unlockedItems.includes(item.id)) continue
    if (item.unlockTopic && (masteredIds.has(item.unlockTopic) || studiedIds.has(item.unlockTopic))) newItems.push(item.id)
    else if (item.unlockMission && missionDone.includes(item.unlockMission)) newItems.push(item.id)
    else if (item.unlockXp && prev.xp >= item.unlockXp) newItems.push(item.id)
  }

  // Unlock collection cards
  for (const c of COLLECTION_ITEMS) {
    if (prev.collection[c.id]) continue
    if (c.secret) {
      if (c.id === 'c-secret-paper' && prev.secrets.length >= 1) newCollection.push(c.id)
      if (c.id === 'c-secret-cat' && prev.pet.pets >= 3) newCollection.push(c.id)
      if (c.id === 'c-secret-tea' && prev.secrets.length >= 3) newCollection.push(c.id)
      if (c.id === 'c-secret-comet' && prev.photosTaken >= 1) newCollection.push(c.id)
    } else if (c.topicId && studiedIds.has(c.topicId)) newCollection.push(c.id)
    else if (c.missionId && missionDone.includes(c.missionId)) newCollection.push(c.id)
  }

  // Badge checks
  const hasBadge = (id: string) => Boolean(prev.badges[id])
  const grant = (id: string, cond: boolean) => { if (!hasBadge(id) && cond) newBadges.push(id) }
  grant('first_discovery', soloLogs.length >= 1)
  grant('sherlock', resolvedAny)
  grant('engineer', missionDone.includes('circuit'))
  grant('archimedes', missionDone.includes('submarine'))
  grant('still_remember', delayedRecall)
  grant('now_i_get_it', [...failed].some(id => masteredIds.has(id) || (resolvedAny && soloLogs.filter(e => e.id === id).length >= 2)))
  grant('explorer', state.notes.length >= 1)
  grant('rocket_builder', missionDone.includes('lander') || missionDone.includes('satellite'))
  grant('solo_five', soloLogs.length >= 5)
  grant('solo_twenty', soloLogs.length >= 20)
  grant('first_mastery', masteredIds.size >= 1)
  grant('transfer_star', transferTopics >= 3)
  grant('secret_hunter', prev.secrets.length >= 3)
  grant('collector_five', Object.keys(prev.collection).length + newCollection.length >= 5)
  grant('mission_trio', missionDone.length >= 3)
  grant('world_decorator', prev.world.placed.length >= 6 || Object.values(prev.world.upgraded).some(v => v >= 2))
  grant('first_exam', state.exams.length >= 1 || (state.subjects?.mathematics?.exams?.length || 0) >= 1)
  grant('ori_friend', prev.pet.pets >= 1)
  grant('math_pioneer', mathSoloLogs.length >= 1)
  grant('geometry_guardian', mathSoloLogs.filter(e => ['pythagoras', 'angles-lines', 'triangles-basic', 'circles-angles', 'trapezoid', 'areas-basic', 'quadrilaterals', 'similarity'].includes(e.id)).length >= 2)
  grant('proof_architect', mathProofsOk)
  grant('dual_scientist', soloLogs.length >= 1 && mathSoloLogs.length >= 1)

  if (!newBadges.length && !newCollection.length && !newItems.length && newTerritories.length === prev.world.territories.length) {
    return { game, newBadges }
  }

  const badges = { ...prev.badges }
  let bonusDust = 0
  for (const b of newBadges) {
    badges[b] = now
    bonusDust += ACHIEVEMENTS.find(a => a.id === b)?.stardust || 0
  }
  const collection = { ...prev.collection }
  for (const cid of newCollection) collection[cid] = now

  game = {
    ...prev,
    stardust: prev.stardust + bonusDust,
    badges,
    collection,
    world: {
      ...prev.world,
      unlockedItems: [...new Set([...prev.world.unlockedItems, ...newItems])],
      territories: newTerritories
    }
  }
  return { game, newBadges }
}

export function getWeeklyRhythm(game: GameState, state: State, now = Date.now()) {
  const days = new Set<string>(game.rhythm.activeDays)
  for (const [d, sec] of Object.entries(state.activity)) if (sec >= 60) days.add(d)
  for (const e of state.log) days.add(calendar(e.at))
  const today = new Date(now)
  const dow = (today.getDay() + 6) % 7 // Mon = 0 .. Sun = 6
  const week: { date: string; label: string; active: boolean; isToday: boolean }[] = []
  const labels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
  for (let i = 0; i < 7; i++) {
    const dt = new Date(today)
    dt.setDate(today.getDate() - dow + i)
    const key = calendar(dt.getTime())
    week.push({ date: key, label: labels[i], active: days.has(key), isToday: i === dow })
  }
  return { week, done: week.filter(w => w.active).length, goal: game.rhythm.weeklyGoal }
}

export interface CozyQuest {
  id: string
  title: string
  subtitle: string
  href: string
  stardust: number
  done: boolean
  kind: 'learn' | 'review' | 'lab' | 'error' | 'mission' | 'secret'
}

export function computeQuests(game: GameState, topics: Topic[], state: State, spec: Spec, now = Date.now()): CozyQuest[] {
  const todayKey = calendar(now)
  const todayLog = state.log.filter(e => calendar(e.at) === todayKey)
  const plan = rank(topics, state, spec, now)
  const top = plan[0]?.topic
  const due = plan.find(p => p.s.due)
  const open = unresolved(state.log)
  const nextMission = MISSION_META.find(m => !game.missions[m.id]?.completedAt) || MISSION_META[0]

  const quests: CozyQuest[] = []
  if (top) {
    quests.push({
      id: 'q-learn',
      title: `Узнать: ${top.title}`,
      subtitle: 'Короткий шаг по маршруту',
      href: `#lesson/${top.id}`,
      stardust: 18,
      done: todayLog.some(e => e.id === top.id && e.ok),
      kind: 'learn'
    })
  }
  if (open.length) {
    quests.push({
      id: 'q-error',
      title: 'Разобрать старую ошибку',
      subtitle: `Открытых тем: ${open.length}`,
      href: '#errors',
      stardust: 24,
      done: todayLog.some(e => e.kind === 'repair' && e.ok && !e.hints),
      kind: 'error'
    })
  } else if (due) {
    quests.push({
      id: 'q-review',
      title: 'Вспомнить забытый закон',
      subtitle: due.topic.title,
      href: '#review',
      stardust: 20,
      done: todayLog.some(e => e.kind === 'fact' && e.ok),
      kind: 'review'
    })
  } else {
    quests.push({
      id: 'q-lab',
      title: 'Небольшой эксперимент',
      subtitle: 'Поиграй с параметрами в лаборатории',
      href: `#lab/${top?.lab || 'ohm'}`,
      stardust: 18,
      done: state.notes.some(n => calendar(n.at) === todayKey),
      kind: 'lab'
    })
  }
  quests.push({
    id: 'q-mission',
    title: nextMission.title,
    subtitle: 'Физическая мини-игра',
    href: `#mission/${nextMission.id}`,
    stardust: nextMission.rewardStardust,
    done: Boolean(game.missions[nextMission.id]?.completedAt && calendar(game.missions[nextMission.id].completedAt) === todayKey),
    kind: 'mission'
  })
  return quests
}

export function computeMathQuests(
  topTopic: { id: string; title: string; isGeometry?: boolean } | undefined,
  dueCount: number,
  openErrorsCount: number,
  todayLog: Array<{ id: string; ok: boolean; kind: string; hints: number }>,
  todayFluencyCount: number,
  todayProofsCount: number
): CozyQuest[] {
  const quests: CozyQuest[] = []
  if (topTopic) {
    quests.push({
      id: 'mq-learn',
      title: `Разобрать: ${topTopic.title}`,
      subtitle: topTopic.isGeometry ? 'Важно для порога по геометрии' : 'Короткий шаг по маршруту',
      href: `#lesson/${topTopic.id}`,
      stardust: 18,
      done: todayLog.some(e => e.id === topTopic.id && e.ok),
      kind: 'learn'
    })
  }
  if (openErrorsCount > 0) {
    quests.push({
      id: 'mq-error',
      title: 'Закрыть ошибку по математике',
      subtitle: `Открытых тем: ${openErrorsCount}`,
      href: '#errors',
      stardust: 24,
      done: todayLog.some(e => e.kind === 'repair' && e.ok && !e.hints),
      kind: 'error'
    })
  } else if (dueCount > 0) {
    quests.push({
      id: 'mq-review',
      title: 'Освежить правила и формулы',
      subtitle: `Ждут повторения: ${dueCount}`,
      href: '#review',
      stardust: 20,
      done: todayLog.some(e => e.kind === 'fact' && e.ok),
      kind: 'review'
    })
  } else {
    quests.push({
      id: 'mq-fluency',
      title: '5 примеров устного счёта',
      subtitle: 'Без калькулятора — как на ОГЭ',
      href: '#fluency',
      stardust: 16,
      done: todayFluencyCount > 0,
      kind: 'lab'
    })
  }
  quests.push({
    id: 'mq-proof',
    title: 'Короткое доказательство',
    subtitle: 'Пошаговая тренировка к № 24',
    href: '#proofs',
    stardust: 28,
    done: todayProofsCount > 0,
    kind: 'mission'
  })
  return quests
}

export function petMoodFromContext(game: GameState, state: State, now = Date.now()): PetMood {
  const period = timePeriod(new Date(now))
  const last = state.log.at(-1)
  if (last && now - last.at < 10 * 60 * 1000) {
    if (!last.ok) return 'support'
    if (last.ok && !last.hints) return 'happy'
    return 'curious'
  }
  if (period === 'night') return 'sleepy'
  if (period === 'evening') return 'stargaze'
  if (game.pet.prop === 'book') return 'reading'
  if (game.pet.prop === 'magnet') return 'magnet'
  return 'wave'
}

export function buyPart(game: GameState, slot: 'body' | 'hat' | 'neck' | 'prop', partId: string, cost: number): GameState {
  const key = `${slot}:${partId}`
  if (game.pet.unlockedParts.includes(key)) {
    return { ...game, pet: { ...game.pet, [slot]: partId } }
  }
  if (game.stardust < cost) return game
  return {
    ...game,
    stardust: game.stardust - cost,
    pet: { ...game.pet, [slot]: partId, unlockedParts: [...game.pet.unlockedParts, key] }
  }
}

export function buyItem(game: GameState, itemId: string, cost: number): GameState {
  if (game.world.unlockedItems.includes(itemId) || game.stardust < cost) return game
  return {
    ...game,
    stardust: game.stardust - cost,
    world: {
      ...game.world,
      unlockedItems: [...game.world.unlockedItems, itemId],
      upgraded: { ...game.world.upgraded, [itemId]: 1 }
    }
  }
}

export function upgradeItem(game: GameState, itemId: string): GameState {
  const def = WORLD_ITEMS.find(i => i.id === itemId)
  if (!def || !game.world.unlockedItems.includes(itemId)) return game
  const cur = game.world.upgraded[itemId] || 1
  if (cur >= def.maxLevel) return game
  const cost = 30 * cur
  if (game.stardust < cost) return game
  return {
    ...game,
    stardust: game.stardust - cost,
    world: { ...game.world, upgraded: { ...game.world.upgraded, [itemId]: cur + 1 } }
  }
}

export function buyTheme(game: GameState, themeId: string, cost: number): GameState {
  if (game.world.unlockedThemes.includes(themeId)) {
    return { ...game, world: { ...game.world, theme: themeId } }
  }
  if (game.stardust < cost) return game
  return {
    ...game,
    stardust: game.stardust - cost,
    world: { ...game.world, theme: themeId, unlockedThemes: [...game.world.unlockedThemes, themeId] }
  }
}

export function missionIdValid(id?: string): id is MissionId {
  return MISSION_META.some(m => m.id === id)
}
