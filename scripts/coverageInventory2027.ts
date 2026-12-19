import {paper,labQuestion} from '../src/examPaper'
import {extraLab} from '../src/trainingLab17'
import {extraPhysicsBank} from '../src/physicsTransferDrills'
import {holdoutForms} from '../src/holdoutPhysics'
import {mathPaper,MATH_EXAM_VARIANTS,type MathExamQuestion} from '../src/subjects/mathematics/examPaper'
import {holdoutMathForms} from '../src/subjects/mathematics/holdoutMath'
type Item={prompt:string;family?:string;options?:string[];table?:string[][];reading?:unknown[];storyIntro?:string;figure?:MathExamQuestion['figure']};
const physicsLegacy=[
 ['SI: единицы для величин'],['термометр/трансформатор','термос/предохранитель','лупа/термостат'],['конвекция','конденсация','диффузия'],
 ['давление и выталкивание','энергия маятника','продольная волна'],['нормаль при отражении','контакт заряженных сфер','стрелка и ток'],
 ['разгон из покоя','средняя скорость с остановкой','скорость волны'],['давление груза на опору','масса и объём','жёсткость по удлинению'],
 ['нагрев воды','плавление','сгорание'],['заряд и ток','напряжение резистора','длина и сопротивление'],['фокус и дптр','мощность и ток лампы','одинаковые параллельные ветви'],
 ['число нейтронов','остаток после двух периодов','массовое число после α'],['падение камня','сила и площадь','импульс и высота мяча'],
 ['добавление последовательного резистора','параллельное соединение','нагрев током'],
 ['график координаты','график скорости','график деформации'],['установка амперметра','сечение провода как переменная','установка вольтметра'],
 ['масса и скорость нагрева','масса испаряющейся жидкости','тепловой обмен'],['сопротивление','пружина','момент'],
 ['тепловое отражение','конденсация при охлаждении','испарительный перенос'],
 ['инерция','плавающий лёд','отталкивание','свободное падение на орбите','площадь лыж','камень в солёной воде','плечо двери','импульс в замкнутой системе','вакуум и волны','трение и тяга','маятниковые часы','энергия спуска','упругая энергия','круговое движение','ускорение тележек'],
 ['последовательная цепь → мощность элемента','параллельная цепь → работа сети','последовательная цепь → нагрев другого элемента'],
 ['неупругое столкновение','спуск и торможение','максимальное сжатие пружины'],['омический нагрев с КПД','плавление и КПД','энергия нагрева → ток']];
const mathLegacy=['','','','','','дробь плюс десятичное число','корень между целыми','степени с общим основанием','меньший корень квадратного уравнения','вероятность исправного изделия','вид и знак для трёх функций','мощность → сопротивление','линейное с отрицательным коэффициентом','места в рядах','катет по гипотенузе','центральный угол','площадь трапеции','площадь треугольника на клетках','','кубическое группировкой','две трубы','прямая с выколотой точкой','площадь подобных треугольников','равные отрезки на диагонали','пересекающиеся хорды'];
export function reviewedFamily(subject:'physics'|'math',n:number,v:number,q:Item):string {
 if(q.family){
 // Reverse lookup and another list of quantities are not three new solution methods.
 if(n===1&&subject==='physics'&&['training-electrical-units-dimensional','training-phase-symbols-units'].includes(q.family))return physicsLegacy[0][0];
 return q.family;
 }
 if(subject==='physics'){const fs=physicsLegacy[n-1];return fs[n===19?v-1:(v-1)%fs.length]}
 if(n<=5)return ['маркировка шин','план участка','форматы бумаги','тариф связи'][(v-1)%4]+' / '+n;
 return n===19?(v%2?'утверждения: круг и ромб':'утверждения: треугольник и параллелограмм'):mathLegacy[n-1];
}
const tokens=(s:string)=>s.normalize('NFKC').match(/[−-]?\d+(?:[.,]\d+)?/g)?.sort().join('|')??'';
// Multiset (not presentation order) of numbers in the student's prompt / materials:
// qualitative rephrasing, distractor rotations and seed counts are not numeric variants.
function numericalSignature(q:Item){
 const opts=[...(q.options??[])].sort(); const figs=q.figure?.panels.map(p=>p.description).sort()??[];
 return tokens([q.prompt,...opts,...(q.table??[]).flat(),JSON.stringify(q.reading??[]),...figs,...q.figure?.table?.rows.flat()??[]].join(' '));
}
export const physicalLabs={families:6,kits:[1,2,3,4,6],trainerSelectable:[...Array.from({length:3},(_,m)=>Array.from({length:5},(_,k)=>labQuestion(m,k))),...Array.from({length:3},(_,j)=>Array.from({length:5},(_,k)=>extraLab(j+4,k)))].flat().length};
export function measuredBank(subject:'physics'|'math'){
 const phy=subject==='physics';const variants=phy?Array.from({length:15},(_,i)=>i+1):MATH_EXAM_VARIANTS;
 const forms=variants.map(v=>phy?paper(v):mathPaper(v));const hold=phy?holdoutForms:holdoutMathForms;
 return Array.from({length:phy?22:25},(_,i)=>{const n=i+1,main=forms.map((s,j)=>({v:variants[j],q:s[i] as Item})),extras=phy?(extraPhysicsBank[n]??[]):[];
  const dataset=[...main,...extras.map((q,j)=>({v:1000+j,q}))];const families=new Map<string,Set<string>>(),stems=new Set<string>();
  for(const {v,q} of dataset){const f=reviewedFamily(subject,n,v,q);if(!families.has(f))families.set(f,new Set());families.get(f)!.add(numericalSignature(q));stems.add(q.prompt)}
  return {n,slots:main.length,extra:extras.length,stems:stems.size,families:families.size,numericExtras:phy&&(n<=5||(n>=12&&n<=16)||n===19)?0:[...families.values()].reduce((s,vs)=>s+Math.max(0,vs.size-1),0),holdout:hold.length,holdoutFamilies:new Set(hold.map(x=>x.questions[i].family)).size,ids:[...families.keys()]};
 });
}
