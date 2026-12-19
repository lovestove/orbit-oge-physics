import { test, expect } from '@playwright/test'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

test('Переключение предметов Физика ↔ Математика, сохранение состояния, CAS-проверка, лаборатории и аналитика', async ({ page: p }) => {
  const errors: string[] = []
  p.on('pageerror', e => errors.push(e.message))

  await p.goto('/')
  // Default subject is physics
  await expect(p.locator('html')).toHaveAttribute('data-subject', 'physics')
  await expect(p.getByRole('tab', { name: 'Физика' })).toHaveAttribute('aria-selected', 'true')

  // Switch to Mathematics instantly without reload
  await p.getByRole('tab', { name: 'Математика' }).click()
  await expect(p.locator('html')).toHaveAttribute('data-subject', 'mathematics')
  await expect(p.getByRole('tab', { name: 'Математика' })).toHaveAttribute('aria-selected', 'true')

  // Reload and verify chosen subject persists!
  await p.reload()
  await expect(p.locator('html')).toHaveAttribute('data-subject', 'mathematics')

  // Open Quadratic Equations calm lesson
  await p.goto('/#lesson/quadratic-eq')
  await expect(p.getByRole('heading', { level: 1, name: /Квадратные уравнения/ })).toBeVisible()
  await p.getByText('Почему это работает').click()
  await expect(p.getByText(/выделением полного квадрата/)).toBeVisible()

  // Launch interactive solve screen and test step-by-step checker + Math keyboard
  await p.getByRole('button', { name: /Решить самостоятельно/ }).click()
  await p.getByText(/Пошаговая проверка решения/).click()
  await expect(p.getByLabel('Следующий шаг преобразования')).toBeVisible()
  await p.getByRole('button', { name: 'Клавиатура' }).click()
  await expect(p.getByRole('group', { name: 'Математическая клавиатура' })).toBeVisible()

  // Test Math Labs: Visual, Dynamic Geometry, Function Lab, Proof Trainer, Fluency Trainer
  await p.goto('/#lab/geometry')
  await expect(p.getByRole('heading', { name: 'Теорема Пифагора' })).toBeVisible()
  await p.getByRole('button', { name: 'Показать строгое доказательство' }).click()
  await expect(p.getByText(/Ч\.т\.д\./)).toBeVisible()

  await p.goto('/#lab/functions')
  await expect(p.getByRole('button', { name: /Прямая y = m/ })).toBeVisible()

  await p.goto('/#proofs')
  await expect(p.getByText(/Граф фактов/)).toBeVisible()

  await p.goto('/#fluency')
  await expect(p.getByText(/Тренажёр вычислительной беглости/)).toBeVisible()

  // Math OGE 2027 Exam Simulator with FIPI Reference Sheet & Geometry >= 2
  await p.goto('/#exam')
  await expect(p.getByRole('heading', { name: /Симулятор ОГЭ по математике 2027/ })).toBeVisible()
  await p.getByRole('button', { name: 'Справочные материалы' }).click()
  await expect(p.getByText(/Калькулятор на ОГЭ по математике запрещён/)).toBeVisible()
  await expect(p.getByRole('link',{name:/справочный лист у ФИПИ/})).toHaveAttribute('href',/fipi.ru/)

  // Unified 3-mode Analytics (Общая / Физика / Математика)
  await p.goto('/#stats')
  const analyticsTabs = p.getByRole('tablist', { name: 'Режим аналитики' })
  await analyticsTabs.getByRole('tab', { name: 'Общая' }).click()
  await expect(p.getByText(/Распределение времени между предметами/)).toBeVisible()
  await analyticsTabs.getByRole('tab', { name: 'Математика' }).click()
  await expect(p.getByText(/Ориентир по баллам ОГЭ · Математика/)).toBeVisible()

  // Unified World + Cross-Subject Projects
  await p.goto('/#world')
  await expect(p.getByText(/Межпредметные проекты/)).toBeVisible()

  // Switch back to Physics and confirm zero pollution
  await p.getByRole('tablist', { name: 'Выбор предмета' }).getByRole('tab', { name: 'Физика' }).click()
  await expect(p.locator('html')).toHaveAttribute('data-subject', 'physics')
  expect(errors).toEqual([])
})

test('Мобильная вёрстка 320px для всех разделов математики без горизонтальной прокрутки', async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 700 })
  await p.goto('/')
  await p.getByRole('tab', { name: 'Математика' }).click()

  for (const route of ['today', 'theory', 'route', 'map', 'formulas', 'practice', 'lesson/quadratic-eq', 'lesson/pythagoras', 'lab/visual', 'lab/geometry', 'lab/functions', 'proofs', 'fluency', 'exam', 'review', 'errors', 'stats', 'world']) {
    await p.goto('/#' + route)
    await p.waitForTimeout(150)
    await expect(p.locator('main')).not.toBeEmpty()
    expect(await p.evaluate(() => document.documentElement.scrollWidth), route).toBeLessThanOrEqual(320)
  }
})

