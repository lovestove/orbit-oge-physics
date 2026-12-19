export type HintBranch='concept'|'formula'|'units'|'steps'
export const branchLabels:Record<HintBranch,string>={concept:'Не понимаю условие',formula:'Как выбрать закон?',units:'Не сходятся единицы',steps:'Застряла в вычислениях'}
type Problem={text:string;unit?:string;formula?:string;hints:string[];steps:string[]}
export function suggestBranch(error?:string):HintBranch {
 if(/Единиц|единиц/.test(error||''))return 'units'
 if(/Формул|формул|закон/i.test(error||''))return 'formula'
 if(/лгебр|ычисл|знак/i.test(error||''))return 'steps'
 return 'concept'
}
export function branchHint(q:Problem,branch:HintBranch,stage:number) {
 const idx=Math.max(0,stage-1)
 const paths:Record<HintBranch,string[]>={
  concept:[q.hints[0],q.hints[1],q.hints[2]],
  formula:[q.hints[2],q.formula?'Запиши закон в буквенном виде: '+q.formula:q.hints[3],q.hints[4]],
  units:[q.unit?'Искомая величина записывается в '+q.unit+'. Выбери совместимые единицы до подстановки.':'Выпиши единицы из условия. Если это доля, переведи проценты делением на 100; для чистого числа единицы не нужны.',q.hints[1],q.hints[4]],
  steps:[q.hints[4],q.hints[3],q.hints[5]]}
 return idx<3?paths[branch][idx]:q.hints[Math.min(idx,6)]
}
