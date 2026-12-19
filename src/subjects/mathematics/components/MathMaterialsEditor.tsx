import {useState} from 'react'
import {MATH_BASE_TOPICS,MATH_CONTENT_WARNING} from '../curriculum'
import {editableLesson,inspectMathMaterials,mathContentKey,type MathLocalContent} from '../localContent'
import {download} from '../../../actions'
const fresh=():MathLocalContent=>({version:1,lessons:[],items:[]})
export function MathMaterialsEditor(){
 const [raw,set]=useState(()=>localStorage.getItem(mathContentKey)||JSON.stringify(fresh(),null,2)),[msg,say]=useState(''),[topic,topicSet]=useState(MATH_BASE_TOPICS[0].id)
 const check=(apply:boolean)=>{try{const v=JSON.parse(raw) as MathLocalContent,r=inspectMathMaterials(v,MATH_BASE_TOPICS);if(apply){if(!confirm('Применить материалы математики в этом браузере? Ученические журналы и контрольные работы не изменятся.'))return;localStorage.setItem(mathContentKey,JSON.stringify(v));location.reload()}else say('Проверено: уроков '+v.lessons.length+', новых заданий '+v.items.length+'. Похожие формулировки: '+(r.duplicate.join(', ')||'не обнаружены')+'.')}catch(e){say((e as Error).message)}}
 return <details className="cozy-card orbit-deep"><summary>Редактор учебных материалов математики</summary><p>Правки локальные. Здесь только уроки, зависимости, упражнения, ответы и подсказки. Формы незнакомого контроля и личные данные в файл не входят.</p>{MATH_CONTENT_WARNING&&<p role="alert">{MATH_CONTENT_WARNING}</p>}
 <label>Урок для редактирования<select value={topic} onChange={e=>topicSet(e.target.value)}>{MATH_BASE_TOPICS.map(t=><option value={t.id} key={t.id}>{t.title}</option>)}</select></label><button onClick={()=>{try{const v=JSON.parse(raw) as MathLocalContent;if(!v.lessons.some(t=>t.id===topic))v.lessons.push(editableLesson(MATH_BASE_TOPICS.find(t=>t.id===topic)!));set(JSON.stringify(v,null,2))}catch{say('Сначала проверь JSON.')}}}>Добавить урок в редактор</button>
 <label>Загрузить JSON материалов<input type="file" accept=".json" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;try{const v=JSON.parse(await f.text());inspectMathMaterials(v,MATH_BASE_TOPICS);set(JSON.stringify(v,null,2));say('Импорт в черновик. Изменения ещё не применены.')}catch(e){say((e as Error).message)}}}/></label>
 <label>JSON материалов математики<textarea rows={12} value={raw} spellCheck={false} onChange={e=>set(e.target.value)}/></label><div className="flex"><button onClick={()=>check(false)}>Проверить материалы</button><button onClick={()=>check(true)}>Применить материалы</button><button onClick={()=>download('orbit-math-materials.json',raw)}>Скачать материалы</button></div>{msg&&<p role="status">{msg}</p>}</details>
}
