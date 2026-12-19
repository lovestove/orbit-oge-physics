import { useState } from 'react'
import { ArrowLeft, ArrowRight, Clock3 } from 'lucide-react'
import { getActiveSubject, getMath, save, saveMath, useData } from '../store'
import { beginPhysics, resume } from '../actions'
import { beginMath, resumeMath } from '../subjects/mathematics/mathActions'
import { rank } from '../model'
import { topics, spec } from '../content'
import { rankMath } from '../subjects/mathematics/model'
import { sessionMinutes } from './sessionPlan'
import { PlanSteps } from './PlanSteps'

export function SessionPreview({ request = '' }: { request?: string }) {
  const state = useData(), subject = getActiveSubject(), math = getMath()
  const isMath = subject === 'mathematics', profile = isMath ? math.profile : state.profile
  const active = isMath ? math.session : state.session
  const match = /^(diagnostic-)?(\d+)$/.exec(request)
  const diagnostic = !!match?.[1]
  const [draftMinutes, setMinutes] = useState(String(sessionMinutes(Number(match?.[2]), profile.duration)))
  const [remember, setRemember] = useState(false)
  const chosen = Number(draftMinutes)
  const valid = Number.isInteger(chosen) && chosen >= 1 && chosen <= 300
  const ranked = isMath ? rankMath(math, Date.now(), diagnostic) : rank(topics, state, spec, Date.now(), diagnostic)
  const first = ranked[0]
  if (active && active.stage !== 'done') return <div className="stack narrow orbit-preflight">
    <a href="#today" className="back-link"><ArrowLeft size={16}/> На главную</a>
    <h1>Занятие уже начато</h1><p>Твои ответы и план на {active.minutes} мин сохранены.</p>
    <button className="primary" onClick={() => isMath ? resumeMath() : resume()}>Продолжить занятие</button>
  </div>
  return <article className="stack narrow orbit-preflight">
    <a href="#today" className="back-link"><ArrowLeft size={16}/> На главную</a>
    <header><span className="orbit-kicker">{isMath ? 'Математика' : 'Физика'} · {diagnostic ? 'Диагностика' : 'Тренировка'}</span>
      <h1>Перед стартом</h1><p className="muted">Посмотри маршрут. До нажатия «Начать» время занятия не идёт.</p></header>
    <form className="cozy-card stack" onSubmit={event => {
      event.preventDefault()
      if (!valid) return
      if (remember && chosen !== profile.duration) {
        if (isMath) saveMath({ profile: { ...getMath().profile, duration: chosen } })
        else save({ profile: { ...state.profile, duration: chosen } })
      }
      if (isMath) beginMath(diagnostic, chosen); else beginPhysics(diagnostic, chosen)
    }}>
      <div className="orbit-budget"><label><Clock3 size={16}/> Минут на это занятие
        <input type="number" required min={1} max={300} step={1} value={draftMinutes} onChange={e => setMinutes(e.target.value)}/>
      </label>
      {valid && chosen !== profile.duration && <label className="orbit-check"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}/> Запомнить для этого предмета</label>}</div>
      {valid && <PlanSteps subject={subject} minutes={chosen} diagnostic={diagnostic} topic={first.topic.title} reason={first.reason}/>}
      <button className="primary" disabled={!valid}>Начать {diagnostic ? 'диагностику' : 'занятие'}{valid ? ' · ' + chosen + ' мин' : ''} <ArrowRight size={17}/></button>
    </form>
  </article>
}
