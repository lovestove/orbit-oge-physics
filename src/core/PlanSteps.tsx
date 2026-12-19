import { sessionMinutes, sessionOutline } from './sessionPlan'
import type { SubjectId } from './subjects'
export function PlanSteps({ subject, minutes, diagnostic = false, topic, reason }: {
  subject: SubjectId; minutes: number; diagnostic?: boolean; topic: string; reason: string
}) {
  const budget = sessionMinutes(minutes)
  const plan = sessionOutline(subject, budget, diagnostic, topic, reason)
  return <section className="orbit-outline" aria-label="План занятия">
    <header><span className="orbit-kicker">План занятия</span><strong>{budget} мин · до {plan.count} задач</strong></header>
    <ol>{plan.steps.map((step, i) => <li key={i}>
      <span className="orbit-step-index" aria-hidden="true">{i + 1}</span>
      <div><b>{step.title}</b><small>{step.detail}</small></div>
      <span className="orbit-time">{step.minutes ? '≈ ' + step.minutes + ' мин' : 'без таймера'}</span>
    </li>)}</ol>
  </section>
}
