import {test,expect,type Page} from '@playwright/test'
import {strToU8,zlibSync,strFromU8,unzlibSync} from 'fflate'
import {createHash} from 'node:crypto'
import {empty,type State} from '../src/model'
import {defaultMathState} from '../src/store'
import {subjectBank} from '../src/core/controlEvidence'
import {FIPI_JOURNAL} from '../src/core/fipiJournal'
const proj=new URL(subjectBank.physics).searchParams.get('proj')!,qid='ABC123',guid='12'.repeat(16)
const ref='../../docs/'+proj+'/questions/'+guid+'/synthetic.png',href=new URL(ref,'https://oge.fipi.ru/bank/questions.php').href
const pic=proj+'_'+createHash('sha1').update(href).digest('hex').slice(0,12)+'.png'
const raw={qid,project:proj,internal_guid:guid,url:subjectBank.physics+'&qid='+qid,source_url:subjectBank.physics,kes:['1.1 Учебная тема'],task_number:qid,answer:'this-field-is-not-a-verified-key',
 text:'Учебное условие для синтетической проверки.',options:[{value:'1',text:'Учебный вариант'}],image_refs:[ref],local_images:['C:\\private\\images\\'+pic],
 html:'<div class="qblock"><form><input type="hidden" value="TEST-NOT-CONTENT"><table><tr><td class="cell_0"><p>Учебное условие. <m:math><m:mfrac><m:mn>1</m:mn><m:mn>3</m:mn></m:mfrac></m:math></p><table><tr><td>А</td><td>Б</td></tr></table><script>ShowPictureQ("'+ref+'")</script><object></object></td></tr></table></form></div>'}
