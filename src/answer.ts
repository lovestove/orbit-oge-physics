import type {Task} from './types'
// Маленькая грамматика без доступа к JS и объектам страницы.
export function calculate(raw:string,vars:Record<string,number>={}){
 const expr=raw.replaceAll(',','.').replace(/[×·⋅]/g,'*').replace(/[÷:]/g,'/').replace(/−/g,'-').replaceAll('²','^2').replaceAll('³','^3').replace(/\s/g,'')
 if(expr.length>160)throw Error('Слишком длинное выражение')
 const tokens=expr.match(/(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?|[a-zA-Zа-яА-Я]+|./gu)||[]
 let i=0
 function part(min:number):number{
 const tok=tokens[i++];let v:number
 if(tok==='('){v=part(0);if(tokens[i++]!==')')throw Error('Не закрыта скобка')}
 else if(tok==='-'||tok==='+')v=(tok==='-'?-1:1)*part(3)
 else if(tok==='sqrt'||tok==='√')v=Math.sqrt(part(4))
 else if(Object.hasOwn(vars,tok))v=vars[tok]
 else v=Number(tok)
 if(!Number.isFinite(v))throw Error('Проверь число или знак действия')
 while(i<tokens.length){
 const op=tokens[i],prec=op==='^'?3:op==='*'||op==='/'?2:op==='+'||op==='-'?1:-1
 if(prec<min)break
 i++;const r=part(prec+(op==='^'?0:1))
 v=op==='^'?v**r:op==='*'?v*r:op==='/'?v/r:op==='+'?v+r:v-r
 }
 return v
 }
 const n=part(0)
 if(!Number.isFinite(n)||i!==tokens.length)throw Error('Проверь выражение и деление на ноль')
 return n
}
export function check(raw:string,q:Task){
 const [expression,unit]=raw.trim().split(/\s+(?=[а-яА-ЯA-Za-z°%])/)
 const n=calculate(expression)
 const correct=Math.abs(n-q.answer)<=q.tolerance+1e-10
 const units=unit&&unit!==q.unit||(!correct&&q.answer!==0&&[.001,.01,.1,10,100,1000,1e6,1e-6].some(k=>Math.abs(n/q.answer-k)<1e-9))
 const wrong=q.wrong?.find(w=>Math.abs(n-w.value)<1e-8)
 const ok=correct&&!units
 const error=ok?undefined:units?'Единицы' as const:wrong?'Выбор закона' as const:'Неясно' as const
 return {ok,error,reason:!ok&&wrong?.reason}
}
// Сравнение равенств вида I=U/R после раскрытия дробей через многочлены.
type Poly=Map<string,number>
function poly(raw:string){
 const terms=raw.replace(/\s/g,'').replace(/[·*]/g,'').match(/[+-]?[^+-]+/g)
 if(!terms||terms.length>12||terms.join('')!==raw.replace(/\s/g,'').replace(/[·*]/g,''))throw Error('Проверь знаки')
 return terms.map(t=>{
 const m=/^([+-]?)(\d*)([A-Za-z]*)(?:\/([A-Za-z]+))?$/.exec(t)
 if(!m||!m[2]&&!m[3])throw Error('Используй латинские буквы, например U=IR')
 return {k:(m[1]==='-'?-1:1)*Number(m[2]||1),n:m[3],d:m[4]||''}
 })
}
export function identity(raw:string,target:string){
 function canonical(str:string){
 const parts=str.split('=')
 if(parts.length!==2||str.length>60)throw Error('Введи равенство')
 const all=[...poly(parts[0]),...poly(parts[1]).map(t=>({...t,k:-t.k}))]
 const map:Poly=new Map()
 all.forEach((t,i)=>{const name=(t.n+all.map((u,j)=>j===i?'':u.d).join('')).split('').sort().join('')
 map.set(name,(map.get(name)||0)+t.k)})
 const pairs=[...map].filter(([,n])=>n).sort()
 if(!pairs.length)return ''
 return JSON.stringify(pairs.map(([k,v])=>[k,v/pairs[0][1]]))
 }
 return canonical(raw)===canonical(target)
}
