import { useState, useEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Sparkles,
  Compass,
  FlaskConical,
  PenTool,
  ClipboardCheck,
  User,
  ArrowRight,
  Check,
  Play,
  Clock3,
  Award,
  Sun,
  Moon,
  AlertCircle,
  RotateCcw,
  Sigma,
  BookOpen,
  Palette
} from 'lucide-react'
import '@fontsource-variable/onest'
import '@fontsource-variable/manrope'
import './style.css'
import './yandex.css'
import { get, save, useData, warning, getGame, updateGame, emitGame, useRewardToast } from './store'
import { topics, find, spec, contentWarning } from './content'
import { calendar, rank, skills, unresolved } from './model'
import { go, resume, start } from './actions'
import { Learn, Solve, Browse, Review, MapPage, Summary, LearnTabs, PracticeTabs } from './learn'
import { Stats, Settings, Editor, Setup, ProfileOverview, HistoryPage } from './tools'
import { Exam } from './Exam'
import { Lab, labs } from './Lab'
import { WorldPage } from './WorldPage'
import { MissionsHub, MissionRunner } from './Missions'
import { StoryPage } from './StoryPage'
import { PlanetScene } from './PlanetScene'
import { RegionBadgeArt } from './WorldItems'
import { computeQuests, levelFromXp, missionIdValid, timePeriod } from './game'
import { ORI_LINES, REGIONS, STORY_CHAPTERS } from './gameData'
import { playPet, playTap } from './sound'

const NAV = [
  ['today', 'Планета', Sparkles],
  ['theory', 'Учебник', Compass],
  ['lab', 'Опыты', FlaskConical],
  ['practice', 'Задачи', PenTool],
  ['exam', 'ОГЭ', ClipboardCheck]
] as const

function BrandMark() {
  return (
    <a href="#today" className="brand-mark" aria-label="ORBIT — На главную">
      <svg width="30" height="30" viewBox="0 0 36 36" aria-hidden="true">
        <defs>
          <radialGradient id="orb-logo" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#A996F5" />
            <stop offset="100%" stopColor="#5C44B8" />
          </radialGradient>
        </defs>
        <circle cx="18" cy="18" r="9.2" fill="url(#orb-logo)" />
        <ellipse cx="18" cy="18" rx="15.2" ry="5.5" transform="rotate(-24 18 18)" fill="none" stroke="var(--amber)" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="29.5" cy="11.2" r="2.9" fill="var(--cyan)" />
      </svg>
      <span>orbit</span>
    </a>
  )
}

function RewardBanner() {
  const toast = useRewardToast()
  if (!toast) return null
  return (
    <div className="reward-toast" role="status">
      <span className="reward-icon">{toast.badgeId ? <Award size={17} /> : <Sparkles size={17} />}</span>
      <div>
        <strong>{toast.title}</strong>
        <small>{toast.detail}{toast.xp ? ` · +${toast.xp} XP` : ''}{toast.stardust ? ` · +${toast.stardust} пыли` : ''}</small>
      </div>
    </div>
  )
}

function activeNavKey(page: string) {
  if (page === 'exam') return 'exam'
  if (page === 'lab') return 'lab'
  if (['route', 'theory', 'lesson', 'map', 'formulas', 'story'].includes(page)) return 'theory'
  if (['practice', 'missions', 'mission', 'review', 'errors', 'solve', 'summary'].includes(page)) return 'practice'
  if (['profile', 'stats', 'history', 'settings', 'setup', 'admin'].includes(page)) return 'profile'
  if (['world', 'shop', 'collection', 'badges', 'pet'].includes(page)) return 'today'
  return 'today'
}

