import {get,save,track} from './store'
import {topics,spec,question,signature} from './content'
import {rank,type Entry,type Session} from './model'
import { sessionLimit } from './core/sessionPlan'
export const flush=track()
export const go=(path:string)=>{location.hash=path;window.scrollTo(0,0)}
export function issue(id:string,level=1,kind:Entry['kind']='practice',method?:string){
 flush()
 const last=get().log.filter(e=>e.id===id).at(-1)
 let seed=Math.floor(Math.random()*500000)
 if(last&&kind!=='fact'){
 const prev=question(id,last.seed,last.difficulty)
 for(let i=0;i<24;i++){
 const next=question(id,seed,level)
 if(next.text!==prev.text&&(i>=10||signature(prev.text)!==signature(next.text)))break
 seed++
 }
 }
 save({draft:{id,level,kind,method,seed,value:'',hints:0,confidence:2,seconds:0}})
 go('solve')
}
export function start(diagnostic:boolean,minutes=get().profile.duration):void{
 if(get().session && get().session!.stage!=='done')return resume()
 go('plan/'+(diagnostic?'diagnostic-':'')+minutes)
}
export function beginPhysics(diagnostic:boolean,minutes=get().profile.duration){
 if(get().session && get().session!.stage!=='done')return resume()
 const session:Session={start:Date.now(),minutes,seconds:0,count:0,base:get().log.length,diagnostic,focus:'',visited:[],stage:'solve'}
 save({session});advance()
}
export function advance(){
 flush()
 const s=get().session!
 const state=get(),recent=state.log.slice(s.base).filter(e=>['diagnostic','session'].includes(e.kind))
 const count=recent.length,tail=recent.at(-1)
 if(count>=sessionLimit('physics',s.minutes,s.diagnostic)||count&&s.seconds>=s.minutes*60||!s.diagnostic&&count>=3&&recent.slice(-3).every(e=>!e.ok)){
 save({session:{...s,count,stage:'done'},draft:undefined});go('summary');return
 }
 const plan=rank(topics,state,spec,Date.now(),s.diagnostic)
 const item=(tail&&tail.hints===7&&recent.at(-2)?.id!==tail.id?plan.find(r=>r.topic.id===tail.id):null)||plan.find(r=>!s.diagnostic||!recent.some(e=>e.id===r.topic.id))||plan[0]
 const id=item.topic.id
 const learn=!s.diagnostic&&!s.visited.includes(id)&&(!item.s.count||item.s.p<.46)&&(!count||count%3===0)
 save({session:{...s,count,stage:learn?'learn':'solve',focus:id,visited:[...s.visited,id]}})
 if(learn)go('lesson/'+id)
 else issue(id,item.level,s.diagnostic?'diagnostic':'session')
}
export function resume():void{
 const {session:s,draft}=get()
 if(!s||s.stage==='done')return start(false)
 if(s.stage==='learn')go('lesson/'+s.focus)
 else if(draft&&['diagnostic','session'].includes(draft.kind))go('solve')
 else advance()
}
export function download(name:string,text:string){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
