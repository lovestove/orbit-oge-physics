import type { Entry } from '../model'
import type { MathEntry } from '../subjects/mathematics/types'

export interface CrossSubjectLink {
  id: string
  mathTopicId: string
  mathLabel: string
  physicsTopicIds: string[]
  physicsLabel: string
  physicsErrors: string[]
  explanation: string
  transferTip: string
}

export const CROSS_SUBJECT_LINKS: CrossSubjectLink[] = [
  {
    id: 'proportions-ohm',
    mathTopicId: 'proportions',
    mathLabel: 'Пропорции и отношения',
    physicsTopicIds: ['ohm', 'wire', 'series', 'parallel', 'density', 'press'],
    physicsLabel: 'Закон Ома, плотность, гидравлический пресс',
    physicsErrors: ['Алгебра', 'Вычисления', 'Формула'],
    explanation: 'Закон Ома I = U/R и пропорция F₁/S₁ = F₂/S₂ опираются на прямую и обратную пропорциональность.',
    transferTip: 'После тренировки пропорций обязательно вернись к физической задаче и проверь перенос на единицах СИ.'
  },
  {
    id: 'algebra-transform-formulas',
    mathTopicId: 'algebra-transform',
    mathLabel: 'Преобразование алгебраических выражений',
    physicsTopicIds: ['algebra', 'ohm', 'newton', 'work', 'power', 'heat', 'balance'],
    physicsLabel: 'Выражение физических величин из формул',
    physicsErrors: ['Алгебра', 'Формула'],
    explanation: 'Умение без ошибок выразить R из I = U/R или v из E = mv²/2 — это чистая алгебра преобразований.',
    transferTip: 'Сначала выражай искомую букву в общем виде, и только потом подставляй числа.'
  },
  {
    id: 'linear-eq-uniform',
    mathTopicId: 'linear-eq',
    mathLabel: 'Линейные уравнения',
    physicsTopicIds: ['uniform', 'speed', 'motion', 'lever', 'equilibrium'],
    physicsLabel: 'Равномерное движение, правило моментов',
    physicsErrors: ['Алгебра', 'Вычисления'],
    explanation: 'Уравнение пути s = vt и равновесие рычага F₁l₁ = F₂l₂ сводятся к линейным уравнениям.',
    transferTip: 'После решения уравнения проверь физический смысл корня (время и масса не отрицательны).'
  },
  {
    id: 'quadratic-accel',
    mathTopicId: 'quadratic-eq',
    mathLabel: 'Квадратные уравнения и функции',
    physicsTopicIds: ['accel', 'fall', 'energy', 'joule'],
    physicsLabel: 'Равноускоренное движение, кинетическая энергия',
    physicsErrors: ['Алгебра', 'Вычисления'],
    explanation: 'Формула перемещения s = v₀t + at²/2 и энергия mv²/2 — квадратичные зависимости.',
    transferTip: 'В физике из двух корней квадратного уравнения выбирают тот, который соответствует условию (например, t > 0).'
  },
  {
    id: 'areas-pressure',
    mathTopicId: 'areas-basic',
    mathLabel: 'Площади фигур',
    physicsTopicIds: ['pressure', 'press', 'archimedes', 'wire'],
    physicsLabel: 'Давление, сила Архимеда, сопротивление провода',
    physicsErrors: ['Вычисления', 'Единицы'],
    explanation: 'Давление p = F/S требует точного расчёта площади опоры и перевода см² в м².',
    transferTip: 'Помни: 1 м² = 10 000 см², а не 100 см²!'
  },
  {
    id: 'systems-complex-physics',
    mathTopicId: 'systems-eq',
    mathLabel: 'Системы уравнений',
    physicsTopicIds: ['balance', 'conservation', 'crash', 'parallel', 'series'],
    physicsLabel: 'Тепловой баланс, сохранение импульса, сложные цепи',
    physicsErrors: ['Алгебра', 'Выбор закона'],
    explanation: 'Комбинированные задачи ОГЭ по физике (№ 20–22) требуют совместного решения двух законов как системы уравнений.',
    transferTip: 'Выпиши оба закона физики, посчитай неизвестные и реши систему методом подстановки.'
  },
  {
    id: 'graphs-motion',
    mathTopicId: 'linear-fn',
    mathLabel: 'Графики функций и наклон прямой',
    physicsTopicIds: ['graph', 'motion', 'uniform', 'accel', 'heat', 'ohm'],
    physicsLabel: 'Графики движения, нагрева и ВАХ',
    physicsErrors: ['График'],
    explanation: 'Скорость на графике x(t) и сопротивление на графике U(I) — это угловой коэффициент прямой k = Δy/Δx.',
    transferTip: 'Всегда подписывай оси и вычисляй наклон по двум чётким узлам сетки.'
  },
  {
    id: 'powers-std-units',
    mathTopicId: 'powers-props',
    mathLabel: 'Степени и стандартный вид числа',
    physicsTopicIds: ['units', 'charge', 'field', 'radiation', 'molecules'],
    physicsLabel: 'Перевод единиц СИ, микрокулоны, стандартный вид',
    physicsErrors: ['Единицы', 'Вычисления'],
    explanation: 'Приставки мк (10⁻⁶), м (10⁻³), к (10³), М (10⁶) требуют уверенного владения свойствами степеней.',
    transferTip: 'Считай отдельно мантиссы и отдельно показатели степени десятки.'
  },
  {
    id: 'geometry-optics',
    mathTopicId: 'similarity',
    mathLabel: 'Геометрия, углы и подобие треугольников',
    physicsTopicIds: ['reflection', 'refraction', 'lens', 'eye', 'opticsLab'],
    physicsLabel: 'Оптика: отражение, линзы, построение изображений',
    physicsErrors: ['Понятие', 'Выбор закона', 'Алгебра'],
    explanation: 'Построение хода лучей в зеркалах и линзах напрямую использует равенство углов и подобие треугольников.',
    transferTip: 'Найди два подобных прямоугольных треугольника на чертеже линзы — и размер изображения считается устно.'
  }
]

