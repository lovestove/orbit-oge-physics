import type { SubjectId, PlanMode } from './subjects'
import { clamp, day } from '../model'

export interface SubjectReadinessInput {
  id: SubjectId
  name: string
  examDate: string
  targetGoal: number
  masteredCount: number
  totalTopics: number
  dueCount: number
  openErrors: number
  recentMinutes7d: number
  topTopicId: string
  topTopicTitle: string
  topReason: string
  /** Для математики: не пройден обязательный порог геометрии >= 2 */
  criticalGeometryGap?: boolean
  /** Есть межпредметный пробел, требующий внимания */
  crossSubjectUrgency?: number
}

export interface DailyPlanBlock {
  id: string
  subject: SubjectId | 'both'
  kind: 'review' | 'study' | 'geometry' | 'cross_transfer' | 'practice'
  title: string
  subtitle: string
  minutes: number
  topicId?: string
  href: string
}

export interface UnifiedDailyPlan {
  mode: PlanMode
  totalMinutes: number
  physicsMinutes: number
  mathMinutes: number
  summary: string
  explanation: string
  blocks: DailyPlanBlock[]
  primarySubject: SubjectId
}

function daysUntil(dateStr: string, now: number): number {
  if (!dateStr) return 150
  const ms = +new Date(dateStr + 'T12:00') - now
  return Number.isFinite(ms) ? Math.max(1, Math.ceil(ms / day)) : 150
}

/**
 * Единый интеллектуальный планировщик ORBIT.
 * Распределяет время между физикой и математикой не механически 50/50,
 * а исходя из дат экзаменов, готовности, забывания, ошибок, геометрии, недавней нагрузки и цены переключения.
 */