function App() {
  const state = useData(), [path, setPath] = useState(location.hash)
  const game = getGame()
  useEffect(() => {
    function change() { setPath(location.hash); save({ path: location.hash }); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
    document.documentElement.dataset.mode = game.mode
    document.documentElement.classList.toggle('still', state.reduced)
  }, [state.theme, state.reduced, game.mode])

  const [p, id] = path.slice(1).split('/')
  const page = p || 'today'
  const focusScreen = page === 'solve'
  const curNav = activeNavKey(page)
  const lab = labs.find(l => l.id === id) || labs.find(l => l.id === 'ohm') || labs[0]

  let body: ReactNode
  switch (page) {
    case 'setup': body = <Setup />; break
    case 'settings': body = <Settings />; break
    case 'profile': body = <ProfileOverview />; break
    case 'history': body = <HistoryPage />; break
    case 'admin': body = <Editor />; break
    case 'summary': body = <Summary />; break
    case 'solve': body = <Solve />; break
    case 'lesson': body = <Learn topic={find(id)} />; break
    case 'map': body = <MapPage id={id} />; break
    case 'stats': body = <Stats />; break
    case 'review': case 'errors': body = <Review page={page} />; break
    case 'story': body = <><LearnTabs active="story" /><StoryPage /></>; break
    case 'missions': body = <><PracticeTabs active="missions" /><MissionsHub /></>; break
    case 'mission': body = <MissionRunner id={missionIdValid(id) ? id : 'lander'} />; break
    case 'world': body = <WorldPage initialTab="planet" />; break
    case 'pet': body = <WorldPage initialTab="pet" />; break
    case 'collection': body = <WorldPage initialTab="collection" />; break
    case 'shop': body = <WorldPage initialTab="shop" />; break
    case 'badges': body = <WorldPage initialTab="badges" />; break
    case 'lab':
      body = (
        <div className="stack">
          <div className="row page-head">
            <div>
              <span className="page-eyebrow"><FlaskConical size={13} /> Виртуальная лаборатория</span>
              <h1>Исследуй законы руками</h1>
            </div>
            <div className="flex">
              <a className="btn" href="#missions"><Play size={15} /> Миссии</a>
              <a className="btn" href="#exam/lab17"><ClipboardCheck size={15} /> Практикум №17</a>
            </div>
          </div>
          <Lab
            id={lab.id}
            onSelect={nextId => go('lab/' + nextId)}
            onRecord={(recId, text) => {
              save({ notes: [{ at: Date.now(), id: recId, text }, ...get().notes] })
              emitGame({ id: `lab-note:${recId}:${Math.floor(Date.now() / 60000)}`, type: 'experiment_completed', topicId: recId })
            }}
          />
          {!!state.notes.length && (
            <section className="open-section stack">
              <h2 style={{ margin: 0 }}>Дневник наблюдений</h2>
              <div className="cozy-card stack" style={{ gap: 12 }}>
                {state.notes.map((n, idx) => (
                  <p key={`${n.at}-${idx}`} style={{ margin: 0, paddingTop: idx ? 10 : 0, borderTop: idx ? '1px solid var(--line)' : undefined }}>
                    <strong>{calendar(n.at)} · {labs.find(l => l.id === n.id)?.title}</strong>
                    <br />
                    <span className="muted">{n.text}</span>
                  </p>
                ))}
              </div>
            </section>
          )}
        </div>
      )
      break
    case 'exam':
      body = (
        <Exam
          initialView={id}
          results={state.exams}
          spec={spec}
          onFinish={r => {
            save({ exams: [...state.exams, { ...r, forecast: undefined }] })
            emitGame({ id: `exam:${r.at}`, type: 'exam_completed', score: r.total, at: r.at })
          }}
        />
      )
      break
    case 'route': case 'practice': case 'formulas': case 'theory': body = <Browse page={page} />; break
    default: body = <Today />
  }

  return (
    <div className={`app-shell ${focusScreen ? 'is-focus' : ''}`}>
      {!focusScreen && (
        <header className="top-nav">
          <div className="top-nav-inner">
            <BrandMark />
            <nav className="desktop-nav" aria-label="Основная навигация">
              {NAV.map(([k, label, Icon]) => (
                <a key={k} href={'#' + k} aria-current={curNav === k ? 'page' : undefined} onClick={() => playTap()}>
                  <Icon size={17} />
                  <span>{label}</span>
                </a>
              ))}
            </nav>
            <div className="top-actions">
              {game.mode !== 'focus' && (
                <a
                  href="#world"
                  className="top-world-pill"
                  title="Мой мир, Ори и коллекция открытий"
                  onClick={() => playTap()}
                >
                  <Sparkles size={14} />
                  <strong>{game.stardust}</strong>
                  <span>Мир</span>
                </a>
              )}
              <button
                type="button"
                className="theme-toggle"
                aria-label="Переключить тему"
                title={state.theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
                onClick={() => save({ theme: state.theme === 'dark' ? 'light' : 'dark' })}
              >
                {state.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <a
                href="#profile"
                className="top-profile-btn"
                aria-current={curNav === 'profile' ? 'page' : undefined}
                aria-label="Профиль"
                onClick={() => playTap()}
              >
                <User size={16} />
                <span>Профиль</span>
              </a>
            </div>
          </div>
        </header>
      )}

      <main key={page + '/' + id} className="app-main">
        {(warning || contentWarning) && <p role="alert" className="cozy-alert">{warning || contentWarning}</p>}
        {body}
      </main>

      {!focusScreen && (
        <nav className="bottom-nav" aria-label="Мобильная навигация">
          {NAV.map(([k, label, Icon]) => (
            <a key={k} href={'#' + k} aria-current={curNav === k ? 'page' : undefined} onClick={() => playTap()}>
              <Icon size={20} />
              <span>{label}</span>
            </a>
          ))}
        </nav>
      )}
      <RewardBanner />
    </div>
  )
}

function Today() {
  const state = useData(), { log, session: s, profile, setup } = state, now = Date.now()
  const game = getGame()
  const plan = rank(topics, state, spec, now), { topic, reason } = plan[0]
  const first = !setup && !log.length, active = s && s.stage !== 'done', intro = !active && first, diagnostic = intro || active && s.diagnostic
  const minutes = active ? s.minutes : intro ? 10 : profile.duration
  const period = state.theme === 'dark' ? 'night' : timePeriod()
  const isNight = period === 'night'
  const lvl = levelFromXp(game.xp)
  const skillMap = skills(topics, log, now)
  const masteredCount = topics.filter(t => skillMap[t.id]?.mastered).length
  const openErrors = unresolved(log).length
  const quests = computeQuests(game, topics, state, spec, now)
  const [petSay, setPetSay] = useState('')
  const [petBounce, setPetBounce] = useState(false)

  const launch = () => active ? resume() : intro ? go('setup') : start(false)
  const title = diagnostic ? 'Стартовая диагностика' : active ? find(s.focus).title : topic.title
  const greeting = period === 'morning' ? 'Доброе утро' : period === 'day' ? 'Добрый день' : period === 'evening' ? 'Добрый вечер' : 'Звёздного вечера'

  const activeRegion = REGIONS.find(r => r.topicIds.includes(topic.id)) || REGIONS[0]
  const regionMastered = activeRegion.topicIds.filter(tid => skillMap[tid]?.mastered).length
  const regionPct = Math.round((regionMastered / Math.max(1, activeRegion.topicIds.length)) * 100)
  const nextChapter = STORY_CHAPTERS.find(c => !game.story.completed.includes(c.id)) || STORY_CHAPTERS[0]

  const defaultOriSpeech = intro
    ? 'Привет! Я Ори. Нажми на меня или начнём наше путешествие по физике!'
    : active
      ? 'Мы на полпути — вернёмся, когда будешь готова.'
      : ORI_LINES.idle[masteredCount % ORI_LINES.idle.length]

  const handlePet = () => {
    playPet()
    setPetBounce(true)
    setPetSay(ORI_LINES.pet[Math.floor(Math.random() * ORI_LINES.pet.length)])
    updateGame(g => ({ ...g, pet: { ...g.pet, pets: g.pet.pets + 1 } }))
    emitGame({ id: `ori-pet:${Math.floor((game.pet.pets + 1) / 3)}`, type: 'daily_activity' }, true)
    setTimeout(() => setPetBounce(false), 1800)
  }

  return (
    <div className="home-sanctuary">
      <header className="home-top">
        <h1>{greeting}</h1>
        <small>{activeRegion.title} · {masteredCount ? `освоено ${masteredCount} из ${topics.length} тем` : 'начни с короткой диагностики'}</small>
      </header>
      <nav className="home-tabs" aria-label="Быстрые разделы">
        <a href="#exam" className="is-on">Пробники ОГЭ</a>
        <a href="#missions">Миссии</a>
        <a href="#formulas">Формулы</a>
        <a href="#review">Повторение</a>
        <a href="#world">Мой мир</a>
        {openErrors > 0 && <a href="#errors" className="is-alert">Ошибки ({openErrors})</a>}
      </nav>
      {/* ONE Main Recommended Activity — No Decision Fatigue */}
      <section className="home-spotlight" aria-label="Рекомендуемый шаг">
        <div className="home-spotlight-copy">
          <span className="pill-soft">
            <Sparkles size={13} />
            {intro ? 'Первый шаг экспедиции' : active ? 'Продолжить занятие' : `Шаг дня · ${topic.section}`}
          </span>
          <h2>{title}</h2>
          <p>
            {diagnostic
              ? 'Пять спокойных вопросов без оценок — Ори поймёт, что ты уже знаешь, и откроет личный маршрут.'
              : `${reason}. Спокойный шаг займёт около ${minutes} мин.`}
          </p>
        </div>

        <div className="home-spotlight-actions">
          <button className="primary big-cta" onClick={launch}>
            {active ? `Продолжить · ${minutes} мин` : intro ? 'Начать диагностику' : `Начать шаг · ${minutes} мин`}
            <ArrowRight size={18} />
          </button>
          <button type="button" className="quiet-action" onClick={() => start(false, 5)}>
            <Clock3 size={14} /> Есть только 5 минут
          </button>
        </div>
      </section>

      <section className="home-progress" aria-label="Прогресс">
        <div className="home-stat"><b>{masteredCount}<small>/{topics.length}</small></b><span>тем освоено</span><div className="mini-bar"><i style={{ width: `${Math.round((masteredCount / Math.max(1, topics.length)) * 100)}%`, background: 'var(--text)' }} /></div></div>
        <div className="home-stat"><b>{lvl.level}</b><span>уровень · {lvl.title}</span></div>
        <div className="home-stat"><b>{state.exams.length ? state.exams[state.exams.length - 1].total : '—'}</b><span>{state.exams.length ? 'баллов в последнем пробнике' : 'пробников пока нет'}</span></div>
      </section>
      {/* Asymmetrical Expedition Trail: Current Physics World + Quiet Daily Sparks */}
      <section className="home-trail">
        <div
          className="world-feature"
          style={{
            ['--wf-bg' as string]: activeRegion.palette.bg,
            ['--wf-accent' as string]: activeRegion.palette.accent,
            ['--wf-ink' as string]: activeRegion.palette.ink
          }}
        >
          <div className="world-feature-head">
            <RegionBadgeArt biome={activeRegion.biome} color={activeRegion.palette.accent} size={62} />
            <div>
              <small style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Текущий мир</small>
              <h3>{activeRegion.title}</h3>
              <small>{activeRegion.subtitle}</small>
            </div>
          </div>

          <p className="world-feature-story">
            <strong>Глава {nextChapter.number} · {nextChapter.title}:</strong> {nextChapter.intro}
          </p>

          <div className="stack" style={{ gap: 6 }}>
            <div className="row" style={{ fontSize: 12.5, fontWeight: 700 }}>
              <span>Освоено в этом мире</span>
              <span>{regionMastered} / {activeRegion.topicIds.length}</span>
            </div>
            <div className="mini-bar">
              <i style={{ width: `${Math.max(regionPct, regionMastered ? 8 : 0)}%`, background: activeRegion.palette.accent }} />
            </div>
          </div>

          <div className="world-feature-foot">
            <div className="flex">
              <a href="#theory" className="btn primary" style={{ background: activeRegion.palette.accent, color: '#FFFFFF' }}>
                <Compass size={15} /> Открыть атлас миров
              </a>
              <a href={`#lab/${topic.lab}`} className="btn" style={{ background: 'rgba(255,255,255,0.78)', color: '#261F3D' }}>
                <FlaskConical size={15} /> Поставить опыт
              </a>
            </div>
            <a href="#story" style={{ fontSize: 13.5, fontWeight: 700, color: 'inherit' }}>Экспедиция →</a>
          </div>
        </div>

        <div className="home-sparks">
          <div className="home-sparks-head">
            <h3>Идеи для исследования</h3>
            <a href="#world" className="back-link">Коллекция ({Object.keys(game.collection).length}) →</a>
          </div>

          <div className="spark-list">
            {quests.map(q => (
              <a key={q.id} href={q.href} className={`spark-row ${q.done ? 'is-done' : ''}`}>
                <span className="spark-icon">
                  {q.done ? <Check size={17} /> : q.kind === 'mission' ? <Play size={17} /> : q.kind === 'lab' ? <FlaskConical size={17} /> : <BookOpen size={17} />}
                </span>
                <div className="spark-copy">
                  <strong>{q.title}</strong>
                  <small>{q.subtitle}</small>
                </div>
                <span className="spark-dust">+{q.stardust}</span>
              </a>
            ))}
          </div>

          <div className="horizon-links">
            <a className="horizon-pill" href="#exam"><ClipboardCheck size={14} /> Пробники ОГЭ</a>
            <a className="horizon-pill" href="#missions"><Play size={14} /> Миссии</a>
            <a className="horizon-pill" href="#formulas"><Sigma size={14} /> Формулы</a>
            <a className="horizon-pill" href="#review"><RotateCcw size={14} /> Повторение</a>
            {openErrors > 0 && (
              <a className="horizon-pill is-alert" href="#errors">
                <AlertCircle size={14} /> Ошибки ({openErrors})
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {})
}
