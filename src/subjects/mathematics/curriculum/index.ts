import {inspectMathMaterials,mathContentKey,type AuthoredItem} from '../localContent'
import type { MathTopic } from '../types'
import { ARITHMETIC_TOPICS } from './arithmetic'
import { ALGEBRA_TOPICS } from './algebra'
import { FUNCTIONS_TOPICS } from './functions'
import { GEOMETRY_TOPICS } from './geometry'
import { PROBABILITY_TOPICS } from './probability'
import { PRACTICAL_TOPICS } from './practical'

export const MATH_BASE_TOPICS: MathTopic[] = [
  ...ARITHMETIC_TOPICS,
  ...ALGEBRA_TOPICS,
  ...FUNCTIONS_TOPICS,
  ...GEOMETRY_TOPICS,
  ...PROBABILITY_TOPICS,
  ...PRACTICAL_TOPICS
]

let active=MATH_BASE_TOPICS;export let MATH_CUSTOM_ITEMS: AuthoredItem[]=[];export let MATH_CONTENT_WARNING=''
if(typeof window!=='undefined')try{const s=localStorage.getItem(mathContentKey);if(s){const r=inspectMathMaterials(JSON.parse(s),MATH_BASE_TOPICS);active=r.topics;MATH_CUSTOM_ITEMS=r.items}}catch{MATH_CONTENT_WARNING='Не удалось прочесть локальную редакцию математики. Используется основной курс.'}
export const MATH_TOPICS=active
export const MATH_SECTIONS = [
  'Арифметика',
  'Алгебра',
  'Функции и графики',
  'Геометрия',
  'Вероятность и статистика',
  'Практическая математика'
] as const

export function findMathTopic(id?: string): MathTopic {
  return MATH_TOPICS.find(t => t.id === id) || MATH_TOPICS.find(t => t.id === 'quadratic-eq') || MATH_TOPICS[0]
}

/** Проверка целостности графа математических знаний (без циклов, все prereq существуют) */
export function validateMathGraph(topics = MATH_TOPICS): { ok: boolean; errors: string[]; codesCovered: string[] } {
  const map = new Map(topics.map(t => [t.id, t]))
  const errors: string[] = []
  const visited = new Set<string>()

  const dfs = (id: string, stack: string[]) => {
    if (stack.includes(id)) { errors.push(`Цикл зависимостей: ${[...stack, id].join(' -> ')}`); return }
    if (visited.has(id)) return
    const t = map.get(id)
    if (!t) { errors.push(`Неизвестный навык: ${id}`); return }
    for (const p of t.prereq) {
      if (!map.has(p)) errors.push(`У темы ${id} отсутствует предпосылка ${p}`)
      else dfs(p, [...stack, id])
    }
    visited.add(id)
  }

  for (const t of topics) dfs(t.id, [])
  const codesCovered = [...new Set(topics.flatMap(t => t.codes))].sort()
  return { ok: errors.length === 0, errors, codesCovered }
}
