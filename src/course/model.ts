import type { Topic, Task } from '../types'
import { start } from './guidance'

// Generators choose the unknown, units and context. Calculations are ordinary
// functions, not expressions evaluated from imported material.
type Problem = [
  text: string, value: number, substitution: string, unit?: string,
  mistake?: number, drawing?: string, firstStep?: string
]
export type Lesson = [
  id: string, title: string, section: string, dependencies: string,
  codes: string, lab: string, numbers: number[], level: number,
  formula: string, unit: string, intuition: string, math: string, trap: string,
  exam: string, deep: string, question: string,
  task: (a:number, b:number, level:number, context:number) => Problem
]
export const fmt = (x:number) => +x.toFixed(3) + ''

// The same condition can occur at different seeds or difficulty levels.
// A shared identity prevents treating a repeat as independent evidence.
function signature(text:string){
  let h=2166136261
  for (const ch of text) h=Math.imul(h ^ ch.charCodeAt(0),16777619)
  return (h>>>0).toString(36)
}

const contexts: Record<string,string[]>={
  speed:['Ровер','Разведчик на гусеницах','Луноход'],
  algebra:['Ровер','Марсоход','Робот на складе'],
  uniform:['тележки','беспилотника','робота'],
  accel:['Тележка','Капсула','Машина'],
  wire:['линии связи','кабеля ровера','нагревательной спирали'],
  power:['лампа','камера спутника','радиостанция'],
  joule:['обогревателя','нагревателя оптики','паяльника'],
  heat:['воду','воду в баке','воду в калориметре'],
  momentum:['Тело','Ядро','Судно'],
  engine:['двигателя','турбины','двигателя генератора'],
  half:['пробы','образца','контрольной пробы'],
  radiation:['Радиомаяк','Передатчик зонда','Спутник'],
  ammeter:['Приборы','Приборы на стенде','Приборы в цепи ровера'],
  gravity:['Спутник','Зонд','Телескоп'],
  lever:['рычаг','рычаг весов','рычаг пресса']
}

function personalise(topic:string,text:string,i:number){
  const words=contexts[topic]
  if(!words) return text
  switch(topic){
    case 'uniform':return text.replace('координата','координата '+words[i])
    case 'wire':return text.replace('провода ','провода '+words[i]+' ')
    case 'engine':return text.replace('За цикл','За цикл '+words[i])
    case 'half':return text.replace('исходного изотопа','изотопа в составе '+words[i])
    case 'heat':return text.replace('Воду',words[i][0].toUpperCase()+words[i].slice(1))
    default:return text.replace(words[0],words[i])
  }
}

export function problem(row:Lesson, seed:number, difficulty:number):Task {
  if (!Number.isSafeInteger(seed) || ![1,2,3].includes(difficulty)) throw new Error('Параметры генератора вне диапазона')
  const [topic,title,,deps,,,numbers,,formula,baseUnit,intuition,math,trap,exam,,question,create]=row
  const n = Math.abs(seed)
  const [raw,value,calc,unit=baseUnit,wrongValue,illustration,first] = create(2 + n%8, 2 + Math.floor(n/8)%5, difficulty, n%3)
  const text = personalise(topic,raw,n%3)
  const answer = Number(fmt(value))
  if (!text.trim() || !calc.trim() || !Number.isFinite(value) || Math.abs(answer)>1e12 ||
      (answer===0 && value!==0) || !unit || !numbers.length) throw new Error('Неверная задача '+topic)
  const rounded = Math.abs(answer-value)>1e-8
  const substitution=calc + (rounded?' ≈ ':' = ') + answer + ' ' + unit
  const action=first ?? start[topic]
  const steps = [action, formula, substitution, trap, exam]
  const wrong = wrongValue!==undefined && Number.isFinite(wrongValue) && Number(fmt(wrongValue))!==answer
    ? [{value:Number(fmt(wrongValue)),reason:trap}]:[]
  return {
    id:topic+'-'+signature(text+unit),topic,template:topic+'-'+signature(raw.replace(/[0-9.,]+/g,'#')+unit),
    skills:[topic,...deps.split(' ').filter(Boolean)],formula,
    text:text+(rounded?' Округли до тысячных.':''),answer,unit,number:numbers[0],difficulty,
    tolerance:rounded?0.000500001:1e-7,seconds:[0,90,160,240][difficulty],
    hints:[question,title+'. '+intuition,math,formula,action,calc,steps.join('\n')],
    steps, wrong, illustration, spec:2027, source:'ORBIT · авторская тренировка',
    criteria:'Сравнивается число в указанных единицах'+(rounded?' после округления до тысячных.':'.')
  }
}
export function lesson(row:Lesson):Topic {
  const [id,title,section,deps,codes,lab,numbers,level,formula,unit,intuition,math,trap,exam,deep]=row
  const eg=problem(row,10,1)
  const hard=problem(row,29,3)
  const describe=(q:Task)=>q.text+'\n'+q.steps[0]+'\n'+q.steps[2]
  return {id,title,section,prereq:deps.split(' ').filter(Boolean),codes:codes.split(' ').filter(Boolean),
    lab,numbers,level,formula,unit,intuition,math,trap,exam,deep,
    example:describe(eg)+'\n\n'+describe(hard)}
}
