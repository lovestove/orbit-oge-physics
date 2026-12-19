/** 2026 federal recommendation, NOT a published conversion table for 2027. */
export const referenceScale = 'https://doc.fipi.ru/oge/normativno-pravovye-dokumenty/02-20_25.02.2026.pdf#page=4'
export const physicsThresholds = { 3: 10, 4: 20, 5: 30 } as const
export function physicsGrade(points: number): 2 | 3 | 4 | 5 {
  return points >= physicsThresholds[5] ? 5 : points >= physicsThresholds[4] ? 4 : points >= physicsThresholds[3] ? 3 : 2
}
