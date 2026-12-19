import { FipiWorkspace } from './core/FipiWorkspace'
import { parseHandoff, type BankRef } from './core/fipiJournal'
import {PrivacyGate} from './core/PrivacyGate'
import { SessionPreview } from './core/SessionPreview'
import { ProgressNote, NextCheckpoint } from './core/StudyInsights'
import { physicsDaySeconds } from './core/evidence'
import './insights.css'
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
  RotateCcw,
  Sigma,
  BookOpen,
  Atom,
  Shapes,
  LineChart,
  ShieldCheck,
  Zap,
  Link2,
  SlidersHorizontal
} from 'lucide-react'
import '@fontsource-variable/onest'
import '@fontsource-variable/manrope'
import './style.css'
import './yandex.css'
import 'katex/dist/katex.min.css'
import './brilliant.css'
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
  switchSubject,
  useVaultStatus
} from './store'
import { linkBackupFile, reconnectBackupFile } from './vault'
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
import { RegionBadgeArt } from './WorldItems'
import { computeQuests, computeMathQuests, levelFromXp, missionIdValid, timePeriod } from './game'
import { REGIONS, STORY_CHAPTERS } from './gameData'
import { playTap } from './sound'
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
import { MATH_SECTIONS } from './subjects/mathematics/curriculum'
import { BrilliantHeroArt, PlayMiniArt } from './core/BrilliantArtwork'
import { getWeeklyRhythm } from './game'

function navItems(subject: SubjectId) {
  return [
    ['today', 'Главная', Sparkles],
    ['theory', 'Учебник', Compass],
    ['lab', subject === 'mathematics' ? 'Лабы' : 'Опыты', subject === 'mathematics' ? Shapes : FlaskConical],
    ['practice', 'Задачи', PenTool],
    ['exam', 'ОГЭ', ClipboardCheck]
  ] as const
}

function BrandMark() {
  return (
    <a href="#today" className="brand-mark" aria-label="ORBIT — На главную">
      <svg width="28" height="28" viewBox="0 0 36 36" aria-hidden="true">
        <defs>
          <radialGradient id="orb-logo" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--accent-deep)" />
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
        <Atom size={14} />
        <span>Физика</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={active === 'mathematics'}
        className={`subj-pill is-math ${active === 'mathematics' ? 'is-active' : ''}`}
        onClick={() => { playTap(); switchSubject('mathematics') }}
      >
        <Compass size={14} />
        <span>Математика</span>
      </button>
    </div>
  )
}

function RewardBanner() {
  const toast = useRewardToast()
  const game = getGame()
  if (!toast || game.mode === 'focus') return null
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
  if (['practice', 'fipi', 'missions', 'mission', 'review', 'errors', 'solve', 'summary', 'fluency', 'proofs'].includes(page)) return 'practice'
  if (['profile', 'stats', 'history', 'settings', 'setup', 'admin'].includes(page)) return 'profile'
  if (['world', 'shop', 'collection', 'badges', 'pet'].includes(page)) return 'today'
  return 'today'
}

