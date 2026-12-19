// Authored, structured paths only. Never render untrusted HTML/SVG.
export type XY = [number,number];
export type ExamPanel = {label:string; description:string; bounds:[number,number,number,number]; lines:XY[][]; dots?:XY[]; letters?:[number,number,string][]; axes?:boolean; step?:number};
export type ExamFigureData = {caption:string; panels:ExamPanel[]; large?:boolean;table?:{headers:string[];rows:string[][]}};
export const panel=(label:string,description:string,bounds:ExamPanel['bounds'],lines:XY[][],rest:Partial<Pick<ExamPanel,'dots'|'letters'|'axes'|'step'>>={}):ExamPanel=>({label,description,bounds,lines,...rest});
export function plotFn(f:(x:number)=>number, from:number,to:number,n=60):XY[]{return Array.from({length:n+1},(_,i)=>{const x=from+(to-from)*i/n;return [x,f(x)] as XY})}
