import {PrivacySettings} from './core/PrivacyGate'
import {StudyPilot} from './core/PilotPanel'
import {learningCsv} from './core/csvReport'
import { PlanSteps } from './core/PlanSteps'
import { StudyInsights } from './core/StudyInsights'
import { physicsDaySeconds } from './core/evidence'
import { beginPhysics } from './actions'
import { Sync } from './Sync'
import { useState } from 'react'
import { Award, ChartNoAxesColumn, History, Settings2, Sparkles, Volume2, VolumeX, Link2, AlertTriangle } from 'lucide-react'
import { get, save, useData, backup, restore, restoreSnapshotDay, useVaultStatus, getGame, updateGame, getActiveSubject, getMath, saveMath } from './store'
import { linkBackupFile, reconnectBackupFile, openAndLinkBackupFile, unlinkBackupFile } from './vault'
import { start, go, download } from './actions'
import { topics, spec, inspect, course, contentKey, base, question, find } from './content'
import { calendar, day, skills, forecast, daysLeft, type State } from './model'
import { getWeeklyRhythm, levelFromXp, type InterfaceMode } from './game'
import { Ori } from './Ori'
import { ACHIEVEMENTS } from './gameData'
import { MATH_TOPICS, findMathTopic } from './subjects/mathematics/curriculum'
import { mathSkills, forecastMath, summarizeNof1 } from './subjects/mathematics/model'
import { detectCrossSubjectGaps } from './core/crossSubject'
import { startCrossSubjectRepair } from './subjects/mathematics/mathActions'
import { MathAdminAudit } from './subjects/mathematics/components/MathPages'

function ProfileTabs({ active }: { active: 'profile' | 'stats' | 'history' | 'settings' }) {
  return (
    <div className="subtabs" role="tablist" aria-label="Разделы профиля">
      <a href="#profile" role="tab" aria-selected={active === 'profile'} className={active === 'profile' ? 'is-active' : ''}><Award size={16} /> Прогресс</a>
      <a href="#stats" role="tab" aria-selected={active === 'stats'} className={active === 'stats' ? 'is-active' : ''}><ChartNoAxesColumn size={16} /> Аналитика</a>
      <a href="#history" role="tab" aria-selected={active === 'history'} className={active === 'history' ? 'is-active' : ''}><History size={16} /> История</a>
      <a href="#settings" role="tab" aria-selected={active === 'settings'} className={active === 'settings' ? 'is-active' : ''}><Settings2 size={16} /> Настройки</a>
    </div>
  )
}

function ProfileForm({ initial = false }: { initial?: boolean }) {
  const [p, set] = useState(get().profile)
  return (
    <form className="stack cozy-card" onSubmit={e => { e.preventDefault(); save({ profile: p, setup: true }); if (initial) beginPhysics(true, p.duration); else go('today') }}>
      {!initial && <h2 style={{ margin: 0 }}>Цели ОГЭ · Физика</h2>}
      <div className="two-col">
        <label>Цель на ОГЭ<select value={p.goal} onChange={e => set({ ...p, goal: +e.target.value })}>{[3, 4, 5].map(n => <option key={n}>{n}</option>)}</select></label>
        <label>Мой уровень<select value={p.level} onChange={e => set({ ...p, level: +e.target.value })}><option value={1}>Начинаю с основ</option><option value={2}>Знаю часть тем</option><option value={3}>Уверенно решаю</option></select></label>
      </div>
      <label>Дата экзамена · можно указать позже<input type="date" value={p.date} onChange={e => set({ ...p, date: e.target.value })} /></label>
      <div className="two-col">
        <label>Доступно минут в день<input type="number" min="1" max="600" required value={p.available || ''} onChange={e => set({ ...p, available: +e.target.value })} /></label>
        <label>Минут на занятие<input type="number" min="1" max="300" required value={p.duration || ''} onChange={e => set({ ...p, duration: +e.target.value })} /></label>
      </div>
      {initial && <PlanSteps subject="physics" minutes={p.duration || 15} diagnostic topic="" reason="" />}
      <div className="flex">
        <button className="primary">{initial ? 'Начать тест' : 'Сохранить'}</button>
        {initial && <button onClick={e => { if (e.currentTarget.form?.reportValidity()) { save({ profile: p, setup: true }); go('today') } }} type="button">Без диагностики</button>}
      </div>
    </form>
  )
}