function App() {
  const state = useData(), [path, setPath] = useState(location.hash)
  const [fipiDraft, setFipiDraft] = useState<BankRef|null>(null)
  const game = getGame()
  const activeSubject = getActiveSubject()
  const math = getMath()

  useEffect(() => {
    function change() { setPath(location.hash); save({ path: location.hash.startsWith('#fipi/') ? '#fipi' : location.hash }); window.scrollTo(0, 0) }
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
  useEffect(() => {
    if (page !== 'fipi') { setFipiDraft(null); return }
    if (!id) return
    const ref = parseHandoff(id)
    setFipiDraft(ref)
    if (ref && getActiveSubject() !== ref.subject) switchSubject(ref.subject, '#fipi')
    window.history.replaceState(window.history.state, '', location.pathname + location.search + '#fipi')
    setPath('#fipi')
  }, [page, id])
  useEffect(()=>{if(page==='math-exam'){save({activeSubject:'mathematics'});go('exam/'+(id||'plan'))}},[page,id])
  const focusScreen = page === 'solve'
  const curNav = activeNavKey(page)
  const nav = navItems(activeSubject)
  const lab = labs.find(l => l.id === id) || labs.find(l => l.id === 'ohm') || labs[0]
  const isMath = activeSubject === 'mathematics'

  let body: ReactNode
  switch (page) {
    case 'fipi': body = <>{isMath ? <MathPracticeTabs active="fipi" /> : <PracticeTabs active="fipi" />}<FipiWorkspace subject={activeSubject} handoff={fipiDraft?.subject===activeSubject ? fipiDraft : null}/></>; break
    case 'plan': body = <SessionPreview request={id} />; break
    case 'setup': body = isMath ? <MathSetup /> : <Setup />; break
    case 'settings': body = <Settings />; break
    case 'profile': body = <ProfileOverview />; break
    case 'history': body = <HistoryPage />; break
    case 'admin': body = <Editor />; break
    case 'summary': body = isMath ? <MathSummary /> : <Summary />; break
    case 'solve': body = isMath ? <MathSolve /> : <Solve />; break
    case 'lesson': body = isMath ? <MathLearn key={id} topic={findMathTopic(id)} /> : <Learn key={id} topic={find(id)} />; break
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
      body = isMath ? (
        <MathExam
          initialView={id}
          results={math.exams}
          onFinish={r => {
            if(getMath().exams.some(x=>x.at===r.at))return
            saveMath({ exams: [...getMath().exams, r] })
            emitGame({ id: `math-exam:${r.at}`, type: 'exam_completed', score: r.total, maxScore:r.maxTotal, at: r.at })
          }}
        />
      ) : (
        <Exam
          initialView={id}
          results={state.exams}
          spec={spec}
          onFinish={r => {
            if(get().exams.some(x=>x.at===r.at))return
            save({ exams: [...get().exams, r] })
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
  const state = useData(), vault = useVaultStatus(), { log, session: s, profile, setup } = state, now = Date.now()
  const game = getGame()
  const math = getMath()
  const activeSubject = getActiveSubject()
  const isMath = activeSubject === 'mathematics'
  const planMode: PlanMode = state.planMode || 'auto'

  // Physics state
  const phPlan = rank(topics, state, spec, now)
  const { topic: phTopic, reason: phReason } = phPlan[0]
  const phSkillMap = skills(topics, log, now)
  const phMastered = topics.filter(t => phSkillMap[t.id]?.mastered).length
  const phDue = topics.filter(t => phSkillMap[t.id]?.due).length
  const phOpenErrors = unresolved(log).length
  const phActive = s && s.stage !== 'done'
  const phFirst = !setup && !log.length
  const phIntro = !phActive && phFirst
  const phDiagnostic = phIntro || (phActive && s.diagnostic)

  // Math state
  const mPlan = rankMath(math, now)
  const { topic: mTopic, reason: mReason } = mPlan[0]
  const mSkillMap = mathSkills(math.log, now)
  const mMastered = MATH_TOPICS.filter(t => mSkillMap[t.id]?.mastered).length
  const mDue = MATH_TOPICS.filter(t => mSkillMap[t.id]?.due).length
  const mOpenErrors = unresolvedMath(math.log).length
  const mActive = math.session && math.session.stage !== 'done'
  const mIntro = !mActive && !math.setup && !math.log.length
  const mGeoMastered = MATH_TOPICS.filter(t => t.isGeometry && mSkillMap[t.id]?.p >= 0.65).length
  const mGeoReady = mGeoMastered >= 3

  const recent7d = (act: Record<string, number>) =>
    Array.from({ length: 7 }, (_, i) => act[calendar(now - i * day)] || 0).reduce((a, b) => a + b, 0) / 60

  const crossGaps = detectCrossSubjectGaps(log, math.log, mSkillMap)
  const topGap = crossGaps[0]

  const unifiedPlan = buildUnifiedPlan(
    profile.available,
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
      recentMinutes7d: recent7d(Object.fromEntries(Object.keys(state.activity).map(date => [date, physicsDaySeconds(state.activity, math.activity, date)]))),
      topTopicId: phTopic.id,
      topTopicTitle: phTopic.title,
      topReason: phReason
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
      topTopicId: mTopic.id,
      topTopicTitle: mTopic.title,
      topReason: mReason,
      criticalGeometryGap: !mGeoReady,
      crossSubjectUrgency: topGap ? 0.35 : 0
    },
    now,
    topGap ? { mathTopicId: topGap.link.mathTopicId, mathLabel: topGap.link.mathLabel, physicsTopicId: topGap.physicsTopicId } : undefined
  )

  const period = state.theme === 'dark' ? 'night' : timePeriod()
  const greeting = period === 'morning' ? 'Доброе утро, Аня' : period === 'day' ? 'Привет, Аня' : period === 'evening' ? 'Добрый вечер, Аня' : 'Спокойного вечера, Аня'
  const lvl = levelFromXp(game.xp)
  const todayKey = calendar(now)
  const quests = isMath
    ? computeMathQuests(
        mTopic,
        mDue,
        mOpenErrors,
        math.log.filter(e => calendar(e.at) === todayKey),
        math.fluency.filter(f => calendar(f.at) === todayKey).length,
        math.proofs.filter(p => calendar(p.at) === todayKey).length
      )
    : computeQuests(game, topics, state, spec, now)

  const activeRegion = REGIONS.find(r => r.topicIds.includes(phTopic.id)) || REGIONS[0]
  const regionMastered = activeRegion.topicIds.filter(tid => phSkillMap[tid]?.mastered).length
  const regionPct = Math.round((regionMastered / Math.max(1, activeRegion.topicIds.length)) * 100)
  const nextChapter = STORY_CHAPTERS.find(c => !game.story.completed.includes(c.id)) || STORY_CHAPTERS[0]

  const openErrors = isMath ? mOpenErrors : phOpenErrors
  const minutes = isMath
    ? (mActive ? math.session!.minutes : math.profile.duration)
    : (phActive ? s!.minutes : profile.duration)

  const title = isMath
    ? (mIntro || (mActive && math.session!.diagnostic) ? 'Стартовая диагностика · Математика' : mActive ? findMathTopic(math.session!.focus).title : mTopic.title)
    : (phDiagnostic ? 'Стартовая диагностика' : phActive ? find(s!.focus).title : phTopic.title)

  const subtitle = (!isMath && phDiagnostic) || (isMath && mIntro)
    ? 'Пара коротких задач без оценок — поймём, с чего лучше начать.'
    : (isMath ? mReason : phReason)

  const launch = () => {
    if (isMath) {
      if (mActive) return resumeMath()
      if (mIntro) return go('setup')
      return startMath(false, minutes)
    }
    if (phActive) return resume()
    if (phIntro) return go('setup')
    return start(false, minutes)
  }

  return (
    <div className="home-sanctuary calm-home" style={{ gap: 18 }}>
      <header className="row" style={{ gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ margin: 0 }}>{greeting}</h1>
          <small className="muted">Один спокойный шаг за раз · {isMath ? 'Математика' : 'Физика'} ОГЭ-2027</small>
        </div>
        <div className="br-week-pills" aria-label="Ритм недели">
          {getWeeklyRhythm(game, state, now).week.map(w => (
            <span
              key={w.label}
              title={w.label}
              className={`br-day-dot ${w.active ? 'is-active' : ''} ${w.isToday ? 'is-today' : ''}`}
            >
              {w.label.slice(0, 2)}
            </span>
          ))}
        </div>
      </header>

      {/* Brilliant-style Featured Continue Learning Hero */}
      <section className="br-home-hero" aria-label="Рекомендуемый шаг">
        <div className="stack" style={{ gap: 12, minWidth: 0 }}>
          <span className={`br-badge ${isMath ? 'is-blue' : 'is-purple'}`}>
            {isMath
              ? (mIntro ? 'Математика · первый шаг' : mActive ? 'Продолжить занятие' : `Математика · ${mTopic.section}`)
              : (phIntro ? 'Физика · первый шаг' : phActive ? 'Продолжить занятие' : `Физика · ${phTopic.section}`)}
          </span>
          <h2>{title}</h2>
          <p className="muted" style={{ margin: 0, fontSize: 14.5, maxWidth: '48ch' }}>{subtitle}</p>
          <div className="flex" style={{ gap: 10, paddingTop: 4 }}>
            <button className="primary big-cta" onClick={launch}>
              {(!isMath && phIntro) || (isMath && mIntro)
                ? 'Начать диагностику'
                : (isMath ? mActive : phActive)
                  ? `Продолжить · ${minutes} мин`
                  : `План занятия · ${minutes} мин`}
              <ArrowRight size={18} />
            </button>
            {!(isMath ? mActive : phActive) && <button
              type="button"
              className="quiet-action"
              onClick={() => isMath ? startMath(false, 5) : start(false, 5)}
            >
              <Clock3 size={14} /> Только 5 минут
            </button>}
          </div>
        </div>
        <BrilliantHeroArt subject={isMath ? 'mathematics' : 'physics'} />
      </section>

      <ProgressNote subject={activeSubject} log={isMath ? math.log : log} />
      <NextCheckpoint subject={activeSubject}/>

      {/* Cross-Subject Hint */}
      {topGap && !mActive && (
        <section className="calm-bridge row">
          <div style={{ minWidth: 0 }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
              <Link2 size={15} /> Подтянуть базу: {topGap.link.mathLabel}
            </strong>
            <small style={{ display: 'block', color: 'var(--muted)' }}>Поможет с темой «{topGap.link.physicsLabel}»</small>
          </div>
          <button type="button" onClick={() => startCrossSubjectRepair(topGap.link.mathTopicId, topGap.physicsTopicId)}>
            5 мин
          </button>
        </section>
      )}

      {/* Brilliant 3-stat Progress Strip */}
      <section className="home-progress" aria-label="Прогресс">
        <a
          href="#theory"
          className="home-stat"
          style={{ color: 'inherit' }}
          onClick={() => save({ activeSubject: 'physics' })}
        >
          <b>{phMastered}<small>/{topics.length}</small></b>
          <span>Физика</span>
          <div className="br-course-bar"><i style={{ width: `${Math.round((phMastered / Math.max(1, topics.length)) * 100)}%`, background: 'var(--br-purple)' }} /></div>
        </a>
        <a
          href="#theory"
          className="home-stat"
          style={{ color: 'inherit' }}
          onClick={() => save({ activeSubject: 'mathematics' })}
        >
          <b>{mMastered}<small>/{MATH_TOPICS.length}</small></b>
          <span>Математика</span>
          <div className="br-course-bar"><i style={{ width: `${Math.round((mMastered / Math.max(1, MATH_TOPICS.length)) * 100)}%`, background: 'var(--br-blue)' }} /></div>
        </a>
        {openErrors > 0 ? (
          <a href="#errors" className="home-stat is-errors" style={{ color: 'inherit' }}>
            <b>{openErrors}</b>
            <span>Открытых ошибок</span>
            <div className="br-course-bar"><i style={{ width: '100%', background: 'var(--br-coral)' }} /></div>
          </a>
        ) : (
          <a href="#stats" className="home-stat" style={{ color: 'inherit' }}>
            <b>{isMath ? `${mGeoMastered}/${MATH_TOPICS.filter(t => t.isGeometry).length}` : `Ур. ${lvl.level}`}</b>
            <span>{isMath ? 'Геометрия' : 'Уровень'}</span>
            <div className="br-course-bar">
              <i style={{ width: `${isMath ? Math.round((mGeoMastered / Math.max(1,MATH_TOPICS.filter(t => t.isGeometry).length)) * 100) : lvl.percent}%`, background: 'var(--br-green)' }} />
            </div>
          </a>
        )}
      </section>

      {/* Brilliant Visual Course Cards */}
      <section className="stack" style={{ gap: 10 }}>
        <div className="br-sec-head">
          <h2>{isMath ? 'Курсы по математике' : 'Миры физики'}</h2>
          <a href="#theory" className="back-link">{isMath ? 'Все 53 темы →' : 'Атлас 80 тем →'}</a>
        </div>
        <div className="br-course-grid">
          {isMath
            ? MATH_SECTIONS.map((sec, idx) => {
                const secTopics = MATH_TOPICS.filter(t => t.section === sec)
                const done = secTopics.filter(t => mSkillMap[t.id]?.mastered).length
                const next = secTopics.find(t => !mSkillMap[t.id]?.mastered) || secTopics[0]
                const tones = ['blue', 'purple', 'green', 'amber', 'coral', 'blue'] as const
                const barColors = ['var(--br-blue)', 'var(--br-purple)', 'var(--br-green)', 'var(--br-amber)', 'var(--br-coral)', 'var(--br-blue)']
                const glyphs = ['÷', 'x²', 'f(x)', '△', 'P', '№1']
                return (
                  <a key={sec} href={`#lesson/${next.id}`} className="br-course-card">
                    <div className="br-course-top">
                      <span className={`br-course-icon is-${tones[idx % tones.length]}`}>{glyphs[idx % glyphs.length]}</span>
                      <div className="br-course-meta">
                        <strong>{sec}</strong>
                        <small>{done} из {secTopics.length} тем</small>
                      </div>
                    </div>
                    <div className="br-course-bar">
                      <i style={{ width: `${Math.max(done ? 8 : 0, Math.round((done / Math.max(1, secTopics.length)) * 100))}%`, background: barColors[idx % barColors.length] }} />
                    </div>
                  </a>
                )
              })
            : [...new Set(topics.map(t => t.section))].slice(0, 6).map((sec, idx) => {
                const secTopics = topics.filter(t => t.section === sec)
                const done = secTopics.filter(t => phSkillMap[t.id]?.mastered).length
                const next = secTopics.find(t => !phSkillMap[t.id]?.mastered) || secTopics[0]
                const tones = ['purple', 'blue', 'green', 'amber', 'coral', 'purple'] as const
                const barColors = ['var(--br-purple)', 'var(--br-blue)', 'var(--br-green)', 'var(--br-amber)', 'var(--br-coral)', 'var(--br-purple)']
                const physGlyph: Record<string, string> = {
                  'Основы': 'м',
                  'Эксперимент': '±',
                  'Механика': 'F',
                  'Давление': 'p',
                  'Волны': 'λ',
                  'Теплота': 'Q',
                  'Электричество': 'Ω',
                  'Магнетизм': 'B',
                  'Оптика': 'n',
                  'Квантовая': 'ℏ',
                  'Атом': 'ℏ',
                  'Космос': 'g'
                }
                const glyph = physGlyph[sec] || sec.slice(0, 2)
                return (
                  <a key={sec} href={`#lesson/${next.id}`} className="br-course-card">
                    <div className="br-course-top">
                      <span className={`br-course-icon is-${tones[idx % tones.length]}`}>{glyph}</span>
                      <div className="br-course-meta">
                        <strong>{sec}</strong>
                        <small>{done} из {secTopics.length} тем</small>
                      </div>
                    </div>
                    <div className="br-course-bar">
                      <i style={{ width: `${Math.max(done ? 8 : 0, Math.round((done / Math.max(1, secTopics.length)) * 100))}%`, background: barColors[idx % barColors.length] }} />
                    </div>
                  </a>
                )
              })}
        </div>
      </section>

      {/* Tactile 1-Minute Interactive Playgrounds */}
      <section className="stack" style={{ gap: 10 }}>
        <div className="br-sec-head">
          <h2>Интерактивы на 1 минуту</h2>
          <a href={isMath ? '#lab/visual' : '#lab/ohm'} className="back-link">Все лаборатории →</a>
        </div>
        <div className="br-play-grid">
          {isMath ? (
            <>
              <a href="#lab/visual" className="br-play-card">
                <PlayMiniArt kind="balance" />
                <strong>Наглядные модели</strong>
                <small>Дроби, весы, ФСУ, прогрессии</small>
              </a>
              <a href="#lab/geometry" className="br-play-card">
                <PlayMiniArt kind="pythagoras" />
                <strong>Геометрия (16 теорем)</strong>
                <small>Живые чертежи и доказательства</small>
              </a>
              <a href="#lab/functions" className="br-play-card">
                <PlayMiniArt kind="parabola" />
                <strong>Графики функций</strong>
                <small>Парабола и прямая y = m</small>
              </a>
              <a href="#proofs" className="br-play-card">
                <PlayMiniArt kind="proofs" />
                <strong>Доказательства ОГЭ</strong>
                <small>Собери цепочку без зубрёжки</small>
              </a>
            </>
          ) : (
            <>
              <a href="#lab/ohm" className="br-play-card">
                <PlayMiniArt kind="ohm" />
                <strong>Закон Ома</strong>
                <small>Живая электрическая цепь</small>
              </a>
              <a href="#lab/archimedes" className="br-play-card">
                <PlayMiniArt kind="lab" />
                <strong>47 опытов</strong>
                <small>Пошаговый разбор с нуля</small>
              </a>
              <a href="#formulas" className="br-play-card">
                <PlayMiniArt kind="formulas" />
                <strong>Формулы KaTeX</strong>
                <small>Весь справочник ОГЭ</small>
              </a>
              <a href="#missions" className="br-play-card">
                <PlayMiniArt kind="missions" />
                <strong>Миссии</strong>
                <small>Физика в игровых задачах</small>
              </a>
            </>
          )}
        </div>
      </section>

      {/* Everything else is peacefully tucked away until requested */}
      <details className="calm-more">
        <summary>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <SlidersHorizontal size={15} /> План дня, идеи и {game.mode === 'focus' ? 'настройки фокуса' : 'мой мир'}
          </span>
          <small className="muted">{unifiedPlan.summary}</small>
        </summary>

        <div className="calm-more-body">
          <div className="stack" style={{ gap: 10 }}>
            <div className="row">
              <strong>План на сегодня</strong>
              <div className="flex" style={{ gap: 6 }} role="group" aria-label="Режим планировщика">
                {([
                  ['auto', 'Авто'],
                  ['physics', 'Физика'],
                  ['mathematics', 'Математика'],
                  ['review', 'Повтор']
                ] as [PlanMode, string][]).map(([mKey, lbl]) => (
                  <button
                    key={mKey}
                    type="button"
                    className="mode-pill-mini"
                    aria-pressed={planMode === mKey}
                    onClick={() => save({ planMode: mKey })}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            <div className="home-plan-strip" style={{ marginTop: 0 }}>
              {unifiedPlan.blocks.map(b => (
                <button
                  key={b.id}
                  type="button"
                  className="home-plan-chip"
                  onClick={() => {
                    save({ activeSubject: b.subject === 'mathematics' ? 'mathematics' : 'physics' })
                    go(b.href.slice(1))
                  }}
                >
                  <i className={`plan-dot is-${b.subject}`} />
                  <span><b>{b.subject === 'physics' ? 'Физика' : 'Математика'}</b> · {b.minutes} мин · {b.title}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="home-trail">
            {isMath ? (
              <div className="world-feature">
                <div className="world-feature-head">
                  <span className="math-world-emblem"><Compass size={26} /></span>
                  <div>
                    <small style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Математика ОГЭ</small>
                    <h3>{mTopic.section}</h3>
                  </div>
                </div>
                <p className="world-feature-story">{mTopic.whyNeeded}</p>
                <div className="world-feature-foot">
                  <a href="#theory" className="btn">Открыть учебник</a>
                  <a href="#map" className="back-link">Карта знаний →</a>
                </div>
              </div>
            ) : (
              <div className="world-feature">
                <div className="world-feature-head">
                  <RegionBadgeArt biome={activeRegion.biome} color={activeRegion.palette.accent} size={54} />
                  <div>
                    <small style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Мир физики</small>
                    <h3>{activeRegion.title}</h3>
                  </div>
                </div>
                <p className="world-feature-story">{nextChapter.intro}</p>
                <div className="stack" style={{ gap: 6 }}>
                  <div className="row" style={{ fontSize: 12.5, fontWeight: 600 }}>
                    <span>Освоено в мире</span>
                    <span>{regionMastered} / {activeRegion.topicIds.length}</span>
                  </div>
                  <div className="mini-bar">
                    <i style={{ width: `${Math.max(regionPct, regionMastered ? 8 : 0)}%`, background: activeRegion.palette.accent }} />
                  </div>
                </div>
                <div className="world-feature-foot">
                  <a href={`#lab/${phTopic.lab}`} className="btn">Поставить опыт</a>
                  <a href="#story" className="back-link">Экспедиция →</a>
                </div>
              </div>
            )}

            <div className="home-sparks">
              <div className="home-sparks-head">
                <h3>Маленькие цели</h3>
                {game.mode !== 'focus' && <a href="#world" className="back-link">Мой мир →</a>}
              </div>
              <div className="spark-list">
                {quests.map(q => (
                  <a
                    key={q.id}
                    href={q.href}
                    className={`spark-row ${q.done ? 'is-done' : ''}`}
                    onClick={() => save({ activeSubject: isMath ? 'mathematics' : 'physics' })}
                  >
                    <span className="spark-icon">
                      {q.done ? <Check size={16} /> : q.kind === 'mission' ? <Play size={16} /> : q.kind === 'lab' ? <FlaskConical size={16} /> : <BookOpen size={16} />}
                    </span>
                    <div className="spark-copy">
                      <strong>{q.title}</strong>
                      <small>{q.subtitle}</small>
                    </div>
                    {game.mode !== 'focus' && <span className="spark-dust">+{q.stardust}</span>}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="row" style={{ paddingTop: 10, borderTop: '1px solid var(--line)' }}>
            <small className="muted">Если хочется ещё спокойнее — можно скрыть баллы, Ори и награды.</small>
            <button
              type="button"
              onClick={() => updateGame(g => ({ ...g, mode: g.mode === 'focus' ? 'full' : 'focus' }))}
            >
              {game.mode === 'focus' ? 'Вернуть игровой режим' : 'Тихий режим (без наград)'}
            </button>
          </div>
        </div>
      </details>

      {/* Whisper-quiet PC auto-save line */}
      <footer className="calm-save-line">
        {vault.fileState === 'connected' ? (
          <a href="#settings"><Check size={13} /> Сохраняется на ПК · {vault.fileName}</a>
        ) : vault.fileState === 'needs_permission' ? (
          <button type="button" onClick={() => void reconnectBackupFile()}>
            Включить автосохранение в {vault.fileName}
          </button>
        ) : vault.fileSupported ? (
          <button type="button" onClick={() => void linkBackupFile('ORBIT-Аня.json')}>
            Сохранять прогресс прямо в файл на ПК
          </button>
        ) : (
          <a href="#settings"><Check size={13} /> Автосохранение в браузере</a>
        )}
      </footer>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<PrivacyGate editor={<Editor/>}><App/></PrivacyGate>)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {})
}
