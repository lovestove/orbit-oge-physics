import {test,expect,type Page} from '@playwright/test'
import {strToU8,zlibSync,strFromU8,unzlibSync} from 'fflate'
import {empty,type State} from '../src/model'
import {defaultMathState} from '../src/store'
import {topics} from '../src/content'
import {extraPhysicsBank} from '../src/physicsTransferDrills'
import {holdoutForms} from '../src/holdoutPhysics'
const button=(p:Page,name:string)=>p.getByRole('button',{name,exact:true})
async function synthetic(p:Page){
 const state=empty();state.setup=true;state.profile.duration=17;state.schemaVersion=2
 const math=defaultMathState();math.setup=true;math.profile.duration=23;state.subjects={mathematics:math}
 state.log=topics.slice(0,10).map((t,i)=>({id:t.id,at:Date.now()-200000-i*1000,task:'t'+i,template:'distinct'+i,kind:'practice',ok:true,hints:0,seed:1,difficulty:1,n:t.numbers[0],confidence:2,seconds:25}))
 const packed=Buffer.from(zlibSync(strToU8(JSON.stringify(state)))).toString('base64')
 await p.addInitScript(v=>{if(!localStorage.getItem('orbit.state.1'))localStorage.setItem('orbit.state.1',v)},packed)
}
async function state(p:Page):Promise<State>{const b=await p.evaluate(()=>localStorage.getItem('orbit.state.1')!);return JSON.parse(strFromU8(unzlibSync(Buffer.from(b,'base64'))))}
test('Незнакомый контроль: сохранить снимок до старта, подтвердить попытку до ключа, исключить повтор',async({page:p})=>{
 await synthetic(p);await p.goto('/#exam');await button(p,'Начать незнакомый контроль').click()
 const first=await p.evaluate(()=>JSON.parse(localStorage.getItem('orbit.exam.v1')!));expect(first.mock.before.range).toHaveLength(2)
 await expect(p.locator('.ex-prompt').first()).toContainText(holdoutForms[0].questions[0].prompt)
 await expect(p.locator('.ex-solution')).toHaveCount(0)
 await p.locator('.ex label input').fill(holdoutForms[0].questions[0].key)
 await p.reload();await expect(p.locator('.ex label input')).toHaveValue(holdoutForms[0].questions[0].key)
 await button(p,'Завершить пробник').click();await p.getByRole('checkbox',{name:/полноценная самостоятельная попытка/}).check()
 await button(p,'Сдать ответы').click();await button(p,'Сохранить результат').click();await expect(p.getByText(/До открытия:/)).toBeVisible()
 const persisted=await state(p);expect(persisted.exams[0].mock?.before).toEqual(first.mock.before);expect(persisted.exams[0].mock?.use).toBe('control')
 await button(p,'К пробникам').click();await p.getByRole('combobox',{name:'Контрольный вариант'}).selectOption('0');await button(p,'Повторить контроль').click()
 await button(p,'Завершить пробник').click();await button(p,'Сдать ответы').click();await button(p,'Сохранить результат').click()
 const after=await state(p);expect(after.exams[1].mock?.exposure).toBe('repeat');expect(after.exams[1].mock?.use).toBe('practice');expect(after.profile.duration).toBe(17)
})
test('Реальный план дачи на телефоне виден до ответа; общий рисунок доступен и в № 2',async({page:p})=>{
 await p.setViewportSize({width:320,height:720});await synthetic(p);await p.goto('/#math-exam/plan')
 await expect(p.getByRole('heading',{name:/Банк заданий ОГЭ/})).toBeVisible()
 const figures=p.locator('figure');await expect(figures.first()).toBeVisible();await expect(p.getByText(/1 — жилой дом/)).toHaveCount(0)
 expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
 await button(p,'№2').click();await expect(figures.first()).toBeVisible()
})
test('Настройка приватности и добровольное сравнение по умолчанию не меняют журнал',async({page:p})=>{
 await synthetic(p);await p.goto('/#stats');await p.getByText('Личное сравнение двух способов учиться · по желанию',{exact:true}).click()
 expect((await state(p)).pilot).toBeUndefined();await button(p,'Согласна начать локальное сравнение').click();await button(p,'Начать следующую пробу').click()
 expect((await state(p)).pilot?.trials).toHaveLength(1)
 await p.goto('/#settings');await p.getByLabel('Новый локальный код').fill('854132');await p.getByLabel('Повтори код').fill('854132')
 await button(p,'Включить защиту прогресса').click();await button(p,'Закрыть мой прогресс сейчас').click();await expect(p.getByRole('heading',{name:'Личный прогресс закрыт'})).toBeVisible()
 await p.goto('/#stats');await expect(p.getByRole('heading',{name:'Аналитика'})).toHaveCount(0)
 await button(p,'Только редактор, без данных ученицы').click();await expect(p.getByRole('heading',{name:/Управление контентом/})).toBeVisible()
 await button(p,'Назад к закрытому профилю').click();await p.getByLabel('Код ученицы').fill('854132');await button(p,'Открыть мой профиль').click()
 await expect(p.getByRole('heading',{name:'Аналитика'})).toBeVisible();expect((await state(p)).log).toHaveLength(10)
})

test('Дополнительная физика: ответ зафиксирован до эталона, балл выставляется ровно один раз; закрытая форма не появляется',async({page:p})=>{
 await synthetic(p);await p.goto('/#exam/bank-1')
 await expect(p.getByRole('link',{name:/Открыть официальный банк ФИПИ/})).toHaveAttribute('href',/B24AFED7/)
 await expect(p.getByRole('button',{name:/^Новая постановка/})).toHaveCount(5)
 await button(p,'Новая постановка 1').click();await expect(p.locator('.ex-prompt')).toHaveText(extraPhysicsBank[1][0].prompt)
 await p.locator('.ex input').first().fill(extraPhysicsBank[1][0].key);await button(p,'Проверить ответ').click()
 expect((await state(p)).bankAttempts?.find(x=>x.n===1&&x.variant===1000)?.pts).toBe(2)
 await p.goto('/#exam/bank-18');await button(p,'Новая постановка 1').click()
 await button(p,'Сверить с эталоном').click();await expect(p.getByText(/Разбор открыт без ответа/)).toBeVisible();await expect(p.getByRole('button',{name:/Записать .* б\./})).toHaveCount(0)
 await button(p,'Новая постановка 2').click();await p.locator('.ex textarea').first().fill('Ответ синтетической проверки со своим объяснением.');await button(p,'Сверить с эталоном').click()
 await button(p,'Записать 1 б.').click();await expect(p.getByText(/Первичная самооценка сохранена: 1\/2/)).toBeVisible()
 expect((await state(p)).bankAttempts?.filter(x=>x.n===18).map(x=>[x.variant,x.assessment,x.pts])).toEqual([[1000,'seen',0],[1001,'self',1]])
})
