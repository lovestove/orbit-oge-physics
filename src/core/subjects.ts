export type SubjectId = 'physics' | 'mathematics'

export type PlanMode = 'auto' | 'physics' | 'mathematics' | 'free' | 'review'

export interface SubjectMeta {
  id: SubjectId
  name: string
  shortName: string
  examTitle: string
  tagline: string
  accentLight: string
  accentDark: string
  softLight: string
  softDark: string
  secondaryLight: string
  secondaryDark: string
  maxExamPoints: number
  examMinutes: number
  examTasksCount: number
  calculatorAllowed: boolean
  defaultTopicId: string
  defaultLabId: string
}

const registry = new Map<SubjectId, SubjectMeta>()

export function registerSubject(meta: SubjectMeta) {
  registry.set(meta.id, meta)
}

export function getSubject(id: SubjectId): SubjectMeta {
  return registry.get(id) || registry.get('physics')!
}

export function listSubjects(): SubjectMeta[] {
  return [...registry.values()]
}

registerSubject({
  id: 'physics',
  name: 'Физика',
  shortName: 'Физика',
  examTitle: 'ОГЭ по физике 2027',
  tagline: 'Законы природы, опыты и космос',
  accentLight: '#4F46E5',
  accentDark: '#818CF8',
  softLight: '#EEF2FF',
  softDark: '#232A52',
  secondaryLight: '#0891B2',
  secondaryDark: '#38BDF8',
  maxExamPoints: 39,
  examMinutes: 180,
  examTasksCount: 22,
  calculatorAllowed: true,
  defaultTopicId: 'ohm',
  defaultLabId: 'ohm'
})

registerSubject({
  id: 'mathematics',
  name: 'Математика',
  shortName: 'Математика',
  examTitle: 'ОГЭ по математике 2027',
  tagline: 'Алгебра, функции, геометрия и доказательства',
  accentLight: '#0D9488',
  accentDark: '#2DD4BF',
  softLight: '#E6F7F5',
  softDark: '#123836',
  secondaryLight: '#EA580C',
  secondaryDark: '#FB923C',
  maxExamPoints: 31,
  examMinutes: 235,
  examTasksCount: 25,
  calculatorAllowed: false,
  defaultTopicId: 'quadratic-eq',
  defaultLabId: 'quadratic'
})
