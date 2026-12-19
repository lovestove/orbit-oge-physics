import { test, expect, type Page } from '@playwright/test'
import { strToU8, zlibSync, strFromU8, unzlibSync } from 'fflate'
import { empty, type State } from '../src/model'
import { defaultMathState } from '../src/store'
import { subjectBank } from '../src/core/controlEvidence'
import { FIPI_JOURNAL, readJournal } from '../src/core/fipiJournal'

const button=(p:Page,name:string)=>p.getByRole('button',{name,exact:true})
async function student(p:Page) {
 const s=empty();s.setup=true;s.profile.duration=17;s.schemaVersion=2
 const m=defaultMathState();m.setup=true;m.profile.duration=23;s.subjects={mathematics:m}
 const packed=Buffer.from(zlibSync(strToU8(JSON.stringify(s)))).toString('base64')
 await p.addInitScript(v=>{if(!localStorage.getItem('orbit.state.1'))localStorage.setItem('orbit.state.1',v)},packed)
}
async function progress(p:Page):Promise<State>{
 const packed=await p.evaluate(()=>localStorage.getItem('orbit.state.1')!)
 return JSON.parse(strFromU8(unzlibSync(Buffer.from(packed,'base64'))))
}
const rows=async(p:Page)=>readJournal(await p.evaluate(k=>localStorage.getItem(k),FIPI_JOURNAL))
test('From ordinary Practice to official bank, then one self-mark; no copying or scoring on open',async({page:p,context})=>{
 await student(p);await p.goto('/#practice')
 await p.getByRole('tab',{name:'Банк ФИПИ'}).click()
 await expect(p.getByRole('heading',{name:'Открытый банк ФИПИ'})).toBeVisible()
 await expect(p.locator('.fipi-page iframe')).toHaveCount(0)
 expect(await rows(p)).toEqual([])
 // Keep CI offline. The live official subject/ID pages are checked separately on the same PC.
 await context.route('https://oge.fipi.ru/bank/**',route=>route.fulfill({contentType:'text/plain',body:'External destination test'}))
 const official=context.waitForEvent('page');await p.getByRole('link',{name:'Все задания по физике'}).click()
 const bank=await official;await bank.waitForLoadState();expect(bank.url()).toBe(subjectBank.physics);expect(await rows(p)).toEqual([]);await bank.close()
 await p.getByLabel('Номер или ссылка ФИПИ').fill('19dffd')
 const card=context.waitForEvent('page');await p.getByRole('link',{name:'Открыть задание на ФИПИ'}).click()
 const target=await card;await target.waitForLoadState();expect(target.url()).toBe(subjectBank.physics+'&qid=19DFFD');await target.close()
 expect(await rows(p)).toEqual([])
 await button(p,'Повторить').click();await p.reload()
 await expect(p.getByRole('link',{name:'Задание 19DFFD на ФИПИ'})).toBeVisible();await expect(p.getByLabel('Моя отметка: 19DFFD')).toHaveValue('again')
 await p.getByLabel('Моя отметка: 19DFFD').selectOption('done')
 expect((await rows(p)).map(r=>[r.id,r.mark])).toEqual([['19DFFD','done']])
 const state=await progress(p);expect(state.profile.duration).toBe(17);expect(state.subjects?.mathematics?.profile.duration).toBe(23)
 expect(state.bankAttempts||[]).toHaveLength(0);expect(state.exams).toHaveLength(0);expect(state.log).toHaveLength(0)
})
test('Group bookmarks, subject separation, filters, undo and 320px layout',async({page:p})=>{
 await p.setViewportSize({width:320,height:730});await student(p);await p.goto('/#fipi')
 await p.getByRole('tab',{name:'Математика',exact:true}).click()
 await expect(p.getByRole('link',{name:'Все задания по математике'})).toHaveAttribute('href',subjectBank.mathematics)
 const input=p.getByLabel('Номер или ссылка ФИПИ')
 await input.fill(subjectBank.mathematics+'&zid=77CC6F');await expect(p.getByRole('link',{name:'Открыть группу на ФИПИ'})).toHaveAttribute('href',subjectBank.mathematics+'&zid=77CC6F')
 await expect(button(p,'Получилось')).toHaveCount(0);await button(p,'На потом').click()
 await input.fill('D893F0');await button(p,'Повторить').click();await p.getByRole('button',{name:'На потом · 1',exact:true}).click()
 await expect(p.getByRole('link',{name:'Группа 77CC6F на ФИПИ'})).toBeVisible();await expect(p.getByRole('link',{name:'Задание D893F0 на ФИПИ'})).toHaveCount(0)
 await button(p,'Убрать 77CC6F из журнала').click();expect(await rows(p)).toHaveLength(1);await button(p,'Отменить удаление').click();expect(await rows(p)).toHaveLength(2)
 expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
 await p.getByRole('tab',{name:'Физика',exact:true}).click();await expect(p.getByRole('link',{name:'Группа 77CC6F на ФИПИ'})).toHaveCount(0)
 await input.fill(subjectBank.mathematics+'&qid=D893F0');await button(p,'На потом').click();await expect(p.getByRole('alert')).toContainText('переключи предмет')
 expect(await rows(p)).toHaveLength(2)
})
test('Loopback handoff pre-fills the right subject and reference only; cross-tab journal refresh',async({page:p,context})=>{
 await student(p);await p.goto('/#fipi/mathematics:task:D893F0')
 await expect(p).toHaveURL(/#fipi$/);await expect(p.getByLabel('Номер или ссылка ФИПИ')).toHaveValue('D893F0')
 await expect(p.getByRole('tab',{name:'Математика',exact:true})).toHaveAttribute('aria-selected','true')
 expect(await rows(p)).toHaveLength(0)
 const other=await context.newPage();await other.goto('/#fipi');await button(p,'На потом').click()
 await expect(other.getByRole('link',{name:'Задание D893F0 на ФИПИ'})).toBeVisible();await expect(p.getByLabel('Моя отметка: D893F0')).toHaveValue('saved')
 await other.getByLabel('Моя отметка: D893F0').selectOption('done')
 await expect(p.getByLabel('Моя отметка: D893F0')).toHaveValue('done')
})
test('Unknown journal is preserved and does not block visiting an official card',async({page:p})=>{
 await student(p);const future='{"version":12,"rows":[{"future":true}]}'
 await p.addInitScript(({key,data})=>localStorage.setItem(key,data),{key:FIPI_JOURNAL,data:future})
 await p.goto('/#fipi');await expect(p.getByRole('alert')).toContainText('Старые записи не изменены')
 await p.getByLabel('Номер или ссылка ФИПИ').fill('19DFFD');await button(p,'На потом').click()
 expect(await p.evaluate(k=>localStorage.getItem(k),FIPI_JOURNAL)).toBe(future)
 await expect(p.getByRole('link',{name:'Открыть задание на ФИПИ'})).toHaveAttribute('href',subjectBank.physics+'&qid=19DFFD')
})
