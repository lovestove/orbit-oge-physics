import {useEffect,useState,type ReactNode} from 'react'
const key='orbit.localprivacy.v1',session='orbit.localprivacy.session'
type Lock={v:1;salt:string;digest:string}
const hex=(b:Uint8Array)=>Array.from(b,n=>n.toString(16).padStart(2,'0')).join('')
const bytes=(s:string)=>Uint8Array.from(s.match(/../g)||[],v=>parseInt(v,16))
function read():Lock|null{try{const v=JSON.parse(localStorage.getItem(key)||'null');return v?.v===1&&typeof v.digest==='string'?v:null}catch{return null}}
async function hash(pin:string,salt:string){
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits'])
 return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes(salt),iterations:210000},material,256)))
}
function announce(){window.dispatchEvent(new Event('orbit:privacy'))}
export function PrivacySettings(){
 const [pin,set]=useState(''),[confirmPin,repeat]=useState(''),[msg,say]=useState(''),[busy,wait]=useState(false),lock=read()
 return <section className="cozy-card stack"><h2>Кто видит мой прогресс</h2>
 <p>По умолчанию историю видит тот, кто пользуется этим браузером. На общем компьютере можно закрыть весь раздел ученицы кодом. Редактор учебных материалов останется доступен отдельно, без журнала, прогнозов и выгрузки ответов.</p>
 <small>Это защита экрана, не шифрование данных браузера. Для настоящего разделения пользователей используй разные профили ОС или браузера. Код локальный: не передаётся на сервер и не входит в экспорт.</small>
 {lock?<><p>Защита включена для новых вкладок. Чтобы вернуть доступ в этой вкладке, понадобится код.</p><button onClick={()=>{sessionStorage.removeItem(session);announce()}}>Закрыть мой прогресс сейчас</button>
 <label>Текущий код<input type="password" inputMode="numeric" value={pin} onChange={e=>set(e.target.value)}/></label>
 <button disabled={busy||!pin} onClick={async()=>{wait(true);try{if(await hash(pin,lock.salt)!==lock.digest)throw Error('Код не совпал.');localStorage.removeItem(key);sessionStorage.removeItem(session);set('');say('Защита выключена.');announce()}catch(e){say((e as Error).message)}finally{wait(false)}}}>Выключить защиту</button></>:<form className="stack" onSubmit={async e=>{e.preventDefault();if(!/^\d{6,12}$/.test(pin)||pin!==confirmPin){say('Введи один и тот же код из 6–12 цифр дважды.');return}wait(true);try{const salt=hex(crypto.getRandomValues(new Uint8Array(16))),digest=await hash(pin,salt);localStorage.setItem(key,JSON.stringify({v:1,salt,digest}));sessionStorage.setItem(session,salt);set('');repeat('');say('Защита включена. Запомни код.');announce()}catch{say('Не удалось включить защиту; используй HTTPS или localhost.')}finally{wait(false)}}}>
 <label>Новый локальный код<input type="password" inputMode="numeric" autoComplete="new-password" value={pin} onChange={e=>set(e.target.value)}/></label><label>Повтори код<input type="password" inputMode="numeric" autoComplete="new-password" value={confirmPin} onChange={e=>repeat(e.target.value)}/></label><button disabled={busy}>Включить защиту прогресса</button></form>}{msg&&<p role="status">{msg}</p>}</section>
}
export function PrivacyGate({children,editor}:{children:ReactNode;editor:ReactNode}) {
 const [seq,bump]=useState(0),[admin,author]=useState(false),[pin,set]=useState(''),[msg,say]=useState(''),[busy,wait]=useState(false);void seq
 useEffect(()=>{const update=()=>bump(i=>i+1);window.addEventListener('orbit:privacy',update);window.addEventListener('storage',update);return()=>{window.removeEventListener('orbit:privacy',update);window.removeEventListener('storage',update)}},[])
 const lock=read()
 if(!lock||sessionStorage.getItem(session)===lock.salt)return <>{children}</>
 return <main className="narrow stack" style={{maxWidth:760,margin:'2rem auto',padding:'1rem'}}>
 {admin?<><button onClick={()=>author(false)}>Назад к закрытому профилю</button>{editor}</>:<section className="cozy-card stack"><h1>Личный прогресс закрыт</h1><p>Для открытия профиля нужен локальный код ученицы. Редактор ниже показывает только учебные материалы.</p><form className="stack" onSubmit={async e=>{e.preventDefault();if(busy)return;wait(true);try{if(await hash(pin,lock.salt)!==lock.digest)throw Error('Код не совпал.');sessionStorage.setItem(session,lock.salt);set('');say('');announce()}catch(e){say((e as Error).message)}finally{wait(false)}}}><label>Код ученицы<input type="password" inputMode="numeric" value={pin} onChange={e=>set(e.target.value)}/></label><button disabled={busy}>Открыть мой профиль</button></form>{msg&&<p role="status">{msg}</p>}<button onClick={()=>author(true)}>Только редактор, без данных ученицы</button></section>}</main>
}
