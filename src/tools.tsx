import { Sync } from './Sync'
import { useState } from 'react'
import { Award, ChartNoAxesColumn, History, Settings2, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { get, save, useData, backup, restore, getGame, updateGame } from './store'
import { start, go, download } from './actions'
import { topics, spec, inspect, course, contentKey, base, question, find } from './content'
import { calendar, day, skills, forecast, daysLeft, type State } from './model'
import { getWeeklyRhythm, levelFromXp, type InterfaceMode } from './game'
import { Ori } from './Ori'
import { ACHIEVEMENTS } from './gameData'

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
    <form className="stack cozy-card" onSubmit={e => { e.preventDefault(); save({ profile: p, setup: true }); if (initial) start(true, 10); else go('today') }}>
      <div className="two-col">
        <label>Цель на ОГЭ<select value={p.goal} onChange={e => set({ ...p, goal: +e.target.value })}>{[3, 4, 5].map(n => <option key={n}>{n}</option>)}</select></label>
        <label>Мой уровень<select value={p.level} onChange={e => set({ ...p, level: +e.target.value })}><option value={1}>Начинаю с основ</option><option value={2}>Знаю часть тем</option><option value={3}>Уверенно решаю</option></select></label>
      </div>
      <label>Дата экзамена · можно указать позже<input type="date" value={p.date} onChange={e => set({ ...p, date: e.target.value })} /></label>
      <div className="two-col">
        <label>Доступно минут в день<input type="number" min="1" max="600" required value={p.available || ''} onChange={e => set({ ...p, available: +e.target.value })} /></label>
        <label>Минут на занятие<input type="number" min="1" max="300" required value={p.duration || ''} onChange={e => set({ ...p, duration: +e.target.value })} /></label>
      </div>
      <div className="flex">
        <button className="primary">{initial ? 'Начать тест' : 'Сохранить'}</button>
        {initial && <button onClick={e => { if (e.currentTarget.form?.reportValidity()) { save({ profile: p, setup: true }); go('today') } }} type="button">Без диагностики</button>}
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

function csv(s: State) {
  const keys = ['at', 'id', 'kind', 'task', 'template', 'n', 'ok', 'difficulty', 'confidence', 'hints', 'error', 'seconds', 'method'] as const
  const encode = (v: unknown) => '"' + String(v ?? '').replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"'
  download('orbit.csv', '\uFEFF' + [keys.join(';'), ...s.log.map(e => keys.map(k => encode(e[k])).join(';'))].join('\r\n'))
}

function Backups() {
  const state = useData(), [msg, set] = useState('')
  return (
    <section className="cozy-card stack">
      <h2 style={{ margin: 0 }}>Личные данные</h2>
      <p style={{ margin: 0 }}>Прогресс хранится только в этом браузере. Для переноса на другое устройство скачай копию и открой её там.</p>
      <div className="flex">
        <button onClick={() => download('orbit-' + calendar(Date.now()) + '.json', backup())}>Скачать JSON</button>
        <button onClick={() => csv(state)}>Выгрузить CSV</button>
      </div>
      <label>Восстановить копию<input type="file" accept=".json" onChange={async e => { const file = e.target.files?.[0]; if (file) try { restore(await file.text()) } catch { set('Не удалось восстановить копию. Проверь файл.') } }} /></label>
      {msg && <span role="alert">{msg}</span>}
    </section>
  )
}

export function ProfileOverview() {
  const state = useData()
  const game = getGame()
  const lvl = levelFromXp(game.xp)
  const rhythm = getWeeklyRhythm(game, state)
  const skillMap = skills(topics, state.log)
  const mastered = topics.filter(t => skillMap[t.id]?.mastered).length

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
          <small>Игровой уровень показывает усердие и любопытство. Готовность к ОГЭ считается отдельно в «Аналитике».</small>
        </div>
      </section>

      <div className="two-col">
        <a href="#exam" className="cozy-card" style={{ display: 'grid', gap: 4, color: 'inherit' }}>
          <strong>Экзамены ОГЭ</strong>
          <small>15 вариантов и банк заданий № 1–22 →</small>
        </a>
        <a href="#world" className="cozy-card" style={{ display: 'grid', gap: 4, color: 'inherit' }}>
          <strong>Мой мир и коллекция</strong>
          <small>Планета, {game.pet.name}, карточки и достижения →</small>
        </a>
      </div>

      <div className="stat-tiles">
        <div className="cozy-card"><strong>{mastered} / {topics.length}</strong><small>Освоено тем</small></div>
        <div className="cozy-card"><strong style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>{game.stardust} <Sparkles size={18} /></strong><small>Звёздной пыли</small></div>
        <div className="cozy-card"><strong>{Object.keys(game.badges).length} / {ACHIEVEMENTS.length}</strong><small>Достижений</small></div>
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
  const items = [...state.log].reverse().slice(0, 80)
  return (
    <div className="stack narrow">
      <ProfileTabs active="history" />
      <h1>История занятий</h1>
      {!items.length ? (
        <div className="cozy-card"><p style={{ margin: 0 }}>Пока здесь пусто — как только решишь первую задачку, появится твой дневник открытий.</p></div>
      ) : (
        <div className="cozy-card list">
          {items.map(e => (
            <a key={`${e.at}-${e.seed}`} href={`#lesson/${e.id}`}>
              <div>
                <b>{find(e.id).title}</b>
                <sub>{calendar(e.at)} · {e.ok ? (e.hints ? 'С подсказкой' : 'Самостоятельно') : 'Разбор'} · {Math.round(e.seconds)} с</sub>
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
      <Backups />
      <Sync />
      <a href="#admin" className="back-link">Редактор учебных материалов →</a>
    </div>
  )
}

export function Editor() {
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
      <h1>Редактор курса</h1>
      <p>Здесь только учебные материалы. Изменения действуют в этом браузере. Формат описан в CONTENT_GUIDE.md.</p>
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
  )
}

export function Stats() {
  const state = useData(), { exams, log, activity } = state
  const work = log.filter(e => e.kind !== 'fact'), now = Date.now(), model = skills(topics, log), future = forecast(topics, state, spec), [selected, pick] = useState(calendar(now))
  const attempts = work.filter(e => calendar(e.at) === selected)
  const [duration, change] = useState(state.profile.duration)
  const days = daysLeft(state.profile, now)
  const pct = (n: number, d: number) => d ? Math.round(n * 100 / d) + '%' : '—'
  const group = (key: (e: typeof work[number]) => string, items = work) => [...new Set(items.map(key))].map(k => {
    const set = items.filter(e => key(e) === k), n = set.filter(e => e.ok && !e.hints).length
    return <div key={k} className="row"><span>{k}</span><span>{n} из {set.length} · {pct(n, set.length)}</span></div>
  })
  return (
    <div className="stack narrow">
      <ProfileTabs active="stats" />
      <h1>Аналитика</h1>
      <section className="cozy-card stack">
        <h2 style={{ margin: 0 }}>Твоя активность</h2>
        <p style={{ margin: 0 }}>{work.length} попыток · {Math.floor(Object.values(activity).reduce((a, b) => a + b, 0) / 60)} мин активного времени · {work.filter(e => e.hints).length} с помощью</p>
        <div className="heatmap">{Array.from({ length: 28 }, (_, i) => {
          const date = calendar(now - (27 - i) * day)
          return <button key={i} title={date} aria-pressed={date === selected} style={{ background: activity[date] ? 'color-mix(in srgb, var(--accent) ' + Math.min(72, 16 + activity[date] / 24) + '%, var(--surface))' : undefined }} onClick={() => pick(date)}>{date.slice(-2)}</button>
        })}</div>
        <p style={{ margin: 0 }}>{selected} · {Math.round(activity[selected] || 0)} с · Самостоятельно {attempts.filter(e => e.ok && !e.hints).length} из {attempts.length}</p>
      </section>
      <section className="cozy-card stack">
        <h2 style={{ margin: 0 }}>Готовность к ОГЭ</h2>
        {future ? <><h2 className="accent" style={{ margin: 0 }}>{future.range.join('–')} из 39</h2><p style={{ margin: 0 }}>Экспериментальный диапазон симуляции, не официальная оценка. Резерв баллов у № {future.risks.map(v => v.task.n).join(', ')}.</p></> : <p style={{ margin: 0 }}>Для первого прогноза нужны пробник и попытки минимум по десяти темам.</p>}
        {exams.map(e => <div key={e.at}>{calendar(e.at)} · {e.total} из 39 {e.forecast && ' · до сдачи ожидалось ' + e.forecast.join('–')}<progress style={{ width: '100%' }} max={39} value={e.total} /></div>)}
        <a href="#exam">К пробным работам →</a>
        <label>Если заниматься {duration} минут в день<input type="range" min="5" max="90" step="5" value={duration} onChange={e => change(+e.target.value)} /></label>
        <small>{days !== null ? 'До выбранной даты останется ' + Math.round(days * duration / 60) + ' ч занятий.' : 'За неделю получится ' + duration * 7 + ' мин занятий.'} Пересчёт времени в баллы пока ненадёжен.</small>
      </section>
      {work.length > 0 && (
        <>
          <section className="cozy-card stack">
            <h2 style={{ margin: 0 }}>Самостоятельные решения</h2>
            <details open><summary>По уверенности</summary>{group(e => ['', 'Низкая', 'Средняя', 'Высокая'][e.confidence])}</details>
            <details><summary>По сложности</summary>{group(e => 'Уровень ' + e.difficulty)}</details>
            <details><summary>После объяснения</summary>{group(e => e.method || 'Без урока')}<p className="muted">Темы и сложность различаются. По этим данным нельзя судить о причине результата.</p></details>
            <details><summary>По номеру ОГЭ</summary>{group(e => '№ ' + e.n)}</details>
            <details><summary>По темам</summary>{topics.filter(t => model[t.id].count).map(t => { const s = model[t.id]; return <p key={t.id}><a href={'#lesson/' + t.id}>{t.title}</a> · {s.independent} из {s.count} · {Math.round(s.seconds)} с в среднем · {s.transfer} на новых шаблонах · {s.mastered ? 'освоено' : s.due ? 'повторить' : 'в работе'}</p> })}</details>
          </section>
          <section className="cozy-card stack">
            <h2 style={{ margin: 0 }}>Причины ошибок</h2>
            {[...new Set(work.map(e => e.error).filter(Boolean))].map(key => <div className="row" key={key}>{key}<b>{work.filter(e => e.error === key).length}</b></div>)}
            <a href="#errors">Разобрать ошибки →</a>
          </section>
        </>
      )}
      <Backups />
    </div>
  )
}