const json=(v:string)=>({name:'tasks.jsonl',mimeType:'application/x-ndjson',buffer:Buffer.from(v,'utf8')})
async function setup(page:Page){
 const s=empty();s.setup=true;s.schemaVersion=2;s.profile.duration=17
 const m=defaultMathState();m.setup=true;m.profile.duration=23;s.subjects={mathematics:m}
 const pack=Buffer.from(zlibSync(strToU8(JSON.stringify(s)))).toString('base64')
 await page.addInitScript(({p,k})=>{if(!localStorage.getItem('orbit.state.1'))localStorage.setItem('orbit.state.1',p);if(!localStorage.getItem(k))localStorage.setItem(k,'{"version":1,"rows":[]}')},{p:pack,k:FIPI_JOURNAL})
}
async function profile(p:Page):Promise<State>{const s=await p.evaluate(()=>localStorage.getItem('orbit.state.1')!);return JSON.parse(strFromU8(unzlibSync(Buffer.from(s,'base64'))))}
test('On-device file import → figures, first answer, self-review, repeat and analytics without scores or profile changes',async({page:p})=>{
 await setup(p);await p.setViewportSize({width:320,height:760});const outbound:string[]=[]
 await p.route('https://oge.fipi.ru/**',async r=>{outbound.push(r.request().url());await r.abort()})
 await p.goto('/#fipi');const lib=p.locator('.orig-library')
 await lib.getByLabel('Только JSONL').setInputFiles(json(JSON.stringify(raw)))
 await expect(lib.getByRole('heading',{name:'Задание ABC123'})).toBeVisible()
 await expect(lib.locator('.orig-statement math mfrac')).toHaveCount(1);await expect(lib.locator('.orig-statement table td')).toHaveCount(2)
 await expect(lib.locator('.orig-statement input,.orig-statement script,.orig-statement object,.orig-statement form')).toHaveCount(0)
 await expect(lib.getByText(/Не все рисунки или формулы доступны/)).toContainText('0 из 1')
 await expect(lib).not.toContainText('TEST-NOT-CONTENT');await expect(lib).not.toContainText(raw.answer)
 const pixels=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=4;c.getContext('2d')!.fillRect(0,0,2,2);return c.toDataURL('image/png').split(',')[1]})
 await lib.getByLabel('Добавить рисунки').setInputFiles({name:pic,mimeType:'image/png',buffer:Buffer.from(pixels,'base64')})
 await expect(lib.locator('img.orig-inline-img')).toHaveJSProperty('naturalWidth',4);await expect(lib.locator('img.orig-inline-img')).toHaveAttribute('src',/^blob:/)
 await lib.getByLabel('Только JSONL').setInputFiles(json(JSON.stringify(raw)));await expect(lib.getByRole('status')).toContainText('Дубликатов: 1')
 await lib.getByLabel('Твой ответ или решение').fill('1/3');await lib.getByLabel('Как ты решала?').selectOption('independent');await lib.getByRole('button',{name:'Записать попытку'}).click()
 await expect(lib.getByLabel('Статус попытки 1')).toHaveValue('unknown');await lib.getByLabel('Статус попытки 1').selectOption('self-review')
 await lib.getByLabel('Твой ответ или решение').fill('повтор');await lib.getByLabel('Как ты решала?').selectOption('independent');await lib.getByRole('button',{name:'Записать попытку'}).click()
 await expect(lib.getByLabel('Статус попытки 2')).toHaveValue('unknown');await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));await p.waitForFunction(()=>!!navigator.serviceWorker.controller);await p.context().setOffline(true);await p.reload()
 await expect(lib.getByLabel('Статус попытки 1')).toHaveValue('self-review');await expect(lib.locator('img.orig-inline-img')).toHaveJSProperty('naturalWidth',4);await p.context().setOffline(false)
 await lib.getByRole('link',{name:'К аналитике'}).click();const stats=p.getByRole('region',{name:'Оригиналы ФИПИ в аналитике'})
 await expect(stats).toContainText('Записано попыток: 2');await expect(stats).toContainText('Без проверки: 1');await expect(stats).toContainText('повторить 1')
 await expect(stats.locator('.orig-facts b')).toHaveText(['1 / 1','1','1']);await expect(stats).toContainText('Ответов, проверенных по ключу: 0')
 await stats.getByText('По темам КЭС и заданиям',{exact:true}).click();await expect(stats).toContainText('1.1 Учебная тема')
 await stats.getByText('История по номерам карточек',{exact:true}).click();await stats.locator('details details').getByRole('link',{name:'№ ABC123',exact:true}).click()
 await expect(lib.getByRole('heading',{name:'Задание ABC123'})).toBeVisible()
 await expect(p.locator('html')).toHaveJSProperty('scrollWidth',320);expect(outbound).toEqual([])
 const state=await profile(p);expect([state.profile.duration,state.subjects?.mathematics?.profile.duration]).toEqual([17,23]);expect(state.log).toHaveLength(0);expect(state.exams).toHaveLength(0);expect(state.bankAttempts||[]).toHaveLength(0)
 expect(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)!).rows,FIPI_JOURNAL)).toEqual([])
})
test('Malformed batch and spoofed source rejected; wrong-type raster and absent assets do not erase a valid row',async({page:p})=>{
 await setup(p);await p.goto('/#fipi');const lib=p.locator('.orig-library')
 const input=lib.getByLabel('Только JSONL')
 await input.setInputFiles(json(JSON.stringify(raw)+'\n{'));await expect(lib.getByRole('alert')).toContainText('Строка 2')
 await expect(lib.getByRole('heading',{name:'Задание ABC123'})).toHaveCount(0)
 await input.setInputFiles(json(JSON.stringify({...raw,url:'https://example.invalid/not-fipi'})));await expect(lib.getByRole('alert')).toContainText('не согласуются')
 await input.setInputFiles(json(JSON.stringify(raw)));await expect(lib.getByRole('heading',{name:'Задание ABC123'})).toBeVisible()
 await lib.getByLabel('Добавить рисунки').setInputFiles({name:pic,mimeType:'image/png',buffer:Buffer.from('not an image')});await expect(lib.getByRole('status')).toContainText('Отклонено неподходящих рисунков: 1')
 await expect(lib.getByText(/Не все рисунки или формулы доступны/)).toContainText('0 из 1')
 await input.setInputFiles(json(JSON.stringify({...raw,internal_guid:'13'.repeat(16)})));await expect(lib.getByRole('alert')).toContainText('Конфликт номера и GUID')
 await p.getByRole('tab',{name:'Математика',exact:true}).click();await expect(lib.getByRole('heading',{name:'Задание ABC123'})).toHaveCount(0)
})
