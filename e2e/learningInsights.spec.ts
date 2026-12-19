import { test, expect, type Page } from '@playwright/test'
import { strToU8, zlibSync, unzlibSync, strFromU8 } from 'fflate'
import { empty, type State } from '../src/model'
import { defaultMathState } from '../src/store'

async function seed(page: Page) {
  const state = empty(), math = defaultMathState()
  state.setup=true; state.profile.duration=17; state.profile.available=60
  math.setup=true; math.profile.duration=23; math.profile.available=60
  state.subjects={mathematics:math}; state.schemaVersion=2
  const blob = Buffer.from(zlibSync(strToU8(JSON.stringify(state)))).toString('base64')
  await page.addInitScript(value => { if(!localStorage.getItem('orbit.state.1')) localStorage.setItem('orbit.state.1',value) },blob)
}
async function persisted(page:Page): Promise<State> {
  const raw=await page.evaluate(()=>localStorage.getItem('orbit.state.1'))
  return JSON.parse(strFromU8(unzlibSync(Buffer.from(raw!,'base64'))))
}
test('Plans keep selected subject minutes, have no session side effects, and resume survives reload',async({page:p})=>{
  await seed(p); await p.goto('/#today')
  await p.getByRole('button',{name:'План занятия · 17 мин'}).click()
  await expect(p.getByRole('heading',{name:'Перед стартом'})).toBeVisible()
  await expect(p.getByRole('spinbutton')).toHaveValue('17')
  expect((await persisted(p)).session).toBeUndefined()
  await p.getByRole('button',{name:'Начать занятие · 17 мин'}).click()
  await expect(p).toHaveURL(/#(lesson\/|solve)/)
  const session=(await persisted(p)).session!
  expect(session.minutes).toBe(17)
  await p.goto('/#today'); await p.reload()
  await expect(p.getByRole('button',{name:'Только 5 минут'})).toHaveCount(0)
  await p.getByRole('button',{name:'Продолжить · 17 мин'}).click()
  expect((await persisted(p)).session?.start).toBe(session.start)
  await p.goto('/#today'); await p.getByRole('tablist',{name:'Выбор предмета'}).getByRole('tab',{name:'Математика'}).click()
  await p.getByRole('button',{name:'План занятия · 23 мин'}).click()
  await expect(p.getByRole('spinbutton')).toHaveValue('23')
  await p.getByRole('button',{name:'Начать занятие · 23 мин'}).click()
  await expect(p).toHaveURL(/#(lesson\/|solve)/)
  const result=await persisted(p)
  expect(result.subjects?.mathematics?.session?.minutes).toBe(23);expect(result.session?.start).toBe(session.start)
})
test('A numbered drill writes the first answer, not its retry; subject analytics stay separate',async({page:p})=>{
  await seed(p);await p.goto('/#stats')
  const tabs=p.getByRole('tablist',{name:'Режим аналитики'})
  await tabs.getByRole('tab',{name:'Математика'}).click()
  await p.getByRole('button',{name:'Номера ОГЭ',exact:true}).click()
  await p.getByRole('button',{name:'Номер 7, нет данных',exact:true}).click()
  await p.getByRole('link',{name:'Тренировать № 7'}).click()
  await expect(p).toHaveURL(/#exam\/bank-7$/)
  const input=p.getByPlaceholder('Твой ответ').first(), check=p.getByRole('button',{name:'Проверить',exact:true}).first()
  await input.fill('999999'); await check.click()
  await input.fill('111111'); await check.click()
  await p.goto('/#stats');await p.reload()
  await p.getByRole('button',{name:'Номера ОГЭ',exact:true}).click()
  await p.getByRole('button',{name:'Номер 7, есть результаты',exact:true}).click()
  await expect(p.getByText('Банк заданий · 1',{exact:true})).toBeVisible()
  await expect(p.getByText(/Твой ответ: 999999/)).toBeVisible()
  await tabs.getByRole('tab',{name:'Физика'}).click()
  await p.getByRole('button',{name:'Номера ОГЭ',exact:true}).click()
  await expect(p.getByRole('button',{name:'Номер 7, нет данных',exact:true})).toBeVisible()
  const state=await persisted(p)
  expect(state.bankAttempts || []).toHaveLength(0);expect(state.subjects!.mathematics!.bankAttempts).toHaveLength(1)
})
test('New skipped practice stores an honest replay that survives reload; mobile view fits',async({page:p})=>{
  await p.setViewportSize({width:320,height:700});await seed(p);await p.goto('/#lesson/ohm')
  await p.getByRole('button',{name:'Решить самостоятельно',exact:true}).click()
  await p.getByRole('button',{name:'Не знаю',exact:true}).click()
  await p.goto('/#stats'); await p.reload()
  await p.getByRole('group',{name:'Виды результатов'}).getByRole('button',{name:'Ошибки'}).click()
  await p.locator('.orbit-pane details summary').first().click()
  await expect(p.getByText(/Твой ответ:/)).toBeVisible()
  const last=(await persisted(p)).log.at(-1)!
  expect(last.skipped).toBe(true);expect(last.review?.steps.length).toBeGreaterThan(0)
  expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})
