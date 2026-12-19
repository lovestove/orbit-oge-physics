import {panel,plotFn,type XY,type ExamFigureData} from './examFigureData'
export const shape=(caption:string, description:string, bounds:[number,number,number,number], points:XY[],letters:[number,number,string][]=[],axes=false):ExamFigureData=>({caption,panels:[panel('',description,bounds,[points],{letters,axes})]})
export const graphFigure=(caption:string,ps:ReturnType<typeof panel>[]):ExamFigureData=>({caption,panels:ps});
export const axesPanel=(label:string,desc:string,lines:XY[][])=>panel(label,desc,[-4,4,-4,4],lines);
export const line=(f:(x:number)=>number)=>plotFn(f,-4,4,40);
export const doubled=(f:(x:number)=>number)=>[plotFn(f,-4,-0.12),plotFn(f,0.12,4)];
export const rect=(x:number,y:number,w:number,h:number):XY[]=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]];
export function gardenPlan(index:number):ExamFigureData {
 const digits=['1234','3421','2143'][index]; const w=3+index,dx=[3,6,5][index],dy=[4,8,12][index],gx=2+w+dx,gy=6+dy;
 return {large:true,caption:'План участка. Сторона каждой клетки на местности — 2 м.',panels:[panel('', 'Слева внизу прямоугольник '+digits[0]+' размером '+w+' на 4 клетки, справа внизу квадрат '+digits[1]+'. Выше обоих квадрат '+digits[2]+'; слева от него прямоугольник '+digits[3]+'. Между ближайшими углами большого прямоугольника и верхнего квадрата по горизонтали '+dx+', по вертикали '+dy+' клеток.',[-1,19,-1,22],[rect(0,0,18,21),rect(2,2,w,4),rect(14,2,3,3),rect(gx,gy,2,2),rect(2,12,2,3)],{axes:false,letters:[[2+w/2-0.6,3.3,digits[0]],[14.7,2.9,digits[1]],[gx+0.3,gy+0.4,digits[2]],[2.3,12.7,digits[3]]]})]};
}
export function triangleFigure():ExamFigureData {
 return shape('Схема прямоугольного треугольника (не для измерения)','Катеты с общей вершиной C, гипотенуза AB.',[-1,6,-1,5],[[0,0],[5,0],[0,4],[0,0],[.4,0],[.4,.4],[0,.4]],[[0,0,'C'],[5,0,'A'],[0,4,'B']]);
}
export function circleFigure(theta:number):ExamFigureData {
 const angle=(n:number):XY=>[3*Math.cos(n*Math.PI/180),3*Math.sin(n*Math.PI/180)];const A=angle(-theta),C=angle(theta),B=angle(180),O:XY=[0,0];
 return graphFigure('Окружность с центром O. Углы на рисунке не измеряют.',[panel('','A и C лежат на окружности по одну сторону центра; B на противоположной дуге. Соединены BA, BC, OA и OC.',[-4,4,-4,4],[Array.from({length:81},(_,i)=>angle(i*4.5)),[A,B,C],[A,O,C]],{axes:false,letters:[[...A,'A'],[...B,'B'],[...C,'C'],[0,0,'O']]})]);
}
export function gridTriangle(base:number,height:number):ExamFigureData {
 return shape('Квадратная сетка 1×1.','Вершины (0;0), ('+base+';0), (2;'+height+').',[-1,base+1,-1,height+1],[[0,0],[base,0],[2,height],[0,0]]);
}
export function trapezoidFigure(a:number,b:number,h:number):ExamFigureData {
 const x=(b-a)/2;return graphFigure('Трапеция: высота показана внутренним отрезком.',[panel('','Верхнее основание '+a+', нижнее '+b+', высота '+h+'.',[-1,b+1,-1,h+1],[[[0,0],[b,0],[x+a,h],[x,h],[0,0]],[[x,0],[x,h]]],{axes:false})]);
}
