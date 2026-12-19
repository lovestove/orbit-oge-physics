import {useState} from 'react'
import {get,save,useData} from '../store'
import {newPilot,nextPilot,pilotQuestion,type Trial} from './studyPilot'
export function StudyPilot(){
 const p=useData().pilot,[value,input]=useState(''),[revealed,reveal]=useState(false),[message,say]=useState('')
 const act=p?nextPilot(p):null,t=p&&act?p.trials[act.n]:null,q=act?pilotQuestion(act.n,act.kind==='delayed'):null
 const reset=()=>{input('');reveal(false);say('')}
 return <details className="cozy-card orbit-deep"><summary>Личное сравнение двух способов учиться · по желанию</summary>
 <p>Восемь коротких задач по физике. В одной из двух сопоставимых задач сначала увидишь пример, в другой сначала попробуешь вспомнить закон. Порядок внутри пары выбирается случайно. Через 7 дней предложим новую задачу без подсказок. В день не более одной новой пробы.</p>
 <p>Это необязательное личное наблюдение, не проверенный способ улучшить оценку. На маршрут и отметки не влияет. Данные остаются в браузере, автоматической отправки нет; в резервную копию входят. Можно остановиться в любой момент.</p>
 {!p?<button onClick={()=>{save({pilot:newPilot()});reset()}}>Согласна начать локальное сравнение</button>:<>
 <p>Начато {p.trials.length}/8. Через 7 дней проверено: {p.trials.filter(t=>t.followup!==undefined).length}.</p>
 {act?.kind==='start'&&<button onClick={()=>{const current=get().pilot;if(!current||nextPilot(current).kind!=='start')return;const n=current.trials.length;save({pilot:{...current,trials:[...current.trials,{n,at:Date.now(),arm:current.order[n]}]}});reset()}}>Начать следующую пробу</button>}
 {q&&t&&(act?.kind==='now'||act?.kind==='delayed')&&<div className="stack">
 <p>{act.kind==='delayed'?'Отложенная проверка: реши без примера и подсказок.':t.arm==='example'?q.example:q.cue}</p>
 {act.kind==='now'&&!revealed?<button onClick={()=>reveal(true)}>Готова перейти к задаче</button>:<form className="stack" onSubmit={e=>{e.preventDefault();if(!value.trim())return;const current=get().pilot;if(!current)return;const next=nextPilot(current);if(next.kind!==act.kind||next.n!==t.n)return;const ok=/^-?\d+(?:[.,]\d+)?$/.test(value.trim())&&Number(value.trim().replace(',','.'))===q.answer
 const patch:Partial<Trial>=next.kind==='delayed'?{followup:ok,followAt:Date.now()}:{immediate:ok}
 save({pilot:{...current,trials:current.trials.map(x=>x.n===next.n?{...x,...patch}:x)}});input('');reveal(false);say(ok?'Верно. Ответ записан.':'Ответ записан. Верное число: '+q.answer+'.')}}><label>{q.text}<input required inputMode="decimal" aria-label="Ответ для сравнения" value={value} onChange={e=>input(e.target.value)}/></label><button>Записать ответ</button></form>}</div>}
 {act?.kind==='wait'&&<small>На сегодня готово. Новая проба доступна спустя сутки, отложенная проверка спустя семь дней.</small>}
 {message&&<p role="status">{message}</p>}<h3>Только отложенные ответы</h3>{(['example','retrieval'] as const).map(arm=>{const rows=p.trials.filter(t=>t.arm===arm&&t.followup!==undefined);return <p key={arm}>{arm==='example'?'Сначала пример':'Сначала вспомнить'}: {rows.length?rows.filter(t=>t.followup).length+' из '+rows.length:'нет наблюдений'}</p>})}
 <small>На одного человека и восемь проб нельзя переносить причинный вывод; немедленный успех не подменяет результат через неделю.</small>
 <button onClick={()=>{if(confirm('Остановить сравнение и удалить только его наблюдения? Остальное обучение сохранится.')){save({pilot:undefined});reset()}}}>Остановить и удалить наблюдения сравнения</button>
 </>}</details>
}
