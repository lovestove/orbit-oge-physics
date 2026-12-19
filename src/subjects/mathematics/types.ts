import type { Profile } from '../../model'
import type { AttemptDetail, BankAttempt } from '../../core/evidence'

export type MathSection =
  | 'Арифметика'
  | 'Алгебра'
  | 'Функции и графики'
  | 'Геометрия'
  | 'Вероятность и статистика'
  | 'Практическая математика'

export type MathSkillDimension =
  | 'conceptual'
  | 'computational'
  | 'procedural'
  | 'strategy'
  | 'spatial'
  | 'proof'
  | 'modeling'

export interface MathWorkedExample {
  title: string
  problem: string
  steps: string[]
  why: string
  answer: string
}

export interface MathScaffoldedItem {
  prompt: string
  givenSteps: string[]
  blankPrompt: string
  answer: string
  hint: string
}

export interface MathTopic {
  id: string
  title: string
  section: MathSection
  prereq: string[]
  codes: string[]
  numbers: number[]
  level: 1 | 2 | 3
  dimension: MathSkillDimension
  isGeometry?: boolean
  foundation?: boolean
  /** Уровень 1: зачем это нужно */
  whyNeeded: string
  /** Уровень 2: интуиция простыми словами */
  intuition: string
  /** Уровень 3: id визуальной модели или геом/граф лаборатории */
  visualId: string
  visualType: 'visual' | 'functions' | 'geometry' | 'proof'
  /** Уровень 4: формальное определение и формула */
  formal: string
  formula: string
  /** Уровень 5: почему это работает (вывод / обоснование) */
  proofWhy: string
  /** Уровень 6: разобранные примеры */
  examples: MathWorkedExample[]
  /** Уровень 7: частично заполненное решение */
  scaffold: MathScaffoldedItem
  /** Уровень 8: экзамен ОГЭ */
  exam: string
  trap: string
  /** Уровень 9: углубление и космос/инженерия */
  deep: string
}

export const MATH_ERROR_CATEGORIES = {
  'Арифметика': 'Пересчитай каждое действие отдельно и оцени порядок ответа заранее.',
  'Знак': 'Проверь знак каждого слагаемого, особенно при умножении отрицательных чисел и переносе через «=».',
  'Дроби': 'Для сложения нужен общий знаменатель; при делении вторую дробь переворачиваем.',
  'Порядок действий': 'Сначала скобки, затем степени и корни, потом умножение/деление, и только в конце сложение/вычитание.',
  'Раскрытие скобок': 'Умножай множитель перед скобкой на КАЖДОЕ слагаемое внутри неё, учитывая знак.',
  'Сокращение': 'Сокращать можно только общие МНОЖИТЕЛИ, а не слагаемые!',
  'Преобразование выражений': 'Проверь каждое тождественное преобразование подстановкой простого числа (например, x = 2).',
  'Неправильная формула': 'Вспомни вывод формулы, а не только буквы — так сложнее перепутать знак или коэффициент.',
  'Потеря корней': 'При извлечении квадратного корня (x² = a) не забывай ±, а при делении на выражение с x проверь, не равно ли оно 0.',
  'Посторонние корни': 'Всегда подставляй найденные корни обратно в исходное уравнение и проверяй ОДЗ.',
  'ОДЗ': 'Выпиши в начале решения: знаменатели ≠ 0, подкоренные выражения ≥ 0.',
  'Направление неравенства': 'При умножении или делении обеих частей неравенства на отрицательное число знак неравенства разворачивается.',
  'Чтение графика': 'Проверь масштаб на осях, координаты вершины/пересечений и выколотые точки.',
  'Математическая модель': 'Введи понятную переменную x, запиши таблицу «величина — формула» и проверь единицы.',
  'Понимание условия': 'Подчеркни, что именно спрашивается в ответе (например, диаметр или радиус, меньший или больший корень).',
  'Выбор теоремы': 'Отметь на чертеже всё данное: равные стороны, прямые углы, параллельность — теорема проявится сама.',
  'Геометрическое рассуждение': 'Проверь каждый шаг цепочки: почему углы равны? Почему треугольники подобны?',
  'Отсутствие обоснования': 'Во второй части ОГЭ любое свойство (параллельность, подобие, теорема Пифагора) нужно явно назвать.',
  'Оформление': 'Запиши дано, чертёж, обоснованные шаги и чёткий итоговый ответ.',
  'Недостаток времени': 'Сначала отработай точность без таймера, затем тренируй распознавание метода за 15 секунд.'
} as const

