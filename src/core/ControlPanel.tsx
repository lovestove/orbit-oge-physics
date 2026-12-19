import { useState } from 'react'
import { exposureLabel, OPEN_BANK, validateSnapshot, type ControlExposure, type MockStamp } from './controlEvidence'
export function ControlChooser({forms,exposures=[],results,start,disabled=false}:{forms:{id:string;title:string}[];exposures?:ControlExposure[];results:{mock?:MockStamp}[];start:(index:number,familiar:boolean)=>void;disabled?:boolean}) {
  const seen=(id:string)=>exposures.some(e=>e.formId===id)||results.some(e=>e.mock?.formId===id)
  const [selected,choose]=useState(()=>Math.max(0,forms.findIndex(f=>!seen(f.id))))
  const [familiar,setFamiliar]=useState(false)
  const active=forms[selected]
  if(!active)return null
  return <section className="cozy-card stack" aria-label="Незнакомый контроль">
    <small className="orbit-kicker">Отдельно от тренировок</small><h2 style={{margin:0}}>Контроль на незнакомых заданиях</h2>
    <p style={{margin:0}}>Эти {forms.length} авторских варианта отсутствуют в учебном банке. Первое открытие резервирует вариант, даже если ты прервёшься. Продолжение черновика допустимо; повтор не используется для прогноза.</p>
    <label>Контрольный вариант<select aria-label="Контрольный вариант" value={selected} onChange={e=>{choose(+e.target.value);setFamiliar(false)}}>{forms.map((f,i)=><option key={f.id} value={i}>{i+1}. {f.title} · {seen(f.id)?'уже открывался':'не открывался'}</option>)}</select></label>
    <label style={{display:'flex',alignItems:'center',gap:8}}><input type="checkbox" checked={familiar} onChange={e=>setFamiliar(e.target.checked)} style={{width:'auto'}}/>Я уже видела задания этого варианта вне ORBIT</label>
    <button type="button" className="primary" disabled={disabled} onClick={()=>start(selected,familiar)}>{seen(active.id)||familiar?'Повторить контроль':'Начать незнакомый контроль'}</button>
    {disabled&&<small>Сначала продолжи или заверши текущий черновик.</small>}
    <small>Это не официальные КИМ. Для дополнительных независимых работ используй <a href={OPEN_BANK} target="_blank" rel="noreferrer">открытый банк ФИПИ</a>. Развёрнутые решения лучше сверять с учителем.</small>
  </section>
}
export function MockComparison({result}:{result:{mock?:MockStamp;total:number;answered?:number[]}}) {
  const m=result.mock, comparison=validateSnapshot(result)
  return <div className="stack" style={{gap:4}}><b>{exposureLabel(m)}</b>
    {m?.source==='holdout'&&m.exposure==='first' ? (m.use!=='control'?<small>Пробный заход: не входит в прогноз или его проверку.</small>:comparison?<small>До открытия: {comparison.range.join('–')} из {m.before.max} б. · Факт: {result.total} · {comparison.hit?'в диапазоне':'вне диапазона'} · отклонение от середины: {comparison.error>0?'+':''}{comparison.error} б. {m.before.controls===0?'Ориентир только по упражнениям.':''}</small>:<small>Прогноз до открытия не выставлялся: нужно не менее 10 тем с тренировочными попытками. Балл остался в истории.</small>):<small>Сохраняется как практика; для проверки прогноза не используется.</small>}</div>
}
