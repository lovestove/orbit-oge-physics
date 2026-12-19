import { Fragment, createElement, useEffect, useRef, useState, type ReactNode } from 'react'
import { originalUrl, modeText, reviewText, type Original, type OriginalAttempt, type OriginalNode, type Mode, type Review } from './originalFipiModel'
import { getPictures, recordOriginal, reviewOriginal } from './originalFipiStorage'
import { humanError } from './OriginalStatsPanel'
import { subjectText } from './fipiJournal'
function localImage(name:string|undefined,alt:string|undefined,urls:Map<string,string>,inline:boolean,i:number){
 const src=name&&urls.get(name)
 return src?<img key={i} className={inline?'orig-inline-img':'orig-fig'} src={src} alt={alt||'Рисунок или формула к заданию'} loading="lazy"/>:
  <span key={i} className="orig-missing">[{alt||'Рисунок или формула'}: нужен локальный файл]</span>
}
// Hardcoded native element names only. No imported attributes, URLs, styles or handlers.
const safeTags=new Set('p div span br hr b strong i em u sub sup ul ol li table thead tbody tfoot tr th td caption blockquote math mrow mstyle mi mn mo mtext mfrac msqrt mroot msup msub msubsup mtable mtr mtd mover munder munderover mfenced mspace'.split(' '))
function renderNodes(list:OriginalNode[]|undefined,urls:Map<string,string>,depth=0):ReactNode{
 if(!list||depth>60)return null
 return list.map((n,i)=>{if(typeof n==='string')return <Fragment key={i}>{n}</Fragment>
  if(n.tag==='image')return localImage(n.image,n.alt,urls,!!n.inline,i)
  if(!safeTags.has(n.tag))return null
  if(n.tag==='br'||n.tag==='hr')return createElement(n.tag,{key:i})
  const cell=n.tag==='td'||n.tag==='th'
  const element=createElement(n.tag,{key:i,...(cell?{colSpan:n.span,rowSpan:n.rows}:{}),...(n.tag==='math'?{display:'inline'}:{}),...(n.tag==='mstyle'&&typeof n.displayStyle==='boolean'?{displaystyle:String(n.displayStyle)}:{})},renderNodes(n.children,urls,depth+1))
  return n.tag==='table'&&depth===0?<div className="orig-table-scroll" key={i}>{element}</div>:element
 })
}
export function OriginalExercise({card,attempts,rev}:{card:Original;attempts:OriginalAttempt[];rev:number}){
 const [urls,urlsSet]=useState<Map<string,string>>(new Map()),[answer,type]=useState(''),[mode,choose]=useState<Mode|''>(''),[err,error]=useState(''),[status,say]=useState(''),[working,busy]=useState(false)
 const lock=useRef(false)
 useEffect(()=>{let live=true;const made:string[]=[]
  getPictures(card.assets).then(rows=>{if(!live)return;const m=new Map<string,string>();for(const row of rows){if(row){const u=URL.createObjectURL(row.blob);made.push(u);m.set(row.name,u)}}urlsSet(m)}).catch(e=>{if(live)error(humanError(e))})
  return ()=>{live=false;for(const u of made)URL.revokeObjectURL(u)}
 },[card,rev])
 async function save(){if(lock.current)return;if(!mode||!answer.trim()){error('Введи ответ и выбери, как ты решала.');return}
  lock.current=true;busy(true);error('');try{await recordOriginal(card.key,mode,answer);type('');choose('');say('Ответ записан без проверки. Ты можешь отдельно отметить свой результат.')}catch(e){error(humanError(e))}finally{lock.current=false;busy(false)}
 }
 async function rate(id:number,value:Review){error('');try{await reviewOriginal(id,value);say('Самооценка сохранена отдельно от проверенных результатов.')}catch(e){error(humanError(e))}}
 return <article className="orig-exercise" aria-label={'Оригинал '+card.qid}>
  <div className="orig-heading"><span className="orbit-kicker">Карточка ФИПИ · {subjectText[card.subject]}</span><h3>Задание {card.qid}</h3>
   <a href={originalUrl(card)} target="_blank" rel="noopener noreferrer">Сверить с оригиналом ↗</a></div>
  {card.topics.length>0&&<p className="orig-muted orig-tagline">{card.topics.join(' · ')}</p>}
  <div className="orig-statement">{card.layout?renderNodes(card.nodes,urls):<p className="orig-plain">{card.text||'Текст отсутствует.'}</p>}</div>
  {card.unplaced.length>0&&<div className="orig-appendix"><small>Изображения, позиция которых в условии неизвестна</small>{card.unplaced.map((n,i)=>localImage(n,'Иллюстрация из экспорта',urls,false,i))}</div>}
  {card.expectedImages>urls.size&&<p className="orig-missing">Не все рисунки или формулы доступны: {urls.size} из {card.expectedImages}. Перед решением добавь папку images или открой источник.</p>}
  <small className="orig-muted">Если нужен общий текст нескольких заданий, сверь его с источником: группы не указаны в экспорте.</small>
  {card.contextWarning&&<p className="orig-missing">Возможно, нужно общее условие группы: сверь текст с источником перед ответом.</p>}
  {!!card.options.length&&<div className="orig-options"><b>Варианты из источника</b><ol>{card.options.map((o,i)=><li key={i}>{card.optionNodes[i]?.length?renderNodes(card.optionNodes[i],urls):o.text}</li>)}</ol></div>}
  <div className="orig-answer"><label>Твой ответ или решение<textarea maxLength={2400} value={answer} onChange={e=>type(e.target.value)} rows={3} placeholder="Запиши ответ до самооценки"/></label>
   <label>Как ты решала?<select value={mode} onChange={e=>choose(e.target.value as Mode|'' )}><option value="">Выбрать условия попытки</option><option value="independent">{attempts.length?'Самостоятельно, без подсказок':modeText.independent}</option><option value="familiar">{modeText.familiar}</option><option value="assisted">{modeText.assisted}</option></select></label>
   <button type="button" disabled={working} onClick={save}>Записать попытку</button>
   <small className="orig-muted">Ключ в этот импорт не входит. Запись ответа не означает, что он верный.</small>
  </div>
  {status&&<p role="status" className="fipi-msg">{status}</p>}{err&&<p role="alert">{err}</p>}
  {!!attempts.length&&<div className="orig-history"><h4>Мои попытки по заданию</h4>{[...attempts].reverse().slice(0,25).map(x=><div key={x.id}><b>{x.repeat?'Повтор':x.mode==='independent'?'Первая самостоятельная':'Первая запись'} · {new Date(x.at).toLocaleDateString('ru-RU')}</b><small>{x.mode==='independent'?'Без подсказок':modeText[x.mode]}</small><p className="orig-plain">{x.response}</p>
   <label>Статус попытки <select aria-label={'Статус попытки '+x.id} value={x.review} onChange={e=>void rate(x.id!,e.target.value as Review)}>{(Object.keys(reviewText) as Review[]).map(k=><option key={k} value={k}>{reviewText[k]}</option>)}</select></label></div>)}</div>}
  <details className="orig-disclosure"><summary>Источник и ограничения</summary><p>Номер ФИПИ: {card.qid}. GUID: {card.guid||'не указан'}. Дата выгрузки: {card.sourceDate?new Date(card.sourceDate).toLocaleDateString('ru-RU'):'не указана'}. Тип ответа: {card.answerType||'не указан'}.</p><p>Копия из выбранного файла не заверена ФИПИ. Номер позиции ОГЭ неизвестен. Связь с общим условием в этих данных не подтверждена. Рисунки локальные, без анимации. Поддерживаемые формулы показаны как MathML.</p></details>
 </article>
}