export interface CrossSubjectAlert {
  link: CrossSubjectLink
  physicsTopicId: string
  physicsFailures: number
  mathMastery: number
  message: string
}

/**
 * Распознаёт вероятный математический первопричинный пробел по истории ошибок в физике.
 * ВАЖНО: успешная тренировка математики НЕ повышает автоматически освоение темы физики —
 * система требует вернуться к физической задаче и проверить перенос!
 */
export function detectCrossSubjectGaps(
  physicsLog: Entry[],
  mathLog: MathEntry[],
  mathMasteryMap: Record<string, { p: number; count: number; mastered: boolean }>
): CrossSubjectAlert[] {
  const alerts: CrossSubjectAlert[] = []
  const recentPhysics = physicsLog.filter(e => e.kind !== 'fact').slice(-40)

  for (const link of CROSS_SUBJECT_LINKS) {
    // Count recent errors in linked physics topics where error looks math-related (or repeated >= 2 fails)
    const relevantFails = recentPhysics.filter(
      e => !e.ok && link.physicsTopicIds.includes(e.id) && (!e.error || link.physicsErrors.includes(e.error) || e.error === 'Неясно')
    )
    if (!relevantFails.length) continue

    const latestFail = relevantFails.at(-1)!
    // Check if the physics topic was already resolved cleanly AFTER the latest failure
    const resolvedInPhysics = recentPhysics.some(
      e => e.id === latestFail.id && e.at > latestFail.at && e.ok && !e.hints
    )
    if (resolvedInPhysics) continue

    const mSkill = mathMasteryMap[link.mathTopicId]
    const mathP = mSkill?.count ? mSkill.p : 0.45
    const recentlyDrilledMath = mathLog.some(
      e => e.id === link.mathTopicId && e.at > latestFail.at && e.ok && !e.hints
    )

    if (relevantFails.length >= 1 && (mathP < 0.7 || !mSkill?.mastered)) {
      alerts.push({
        link,
        physicsTopicId: latestFail.id,
        physicsFailures: relevantFails.length,
        mathMastery: mathP,
        message: recentlyDrilledMath
          ? `Математический навык «${link.mathLabel}» освежён! Теперь вернись к физике, чтобы подтвердить перенос.`
          : `Похоже, трудность в физике связана с базовым математическим навыком «${link.mathLabel}». Короткая тренировка по математике поможет разобрать эту преграду.`
      })
    }
  }

  return alerts.sort((a, b) => b.physicsFailures - a.physicsFailures || a.mathMastery - b.mathMastery)
}

export function getLinksForPhysicsTopic(physicsTopicId: string): CrossSubjectLink[] {
  return CROSS_SUBJECT_LINKS.filter(l => l.physicsTopicIds.includes(physicsTopicId))
}

export function getLinksForMathTopic(mathTopicId: string): CrossSubjectLink[] {
  return CROSS_SUBJECT_LINKS.filter(l => l.mathTopicId === mathTopicId)
}