function MathProfileForm() {
  const [p, set] = useState(getMath().profile)
  const [saved, setSaved] = useState(false)
  return (
    <form className="stack cozy-card" onSubmit={e => { e.preventDefault(); saveMath({ profile: p, setup: true }); setSaved(true); setTimeout(() => setSaved(false), 2000) }}>
      <h2 style={{ margin: 0 }}>Цели ОГЭ · Математика</h2>
      <div className="two-col">
        <label>Цель по математике<select value={p.goal} onChange={e => set({ ...p, goal: +e.target.value })}>{[3, 4, 5].map(n => <option key={n}>{n}</option>)}</select></label>
        <label>Уровень по математике<select value={p.level} onChange={e => set({ ...p, level: +e.target.value })}><option value={1}>Укрепляю базу 5–8 кл.</option><option value={2}>Знаю базу, нужна система</option><option value={3}>Решаю 2-ю часть</option></select></label>
      </div>
      <label>Дата экзамена по математике<input type="date" value={p.date} onChange={e => set({ ...p, date: e.target.value })} /></label>
      <div className="two-col">
        <label>Минут в день (математика)<input type="number" min="5" max="300" required value={p.available || ''} onChange={e => set({ ...p, available: +e.target.value })} /></label>
        <label>Длина занятия (мин)<input type="number" min="5" max="180" required value={p.duration || ''} onChange={e => set({ ...p, duration: +e.target.value })} /></label>
      </div>
      <div className="flex">
        <button className="primary">Сохранить настройки математики</button>
        {saved && <span className="pill-ok">Сохранено</span>}
      </div>
    </form>
  )
}

export function Setup() {
  const game = getGame()
  return (
    <section className="narrow stack">
      <div className="summary-hero cozy-card">
        <Ori body={game.pet.body} hat={game.pet.hat} neck={game.pet.neck} prop={game.pet.prop} mood="wave" size={86} />
        <div>
          <h1 style={{ margin: '0 0 6px' }}>Твой маршрут</h1>
          <p style={{ margin: 0 }}>Пять вопросов помогут выбрать удобную точку старта. Сложные задачи можно спокойно пропускать.</p>
        </div>
      </div>
      <ProfileForm initial />
    </section>
  )
}

function csv(s:State){download('orbit.csv',learningCsv(s))}

function formatTime(ms: number | null) {
  if (!ms) return ''
  const d = new Date(ms)
  return d.toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })
}

function Backups() {
  const state = useData(), vault = useVaultStatus(), [msg, set] = useState('')
  const handleLink = async () => {
    set('')
    const r = await linkBackupFile('ORBIT-Аня.json')
    if (r.ok) set('Готово! Теперь каждое изменение автоматически записывается в файл на компьютере.')
    else if (r.error) set(r.error)
  }
  const handleReconnect = async () => {
    set('')
    const r = await reconnectBackupFile()
    if (r.ok) set('Автозапись в файл снова включена.')
    else if (r.error) set(r.error)
  }
  const handleOpen = async () => {
    set('')
    const r = await openAndLinkBackupFile(async raw => { await restore(raw) })
    if (!r.ok && r.error) set(r.error)
  }
  return (
    <section className="cozy-card stack">
      <h2 style={{ margin: 0 }}>Сохранение на компьютере</h2>
      <p style={{ margin: 0 }}>
        Всё сохраняется автоматически в двух местах браузера (с резервными снимками по дням)
        {vault.persisted === true ? ' — хранилище защищено от очистки.' : '.'}
      </p>

      {vault.fileSupported ? (
        <div className="stack" style={{ gap: 10, padding: 14, borderRadius: 14, background: 'var(--surface)' }}>
          {vault.fileState === 'connected' && (
            <>
              <strong style={{ fontSize: 14.5 }}>Файл привязан: {vault.fileName}</strong>
              <small className="muted">
                Каждое изменение сразу пишется на диск{vault.fileSavedAt ? ` · последний раз в ${formatTime(vault.fileSavedAt)}` : ''}.
                Даже если браузер сбросить, файл останется у тебя на ПК.
              </small>
              <div className="flex">
                <button type="button" onClick={handleLink}>Выбрать другой файл</button>
                <button type="button" onClick={() => void unlinkBackupFile()}>Отвязать</button>
              </div>
            </>
          )}
          {vault.fileState === 'needs_permission' && (
            <>
              <strong style={{ fontSize: 14.5 }}>Нужно одно нажатие после перезапуска браузера</strong>
              <small className="muted">Браузер помнит файл «{vault.fileName}», но просит подтвердить доступ к записи.</small>
              <div className="flex">
                <button type="button" className="primary" onClick={handleReconnect}>Включить автозапись в {vault.fileName}</button>
                <button type="button" onClick={() => void unlinkBackupFile()}>Отвязать</button>
              </div>
            </>
          )}
          {(vault.fileState === 'unlinked' || vault.fileState === 'error') && (
            <>
              <strong style={{ fontSize: 14.5 }}>Сохранять прямо в файл на ПК (рекомендуем)</strong>
              <small className="muted">
                Выбери один раз файл <b>ORBIT-Аня.json</b> (например, в «Документах» или Яндекс.Диске).
                Дальше сайт сам будет сохранять туда всё: задачи, пробники, опыты и настройки.
              </small>
              {vault.fileError && <small style={{ color: 'var(--rose-ink)' }}>{vault.fileError}</small>}
              <div className="flex">
                <button type="button" className="primary" onClick={handleLink}>Выбрать файл на ПК</button>
                <button type="button" onClick={handleOpen}>Открыть готовый файл</button>
              </div>
            </>
          )}
        </div>
      ) : (
        <small className="muted">
          Этот браузер не умеет сам писать в файл на диске — для максимальной надёжности открывай ORBIT в Chrome, Edge или Яндекс Браузере, либо периодически скачивай копию ниже.
        </small>
      )}

      <div className="flex">
        <button onClick={() => download('orbit-' + calendar(Date.now()) + '.json', backup())}>Скачать JSON</button>
        <button onClick={() => csv(state)}>Выгрузить CSV</button>
      </div>
      <label>Восстановить копию<input type="file" accept=".json" onChange={async e => { const file = e.target.files?.[0]; if (file) try { await restore(await file.text()) } catch { set('Не удалось восстановить копию. Проверь файл.') } }} /></label>

      {vault.snapshots.length > 0 && (
        <details>
          <summary style={{ cursor: 'pointer', fontSize: 13.5, fontWeight: 600 }}>Автоснимки по дням ({vault.snapshots.length})</summary>
          <div className="stack" style={{ gap: 6, marginTop: 8 }}>
            {vault.snapshots.map(s => (
              <div key={s.day} className="row" style={{ fontSize: 13.5 }}>
                <span>{s.day} · {formatTime(s.savedAt)}</span>
                <button type="button" onClick={() => void restoreSnapshotDay(s.day).catch(() => set('Не удалось загрузить снимок.'))}>Вернуть этот день</button>
              </div>
            ))}
          </div>
        </details>
      )}
      {msg && <span role="status">{msg}</span>}
    </section>
  )
}

