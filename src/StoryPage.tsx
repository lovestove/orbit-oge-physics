import { Check, Compass, FlaskConical, Play, Sparkles } from 'lucide-react'
import { STORY_CHAPTERS } from './gameData'
import { emitGame, getGame, updateGame, useData } from './store'
import { Ori } from './Ori'
import { WorldItemArt } from './WorldItems'
import { go } from './actions'
import { find } from './content'
import { playDiscovery } from './sound'

export function StoryPage() {
  useData()
  const game = getGame()

  const finishChapter = (chId: string, unlockItem?: string) => {
    updateGame(g => {
      const completed = g.story.completed.includes(chId) ? g.story.completed : [...g.story.completed, chId]
      const unlockedItems = unlockItem && !g.world.unlockedItems.includes(unlockItem)
        ? [...g.world.unlockedItems, unlockItem]
        : g.world.unlockedItems
      return {
        ...g,
        story: { ...g.story, completed },
        world: { ...g.world, unlockedItems }
      }
    })
    emitGame({ id: `story:${chId}`, type: 'lesson_completed' })
    playDiscovery()
  }

  return (
    <div className="stack">
      <div className="row page-head">
        <div>
          <span className="page-eyebrow">Сюжет · 10 глав по желанию</span>
          <h1>Космическая экспедиция</h1>
          <p className="muted" style={{ margin: '4px 0 0' }}>Можно проходить по порядку или переходить сразу к любой теме и опыту.</p>
        </div>
        <button type="button" onClick={() => { updateGame(g => ({ ...g, story: { ...g.story, skipped: !g.story.skipped } })); go('theory') }}>
          К атласу миров
        </button>
      </div>

      <div className="story-list">
        {STORY_CHAPTERS.map(ch => {
          const done = game.story.completed.includes(ch.id)
          return (
            <article key={ch.id} className={`cozy-card story-card ${done ? 'is-done' : ''}`}>
              <div className="story-head row">
                <div className="flex">
                  <span className="story-num">Глава {ch.number}</span>
                  <div>
                    <h2 style={{ margin: 0, fontSize: 20 }}>{ch.title}</h2>
                    <small>{ch.subtitle}</small>
                  </div>
                </div>
                {ch.unlockItem && <WorldItemArt id={ch.unlockItem} size={52} />}
              </div>

              <p style={{ margin: 0 }}>{ch.intro}</p>

              <div className="story-ori">
                <Ori body={game.pet.body} hat={game.pet.hat} neck={game.pet.neck} prop={game.pet.prop} mood={done ? 'happy' : 'curious'} size={62} />
                <p style={{ margin: 0 }}><strong>{game.pet.name}:</strong> «{ch.oriLine}»</p>
              </div>

              <small className="story-discovery"><Sparkles size={14} /> {ch.discovery}</small>

              <div className="flex">
                <a className="btn primary" href={`#lesson/${ch.topicId}`}><Compass size={16} /> Тема: {find(ch.topicId).title}</a>
                <a className="btn" href={`#lab/${ch.labId}`}><FlaskConical size={16} /> Опыт</a>
                {ch.missionId && <a className="btn" href={`#mission/${ch.missionId}`}><Play size={16} /> Миссия</a>}
                <button type="button" onClick={() => finishChapter(ch.id, ch.unlockItem)}>
                  {done ? <><Check size={15} /> Отмечено</> : 'Отметить главу'}
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
