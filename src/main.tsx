import { useState, useEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  House,
  ClipboardCheck,
  PenTool,
  BookOpen,
  FlaskConical,
  User,
  ArrowRight,
  Check,
  Play,
  Clock3,
  Award,
  Sun,
  Moon,
  Sparkles,
  ListChecks,
  AlertCircle,
  RotateCcw,
  Sigma,
  Atom,
  Compass,
  Link2,
  Shapes,
  LineChart,
  ShieldCheck,
  Zap
} from 'lucide-react'
import '@fontsource-variable/onest'
import '@fontsource-variable/manrope'
import './style.css'
import {
  get,
  save,
  useData,
  warning,
  getGame,
  updateGame,
  emitGame,
  useRewardToast,
  getActiveSubject,
  getMath,
  saveMath,
  switchSubject
} from './store'
import { topics, find, spec, contentWarning } from './content'
import { calendar, day, rank, skills, unresolved } from './model'
import { go, resume, start } from './actions'
import { Learn, Solve, Browse, Review, MapPage, Summary, LearnTabs, PracticeTabs } from './learn'
import { Stats, Settings, Editor, Setup, ProfileOverview, HistoryPage } from './tools'
import { Exam } from './Exam'
import { Lab, labs } from './Lab'
import { WorldPage } from './WorldPage'
import { MissionsHub, MissionRunner } from './Missions'
import { StoryPage } from './StoryPage'
import { Ori } from './Ori'
import { PlanetScene } from './PlanetScene'
import { computeQuests, levelFromXp, missionIdValid, timePeriod } from './game'
import { ORI_LINES } from './gameData'
import { playPet, playTap } from './sound'
import type { PlanMode, SubjectId } from './core/subjects'
import { buildUnifiedPlan } from './core/planner'
import { detectCrossSubjectGaps } from './core/crossSubject'
import { MATH_TOPICS, findMathTopic } from './subjects/mathematics/curriculum'
import { mathSkills, rankMath, unresolvedMath } from './subjects/mathematics/model'
import { startMath, resumeMath, startCrossSubjectRepair } from './subjects/mathematics/mathActions'
import { MathExam } from './subjects/mathematics/components/MathExam'
import {
  MathLearn,
  MathSolve,
  MathSummary,
  MathBrowse,
  MathMapPage,
  MathReview,
  MathLabHub,
  MathSetup,
  MathPracticeTabs
} from './subjects/mathematics/components/MathPages'
import { FluencyTrainer } from './subjects/mathematics/components/FluencyTrainer'
import { ProofTrainer } from './subjects/mathematics/components/ProofTrainer'

function navItems(subject: SubjectId) {
  return [
    ['today', 'Главная', House],
    ['exam', 'ОГЭ', ClipboardCheck],
    ['practice', 'Задачи', PenTool],
    ['theory', 'Учебник', BookOpen],
    ['lab', subject === 'mathematics' ? 'Лабы' : 'Опыты', subject === 'mathematics' ? Shapes : FlaskConical]
  ] as const
}

function BrandMark() {
  return (
    <a href="#today" className="brand-mark" aria-label="ORBIT — Главная">
      <svg width="26" height="26" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="9" fill="var(--accent)" />
        <ellipse cx="18" cy="18" rx="15" ry="5.5" transform="rotate(-24 18 18)" fill="none" stroke="var(--cyan)" strokeWidth="2.8" />
        <circle cx="29" cy="11.5" r="2.8" fill="#F59E0B" />
      </svg>
      <span>orbit</span>
    </a>
  )
}

