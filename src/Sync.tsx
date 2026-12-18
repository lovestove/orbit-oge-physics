import {useState} from 'react'
import {backup,restore} from './store'
const encode=(value:Uint8Array)=>Array.from(value,b=>b.toString(16).padStart(2,'0')).join('')
async function cryptKey(secret:string){
 if(!/^[0-9a-f]{64}$/.test(secret))throw Error('Нужен ключ из 64 символов')
 const raw=Uint8Array.from(secret.match(/../g)!,s=>parseInt(s,16))
 const token=encode(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)))
 const key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt'])
 return {token,key}
}
export function Sync(){
 const [secret,set]=useState(''),[msg,report]=useState(''),[busy,lock]=useState(false)
 async function sync(upload:boolean){
 lock(true)
 try{
 const {token,key}=await cryptKey(secret.trim())
 const path='/api/orbit',headers={Authorization:'Bearer '+token}
 if(upload){
 if(!confirm('Передать зашифрованный прогресс на настроенный сервер ORBIT и заменить предыдущую серверную копию?'))return
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(backup()))
 const r=await fetch(path,{method:'PUT',headers,body:new Blob([iv,bytes]),redirect:'error'})
 if(r.status!==204)throw Error()
 report('Зашифрованная копия передана')
 }else{
 const r=await fetch(path,{headers,cache:'no-store',redirect:'error'})
 if(!r.ok||r.headers.get('Content-Type')!=='application/octet-stream')throw Error()
 const bytes=await r.arrayBuffer()
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12))
 restore(new TextDecoder().decode(data))
 }
 }catch{report('Проверь ключ, подключение и настройку сервера синхронизации.')}finally{lock(false)}
 }
 return <details className="panel"><summary>Синхронизация со своим сервером</summary><div className="stack">
 <p>Нужен модуль из DEPLOYMENT.md. Переносится весь прогресс по твоей команде. Изменения двух устройств не объединяются. Сохрани локальную копию перед заменой.</p>
 <label>Секретный ключ<input type="password" autoComplete="off" value={secret} onChange={e=>set(e.target.value)}/></label>
 <div className="flex"><button disabled={busy} onClick={()=>sync(true)}>Отправить копию</button><button disabled={busy} onClick={()=>sync(false)}>Получить копию</button></div><span role="status">{msg}</span></div></details>
}
