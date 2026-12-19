import {useMemo} from 'react'
import {OPEN_BANK} from './controlEvidence'
import {coverage,type InventoryItem} from './coverage'
export function CoveragePanel({training,controls,extra={}}:{training:()=>InventoryItem[][];controls:InventoryItem[][];extra?:Record<number,InventoryItem[]>}){
 const info=useMemo(()=>coverage(training(),controls),[training,controls])
 return <details className="cozy-card orbit-deep"><summary>Хватает ли заданий? Покрытие по номерам</summary>
 <p>Все {info.length} позиций есть в учебных вариантах. Ни число задач, ни высокий результат на знакомом шаблоне не доказывают готовность. Сравнивай первые баллы на разных закрытых вариантах с личной целью; дополнительно решай незнакомый материал ФИПИ.</p>
 <p><b>Что считаем:</b> версии могут отличаться лишь числами. «Тексты без чисел» — число разных формулировок после замены чисел, не число разных способов решения. Контрольные работы посчитаны отдельно.</p>
 <div>{info.map(v=><p key={v.n}><b>№{v.n}</b> · учебных позиций {v.slots} · тексты без чисел {v.shapes} · дополнительных постановок {extra[v.n]?.length||0} · закрытых {v.controls}{v.shapes+(extra[v.n]?.length||0)<3?' · мало разнообразия':''}</p>)}</div>
 <a href={OPEN_BANK} target="_blank" rel="noreferrer">Дополнить практикой из открытого банка ФИПИ</a></details>
}
