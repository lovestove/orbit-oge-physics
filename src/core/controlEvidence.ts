/** Versioned control provenance. Optional on disk: legacy attempts are preserved, never promoted. */
export interface ForecastSnapshot {
  at: number; model: 'local-v2'; topics: number; controls: number; max: number
  range?: [number, number]; center?: number
}
export interface MockStamp {
  source: 'holdout'|'training'; exposure: 'first'|'repeat'|'training'
  formId: string; openedAt: number; before: ForecastSnapshot; use?:'control'|'practice'
}
export interface ControlExposure { formId: string; at: number }
type Comparable = {at:number; mode?:string; mock?:MockStamp; scores:number[]; total:number; answered?:number[]}
/** Intent is locked before any answer key appears. Never impose a score threshold on a sincere attempt. */
export function countControlByDefault(answered:number,all:number,elapsed:number,duration:number) {return answered>=Math.ceil(all/2)||elapsed>=duration/2}
export function completeMock(m:MockStamp|undefined,intent:boolean):MockStamp|undefined {return m?{...m,use:m.source==='holdout'&&m.exposure==='first'&&intent?'control':'practice'}:undefined}
export function comparableControls<T extends Comparable>(results: T[], max: number, before = Infinity): T[] {
  const seen = new Set<string>()
  return [...results].sort((a,b)=>a.at-b.at).filter(e=>{
    const m=e.mock, n=max===39?22:25
    if(!m || m.source!=='holdout'||m.exposure!=='first'||!m.formId||seen.has(m.formId)||
      m.use!=='control'||e.at>=before||m.openedAt>e.at||m.before.max!==max||(e.mode&&e.mode!=='full')||
      e.scores.length!==n||!e.scores.every(x=>Number.isInteger(x)&&x>=0)||!Number.isInteger(e.total)||e.total<0||e.total>max||
      e.scores.reduce((s,v)=>s+v,0)!==e.total) return false
    seen.add(m.formId);return true
  })
}
export function stampMock(formId:string, source:MockStamp['source'], exposures:ControlExposure[], prior: {mock?:MockStamp}[], before:ForecastSnapshot, familiar=false): MockStamp {
  const seen=familiar||exposures.some(x=>x.formId===formId)||prior.some(x=>x.mock?.formId===formId)
  return {source,formId,openedAt:before.at,before,exposure:source==='training'?'training':seen?'repeat':'first'}
}
export function exposureLabel(m?:MockStamp) {
  return !m?'Архивный пробник · знакомство с заданиями неизвестно':m.exposure==='first'?'Контроль · первое открытие':m.exposure==='repeat'?'Повтор знакомого контроля':'Тренировочный вариант'
}
export function validateSnapshot(e:{mock?:MockStamp;total:number;answered?:number[]}) {
  const m=e.mock,s=m?.before
  if(m?.use!=='control'||!s?.range||m?.source!=='holdout'||m.exposure!=='first'||m.openedAt!==s.at||s.center===undefined)return null
  return {hit:e.total>=s.range[0]&&e.total<=s.range[1],error:e.total-s.center,range:s.range}
}
export function predictionTopics(log:{id:string;kind:string}[]) {
  return new Set(log.filter(e=>e.kind!=='fact'&&e.kind!=='lesson').map(e=>e.id)).size
}
export const subjectBank={physics:'https://oge.fipi.ru/bank/index.php?proj=B24AFED7DE6AB5BC461219556CCA4F9B',mathematics:'https://oge.fipi.ru/bank/index.php?proj=DE0E276E497AB3784C3FC4CC20248DC0'} as const
export const OPEN_BANK='https://fipi.ru/oge/otkrytyy-bank-zadaniy-oge'