export function buildUnifiedPlan(
  availableMinutes: number,
  mode: PlanMode,
  physics: SubjectReadinessInput,
  math: SubjectReadinessInput,
  now = Date.now(),
  crossGap?: { mathTopicId: string; mathLabel: string; physicsTopicId: string }
): UnifiedDailyPlan {
  const total = Math.max(1, Math.min(600, Math.round(availableMinutes || 25)))

  if (mode === 'physics') {
    return {
      mode,
      totalMinutes: total,
      physicsMinutes: total,
      mathMinutes: 0,
      summary: `Фокус на физике · ${total} мин`,
      explanation: 'Выбран режим «Только физика» — всё время дня направлено на твой главный шаг по физике.',
      primarySubject: 'physics',
      blocks: [
        ...(physics.dueCount > 0 && total >= 15
          ? [{
              id: 'ph-rev', subject: 'physics' as const, kind: 'review' as const,
              title: 'Повторение формул физики', subtitle: `Ждут повторения: ${physics.dueCount}`,
              minutes: Math.min(5, Math.floor(total * 0.25)), href: '#review'
            }]
          : []),
        {
          id: 'ph-main', subject: 'physics', kind: 'study',
          title: physics.topTopicTitle, subtitle: physics.topReason,
          minutes: physics.dueCount > 0 && total >= 15 ? total - Math.min(5, Math.floor(total * 0.25)) : total,
          topicId: physics.topTopicId, href: `#lesson/${physics.topTopicId}`
        }
      ]
    }
  }

  if (mode === 'mathematics') {
    const revMin = math.dueCount > 0 && total >= 15 ? Math.min(5, Math.floor(total * 0.25)) : 0
    return {
      mode,
      totalMinutes: total,
      physicsMinutes: 0,
      mathMinutes: total,
      summary: `Фокус на математике · ${total} мин`,
      explanation: 'Выбран режим «Только математика» — углублённая тренировка без переключения контекста.',
      primarySubject: 'mathematics',
      blocks: [
        ...(revMin > 0
          ? [{
              id: 'm-rev', subject: 'mathematics' as const, kind: 'review' as const,
              title: 'Быстрое повторение правил', subtitle: `На очереди: ${math.dueCount}`,
              minutes: revMin, href: '#review'
            }]
          : []),
        {
          id: 'm-main', subject: 'mathematics', kind: math.criticalGeometryGap ? 'geometry' : 'study',
          title: math.topTopicTitle, subtitle: math.topReason,
          minutes: total - revMin,
          topicId: math.topTopicId, href: `#lesson/${math.topTopicId}`
        }
      ]
    }
  }

  if (mode === 'review') {
    if (total < 10) {
      const s = math.dueCount + math.openErrors > physics.dueCount + physics.openErrors ? math : physics
      return { mode, totalMinutes: total, physicsMinutes: s.id === 'physics' ? total : 0,
        mathMinutes: s.id === 'mathematics' ? total : 0, primarySubject: s.id,
        summary: `Короткое повторение · ${total} мин`, explanation: 'В коротком окне повторим один предмет без переключений.',
        blocks: [{ id: 'short-review', subject: s.id, kind: 'review', title: s.name + ': повторение', subtitle: 'Один короткий шаг', minutes: total, href: '#review' }] }
    }
    const pShare = Math.round(total * ((physics.dueCount + 1) / (physics.dueCount + math.dueCount + 2)))
    const pMin = clamp(pShare, 5, Math.max(5, total - 5))
    const mMin = Math.max(5, total - pMin)
    return {
      mode,
      totalMinutes: pMin + mMin,
      physicsMinutes: pMin,
      mathMinutes: mMin,
      summary: `Повторение обоих предметов · ${pMin + mMin} мин`,
      explanation: 'Освежаем формулы, теоремы и закрываем старые ошибки по физике и математике.',
      primarySubject: math.dueCount > physics.dueCount ? 'mathematics' : 'physics',
      blocks: [
        {
          id: 'rev-ph', subject: 'physics', kind: 'review',
          title: 'Физика: повторение и ошибки', subtitle: `Повторить: ${physics.dueCount} · Ошибки: ${physics.openErrors}`,
          minutes: pMin, href: '#review'
        },
        {
          id: 'rev-m', subject: 'mathematics', kind: 'review',
          title: 'Математика: правила и задачи', subtitle: `Повторить: ${math.dueCount} · Ошибки: ${math.openErrors}`,
          minutes: mMin, href: '#review'
        }
      ]
    }
  }

  // Compute urgency weights for 'auto' and 'free'
  const scoreSubject = (s: SubjectReadinessInput) => {
    const days = daysUntil(s.examDate, now)
    const timePressure = 1 + (1 - clamp(days / 180)) * 0.9
    const readiness = s.totalTopics ? s.masteredCount / s.totalTopics : 0
    const goalFactor = s.targetGoal === 5 ? 1.25 : s.targetGoal === 4 ? 1.05 : 0.9
    const gapPressure = (1 - readiness) * goalFactor
    const dueBonus = Math.min(0.6, s.dueCount * 0.08) + Math.min(0.6, s.openErrors * 0.12)
    const loadBalance = 1 / (1 + s.recentMinutes7d / 120) // favors under-practiced subject
    const geoBonus = s.criticalGeometryGap ? 0.45 : 0
    const crossBonus = s.crossSubjectUrgency || 0
    return Math.max(0.2, (gapPressure + dueBonus + geoBonus + crossBonus) * timePressure * (0.7 + 0.3 * loadBalance))
  }

  const pUrgency = scoreSubject(physics)
  const mUrgency = scoreSubject(math)

  // Context switching cost: if total < 12 min, do NOT split into two tiny 5-min pieces!
  if (total < 12) {
    const winner: SubjectId = mUrgency > pUrgency ? 'mathematics' : 'physics'
    const s = winner === 'mathematics' ? math : physics
    return {
      mode,
      totalMinutes: total,
      physicsMinutes: winner === 'physics' ? total : 0,
      mathMinutes: winner === 'mathematics' ? total : 0,
      summary: `Короткая сессия · ${s.name} (${total} мин)`,
      explanation: `При бюджете ${total} мин лучше не тратить силы на переключение предметов — сегодня приоритет у «${s.name}».`,
      primarySubject: winner,
      blocks: [
        {
          id: 'short-main', subject: winner, kind: 'study',
          title: s.topTopicTitle, subtitle: s.topReason,
          minutes: total, topicId: s.topTopicId, href: `#lesson/${s.topTopicId}`
        }
      ]
    }
  }

  const rawRatio = pUrgency / (pUrgency + mUrgency)
  // Keep both subjects meaningful (>= 25% each when both included), rounded to 5 min where possible
  const clampedRatio = clamp(rawRatio, 0.28, 0.72)
  const physicsMin = Math.min(total - 5, Math.max(5, Math.round((total * clampedRatio) / 5) * 5))
  const mathMin = Math.max(5, total - physicsMin)

  const blocks: DailyPlanBlock[] = []

  // Optional 5-min warmup review if total >= 30 and due items exist
  let remP = physicsMin
  let remM = mathMin
  if (total >= 30 && (physics.dueCount > 0 || math.dueCount > 0)) {
    const revSubj: SubjectId = math.dueCount >= physics.dueCount ? 'mathematics' : 'physics'
    blocks.push({
      id: 'warmup-review',
      subject: revSubj,
      kind: 'review',
      title: revSubj === 'mathematics' ? 'Разминка: формулы и счёт' : 'Разминка: формулы физики',
      subtitle: '5 минут интервального повторения',
      minutes: 5,
      href: '#review'
    })
    if (revSubj === 'mathematics' && remM > 5) remM -= 5
    else if (revSubj === 'physics' && remP > 5) remP -= 5
  }

  // If cross-subject gap exists, schedule math repair BEFORE physics transfer!
  if (crossGap) {
    blocks.push({
      id: 'cross-math',
      subject: 'mathematics',
      kind: 'study',
      title: `Математика: ${crossGap.mathLabel}`,
      subtitle: 'Закрываем межпредметный пробел для физики',
      minutes: remM,
      topicId: crossGap.mathTopicId,
      href: `#lesson/${crossGap.mathTopicId}`
    })
    blocks.push({
      id: 'cross-phys',
      subject: 'physics',
      kind: 'cross_transfer',
      title: physics.topTopicTitle,
      subtitle: 'Перенос навыка на физическую задачу',
      minutes: remP,
      topicId: crossGap.physicsTopicId,
      href: `#lesson/${crossGap.physicsTopicId}`
    })
  } else {
    const firstMath = mUrgency > pUrgency
    const mathBlock: DailyPlanBlock = {
      id: 'plan-math',
      subject: 'mathematics',
      kind: math.criticalGeometryGap ? 'geometry' : 'study',
      title: math.topTopicTitle,
      subtitle: math.topReason,
      minutes: remM,
      topicId: math.topTopicId,
      href: `#lesson/${math.topTopicId}`
    }
    const physBlock: DailyPlanBlock = {
      id: 'plan-phys',
      subject: 'physics',
      kind: 'study',
      title: physics.topTopicTitle,
      subtitle: physics.topReason,
      minutes: remP,
      topicId: physics.topTopicId,
      href: `#lesson/${physics.topTopicId}`
    }
    blocks.push(...(firstMath ? [mathBlock, physBlock] : [physBlock, mathBlock]))
  }

  const reasons: string[] = []
  if (crossGap) reasons.push(`обнаружена межпредметная связь (${crossGap.mathLabel})`)
  if (math.criticalGeometryGap) reasons.push('нужно укрепить обязательный порог геометрии (≥ 2 балла)')
  if (physics.dueCount + math.dueCount > 0) reasons.push(`есть темы к повторению (${physics.dueCount + math.dueCount})`)
  if (physics.openErrors + math.openErrors > 0) reasons.push(`открытых ошибок: ${physics.openErrors + math.openErrors}`)
  if (!reasons.length) reasons.push('учтены цели ОГЭ, прогресс по темам и недавняя нагрузка')

  return {
    mode,
    totalMinutes: blocks.reduce((acc, b) => acc + b.minutes, 0),
    physicsMinutes: physicsMin,
    mathMinutes: mathMin,
    summary: `Физика ${physicsMin} мин · Математика ${mathMin} мин`,
    explanation: `План составлен адаптивно: ${reasons.join('; ')}.`,
    blocks,
    primarySubject: mUrgency > pUrgency ? 'mathematics' : 'physics'
  }
}
