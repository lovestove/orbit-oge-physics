import type { SubjectId } from './subjects'
import { calendar, day } from '../model'
import { mathExamSpec } from '../subjects/mathematics/examSpec'
import { filterExamQuestions, mathPaper } from '../subjects/mathematics/examPaper'
import type { MathExamResult } from '../subjects/mathematics/types'

export type AttemptDetail = {
  skipped?: boolean
  review?: { prompt: string; response: string; expected: string; steps: string[] }
}
export interface Attempt extends AttemptDetail {
  at: number; id: string; n: number; task: string; kind: string; ok: boolean; hints: number
  seconds: number; error?: string
}
export interface BankAttempt {
  assessment?:'auto'|'awaiting_self'|'self'|'seen'
  at: number; n: number; variant: number; version: string; pts: number; max: number; response: string; expected: string
}
/** The first check is evidence. Once the key is visible, retries are practice only. */
export function addFirstBankAttempt(rows: BankAttempt[], entry: BankAttempt) {
  return rows.some(e => e.n === entry.n && e.variant === entry.variant && e.version === entry.version) ? rows : [...rows,entry]
}
export interface ExamEvidence {
  at: number; scores: number[]; included?: number[]; answered?: number[]
  mode?: MathExamResult['mode']; variant?: number; version?: string
}
export type Outcome = 'solo' | 'assisted' | 'wrong' | 'skipped' | 'unresolved'
export const outcomeLabels: Record<Outcome, string> = {
  solo: 'Самостоятельно', assisted: 'С подсказкой', wrong: 'Неверно', skipped: 'Пропуск', unresolved: 'Не зачтено'
}
export function outcome(e: Attempt): Outcome {
  if (e.ok) return e.hints ? 'assisted' : 'solo'
  return e.skipped === true ? 'skipped' : e.skipped === false ? 'wrong' : 'unresolved'
}
export function counts(rows: Attempt[]) {
  const result = { solo: 0, assisted: 0, wrong: 0, skipped: 0, unresolved: 0, total: 0, seconds: 0 }
  for (const e of rows) if (e.kind !== 'fact' && e.kind !== 'lesson') {
    result[outcome(e)]++; result.total++; result.seconds += e.seconds
  }
  return result
}
/** Only reconstruct a known historical section; never read padding zeros as failed tasks. */
export function examCoverage(subject: SubjectId, exam: ExamEvidence): Set<number> {
  if (exam.included) return new Set(exam.included)
  if (subject === 'physics' || exam.mode === 'full') return new Set(exam.scores.map((_, i) => i + 1))
  if (exam.mode && exam.mode !== 'failed' && exam.version === mathExamSpec.version && exam.variant) {
    return new Set(filterExamQuestions(mathPaper(exam.variant), exam.mode).map(q => q.n))
  }
  return new Set(exam.scores.flatMap((v, i) => v > 0 ? [i + 1] : []))
}
export function taskEvidence(subject: SubjectId, tasks: { n: number; max: number; title: string }[], log: Attempt[], exams: ExamEvidence[], bank: BankAttempt[] = []) {
  const known = exams.map(exam => ({ exam, roster: examCoverage(subject, exam) }))
  const groups = new Map<number, Attempt[]>()
  for (const e of log) if (e.kind !== 'fact' && e.kind !== 'lesson') {
    const arr = groups.get(e.n) || []; arr.push(e); groups.set(e.n, arr)
  }
  return tasks.map(task => {
    const rows = groups.get(task.n) || []
    const papers = known.filter(x => x.roster.has(task.n)).map(({ exam }) => {
      const pts = exam.scores[task.n - 1]
      const answered = pts > 0 ? true : exam.answered ? exam.answered.includes(task.n) : null
      return { at: exam.at, pts, answered, mode: exam.mode, variant: exam.variant }
    }).sort((a, b) => b.at - a.at)
    const firstChecks = bank.filter(e => e.n === task.n && e.assessment!=='seen' && e.assessment!=='awaiting_self').sort((a,b) => b.at-a.at)
    return { task, rows, counts: counts(rows), papers, firstChecks, touched: !!(rows.length || papers.length || firstChecks.length) }
  })
}
/** First independent success on a different task closes the earlier error, not an assisted retry. */
export function errorHistory(log: Attempt[]) {
  const later = new Map<string, { task: string; at: number }[]>()
  const result: { attempt: Attempt; clearedAt?: number }[] = []
  for (let i = log.length - 1; i >= 0; i--) {
    const e = log[i]
    if (e.kind === 'fact' || e.kind==='lesson') continue
    const queue = later.get(e.id) || []
    if (!e.ok) result.push({ attempt: e, clearedAt: queue.find(x => x.task !== e.task)?.at })
    else if (!e.hints) later.set(e.id, [{ task: e.task, at: e.at }, ...queue.filter(x => x.task !== e.task)].slice(0, 2))
  }
  return result
}
export function weekProgress(log: Attempt[], now = Date.now()) {
  const dates = new Set(Array.from({ length: 7 }, (_, i) => calendar(now - i * day)))
  const rows = log.filter(e => e.kind !== 'fact' && e.kind!=='lesson' && dates.has(calendar(e.at)) && e.at <= now)
  const solo = rows.filter(e => e.ok && !e.hints)
  const repaired = new Set(errorHistory(log).filter(x => x.clearedAt && dates.has(calendar(x.clearedAt))).map(x => x.attempt.id)).size
  return { attempts: rows.length, solo: solo.length, days: new Set(rows.map(e => calendar(e.at))).size, repaired }
}
export function physicsDaySeconds(all: Record<string, number>, math: Record<string, number>, date: string) {
  return Math.max(0, (all[date] || 0) - (math[date] || 0))
}