test('Данные обучения по математике сохраняются: время задачи, счёт (<5 примеров), бэкап и таймер пробника', async ({ page: p }) => {
  const errors: string[] = []
  p.on('pageerror', e => errors.push(e.message))

  await p.goto('/')
  await p.getByRole('tab', { name: 'Математика' }).click()

  // 1) Open lesson -> check scaffold accepts normalized input (whitespace/plus) on negatives topic
  await p.goto('/#lesson/negatives')
  await p.getByText('Пробный шаг с подсказкой').click()
  await p.getByLabel('Запиши итоговое значение:').fill(' 3 ')
  await p.getByRole('button', { name: 'Проверить шаг' }).click()
  await expect(p.getByText(/Верно!/)).toBeVisible()

  // 2) Solve a math task after 1.5s and verify log + elapsed seconds > 0 survive reload
  await p.getByRole('button', { name: /Решить самостоятельно/ }).click()
  await p.waitForTimeout(1600)
  await p.getByRole('button', { name: 'Не знаю' }).click()
  await expect(p.getByText(/Разберём решение/)).toBeVisible()
  await p.reload()
  await p.goto('/#history')
  await expect(p.getByText(/отрицательные числа/i).first()).toBeVisible()
  await expect(p.getByText(/[1-9]\d*\s*с/).first()).toBeVisible()

  // 3) Fluency trainer saves even a single answer (<5) across reload
  await p.goto('/#fluency')
  await p.getByLabel('Ответ тренажёра').fill('42')
  await p.getByRole('button', { name: 'Проверить' }).click()
  await p.reload()
  await p.goto('/#stats')
  await p.getByRole('tablist', { name: 'Режим аналитики' }).getByRole('tab', { name: 'Математика' }).click()
  await expect(p.getByText(/1 серий беглости/)).toBeVisible()

  // 4) Math lab tab switch updates URL hash and persists across reload
  await p.goto('/#lab/visual')
  await p.getByRole('tab', { name: 'Графики' }).click()
  await expect(p).toHaveURL(/#lab\/functions$/)
  await p.reload()
  await expect(p.getByRole('button', { name: /Прямая y = m/ })).toBeVisible()

  // 5) Backup JSON includes both physics and mathematics and restores cleanly
  await p.goto('/#settings')
  const dl = p.waitForEvent('download')
  await p.getByRole('button', { name: 'Скачать JSON', exact: true }).click()
  const path = await (await dl).path()
  await p.evaluate(() => localStorage.clear())
  await p.reload()
  p.once('dialog', d => d.accept())
  await Promise.all([
    p.waitForEvent('load'),
    p.getByLabel('Восстановить копию').setInputFiles(path!)
  ])
  await p.waitForURL(/#today$/)
  await expect(p.locator('html')).toHaveAttribute('data-subject', 'mathematics')
  await p.goto('/#stats')
  await p.getByRole('tablist', { name: 'Режим аналитики' }).getByRole('tab', { name: 'Математика' }).click()
  await expect(p.getByText(/1 решений.*1 серий беглости/)).toBeVisible()

  expect(errors).toEqual([])
})

test('Таймер пробника по математике автоматически завершает экзамен по истечении времени', async ({ page: p }) => {
  await p.clock.install()
  await p.goto('/')
  await p.getByRole('tab', { name: 'Математика' }).click()
  await p.goto('/#exam')
  await p.getByLabel('Режим экзамена').selectOption('mini')
  await p.getByRole('button', { name: /Начать экзамен/ }).click()
  await expect(p.getByRole('timer')).toBeVisible()
  await p.clock.fastForward(30 * 60 * 1000 + 2000)
  await expect(p.getByRole('heading', { name: /Итоги пробника ОГЭ · Математика/ })).toBeVisible()
})

test('Автовосстановление из IndexedDB, если localStorage очистился, и наличие дневных снимков', async ({ page: p }) => {
  await p.goto('/')
  await p.getByRole('tab', { name: 'Математика' }).click()
  await p.goto('/#lesson/quadratic-eq')
  await p.getByRole('button', { name: /Решить самостоятельно/ }).click()
  await p.getByRole('button', { name: 'Не знаю' }).click()
  await expect(p.getByText(/Разберём решение/)).toBeVisible()
  // Allow debounced IndexedDB mirror to complete
  await p.waitForTimeout(700)

  // Simulate accidental clearing of localStorage
  await p.evaluate(() => localStorage.clear())
  await p.reload()

  // Progress MUST recover automatically from IndexedDB!
  await p.goto('/#history')
  await expect(p.getByText(/Квадратные уравнения/).first()).toBeVisible()

  await p.goto('/#settings')
  await expect(p.getByText(/Сохранение на компьютере/)).toBeVisible()
  await expect(p.getByText(/Автоснимки по дням/)).toBeVisible()
})
