import {mathPaper,type MathExamQuestion} from './examPaper'
/** Keep all historic keys and field ordering; give an already open dacha draft its missing,
 * correctly numbered diagram. Never replace the saved answers with a newly shuffled variant. */
export function legacyDisplayPaper(v:number):MathExamQuestion[] {
 const old=mathPaper(v,{legacyDachaOrder:true})
 if(v%4!==2||v>12)return old
 const fresh=mathPaper(v),source=fresh[0].figure
 if(!source)return old
 const figure={...source,panels:source.panels.map(p=>({...p,description:'Клетка 2 м. Слева внизу большое строение 1, справа внизу квадрат 2; выше квадрат 3, слева от него прямоугольник 4.',letters:p.letters?.map(([x,y,s],i):[number,number,string]=>[x,y,i<4?String(i+1):s])}))}
 return old.map(q=>q.n<=5?{...q,figure,storyIntro:fresh[0].storyIntro}:q)
}
