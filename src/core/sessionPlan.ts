import type { SubjectId } from './subjects'

/** A session is a time budget, not a promise to finish a fixed number of tasks. */
export function sessionMinutes(value: number, fallback = 15): number {
  return Number.isFinite(value) && value >= 1 && value <= 300 ? Math.round(value) : fallback
}
export function sessionLimit(subject: SubjectId, minutes: number, diagnostic: boolean) {
  return diagnostic ? (subject === 'physics' ? 5 : 6) : Math.max(1, Math.ceil(minutes / 3))
}
export function sessionOutline(subject: SubjectId, minutes: number, diagnostic: boolean, topic: string, reason: string) {
  const count = sessionLimit(subject, minutes, diagnostic)
  const first = Math.max(1, Math.min(minutes, Math.round(minutes / count)))
  return {
    count,
    steps: [
      { title: diagnostic ? 'Первая задача без подсказок' : topic,
        detail: diagnostic ? 'Попробуй решить сама. «Не знаю» тоже помогает выбрать старт.' : reason, minutes: first },
      ...(count > 1 && minutes > first ? [{ title: diagnostic ? 'Проверка других тем' : 'Самостоятельная практика',
        detail: diagnostic ? 'Вопросы из разных разделов; «Не знаю» можно нажать в любой момент.' : 'Следующую задачу выберем по твоему ответу. Если нужно, вернёмся к объяснению.',
        minutes: minutes - first }] : []),
      { title: 'Итоги', detail: 'Увидишь, что получилось и к чему вернуться.', minutes: 0 }
    ]
  }
}
