export const PILOT_DAY=86400000
export interface Trial {n:number;at:number;arm:'example'|'retrieval';immediate?:boolean;followup?:boolean;followAt?:number}
export interface Pilot {version:1; order:('example'|'retrieval')[];trials:Trial[]}
export function newPilot(random:()=>number = Math.random):Pilot {
 const order:Trial['arm'][]=[];for(let i=0;i<4;i++)order.push(...(random()<.5?['example','retrieval'] as const:['retrieval','example'] as const))
 return {version:1,order,trials:[]}
}
export function pilotQuestion(n:number,delayed:boolean) {
 const k=(delayed?[8,5,4,7,6,4,8,3]:[6,4,7,5,3,8,5,7])[n], f=delayed
 switch(Math.floor(n/2)%4){
 case 0:return f?{text:`Дистанция бассейна 25 м. Пловец преодолел ${k*4} таких отрезков за 100 с. Найди среднюю скорость в м/с.`,answer:k,example:'Путь 60 м за 20 с: v=s/t=3 м/с.',cue:'Как найти среднюю скорость по пройденному пути и времени?'}:{text:`Улитка проползла ${k*30} см за полминуты. Найди скорость в см/с.`,answer:k,example:'За 20 с пройдено 60 см. Раздели путь на время: v=60/20=3 см/с.',cue:'Не открывая справочник, вспомни, какие величины делят для скорости.'}
 case 1:return f?{text:`За 4 минуты лампа потребила ${240*k} Дж. Какова её средняя мощность в ваттах?`,answer:k,example:'Работа 120 Дж за 30 с соответствует 4 Вт.',cue:'В каких единицах должны быть работа и время для вычисления мощности?'}:{text:`Насос совершил работу ${k*10} Дж за 10 с. Найди мощность в ваттах.`,answer:k,example:'Механизм совершил 24 Дж за 6 с. P=A/t=4 Вт.',cue:'Как связаны работа, мощность и время? Вспомни физический смысл ватта.'}
 case 2:return f?{text:`Кубик материала массой ${k*8} г имеет ребро 2 см. Найди плотность в г/см³.`,answer:k,example:'Для 36 г и 12 см³ плотность 3 г/см³.',cue:'Чем плотность отличается от массы? Как получить объём куба?'}:{text:`Образец объёмом 10 см³ имеет массу ${k*10} г. Запиши плотность в г/см³.`,answer:k,example:'Для 36 г и 12 см³: ρ=m/V=3 г/см³.',cue:'Вспомни определение плотности и нужный порядок деления.'}
 default:return f?{text:`Электронный счётчик показывает, что за полминуты прошло ${30*k} Кл. Чему равен средний ток в амперах?`,answer:k,example:'Ток 2 А означает 2 кулона за каждую секунду.',cue:'Какая единица времени входит в определение ампера?'}:{text:`За 5 с через провод прошёл заряд ${5*k} Кл. Какова сила тока в амперах?`,answer:k,example:'Заряд 12 Кл за 6 с: I=q/t=2 А.',cue:'Запиши единицу силы тока через кулон и секунду.'}
 }
}
export function nextPilot(p:Pilot,at=Date.now()):{kind:'start'|'now'|'delayed'|'wait'|'done';n:number} {
 const active=p.trials.find(x=>x.immediate===undefined)
 if(active)return {kind:'now',n:active.n}
 const due=p.trials.find(x=>x.immediate!==undefined&&x.followup===undefined&&at-x.at>=7*PILOT_DAY)
 if(due)return {kind:'delayed',n:due.n}
 if(p.trials.length<8&&(!p.trials.length||at-p.trials.at(-1)!.at>=PILOT_DAY))return {kind:'start',n:p.trials.length}
 return {kind:p.trials.length===8&&p.trials.every(t=>t.followup!==undefined)?'done':'wait',n:0}
}
