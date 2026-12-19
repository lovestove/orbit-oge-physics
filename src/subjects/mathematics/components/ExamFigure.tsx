import { useId, useRef } from 'react';
import './examFigure.css';
import type { ExamFigureData,ExamPanel } from '../examFigureData';
function Picture({p,large}:{p:ExamPanel;large?:boolean}){
  const id=useId().replace(/:/g,'');
  const [x0,x1,y0,y1]=p.bounds, step=p.step??1;
  const s=Math.min(190/(x1-x0),126/(y1-y0));
  const x=(n:number)=>112+s*(n-(x0+x1)/2), y=(n:number)=>77-s*(n-(y0+y1)/2);
  const grid=(a:number,b:number)=>Array.from({length:Math.max(0,Math.floor(b/step)-Math.ceil(a/step)+1)},(_,i)=>(Math.ceil(a/step)+i)*step);
  const gx=grid(x0,x1),gy=grid(y0,y1);
  return <svg viewBox="0 0 224 162" role="img" aria-label={p.label+': '+p.description} style={{width:'100%',minWidth:0,maxHeight:large?340:180}}>
    <title>{p.label+': '+p.description}</title><defs><clipPath id={id}><rect x={x(x0)-2} y={y(y1)-2} width={s*(x1-x0)+4} height={s*(y1-y0)+4}/></clipPath></defs>
    <g fill="none" stroke="currentColor" opacity=".19" strokeWidth=".8">{gx.map(v=><path key={v} d={'M'+x(v)+' '+y(y0)+'V'+y(y1)}/>)}{gy.map(v=><path key={v} d={'M'+x(x0)+' '+y(v)+'H'+x(x1)}/>)}</g>
    {p.axes!==false&&<g fill="currentColor" fontSize="10" fontFamily="sans-serif"><path d={'M'+x(x0)+' '+y(0)+'H'+x(x1)+' M'+x(0)+' '+y(y0)+'V'+y(y1)} fill="none" stroke="currentColor" strokeWidth="1.3"/><text x={x(x1)+3} y={y(0)-3}>x</text><text x={x(0)+3} y={y(y1)-3}>y</text><text x={x(0)-8} y={y(0)+11}>0</text>{gx.includes(1)&&<text x={x(1)} y={y(0)+11}>1</text>}{gy.includes(1)&&<text x={x(0)-10} y={y(1)}>1</text>}</g>}
    <g clipPath={'url(#'+id+')'} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">{p.lines.map((line,i)=><polyline key={i} points={line.map(([a,b])=>x(a)+','+y(b)).join(' ')}/>)}{p.dots?.map(([a,b],i)=><circle key={i} cx={x(a)} cy={y(b)} r="2.5" fill="currentColor"/>)}</g>
    {p.letters?.map(([a,b,v],i)=><text key={i} x={x(a)+3} y={y(b)-4} fill="currentColor" fontSize="11">{v}</text>)}
  </svg>
}
export function ExamFigure({figure}:{figure:ExamFigureData}){
  const modal=useRef<HTMLDialogElement>(null);
  const panels=(expanded:boolean)=><div className="orbit-ex-panels" tabIndex={expanded?0:undefined} aria-label={expanded?'Увеличенное изображение, прокручивается по горизонтали':undefined}>{figure.table&&<div className="orbit-ex-table-wrap"><table><caption className="orbit-ex-table-caption">{figure.caption}</caption><thead><tr>{figure.table.headers.map((v,i)=><th key={i} scope="col">{v}</th>)}</tr></thead><tbody>{figure.table.rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>}{figure.panels.map((p,i)=><div key={i} style={{minWidth:0}}>{p.label&&<small><strong>{p.label}</strong></small>}<Picture p={p} large={expanded||figure.large}/></div>)}</div>;
  return <figure className="orbit-ex-figure"><figcaption>{figure.caption}</figcaption>{panels(false)}<button type="button" onClick={()=>modal.current?.showModal()}>{figure.table&&!figure.panels.length?'Увеличить таблицу':'Увеличить рисунок'}</button><dialog ref={modal} aria-label={figure.caption} className="orbit-ex-dialog"><button type="button" autoFocus onClick={()=>modal.current?.close()}>Закрыть</button><p>{figure.caption}</p><small>На узком экране рисунок можно прокручивать вбок.</small>{panels(true)}</dialog></figure>
}