export type MathErrorCategory = keyof typeof MATH_ERROR_CATEGORIES

export interface MathTask {
  id: string
  topic: string
  template: string
  family: string
  holdout?: boolean
  text: string
  /** Канонический ответ: число, дробь, список корней, интервал или строка */
  answer: string
  numericAnswer?: number
  answerType: 'number' | 'roots' | 'expression' | 'interval' | 'choice' | 'sequence' | 'proof'
  tolerance: number
  number: number
  difficulty: 1 | 2 | 3
  seconds: number
  hints: string[]
  steps: string[]
  wrong?: { value: string; reason: string; error: MathErrorCategory }[]
  svg?: string
  source?: string
  criteria?: string
  /** Для CAS пошаговой проверки */
  initialExpression?: string
  checkMode?: 'equation' | 'inequality' | 'expression' | 'numeric'
  expectedSolutions?: number[]
  skills?: string[]
}

export interface MathEntry extends AttemptDetail {
  at: number
  id: string
  task: string
  template: string
  family?: string
  holdout?: boolean
  kind: 'practice' | 'diagnostic' | 'fact' | 'session' | 'repair' | 'fluency' | 'proof' | 'cross_repair' | 'lesson'
  ok: boolean
  hints: number
  confidence: number
  seconds: number
  difficulty: number
  n: number
  error?: MathErrorCategory
  seed: number
  method?: string
  /** Для N-of-1 эксперимента */
  experimentArm?: string
}

export interface MathExamResult {
  mock?: import('../../core/controlEvidence').MockStamp
  at: number
  mode: 'full' | 'part1' | 'part2' | 'algebra' | 'geometry' | 'practical' | 'mini' | 'failed'
  scores: number[]
  included?: number[]
  answered?: number[]
  total: number
  maxTotal: number
  algScore: number
  geoScore: number
  geoPassed: boolean
  autoScore: number
  selfScore: number
  mark: 2 | 3 | 4 | 5
  seconds: number
  variant: number
  version: string
  forecast?: [number, number]
}

export interface MathSession {
  start: number
  minutes: number
  seconds: number
  count: number
  diagnostic: boolean
  base: number
  focus: string
  stage: 'learn' | 'solve' | 'done'
  visited: string[]
  mode?: 'normal' | 'light' | 'review' | 'intensive' | 'exam_prep' | 'control'
  /** Если запущен из-за межпредметного пробела в физике */
  returnToPhysicsTopic?: string
}

export interface MathDraft {
  id: string
  seed: number
  level: 1 | 2 | 3
  kind: MathEntry['kind']
  value: string
  stepLines: string[]
  hintBranch?:import('../../core/hintBranch').HintBranch
  hintTrail?:string[]
  hints: number
  confidence: number
  seconds: number
  checked?: MathEntry
  method?: string
  holdout?: boolean
  experimentArm?: string
}

export interface FluencyRecord {
  at: number
  category: string
  total: number
  correct: number
  avgSeconds: number
  timed: boolean
}

export interface ProofAttempt {
  at: number
  proofId: string
  mode: 'order' | 'justify' | 'fill' | 'flaw' | 'build'
  ok: boolean
  seconds: number
}

export interface Nof1Observation {
  at: number
  experimentId: string
  arm: 'A' | 'B'
  topicId: string
  immediateOk: boolean
  delayedOk?: boolean
  seconds: number
}

export interface MathSubjectState {
  controlExposures?: import('../../core/controlEvidence').ControlExposure[]
  profile: Profile
  setup: boolean
  bankAttempts?: BankAttempt[]
  log: MathEntry[]
  exams: MathExamResult[]
  notes: { at: number; id: string; text: string }[]
  fluency: FluencyRecord[]
  proofs: ProofAttempt[]
  experiments: Nof1Observation[]
  session?: MathSession
  draft?: MathDraft
  lastPath?: string
  activity: Record<string, number>
}

export type KnowledgeDiagnosisCode =
  | 'mastered'
  | 'concept_ok_calc_slip'
  | 'rote_algorithm'
  | 'familiar_only'
  | 'formula_no_trigger'
  | 'accurate_slow'
  | 'needs_hints'
  | 'insufficient_data'

export interface KnowledgeDiagnosis {
  code: KnowledgeDiagnosisCode
  label: string
  advice: string
}
