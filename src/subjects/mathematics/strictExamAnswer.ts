import type { MathExamQuestion } from './examPaper'
/** Exam sheet: an exact finite decimal or digit sequence, never CAS/equivalent expressions. */
export function strictExamAnswer(raw:string,q:Pick<MathExamQuestion,'n'|'key'|'part'|'prompt'>) {
  if(q.part!==1)return 0
  const a=raw.trim().replace('−','-'), k=q.key.trim().replace('−','-')
  const seq=q.n===11 || q.n===19 || /последовательност.{0,16}цифр|цифр.{0,16}(без пробелов|подряд)/iu.test(q.prompt)
  if(seq)return /^\d+$/.test(a)&&a===k?1:0
  const canonical=(x:string)=>{
    if(!/^-?\d+(?:[.,]\d+)?$/.test(x))return null
    const [whole,frac='']=x.replace(',','.').split('.'), sign=whole.startsWith('-')?'-':''
    const i=whole.replace(/^-/,'').replace(/^0+(?=\d)/,''), f=frac.replace(/0+$/,'')
    return (i==='0'&&!f?'':sign)+i+(f?'.'+f:'')
  }
  const answer=canonical(a);return answer!==null&&answer===canonical(k)?1:0
}