export function ProfileOverview() {
  const state = useData()
  const game = getGame()
  const math = getMath()
  const lvl = levelFromXp(game.xp)
  const rhythm = getWeeklyRhythm(game, state)
  const phMap = skills(topics, state.log)
  const phMastered = topics.filter(t => phMap[t.id]?.mastered).length
  const mMap = mathSkills(math.log)
  const mMastered = MATH_TOPICS.filter(t => mMap[t.id]?.mastered).length

  return (
    <div className="stack narrow">
      <ProfileTabs active="profile" />
      <section className="cozy-card profile-hero">
        <Ori body={game.pet.body} hat={game.pet.hat} neck={game.pet.neck} prop={game.pet.prop} mood="happy" size={92} />
        <div className="stack" style={{ gap: 8, flex: 1 }}>
          <h1 style={{ margin: 0 }}>Профиль · Уровень {lvl.level}</h1>
          <span className="pill-soft">{lvl.title}</span>
          <div className="xp-row">
            <div className="mini-bar" style={{ flex: 1 }}><i style={{ width: `${lvl.percent}%` }} /></div>
            <small>{lvl.current} / {lvl.need} XP</small>
          </div>
          <small>Общий уровень объединяет усердие по физике и математике. Готовность к каждому ОГЭ считается отдельно в «Аналитике».</small>
        </div>
      </section>

      <div className="two-col">
        <a href="#exam" className="cozy-card" style={{ display: 'grid', gap: 4, color: 'inherit' }}>
          <strong>Экзамены ОГЭ (Физика и Математика)</strong>
          <small>Пробники и банк заданий по каждому предмету →</small>
        </a>
        <a href="#world" className="cozy-card" style={{ display: 'grid', gap: 4, color: 'inherit' }}>
          <strong>Мой мир и коллекция</strong>
          <small>Планета, {game.pet.name}, награды и межпредметные проекты →</small>
        </a>
      </div>

      <div className="stat-tiles">
        <div className="cozy-card"><strong>{phMastered} / {topics.length}</strong><small>Физика · тем освоено</small></div>
        <div className="cozy-card"><strong>{mMastered} / {MATH_TOPICS.length}</strong><small>Математика · тем освоено</small></div>
        <div className="cozy-card"><strong style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>{game.stardust} <Sparkles size={18} /></strong><small>Звёздной пыли ({Object.keys(game.badges).length}/{ACHIEVEMENTS.length} значков)</small></div>
      </div>

      <section className="cozy-card stack">
        <div className="row">
          <div>
            <h2 style={{ margin: 0 }}>Гибкий ритм недели</h2>
            <small>Цель: {rhythm.goal} дн. в неделю · Пропуски никогда не сбрасывают твои открытия.</small>
          </div>
          <select aria-label="Дней в неделю" value={rhythm.goal} onChange={e => updateGame(g => ({ ...g, rhythm: { ...g.rhythm, weeklyGoal: +e.target.value } }))}>
            {[2, 3, 4, 5, 6, 7].map(n => <option key={n} value={n}>{n} дн. / нед.</option>)}
          </select>
        </div>
        <div className="week-dots">
          {rhythm.week.map(w => (
            <div key={w.date} className={`week-dot ${w.active ? 'is-active' : ''} ${w.isToday ? 'is-today' : ''}`}>
              <b>{w.label}</b>
              <i>{w.active ? <Sparkles size={14} /> : ''}</i>
            </div>
          ))}
        </div>
      </section>

      <section className="cozy-card stack">
        <h2 style={{ margin: 0 }}>Режим интерфейса</h2>
        <div className="mode-cards">
          {([
            ['full', 'Полный игровой', 'Планета, Ори, пыль, сюжет и миссии'],
            ['calm', 'Спокойный', 'Тёплый стиль с мягкими акцентами'],
            ['focus', 'Концентрация', 'Минимум игровых деталей для учёбы']
          ] as [InterfaceMode, string, string][]).map(([m, title, desc]) => (
            <button key={m} type="button" className={`mode-card ${game.mode === m ? 'is-active' : ''}`} onClick={() => updateGame(g => ({ ...g, mode: m }))}>
              <strong>{title}</strong>
              <small>{desc}</small>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

export function HistoryPage() {
  const state = useData()
  const math = getMath()
  const [filter, setFilter] = useState<'all' | 'physics' | 'mathematics'>('all')

  const merged = [
    ...state.log.map(e => ({ subject: 'physics' as const, at: e.at, id: e.id, title: find(e.id).title, ok: e.ok, hints: e.hints, seconds: e.seconds, seed: e.seed })),
    ...math.log.map(e => ({ subject: 'mathematics' as const, at: e.at, id: e.id, title: findMathTopic(e.id).title, ok: e.ok, hints: e.hints, seconds: e.seconds, seed: e.seed }))
  ]
    .filter(x => filter === 'all' || x.subject === filter)
    .sort((a, b) => b.at - a.at)
    .slice(0, 100)

  return (
    <div className="stack narrow">
      <ProfileTabs active="history" />
      <div className="row">
        <h1 style={{ margin: 0 }}>История занятий</h1>
        <div className="flex">
          {([['all', 'Все'], ['physics', 'Физика'], ['mathematics', 'Математика']] as const).map(([k, lbl]) => (
            <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>{lbl}</button>
          ))}
        </div>
      </div>
      {!merged.length ? (
        <div className="cozy-card"><p style={{ margin: 0 }}>Пока здесь пусто — как только решишь первую задачку по физике или математике, появится твой дневник открытий.</p></div>
      ) : (
        <div className="cozy-card list">
          {merged.map(e => (
            <a
              key={`${e.subject}-${e.at}-${e.seed}`}
              href={`#lesson/${e.id}`}
              onClick={() => save({ activeSubject: e.subject })}
            >
              <div>
                <b>{e.title}</b>
                <sub>{e.subject === 'physics' ? 'Физика' : 'Математика'} · {calendar(e.at)} · {e.ok ? (e.hints ? 'С подсказкой' : 'Самостоятельно') : 'Разбор'} · {Math.round(e.seconds)} с</sub>
              </div>
              <span className={e.ok ? 'pill-ok' : 'pill-soft'}>{e.ok ? 'Верно' : 'Опыт'}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

export function Settings() {
  const { reduced, theme } = useData()
  const game = getGame()
  return (
    <div className="stack narrow">
      <ProfileTabs active="settings" />
      <h1>Настройки</h1>
      <ProfileForm />
      <MathProfileForm />
      <section className="cozy-card stack">
        <h2 style={{ margin: 0 }}>Вид приложения и звук</h2>
        <label className="check-row"><input type="checkbox" checked={theme === 'light'} onChange={() => save({ theme: theme === 'dark' ? 'light' : 'dark' })} />Светлая тема (уютный день)</label>
        <label className="check-row"><input type="checkbox" checked={reduced} onChange={() => save({ reduced: !reduced })} />Уменьшить движение</label>
        <label className="check-row"><input type="checkbox" checked={game.sound} onChange={() => updateGame(g => ({ ...g, sound: !g.sound }))} />{game.sound ? <Volume2 size={16} /> : <VolumeX size={16} />} Мягкие звуки интерфейса</label>
        <label>Режим интерфейса
          <select value={game.mode} onChange={e => updateGame(g => ({ ...g, mode: e.target.value as InterfaceMode }))}>
            <option value="full">Полный игровой режим</option>
            <option value="calm">Спокойный режим</option>
            <option value="focus">Режим концентрации</option>
          </select>
        </label>
      </section>
      <PrivacySettings/>
      <Backups />
      <Sync />
      <a href="#admin" className="back-link">Редактор учебных материалов и аудит контента →</a>
    </div>
  )
}

export function Editor() {
  const [adminTab, setAdminTab] = useState<'physics' | 'math'>(getActiveSubject() === 'mathematics' ? 'math' : 'physics')
  const [raw, set] = useState(JSON.stringify(course, null, 2)), [msg, status] = useState('')
  function check(apply: boolean) {
    try {
      const c = JSON.parse(raw), r = inspect(c)
      if (apply) {
        if (!confirm('Применить материалы на этом устройстве?')) return
        localStorage.setItem(contentKey, JSON.stringify(c)); location.reload()
      }
      status('Тем ' + c.topics.length + ' · Заданий в дополнении ' + c.bank.length + ' · Возможные дубликаты ' + (r.duplicates.join(', ') || 'не найдены') + ' · Нет привязки к кодам ' + (r.missing.join(', ') || 'нет пропусков'))
    } catch (e) { status('Ошибка · ' + (e as Error).message) }
  }
  return (
    <div className="stack">
      <div className="row">
        <h1 style={{ margin: 0 }}>Управление контентом (CMS)</h1>
        <div className="flex">
          <button type="button" aria-pressed={adminTab === 'physics'} onClick={() => setAdminTab('physics')}>Физика (JSON)</button>
          <button type="button" aria-pressed={adminTab === 'math'} onClick={() => setAdminTab('math')}>Математика (редактор и аудит)</button>
        </div>
      </div>

      {adminTab === 'math' ? (
        <MathAdminAudit />
      ) : (
        <div className="stack">
          <p>Здесь только учебные материалы физики. Изменения действуют в этом браузере. Формат описан в CONTENT_GUIDE.md.</p>
          <div className="flex">
            <button onClick={() => set(JSON.stringify(base, null, 2))}>Загрузить основу</button>
            <button onClick={() => { try { const c = JSON.parse(raw); c.bank.unshift({ ...question('ohm', 1, 1), id: 'custom-' + Date.now() }); set(JSON.stringify({ bank: c.bank, ...c }, null, 2)) } catch { status('Сначала проверь JSON') } }}>Добавить задание по образцу</button>
            <button onClick={() => download('course.json', raw)}>Скачать курс</button>
          </div>
          <label>Импорт курса или массива заданий<input type="file" accept=".json" onChange={async e => { try { const v = JSON.parse(await e.target.files![0].text()); const c = JSON.parse(raw); set(JSON.stringify(Array.isArray(v) ? { ...c, bank: [...c.bank, ...v] } : v, null, 2)) } catch { status('Проверь формат файла') } }} /></label>
          <textarea rows={18} aria-label="JSON курса" spellCheck={false} value={raw} onChange={e => set(e.target.value)} />
          <div className="flex"><button onClick={() => check(false)}>Проверить</button><button className="primary" onClick={() => check(true)}>Применить</button></div>
          <p role="status">{msg}</p>
        </div>
      )}
    </div>
  )
}

export function Stats() {
  const state = useData(), { exams, log, activity } = state
  const math = getMath()
  const [scope, setScope] = useState<'overview' | 'physics' | 'mathematics'>(getActiveSubject())
  const now = Date.now()
  const [selected, pick] = useState(calendar(now))
  const [duration, change] = useState(state.profile.duration)

  // Physics metrics
  const work = log.filter(e => e.kind !== 'fact' && e.kind!=='lesson')
  const model = skills(topics, log)
  const future = forecast(topics, state, spec)
  const attempts = work.filter(e => calendar(e.at) === selected)
  const days = daysLeft(state.profile, now)

  // Math metrics
  const mWork = math.log.filter(e => e.kind !== 'fact' && e.kind!=='lesson')
  const mModel = mathSkills(math.log, now)
  const mFuture = forecastMath(math, now)
  const nof1 = summarizeNof1(math.experiments)
  const crossGaps = detectCrossSubjectGaps(log, math.log, mModel)

  // Time split (real tracked activity seconds)
  const totalSec = Object.values(activity).reduce((a, b) => a + b, 0)
  const mathSec = Object.values(math.activity).reduce((a, b) => a + b, 0)
  const physSec = Math.max(0, totalSec - mathSec)
  const mathPct = totalSec ? Math.min(100, Math.round((mathSec / totalSec) * 100)) : 0

  const pct = (n: number, d: number) => d ? Math.round(n * 100 / d) + '%' : '—'
  const group = <T extends { ok: boolean; hints: number }>(key: (e: T) => string, items: T[]) =>
    [...new Set(items.map(key))].map(k => {
      const set = items.filter(e => key(e) === k), n = set.filter(e => e.ok && !e.hints).length
      return <div key={k} className="row"><span>{k}</span><span>{n} из {set.length} · {pct(n, set.length)}</span></div>
    })

  return (
    <div className="stack narrow">
      <ProfileTabs active="stats" />
      <div className="row">
        <h1 style={{ margin: 0 }}>Аналитика</h1>
        <div className="flex" role="tablist" aria-label="Режим аналитики">
          <button type="button" role="tab" aria-selected={scope === 'overview'} aria-pressed={scope === 'overview'} onClick={() => setScope('overview')}>Общая</button>
          <button type="button" role="tab" aria-selected={scope === 'physics'} aria-pressed={scope === 'physics'} onClick={() => setScope('physics')}>Физика</button>
          <button type="button" role="tab" aria-selected={scope === 'mathematics'} aria-pressed={scope === 'mathematics'} onClick={() => setScope('mathematics')}>Математика</button>
        </div>
      </div>

      {/* ── MODE 1: UNIFIED OVERVIEW (NO mixing of raw primary exam scores!) ── */}
      {scope === 'overview' && (
        <>
          <div className="stat-tiles">
            <div className="cozy-card"><strong>{Math.floor(totalSec / 60)} мин</strong><small>Всего активного времени</small></div>
            <div className="cozy-card"><strong>{work.length + mWork.length}</strong><small>Попыток (оба предмета)</small></div>
            <div className="cozy-card"><strong>{crossGaps.length}</strong><small>Межпредметных пробелов</small></div>
          </div>

          <section className="cozy-card stack">
            <h2 style={{ margin: 0 }}>Распределение времени между предметами</h2>
            <div className="row" style={{ fontSize: 13.5 }}>
              <span>Физика: <b>{Math.floor(physSec / 60)} мин</b> ({totalSec ? 100 - mathPct : 0}%)</span>
              <span>Математика: <b>{Math.floor(mathSec / 60)} мин</b> ({mathPct}%)</span>
            </div>
            <div className="mini-bar" style={{ height: 10 }}>
              <i style={{ width: `${totalSec ? 100 - mathPct : 0}%`, background: '#4F46E5' }} />
            </div>
            <small className="muted">Первичные баллы ОГЭ по физике (из 39) и математике (из 31) намеренно не суммируются — каждый экзамен оценивается отдельно.</small>
          </section>

          <section className="cozy-card stack">
            <h2 style={{ margin: 0 }}>Общий календарь активности (28 дней)</h2>
            <div className="heatmap">{Array.from({ length: 28 }, (_, i) => {
              const date = calendar(now - (27 - i) * day)
              return <button key={i} title={date} aria-pressed={date === selected} style={{ background: activity[date] ? 'color-mix(in srgb, var(--accent) ' + Math.min(72, 16 + activity[date] / 24) + '%, var(--surface))' : undefined }} onClick={() => pick(date)}>{date.slice(-2)}</button>
            })}</div>
            <p style={{ margin: 0 }}>{selected} · {Math.round(activity[selected] || 0)} с · Физика: {work.filter(e => calendar(e.at) === selected).length} · Математика: {mWork.filter(e => calendar(e.at) === selected).length}</p>
          </section>

          <div className="two-col">
            <section className="cozy-card stack" style={{ gap: 6 }}>
              <h3 style={{ margin: 0 }}>Физика ОГЭ-2027</h3>
              <small>Освоено тем: <b>{topics.filter(t => model[t.id]?.mastered).length} / {topics.length}</b></small>
              <small>Пробников: <b>{exams.length}</b> · Цель: «{state.profile.goal}»</small>
              <small>Прогноз: <b>{future ? `${future.range.join('–')} из 39` : 'нужно больше данных'}</b></small>
            </section>
            <section className="cozy-card stack" style={{ gap: 6 }}>
              <h3 style={{ margin: 0 }}>Математика ОГЭ-2027</h3>
              <small>Освоено тем: <b>{MATH_TOPICS.filter(t => mModel[t.id]?.mastered).length} / {MATH_TOPICS.length}</b></small>
              <small>Пробников: <b>{math.exams.length}</b> · Цель: «{math.profile.goal}»</small>
              <small>Прогноз: <b>{mFuture ? `${mFuture.range.join('–')} из 31 (геом. ≥2: ${mFuture.geoPassProbability}%)` : 'нужно больше данных'}</b></small>
            </section>
          </div>

          {crossGaps.length > 0 && (
            <section className="cozy-card stack">
              <h2 style={{ margin: 0 }}><Link2 size={18} /> Межпредметные пробелы (Физика ↔ Математика)</h2>
              {crossGaps.map(g => (
                <div key={g.link.id} className="row" style={{ paddingTop: 8, borderTop: '1px solid var(--line)' }}>
                  <div>
                    <strong>{g.link.mathLabel} → {g.link.physicsLabel}</strong>
                    <sub>{g.message}</sub>
                  </div>
                  <button type="button" className="primary" onClick={() => startCrossSubjectRepair(g.link.mathTopicId, g.physicsTopicId)}>
                    Тренировать 5 мин
                  </button>
                </div>
              ))}
            </section>
          )}
        </>
      )}

      {scope==='physics'&&<StudyPilot/>}
      {scope !== 'overview' && <StudyInsights key={scope} subject={scope} physicsForecast={future} mathForecast={mFuture} />}

      {/* ── MODE 2: PHYSICS ANALYTICS (100% preserved) ── */}
      {scope === 'physics' && (
        <>
          <section className="cozy-card stack">
            <h2 style={{ margin: 0 }}>Твоя активность · Физика</h2>
            <p style={{ margin: 0 }}>{work.length} попыток · {Math.floor(physSec / 60)} мин активного времени · {work.filter(e => e.hints).length} с помощью</p>
            <div className="heatmap">{Array.from({ length: 28 }, (_, i) => {
              const date = calendar(now - (27 - i) * day)
              return <button key={i} title={date} aria-pressed={date === selected} style={{ background: physicsDaySeconds(activity, math.activity, date) ? 'color-mix(in srgb, var(--accent) ' + Math.min(72, 16 + physicsDaySeconds(activity, math.activity, date) / 24) + '%, var(--surface))' : undefined }} onClick={() => pick(date)}>{date.slice(-2)}</button>
            })}</div>
            <p style={{ margin: 0 }}>{selected} · {Math.round(physicsDaySeconds(activity, math.activity, selected))} с · Самостоятельно {attempts.filter(e => e.ok && !e.hints).length} из {attempts.length}</p>
          </section>
          <details className="cozy-card orbit-deep"><summary>Подробности расчёта и история пробников · Физика</summary><div className="stack">
            {future ? <><h2 className="accent" style={{ margin: 0 }}>{future.range.join('–')} из 39</h2><p style={{ margin: 0 }}>Экспериментальный диапазон симуляции, не официальная оценка. Резерв баллов у № {future.risks.map(v => v.task.n).join(', ')}.</p></> : <p style={{ margin: 0 }}>Для предварительной оценки нужны попытки минимум по десяти темам. Для проверки нужен отдельный незнакомый контроль.</p>}
            {exams.map(e => <div key={e.at}>{calendar(e.at)} · {e.total} из 39 {e.forecast && ' · до сдачи ожидалось ' + e.forecast.join('–')}<progress style={{ width: '100%' }} max={39} value={e.total} /></div>)}
            <a href="#exam" onClick={() => save({ activeSubject: 'physics' })}>К пробным работам по физике →</a>
            <label>Если заниматься {duration} минут в день<input type="range" min="5" max="90" step="5" value={duration} onChange={e => change(+e.target.value)} /></label>
            <small>{days !== null ? 'До выбранной даты останется ' + Math.round(days * duration / 60) + ' ч занятий.' : 'За неделю получится ' + duration * 7 + ' мин занятий.'} Пересчёт времени в баллы пока ненадёжен.</small>
          </div></details>
          {work.length > 0 && (
            <details className="orbit-deep"><summary>Дополнительные показатели · Физика</summary>
              <section className="cozy-card stack">
                <h2 style={{ margin: 0 }}>Самостоятельные решения</h2>
                <details open><summary>По уверенности</summary>{group(e => ['', 'Низкая', 'Средняя', 'Высокая'][e.confidence], work)}</details>
                <details><summary>По сложности</summary>{group(e => 'Уровень ' + e.difficulty, work)}</details>
                <details><summary>После объяснения</summary>{group(e => e.method || 'Без урока', work)}<p className="muted">Темы и сложность различаются. По этим данным нельзя судить о причине результата.</p></details>
                <details><summary>По номеру ОГЭ</summary>{group(e => '№ ' + e.n, work)}</details>
                <details><summary>По темам</summary>{topics.filter(t => model[t.id].count).map(t => { const s = model[t.id]; return <p key={t.id}><a href={'#lesson/' + t.id} onClick={() => save({ activeSubject: 'physics' })}>{t.title}</a> · {s.independent} из {s.count} · {Math.round(s.seconds)} с в среднем · {s.transfer} на новых шаблонах · {s.mastered ? 'освоено' : s.due ? 'повторить' : 'в работе'}</p> })}</details>
              </section>
              <section className="cozy-card stack">
                <h2 style={{ margin: 0 }}>Причины ошибок · Физика</h2>
                {[...new Set(work.map(e => e.error).filter(Boolean))].map(key => <div className="row" key={key}>{key}<b>{work.filter(e => e.error === key).length}</b></div>)}
                <a href="#errors" onClick={() => save({ activeSubject: 'physics' })}>Разобрать ошибки →</a>
              </section>
            </details>
          )}
        </>
      )}

      {/* ── MODE 3: MATHEMATICS ANALYTICS (Monte Carlo + Geo >=2 + 8-state diagnosis + N-of-1) ── */}
      {scope === 'mathematics' && (
        <>
          <section className="cozy-card stack">
            <h2 style={{ margin: 0 }}>Активность и вычисления · Математика</h2>
            <p style={{ margin: 0 }}>
              {mWork.length} решений · {Math.floor(mathSec / 60)} мин активного времени · {math.proofs.filter(p => p.ok).length} верных доказательств · {math.fluency.length} серий беглости
            </p>
          </section>

          <details className="cozy-card orbit-deep"><summary>Ориентир по баллам ОГЭ · Математика</summary><div className="stack">
            {mFuture ? (
              <>
                <div className="row">
                  <h2 className="accent" style={{ margin: 0 }}>{mFuture.range.join('–')} из 31</h2>
                  <span className={mFuture.geoPassProbability >= 80 ? 'pill-ok' : 'pill-soft'}>
                    Порог геометрии ≥ 2 б.: {mFuture.geoPassProbability}%
                  </span>
                </div>
                {!mFuture.reliable && (
                  <small className="muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <AlertTriangle size={14} /> Предварительная оценка (пока {mFuture.dataPoints} наблюдений). Проверь ориентир на отдельном незнакомом контроле.
                  </small>
                )}
                <small>
                  Геометрия: <b>{mFuture.geoRange.join('–')} б.</b> · В модельных симуляциях цель «{math.profile.goal}» достигалась: <b>{mFuture.targetProbability}%</b> ·
                  Оценки: «2» {mFuture.markDistribution[2]}%, «3» {mFuture.markDistribution[3]}%, «4» {mFuture.markDistribution[4]}%, «5» {mFuture.markDistribution[5]}%
                </small>
                <small className="muted">
                  Главные точки роста: {mFuture.risks.map(r => `№${r.n} (${r.isGeometry ? 'геом.' : 'алг.'})`).join(', ')}
                </small>
                <details>
                  <summary style={{ cursor: 'pointer', fontSize: 13.5, fontWeight: 600 }}>Бюджет времени до экзамена (без обещаний баллов)</summary>
                  <div className="stack" style={{ gap: 4, marginTop: 8 }}>
                    {mFuture.scenarios.map(sc => (
                      <small key={sc.label}>{sc.label}</small>
                    ))}
                  </div>
                </details>
              </>
            ) : (
              <p style={{ margin: 0 }}>Для предварительного ориентира нужны попытки по 10 темам. Подтвердить его можно только на новом полном контроле.</p>
            )}
            {math.exams.map(e => (
              <div key={e.at}>
                {calendar(e.at)} · {e.total} из {e.maxTotal} (геом. {e.geoScore} {e.mode === 'full' ? (e.geoPassed ? '✓' : '· порог не достигнут') : '· раздел'}){e.mode === 'full' ? ' · «' + e.mark + '»' : ''}
                <progress style={{ width: '100%' }} max={e.maxTotal} value={e.total} />
              </div>
            ))}
            <a href="#exam" onClick={() => save({ activeSubject: 'mathematics' })}>К пробникам по математике →</a>
          </div></details>

          {mWork.length > 0 && (
            <details className="orbit-deep"><summary>Дополнительные показатели · Математика</summary>
              <section className="cozy-card stack">
                <h2 style={{ margin: 0 }}>Разбор по темам и уверенности</h2>
                <details open><summary>По уверенности</summary>{group(e => ['', 'Низкая', 'Средняя', 'Высокая'][e.confidence], mWork)}</details>
                <details><summary>Новые задачи (перенос навыка)</summary>{group(e => e.holdout ? 'Новые варианты' : 'Тренировочные', mWork)}</details>
                <details><summary>Темы и прогресс</summary>
                  {MATH_TOPICS.filter(t => mModel[t.id].count > 0).map(t => {
                    const s = mModel[t.id]
                    return <p key={t.id}><a href={`#lesson/${t.id}`} onClick={() => save({ activeSubject: 'mathematics' })}>{t.title}</a> · <b>{s.diagnosis.label}</b> ({Math.round(s.p * 100)}%, {s.independent}/{s.count})</p>
                  })}
                </details>
              </section>
              <section className="cozy-card stack">
                <h2 style={{ margin: 0 }}>Частые ошибки</h2>
                {[...new Set(mWork.map(e => e.error).filter(Boolean))].map(key => <div className="row" key={key}>{key}<b>{mWork.filter(e => e.error === key).length}</b></div>)}
                <a href="#errors" onClick={() => save({ activeSubject: 'mathematics' })}>Разобрать ошибки математики →</a>
              </section>
            </details>
          )}

          {math.experiments.length > 0 && (
            <section className="cozy-card stack">
              <h2 style={{ margin: 0 }}>Сравнение форматов обучения</h2>
              {nof1.map(exp => (
                <div key={exp.experimentId} className="stack" style={{ gap: 2 }}>
                  <strong>{exp.title}</strong>
                  <small>{exp.armALabel}: n={exp.nA} ({exp.rateA !== null ? exp.rateA + '%' : '—'}) · {exp.armBLabel}: n={exp.nB} ({exp.rateB !== null ? exp.rateB + '%' : '—'})</small>
                  <small className="muted">{exp.conclusion}</small>
                </div>
              ))}
            </section>
          )}
        </>
      )}
    </div>
  )
}
