import { useEffect, useMemo, useState } from 'react'
import { originalStats, reviewText, type OriginalAttempt } from './originalFipiModel'
import { originalShelf, CHANGED, type CardInfo } from './originalFipiStorage'
import { subjectText } from './fipiJournal'
import type { SubjectId } from './subjects'
export const humanError=(e:unknown)=>e instanceof Error?e.message:'Не удалось записать данные в память этого браузера.'
const empty={cards:[] as CardInfo[],attempts:[] as OriginalAttempt[]}
export function useOriginalShelf(subject:SubjectId){
 const [value,set]=useState({...empty,subject,error:'',ready:false}),[rev,bump]=useState(0)
 useEffect(()=>{const f=()=>bump(n=>n+1);window.addEventListener(CHANGED,f);let b:BroadcastChannel|undefined
  try{b=new BroadcastChannel(CHANGED);b.onmessage=f}catch{/*local only*/}
  return ()=>{window.removeEventListener(CHANGED,f);b?.close()}
 },[])
 useEffect(()=>{let active=true;originalShelf(subject).then(x=>{if(active)set({...x,subject,error:'',ready:true})}).catch(e=>{if(active)set({...empty,subject,ready:true,error:humanError(e)})})
  return ()=>{active=false}
 },[subject,rev])
 return {...(value.subject===subject?value:{...empty,subject,error:'',ready:false}),rev}
}
const refFor=(c:{subject:SubjectId;qid:string})=>'#fipi/'+c.subject+':task:'+c.qid
function StatLines({cards,attempts}:{cards:CardInfo[];attempts:OriginalAttempt[]}){
 const s=useMemo(()=>originalStats(cards,attempts),[cards,attempts])
 return <><div className="orig-facts">
  <span><b>{s.all.touched} / {s.all.total}</b>заданий с ответом</span>
  <span><b>{s.all.solo}</b>первых без помощи</span><span><b>{s.all.repeats}</b>повторных попыток</span></div>
  <p className="orig-muted">Записано попыток: {s.all.tries}. Без проверки: {s.all.unknown}. По самооценке: получилось {s.all.ok}, повторить {s.all.review}. Ответов, проверенных по ключу: 0.</p>
  <details className="orig-disclosure"><summary>По темам КЭС и заданиям</summary><p className="orig-muted">КЭС — элементы содержания ФИПИ. Одно задание может относиться к нескольким темам. Номер карточки не равен номеру ОГЭ.</p>
   <ul className="orig-topic-list">{s.topics.map(t=><li key={t.topic}><b>{t.topic}</b><small>С ответом {t.touched}/{t.total} · первых без помощи {t.solo} · повторных {t.repeats} · по самооценке повторить {t.review}</small></li>)}</ul>
   <details><summary>История по номерам карточек</summary><ul className="orig-topic-list">{cards.filter(c=>s.byKey.has(c.key)).slice(0,100).map(c=><li key={c.key}><a href={refFor(c)}>№ {c.qid}</a><small>{s.byKey.get(c.key)!.length} поп. · {reviewText[s.byKey.get(c.key)!.at(-1)!.review]}</small></li>)}</ul>{!s.all.tries&&<small>Появится после первой записи ответа.</small>}</details>
  </details>
  {s.next&&<p className="orig-next"><b>Дальше:</b> <a href={refFor(s.next)}>№ {s.next.qid}</a> · {s.byKey.has(s.next.key)?'ты отметила это задание для повтора.':s.pending.length?'другая задача по теме, которую ты отметила для повтора.':'новый для твоего журнала номер.'}</p>}
 </>
}
export function OriginalStatsPanel({subject}:{subject:SubjectId}){
 const {cards,attempts,error}=useOriginalShelf(subject)
 return <section className="cozy-card fipi-card orig-stats" aria-label="Оригиналы ФИПИ в аналитике"><div><small className="orbit-kicker">Личный банк · {subjectText[subject]}</small><h2>Практика на оригиналах ФИПИ</h2></div>
  {error?<p role="alert">Личная коллекция недоступна: {error}</p>:cards.length?<StatLines cards={cards} attempts={attempts}/>:<p className="orig-muted">Импортируй свой локальный экспорт. Здесь будут первые самостоятельные ответы, повторы и темы, которые ты отметила для разбора.</p>}
  <small className="orig-muted">Импорт и самооценки не начисляют баллы, не меняют оценку ОГЭ и не заменяют контрольную работу.</small><a className="orbit-text-link" href="#fipi">Открыть личный банк</a>
 </section>
}