function SubjectSwitcher({ active }: { active: SubjectId }) {
  return (
    <div className="subject-switcher" role="tablist" aria-label="Выбор предмета">
      <button
        type="button"
        role="tab"
        aria-selected={active === 'physics'}
        className={`subj-pill is-physics ${active === 'physics' ? 'is-active' : ''}`}
        onClick={() => { playTap(); switchSubject('physics') }}
      >
        <Atom size={15} />
        <span>Физика</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={active === 'mathematics'}
        className={`subj-pill is-math ${active === 'mathematics' ? 'is-active' : ''}`}
        onClick={() => { playTap(); switchSubject('mathematics') }}
      >
        <Compass size={15} />
        <span>Математика</span>
      </button>
    </div>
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
  if (['practice', 'missions', 'mission', 'review', 'errors', 'solve', 'summary', 'fluency', 'proofs'].includes(page)) return 'practice'
  if (['profile', 'stats', 'history', 'settings', 'setup', 'admin', 'world', 'shop', 'collection', 'badges', 'pet'].includes(page)) return 'profile'
  return 'today'
}

function App() {
  const state = useData(), [path, setPath] = useState(location.hash)
  const game = getGame()
  const activeSubject = getActiveSubject()
  const math = getMath()

  useEffect(() => {
    function change() { setPath(location.hash); save({ path: location.hash }); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
    document.documentElement.dataset.mode = game.mode
    document.documentElement.dataset.subject = activeSubject
    document.documentElement.classList.toggle('still', state.reduced)
  }, [state.theme, state.reduced, game.mode, activeSubject])

  const [p, id] = path.slice(1).split('/')
  const page = p || 'today'
  const focusScreen = page === 'solve'
  const curNav = activeNavKey(page)
  const nav = navItems(activeSubject)
  const lab = labs.find(l => l.id === id) || labs.find(l => l.id === 'ohm') || labs[0]

  const isMath = activeSubject === 'mathematics'

  let body: ReactNode
  switch (page) {
    case 'setup': body = isMath ? <MathSetup /> : <Setup />; break
    case 'settings': body = <Settings />; break
    case 'profile': body = <ProfileOverview />; break
    case 'history': body = <HistoryPage />; break
    case 'admin': body = <Editor />; break
    case 'summary': body = isMath ? <MathSummary /> : <Summary />; break
    case 'solve': body = isMath ? <MathSolve /> : <Solve />; break
    case 'lesson': body = isMath ? <MathLearn topic={findMathTopic(id)} /> : <Learn topic={find(id)} />; break
    case 'map': body = isMath ? <MathMapPage id={id} /> : <MapPage id={id} />; break
    case 'stats': body = <Stats />; break
    case 'review': case 'errors': body = isMath ? <MathReview page={page} /> : <Review page={page} />; break
    case 'fluency': body = <><MathPracticeTabs active="fluency" /><FluencyTrainer /></>; break
    case 'proofs': body = <><MathPracticeTabs active="proofs" /><ProofTrainer /></>; break
    case 'story': body = <><LearnTabs active="story" /><StoryPage /></>; break
    case 'missions': body = <><PracticeTabs active="missions" /><MissionsHub /></>; break
    case 'mission': body = <MissionRunner id={missionIdValid(id) ? id : 'lander'} />; break
    case 'world': body = <WorldPage initialTab="planet" />; break
    case 'pet': body = <WorldPage initialTab="pet" />; break
    case 'collection': body = <WorldPage initialTab="collection" />; break
    case 'shop': body = <WorldPage initialTab="shop" />; break
    case 'badges': body = <WorldPage initialTab="badges" />; break
    case 'lab':
      body = isMath ? (
        <MathLabHub initialTab={id} />
      ) : (
        <div className="stack">
          <div className="row page-head">
            <div>
              <h1>Виртуальная лаборатория</h1>
              <p className="muted" style={{ margin: '4px 0 0' }}>47 наглядных опытов: меняй параметры, наблюдай за схемой и графиком, записывай замеры.</p>
            </div>
            <div className="flex">
              <a className="btn" href="#exam/lab17"><ClipboardCheck size={15} /> Практикум №17</a>
              <a className="btn" href="#missions"><Play size={15} /> Игровые миссии</a>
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
            <section className="cozy-card stack">
              <h2 style={{ margin: 0 }}>Журнал опытов</h2>
              {state.notes.map((n, idx) => (
                <p key={`${n.at}-${idx}`} style={{ margin: 0, paddingTop: idx ? 8 : 0, borderTop: idx ? '1px solid var(--line)' : undefined }}>
                  <strong>{calendar(n.at)} · {labs.find(l => l.id === n.id)?.title}</strong>
                  <br />
                  <span className="muted">{n.text}</span>
                </p>
              ))}
            </section>
          )}
        </div>
      )
      break
    case 'exam':
      body = isMath ? (
        <MathExam
          initialView={id}
          results={math.exams}
          onFinish={r => {
            saveMath({ exams: [...getMath().exams, r] })
            emitGame({ id: `math-exam:${r.at}`, type: 'exam_completed', score: r.total, at: r.at })
          }}
        />
      ) : (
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
    case 'route': case 'practice': case 'formulas': case 'theory':
      body = isMath ? <MathBrowse page={page} /> : <Browse page={page} />
      break
    default:
      body = <Today />
  }

  return (
    <div className={`app-shell ${focusScreen ? 'is-focus' : ''}`}>
      {!focusScreen && (
        <header className="top-nav">
          <div className="top-nav-inner">
            <div className="top-left">
              <BrandMark />
              <SubjectSwitcher active={activeSubject} />
            </div>
            <nav className="desktop-nav" aria-label="Основная навигация">
              {nav.map(([k, label, Icon]) => (
                <a key={k} href={'#' + k} aria-current={curNav === k ? 'page' : undefined} onClick={() => playTap()}>
                  <Icon size={17} />
                  <span>{label}</span>
                </a>
              ))}
            </nav>
            <div className="top-actions">
              <button
                type="button"
                className="theme-toggle"
                aria-label="Переключить тему"
                title={state.theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
                onClick={() => save({ theme: state.theme === 'dark' ? 'light' : 'dark' })}
              >
                {state.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>
              <a
                href="#profile"
                className="top-profile-btn"
                aria-current={curNav === 'profile' ? 'page' : undefined}
                aria-label="Профиль"
                onClick={() => playTap()}
              >
                <User size={17} />
                <span>Профиль</span>
              </a>
            </div>
          </div>
        </header>
      )}

      <main key={activeSubject + ':' + page + '/' + id} className="app-main">
        {(warning || contentWarning) && <p role="alert" className="cozy-alert">{warning || contentWarning}</p>}
        {body}
      </main>

      {!focusScreen && (
        <nav className="bottom-nav" aria-label="Мобильная навигация">
          {nav.map(([k, label, Icon]) => (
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
  const math = getMath()
  const activeSubject = getActiveSubject()
  const planMode: PlanMode = state.planMode || 'auto'

  // Physics readiness
  const phPlan = rank(topics, state, spec, now)
  const phTop = phPlan[0]
  const phSkillMap = skills(topics, log, now)
  const phMastered = topics.filter(t => phSkillMap[t.id]?.mastered).length
  const phDue = topics.filter(t => phSkillMap[t.id]?.due).length
  const phOpenErrors = unresolved(log).length
  const phActive = s && s.stage !== 'done'
  const phFirst = !setup && !log.length

  // Math readiness
  const mPlan = rankMath(math, now)
  const mTop = mPlan[0]
  const mSkillMap = mathSkills(math.log, now)
  const mMastered = MATH_TOPICS.filter(t => mSkillMap[t.id]?.mastered).length
  const mDue = MATH_TOPICS.filter(t => mSkillMap[t.id]?.due).length
  const mOpenErrors = unresolvedMath(math.log).length
  const mActive = math.session && math.session.stage !== 'done'
  const mGeoReady = MATH_TOPICS.filter(t => t.isGeometry && mSkillMap[t.id]?.p >= 0.65).length >= 3

  // Recent 7-day minutes per subject
  const recent7d = (act: Record<string, number>) =>
    Array.from({ length: 7 }, (_, i) => act[calendar(now - i * day)] || 0).reduce((a, b) => a + b, 0) / 60

  const crossGaps = detectCrossSubjectGaps(log, math.log, mSkillMap)
  const topGap = crossGaps[0]

  const unifiedPlan = buildUnifiedPlan(
    Math.max(profile.available || 25, 20),
    planMode,
    {
      id: 'physics',
      name: 'Физика',
      examDate: profile.date,
      targetGoal: profile.goal,
      masteredCount: phMastered,
      totalTopics: topics.length,
      dueCount: phDue,
      openErrors: phOpenErrors,
      recentMinutes7d: recent7d(state.activity),
      topTopicId: phTop.topic.id,
      topTopicTitle: phTop.topic.title,
      topReason: phTop.reason
    },
    {
      id: 'mathematics',
      name: 'Математика',
      examDate: math.profile.date,
      targetGoal: math.profile.goal,
      masteredCount: mMastered,
      totalTopics: MATH_TOPICS.length,
      dueCount: mDue,
      openErrors: mOpenErrors,
      recentMinutes7d: recent7d(math.activity),
      topTopicId: mTop.topic.id,
      topTopicTitle: mTop.topic.title,
      topReason: mTop.reason,
      criticalGeometryGap: !mGeoReady,
      crossSubjectUrgency: topGap ? 0.35 : 0
    },
    now,
    topGap ? { mathTopicId: topGap.link.mathTopicId, mathLabel: topGap.link.mathLabel, physicsTopicId: topGap.physicsTopicId } : undefined
  )

  const period = timePeriod()
  const lvl = levelFromXp(game.xp)
  const quests = computeQuests(game, topics, state, spec, now)
  const [petSay, setPetSay] = useState('')
  const [petBounce, setPetBounce] = useState(false)

  const isMath = activeSubject === 'mathematics'
  const intro = !isMath && !phActive && phFirst
  const mathIntro = isMath && !mActive && !math.setup && !math.log.length

  const launchPrimary = () => {
    if (isMath) {
      if (mActive) return resumeMath()
      if (mathIntro) return go('setup')
      return startMath(false, unifiedPlan.mathMinutes || math.profile.duration)
    }
    if (phActive) return resume()
    if (intro) return go('setup')
    return start(false, unifiedPlan.physicsMinutes || profile.duration)
  }

  const greeting = period === 'morning' ? 'Доброе утро, Аня!' : period === 'day' ? 'Привет, Аня!' : period === 'evening' ? 'Добрый вечер, Аня!' : 'Доброй ночи, Аня!'
  const pctAll = Math.round(((phMastered + mMastered) / (topics.length + MATH_TOPICS.length)) * 100)

  const handlePet = () => {
    playPet()
    setPetBounce(true)
    setPetSay(ORI_LINES.pet[Math.floor(Math.random() * ORI_LINES.pet.length)])
    updateGame(g => ({ ...g, pet: { ...g.pet, pets: g.pet.pets + 1 } }))
    emitGame({ id: `ori-pet:${Math.floor((game.pet.pets + 1) / 3)}`, type: 'daily_activity' }, true)
    setTimeout(() => setPetBounce(false), 1600)
  }

  const ctaLabel = isMath
    ? (mActive ? `Продолжить математику · ${math.session!.minutes} мин` : mathIntro ? 'Начать диагностику' : `Начать занятие · ${unifiedPlan.mathMinutes || math.profile.duration} мин`)
    : (phActive ? `Продолжить · ${s!.minutes} мин` : intro ? 'Начать диагностику' : `Начать занятие · ${unifiedPlan.physicsMinutes || profile.duration} мин`)

  return (
    <div className="home-dash stack">
      <div className="home-header row">
        <div>
          <h1>{greeting}</h1>
          <span className="home-sub">Сегодня у нас {unifiedPlan.totalMinutes} минут интересной науки · Физика и Математика ОГЭ-2027</span>
        </div>
        <a href="#profile" className="home-level-pill" title="Профиль и аналитика">
          <span className="level-dot">{lvl.level}</span>
          <span>Освоено {phMastered + mMastered} / {topics.length + MATH_TOPICS.length}</span>
        </a>
      </div>

      {/* Cross-Subject Knowledge Bridge Alert */}
      {topGap && (
        <section className="cozy-card row cross-alert" style={{ borderColor: 'var(--cyan)' }}>
          <div className="stack" style={{ gap: 3 }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--accent)' }}>
              <Link2 size={16} /> Межпредметная подсказка: {topGap.link.mathLabel} → {topGap.link.physicsLabel}
            </strong>
            <small>{topGap.message}</small>
          </div>
          <button
            type="button"
            className="primary"
            onClick={() => startCrossSubjectRepair(topGap.link.mathTopicId, topGap.physicsTopicId)}
          >
            Укрепить за 5 мин →
          </button>
        </section>
      )}

      {/* Unified Hero + Today's Multi-Subject Plan */}
      <section className="hero-dash">
        <div className="hero-dash-main">
          <div className="hero-dash-top">
            {game.mode !== 'focus' && (
              <div className="hero-ori-slot">
                <Ori
                  body={game.pet.body}
                  mood={petBounce ? 'happy' : 'wave'}
                  size={84}
                  onPet={handlePet}
                  title={`Погладить ${game.pet.name}`}
                />
                {petSay && <span className="hero-ori-say">{petSay}</span>}
              </div>
            )}
            <div className="stack" style={{ gap: 6 }}>
              <span className="pill-soft">{unifiedPlan.summary}</span>
              <h2>{isMath ? (mActive ? findMathTopic(math.session!.focus).title : mTop.topic.title) : (intro ? 'Стартовая диагностика' : phActive ? find(s!.focus).title : phTop.topic.title)}</h2>
            </div>
          </div>

          <p>{intro || mathIntro ? 'Короткая адаптивная диагностика без оценок — определим сильные стороны и составим личный план подготовки.' : unifiedPlan.explanation}</p>

          {/* Today's Smart Plan Blocks */}
          <div className="plan-blocks stack" style={{ gap: 6 }}>
            {unifiedPlan.blocks.map(b => (
              <div key={b.id} className="plan-block-row">
                <span className={`plan-dot is-${b.subject}`} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong>{b.subject === 'physics' ? 'Физика' : 'Математика'} · {b.minutes} мин</strong>
                  <small style={{ display: 'block' }}>{b.title} — {b.subtitle}</small>
                </div>
                <button
                  type="button"
                  className="topic-chip"
                  onClick={() => {
                    const subj: SubjectId = b.subject === 'mathematics' ? 'mathematics' : 'physics'
                    save({ activeSubject: subj })
                    go(b.href.slice(1))
                  }}
                >
                  Открыть →
                </button>
              </div>
            ))}
          </div>

          <div className="home-cta-actions">
            <button className="primary big-cta" onClick={launchPrimary}>
              {ctaLabel}
              <ArrowRight size={18} />
            </button>
            <button
              type="button"
              className="ghost-pill"
              onClick={() => isMath ? startMath(false, 5) : start(false, 5)}
            >
              <Clock3 size={15} /> Только 5 минут
            </button>
          </div>
        </div>

        {/* Right column: Compact Planet World + Overall Progress */}
        <div className="hero-stats">
          {game.mode !== 'focus' && (
            <a href="#world" className="home-planet-link" title="Открыть мою планету">
              <PlanetScene game={game} mood="wave" compact />
            </a>
          )}
          <div className="hero-stat-row">
            <div className="hero-stat-item">
              <strong>{phMastered}/{topics.length}</strong>
              <span>Физика</span>
            </div>
            <div className="hero-stat-item">
              <strong>{mMastered}/{MATH_TOPICS.length}</strong>
              <span>Математика</span>
            </div>
            <div className="hero-stat-item">
              <strong>{game.stardust}</strong>
              <span>Пыли</span>
            </div>
          </div>
          <div className="hero-progress-wrap">
            <div className="hero-progress-head">
              <span>Общий прогресс программы</span>
              <span>{pctAll}%</span>
            </div>
            <div className="mini-bar"><i style={{ width: `${pctAll}%` }} /></div>
          </div>
          <div className="row" style={{ fontSize: 13 }}>
            <span className="muted">Ошибок: физ. {phOpenErrors} · мат. {mOpenErrors}</span>
            <a href="#stats" style={{ fontWeight: 700 }}>Аналитика →</a>
          </div>
        </div>
      </section>

      {/* Planner Mode Switcher */}
      <div className="flex" role="group" aria-label="Режим планировщика">
        <small style={{ fontWeight: 700 }}>Режим дня:</small>
        {([
          ['auto', 'Автоплан'],
          ['physics', 'Только физика'],
          ['mathematics', 'Только математика'],
          ['review', 'Повторение обоих'],
          ['free', 'Свободно']
        ] as [PlanMode, string][]).map(([mKey, lbl]) => (
          <button
            key={mKey}
            type="button"
            className="topic-chip"
            aria-pressed={planMode === mKey}
            onClick={() => save({ planMode: mKey })}
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* Side-by-Side Subject Entry Cards (Physics + Mathematics) */}
      <section className="two-col">
        <div className={`cozy-card subject-card is-physics ${!isMath ? 'is-selected' : ''}`}>
          <div className="row">
            <span className="subj-badge is-physics"><Atom size={16} /> Физика ОГЭ-2027</span>
            <small>{phMastered} из {topics.length} тем</small>
          </div>
          <h3 style={{ margin: '6px 0 4px' }}>{phActive ? `Продолжить: ${find(s!.focus).title}` : phTop.topic.title}</h3>
          <small className="muted">{phTop.reason} · Пробников: {state.exams.length} (макс. 39 б.)</small>
          <div className="flex" style={{ marginTop: 10 }}>
            <button type="button" className={!isMath ? 'primary' : ''} onClick={() => { save({ activeSubject: 'physics' }); phActive ? resume() : start(false, unifiedPlan.physicsMinutes || profile.duration) }}>
              {phActive ? 'Продолжить' : 'Заниматься физикой'} <ArrowRight size={15} />
            </button>
            <button type="button" onClick={() => { save({ activeSubject: 'physics' }); go('theory') }}>Учебник</button>
          </div>
        </div>

        <div className={`cozy-card subject-card is-math ${isMath ? 'is-selected' : ''}`}>
          <div className="row">
            <span className="subj-badge is-math"><Compass size={16} /> Математика ОГЭ-2027</span>
            <small>{mMastered} из {MATH_TOPICS.length} тем</small>
          </div>
          <h3 style={{ margin: '6px 0 4px' }}>{mActive ? `Продолжить: ${findMathTopic(math.session!.focus).title}` : mTop.topic.title}</h3>
          <small className="muted">{mTop.reason} · Пробников: {math.exams.length} (31 б., геом. ≥ 2)</small>
          <div className="flex" style={{ marginTop: 10 }}>
            <button type="button" className={isMath ? 'primary' : ''} onClick={() => { save({ activeSubject: 'mathematics' }); mActive ? resumeMath() : startMath(false, unifiedPlan.mathMinutes || math.profile.duration) }}>
              {mActive ? 'Продолжить' : 'Заниматься математикой'} <ArrowRight size={15} />
            </button>
            <button type="button" onClick={() => { save({ activeSubject: 'mathematics' }); go('theory') }}>Учебник</button>
          </div>
        </div>
      </section>

      {/* Direct OGE exam & lab shortcuts for active subject */}
      <section className="stack" style={{ gap: 12 }}>
        <div className="row">
          <h2 style={{ margin: 0 }}>Подготовка к ОГЭ · {isMath ? 'Математика' : 'Физика'}</h2>
          <a href="#exam" className="back-link">Экзаменационный центр →</a>
        </div>
        {isMath ? (
          <div className="exam-shortcuts">
            <a href="#exam" className="shortcut-card" style={{ ['--sc-bg' as string]: 'var(--accent-soft)', ['--sc-ink' as string]: 'var(--accent)' }}>
              <div className="shortcut-top">
                <span className="shortcut-icon"><ClipboardCheck size={20} /></span>
                <span className="pill-soft">12 вариантов</span>
              </div>
              <h3>Симулятор ОГЭ (31 балл)</h3>
              <p>25 заданий, 235 мин, справочник ФИПИ, без калькулятора, отдельный контроль порога геометрии ≥ 2 б.</p>
              <span className="shortcut-cta">Выбрать режим <ArrowRight size={15} /></span>
            </a>

            <a href="#lab/geometry" className="shortcut-card" style={{ ['--sc-bg' as string]: 'var(--mint)', ['--sc-ink' as string]: 'var(--mint-ink)' }}>
              <div className="shortcut-top">
                <span className="shortcut-icon"><Shapes size={20} /></span>
                <span className="pill-ok">16 теорем</span>
              </div>
              <h3>Динамическая геометрия и доказательства</h3>
              <p>Перетаскиваемые чертежи, визуальные доказательства, тренажёр № 24 с графом фактов.</p>
              <span className="shortcut-cta">В лабораторию <ArrowRight size={15} /></span>
            </a>

            <a href="#lab/functions" className="shortcut-card" style={{ ['--sc-bg' as string]: 'var(--peach)', ['--sc-ink' as string]: 'var(--peach-ink)' }}>
              <div className="shortcut-top">
                <span className="shortcut-icon"><LineChart size={20} /></span>
                <span className="pill-soft" style={{ background: 'var(--peach)', color: 'var(--peach-ink)' }}>9 моделей + графики</span>
              </div>
              <h3>Графики функций и визуальная алгебра</h3>
              <p>Параболы, гиперболы, прямая y = m для № 22, весы уравнений, дроби, ФСУ и тренажёр счёта.</p>
              <span className="shortcut-cta">Исследовать <ArrowRight size={15} /></span>
            </a>
          </div>
        ) : (
          <div className="exam-shortcuts">
            <a href="#exam" className="shortcut-card" style={{ ['--sc-bg' as string]: 'var(--accent-soft)', ['--sc-ink' as string]: 'var(--accent)' }}>
              <div className="shortcut-top">
                <span className="shortcut-icon"><ClipboardCheck size={20} /></span>
                <span className="pill-soft">15 шт.</span>
              </div>
              <h3>Варианты ОГЭ</h3>
              <p>Полные пробники по структуре ФИПИ: 22 задания, таймер 180 минут, автопроверка №1–16 и критерии №17–22.</p>
              <span className="shortcut-cta">Выбрать вариант <ArrowRight size={15} /></span>
            </a>

            <a href="#exam/bank" className="shortcut-card" style={{ ['--sc-bg' as string]: 'var(--mint)', ['--sc-ink' as string]: 'var(--mint-ink)' }}>
              <div className="shortcut-top">
                <span className="shortcut-icon"><ListChecks size={20} /></span>
                <span className="pill-ok">№ 1–22</span>
              </div>
              <h3>Задания по номерам</h3>
              <p>Выбери любой номер ОГЭ и отрабатывай реальные типы заданий с мгновенной проверкой, ключом и разбором.</p>
              <span className="shortcut-cta">Открыть банк <ArrowRight size={15} /></span>
            </a>

            <a href="#lab" className="shortcut-card" style={{ ['--sc-bg' as string]: 'var(--peach)', ['--sc-ink' as string]: 'var(--peach-ink)' }}>
              <div className="shortcut-top">
                <span className="shortcut-icon"><FlaskConical size={20} /></span>
                <span className="pill-soft" style={{ background: 'var(--peach)', color: 'var(--peach-ink)' }}>47 опытов</span>
              </div>
              <h3>Опыты и практикум №17</h3>
              <p>Наглядные симуляции с живыми графиками, таблицей замеров и тренажёр шкал приборов для лабораторной работы.</p>
              <span className="shortcut-cta">В лабораторию <ArrowRight size={15} /></span>
            </a>
          </div>
        )}
      </section>

      {/* Quick actions & daily quests */}
      <section className="stack" style={{ gap: 12 }}>
        <div className="row">
          <h3 style={{ margin: 0 }}>Быстрый доступ и задания дня</h3>
          <div className="quick-links-bar">
            <a className="topic-chip" href="#theory"><BookOpen size={14} /> Учебник</a>
            <a className="topic-chip" href="#formulas"><Sigma size={14} /> Формулы</a>
            {isMath && <a className="topic-chip" href="#fluency"><Zap size={14} /> Счёт</a>}
            {isMath && <a className="topic-chip" href="#proofs"><ShieldCheck size={14} /> Доказательства</a>}
            <a className="topic-chip" href="#review"><RotateCcw size={14} /> Повторение</a>
            <a className="topic-chip" href="#errors"><AlertCircle size={14} /> Ошибки{(isMath ? mOpenErrors : phOpenErrors) ? ` (${isMath ? mOpenErrors : phOpenErrors})` : ''}</a>
          </div>
        </div>
        <div className="quest-grid">
          {quests.map(q => (
            <a key={q.id} href={q.href} className={`quest-card ${q.done ? 'is-done' : ''}`} onClick={() => save({ activeSubject: 'physics' })}>
              <span className="quest-icon">
                {q.done ? <Check size={17} /> : q.kind === 'mission' ? <Play size={17} /> : q.kind === 'lab' ? <FlaskConical size={17} /> : <BookOpen size={17} />}
              </span>
              <div className="quest-copy">
                <strong>{q.title}</strong>
                <small>{q.subtitle}</small>
              </div>
              <span className="quest-dust">+{q.stardust}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {})
}
