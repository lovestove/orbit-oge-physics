import { useRef, useState } from 'react'
import { Camera, Check, Lock, Palette, RefreshCw, Save, ShoppingBag, Sparkles, Star, Sun, Moon, Sunset, Award, BookOpen, Home, Search, Zap, Droplet, Clock, Heart, Compass, Rocket, Crown, Map as MapIcon, KeyRound, Flag, Shield, Smile } from 'lucide-react'
import { ACHIEVEMENTS, COLLECTION_ITEMS, CROSS_SUBJECT_PROJECTS, ORI_LINES, ORI_PARTS, WORLD_ITEMS, WORLD_SLOTS, WORLD_THEMES, type ItemCategory } from './gameData'
import { buyItem, buyPart, buyTheme, timePeriod, upgradeItem, type PetMood } from './game'
import { emitGame, get, getGame, getMath, updateGame, useData } from './store'
import { PlanetScene, exportPlanetSnapshot } from './PlanetScene'
import { Ori } from './Ori'
import { CollectionArt, WorldItemArt } from './WorldItems'
import { playDiscovery, playPet, playTap } from './sound'
import { find, topics } from './content'
import { calendar, skills } from './model'

type Tab = 'planet' | 'pet' | 'collection' | 'shop' | 'badges'

export function WorldPage({ initialTab = 'planet' }: { initialTab?: Tab }) {
  const state = useData()
  const game = getGame()
  const masteredCount = Object.values(skills(topics, state.log)).filter(s => s.mastered).length
  const [tab, setTab] = useState<Tab>(initialTab)
  const [slot, setSlot] = useState<string | null>('center')
  const [previewPeriod, setPreview] = useState<'morning' | 'day' | 'evening' | 'night' | undefined>(undefined)
  const [petMood, setMood] = useState<PetMood>('wave')
  const [petSay, setSay] = useState('')
  const [presetName, setPresetName] = useState('')
  const [catFilter, setCat] = useState<string>('Все')
  const [openCard, setOpenCard] = useState<string | null>(null)
  const [shopCat, setShopCat] = useState<ItemCategory | 'themes'>('building')
  const svgRef = useRef<SVGSVGElement | null>(null)
  const activePeriod = previewPeriod || timePeriod()

  const handlePet = () => {
    playPet()
    setMood('happy')
    setSay(ORI_LINES.pet[Math.floor(Math.random() * ORI_LINES.pet.length)])
    updateGame(g => ({ ...g, pet: { ...g.pet, pets: g.pet.pets + 1 } }))
    emitGame({ id: `ori-pet:${Math.floor((game.pet.pets + 1) / 3)}`, type: 'daily_activity' }, true)
    setTimeout(() => setMood('wave'), 2200)
  }

  const placeItem = (itemId: string) => {
    if (!slot) return
    const targetSlot = WORLD_SLOTS.find(s => s.id === slot)
    if (!targetSlot) return
    if (!game.world.territories.includes(targetSlot.territory)) {
      setSay('Эта территория скоро откроется по мере твоего путешествия!')
      return
    }
    playTap()
    updateGame(g => {
      const rest = g.world.placed.filter(p => p.slotId !== slot)
      return { ...g, world: { ...g.world, placed: [...rest, { slotId: slot, itemId }] } }
    })
    emitGame({ id: `world-place:${slot}:${itemId}`, type: 'daily_activity' }, true)
  }

  const clearSlot = () => {
    if (!slot) return
    updateGame(g => ({ ...g, world: { ...g.world, placed: g.world.placed.filter(p => p.slotId !== slot) } }))
  }

  const flipSlot = () => {
    if (!slot) return
    updateGame(g => ({
      ...g,
      world: { ...g.world, placed: g.world.placed.map(p => p.slotId === slot ? { ...p, flip: !p.flip } : p) }
    }))
  }

  const savePreset = () => {
    const name = presetName.trim() || `Композиция ${game.world.presets.length + 1}`
    updateGame(g => ({
      ...g,
      world: {
        ...g.world,
        presets: [{ name, theme: g.world.theme, placed: g.world.placed.map(p => ({ ...p })) }, ...g.world.presets].slice(0, 3)
      }
    }))
    setPresetName('')
    playDiscovery()
  }

  const takePhoto = async () => {
    if (!svgRef.current) return
    const blob = await exportPlanetSnapshot(svgRef.current, activePeriod)
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `orbit-planet-${calendar(Date.now())}.png`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    updateGame(g => ({ ...g, photosTaken: g.photosTaken + 1 }))
    emitGame({ id: 'photo-first', type: 'secret_found', score: 20 })
    playDiscovery()
  }

  const currentPlaced = slot ? game.world.placed.find(p => p.slotId === slot) : null
  const currentSlotDef = slot ? WORLD_SLOTS.find(s => s.id === slot) : null

  return (
    <div className="stack">
      <div className="row page-head">
        <div>
          <span className="page-eyebrow">Твоя маленькая вселенная</span>
          <h1>Мой мир</h1>
          <p className="muted" style={{ margin: '4px 0 0' }}>Обустраивай планету, общайся с {game.pet.name} и собирай научные открытия.</p>
        </div>
        <div className="dust-pill" title="Звёздная пыль (косметическая валюта)">
          <Sparkles size={16} /> <strong>{game.stardust}</strong> звёздной пыли
        </div>
      </div>

      <div className="subtabs" role="tablist" aria-label="Разделы моего мира">
        {([
          ['planet', 'Планета', Home],
          ['pet', game.pet.name, Star],
          ['collection', 'Коллекция', BookOpen],
          ['shop', 'Магазин', ShoppingBag],
          ['badges', 'Достижения', Award]
        ] as const).map(([k, label, Icon]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'is-active' : ''} onClick={() => { setTab(k); playTap() }}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {tab === 'planet' && (
        <div className="stack">
          <div className="world-toolbar row">
            <div className="flex">
              {([['day', 'День', Sun], ['evening', 'Вечер', Sunset], ['night', 'Ночь', Moon]] as const).map(([p, label, Icon]) => (
                <button key={p} type="button" aria-pressed={activePeriod === p} onClick={() => setPreview(p)}>
                  <Icon size={15} /> {label}
                </button>
              ))}
            </div>
            <button type="button" onClick={takePhoto}><Camera size={16} /> Фото планеты</button>
          </div>

          <PlanetScene
            game={game}
            mood={petMood}
            speech={petSay || undefined}
            editable
            selectedSlot={slot}
            onSelectSlot={id => { setSlot(id); playTap() }}
            onPet={handlePet}
            forcePeriod={activePeriod}
            masteredCount={masteredCount}
            svgRef={svgRef}
          />

          <section className="cozy-card stack">
            <div className="row">
              <div>
                <h3 style={{ margin: 0 }}>{currentSlotDef ? `Место: ${currentSlotDef.label}` : 'Выбери кружок на планете'}</h3>
                <small>{currentSlotDef && !game.world.territories.includes(currentSlotDef.territory) ? 'Откроется автоматически по мере занятий и новых миссий' : 'Нажми на предмет ниже, чтобы поставить или заменить'}</small>
              </div>
              {currentPlaced && (
                <div className="flex">
                  <button type="button" onClick={flipSlot}><RefreshCw size={15} /> Повернуть</button>
                  <button type="button" onClick={() => { updateGame(g => upgradeItem(g, currentPlaced.itemId)); playTap() }}>
                    Улучшить (Ур. {game.world.upgraded[currentPlaced.itemId] || 1})
                  </button>
                  <button type="button" onClick={clearSlot}>Убрать</button>
                </div>
              )}
            </div>

            <div className="item-tray">
              {game.world.unlockedItems.map(id => {
                const def = WORLD_ITEMS.find(i => i.id === id)
                if (!def) return null
                const lv = game.world.upgraded[id] || 1
                const isHere = currentPlaced?.itemId === id
                return (
                  <button key={id} type="button" className={`tray-item ${isHere ? 'is-active' : ''}`} onClick={() => placeItem(id)}>
                    <WorldItemArt id={id} level={lv} evening={activePeriod !== 'day'} size={48} />
                    <span>{def.name}</span>
                    <small>Ур. {lv}</small>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="cozy-card stack">
            <div className="row">
              <h3 style={{ margin: 0 }}>Сохранённые композиции</h3>
              <div className="flex">
                <input placeholder="Название" value={presetName} onChange={e => setPresetName(e.target.value)} style={{ width: 160 }} />
                <button type="button" onClick={savePreset}><Save size={15} /> Сохранить</button>
              </div>
            </div>
            <div className="flex">
              {game.world.presets.map((pr, idx) => (
                <button key={idx} type="button" onClick={() => { updateGame(g => ({ ...g, world: { ...g.world, theme: pr.theme, placed: pr.placed.map(p => ({ ...p })) } })); playTap() }}>
                  {pr.name}
                </button>
              ))}
            </div>
          </section>

          <section className="cozy-card stack" style={{ gap: 10 }}>
            <div className="row">
              <div>
                <h3 style={{ margin: 0 }}>Межпредметные проекты (Физика + Математика)</h3>
                <small className="muted">Особые космические проекты твоей планеты — требуют знаний из обоих предметов!</small>
              </div>
            </div>
            <div className="stack" style={{ gap: 8 }}>
              {CROSS_SUBJECT_PROJECTS.map(proj => {
                const phOk = proj.physicsTopics.filter(tid => get().log.some(e => e.id === tid && e.ok)).length
                const mOk = proj.mathTopics.filter(tid => getMath().log.some(e => e.id === tid && e.ok)).length
                const done = phOk === proj.physicsTopics.length && mOk === proj.mathTopics.length
                const claimed = game.processed.includes(`project:${proj.id}`)
                return (
                  <div key={proj.id} className="cozy-card row" style={{ padding: '12px 14px', background: 'var(--surface)' }}>
                    <div className="stack" style={{ gap: 3 }}>
                      <strong>{proj.title}</strong>
                      <small className="muted">{proj.subtitle}</small>
                      <small>
                        Физика ({proj.physicsLabel}): <b>{phOk}/{proj.physicsTopics.length}</b> ·
                        Математика ({proj.mathLabel}): <b>{mOk}/{proj.mathTopics.length}</b>
                      </small>
                    </div>
                    {done && !claimed ? (
                      <button
                        type="button"
                        className="primary"
                        onClick={() => {
                          emitGame({ id: `project:${proj.id}`, type: 'secret_found', score: proj.rewardStardust })
                          updateGame(g => ({ ...g, world: { ...g.world, unlockedItems: [...new Set([...g.world.unlockedItems, proj.rewardItem])] } }))
                        }}
                      >
                        Забрать +{proj.rewardStardust} пыли
                      </button>
                    ) : (
                      <span className={claimed ? 'pill-ok' : 'pill-soft'}>
                        {claimed ? 'Построено ✓' : `+${proj.rewardStardust} пыли`}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      )}

      {tab === 'pet' && (
        <div className="pet-studio">
          <section className="cozy-card pet-stage stack">
            <Ori body={game.pet.body} hat={game.pet.hat} neck={game.pet.neck} prop={game.pet.prop} mood={petMood} size={200} onPet={handlePet} />
            <p className="ori-stage-say">{petSay || ORI_LINES.idle[game.pet.pets % ORI_LINES.idle.length]}</p>
            <div className="flex" style={{ justifyContent: 'center' }}>
              <button type="button" className="primary" onClick={handlePet}><Sparkles size={16} /> Погладить</button>
              <button type="button" onClick={() => { setMood('stargaze'); setSay('Кажется, вон там блестит Сириус — самая яркая звезда неба!') }}>Смотреть звёзды</button>
              <button type="button" onClick={() => { setMood('magnet'); setSay('Ого! Полюса с одинаковым знаком отталкиваются, как маленькие облачка!') }}>Опыт с магнитом</button>
              <button type="button" onClick={() => { setMood('reading'); setSay('Я перечитываю твой конспект про орбиты. Ты здорово справляешься!') }}>Почитать</button>
            </div>
            <label className="pet-name-row">
              Имя компаньона
              <input value={game.pet.name} maxLength={18} onChange={e => updateGame(g => ({ ...g, pet: { ...g.pet, name: e.target.value || 'Ори' } }))} />
            </label>
          </section>

          <section className="cozy-card stack">
            {([['body', 'Оттенок корпуса'], ['hat', 'На голову'], ['neck', 'На шею'], ['prop', 'В ручки']] as const).map(([partKey, title]) => (
              <div key={partKey} className="stack" style={{ gap: 8 }}>
                <h3 style={{ margin: 0, fontSize: 16 }}>{title}</h3>
                <div className="part-grid">
                  {ORI_PARTS[partKey].map(p => {
                    const key = `${partKey}:${p.id}`
                    const unlocked = game.pet.unlockedParts.includes(key) || p.cost === 0
                    const active = game.pet[partKey] === p.id
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`part-chip ${active ? 'is-active' : ''}`}
                        disabled={!unlocked && game.stardust < p.cost}
                        onClick={() => { updateGame(g => buyPart(g, partKey, p.id, p.cost)); playTap() }}
                      >
                        {'color' in p && <i className="swatch" style={{ background: p.color }} />}
                        <span>{p.name}</span>
                        {!unlocked && <small style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>{p.cost} <Sparkles size={11} /></small>}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </section>
        </div>
      )}

      {tab === 'collection' && (
        <div className="stack">
          <div className="row">
            <p style={{ margin: 0, color: 'var(--muted)' }}>Открыто карточек: {Object.keys(game.collection).length} из {COLLECTION_ITEMS.length}</p>
            <div className="flex">
              {['Все', 'Планеты', 'Звёзды', 'Спутники', 'Ракеты', 'Явления', 'Приборы', 'Открытия'].map(c => (
                <button key={c} type="button" aria-pressed={catFilter === c} onClick={() => setCat(c)}>{c}</button>
              ))}
            </div>
          </div>
          <div className="collection-grid">
            {COLLECTION_ITEMS.filter(c => catFilter === 'Все' || c.category === catFilter).map(c => {
              const unlocked = Boolean(game.collection[c.id])
              const expanded = openCard === c.id
              return (
                <button key={c.id} type="button" className={`col-card ${unlocked ? 'is-open' : 'is-locked'}`} onClick={() => setOpenCard(expanded ? null : c.id)}>
                  <CollectionArt art={c.art} color={unlocked ? c.color : '#B8B2C9'} size={58} />
                  <strong>{unlocked ? c.title : c.secret ? 'Тайная карточка' : c.title}</strong>
                  <small>{c.category}</small>
                  {unlocked ? (
                    <>
                      <p>{c.fact}</p>
                      {expanded && <p className="col-detail">{c.detail} {c.topicId && <a href={`#lesson/${c.topicId}`}>→ {find(c.topicId).title}</a>}</p>}
                    </>
                  ) : (
                    <span className="col-lock"><Lock size={13} /> {c.unlockText}</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'shop' && (
        <div className="stack">
          <p style={{ margin: 0, color: 'var(--muted)' }}>Только уютные косметические вещи за звёздную пыль — никаких реальных денег, лутбоксов и ограничений на обучение.</p>
          <div className="flex">
            {([['building', 'Постройки'], ['nature', 'Природа'], ['science', 'Приборы'], ['decor', 'Уют'], ['themes', 'Темы неба']] as const).map(([k, l]) => (
              <button key={k} type="button" aria-pressed={shopCat === k} onClick={() => setShopCat(k)}>{k === 'themes' && <Palette size={15} />} {l}</button>
            ))}
          </div>

          {shopCat === 'themes' ? (
            <div className="missions-grid">
              {WORLD_THEMES.map(t => {
                const owned = game.world.unlockedThemes.includes(t.id)
                const active = game.world.theme === t.id
                return (
                  <div key={t.id} className="cozy-card stack" style={{ gap: 10 }}>
                    <div className="theme-swatch" style={{ background: `linear-gradient(120deg, ${t.skyDay[0]}, ${t.skyDay[1]}, ${t.skyEvening[2]})` }} />
                    <strong>{t.name}</strong>
                    <button type="button" className={active ? '' : 'primary'} disabled={!owned && game.stardust < t.cost} onClick={() => { updateGame(g => buyTheme(g, t.id, t.cost)); playDiscovery() }}>
                      {active ? 'Выбрана' : owned ? 'Применить' : `Открыть · ${t.cost} пыли`}
                    </button>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="missions-grid">
              {WORLD_ITEMS.filter(i => i.category === shopCat).map(item => {
                const owned = game.world.unlockedItems.includes(item.id)
                return (
                  <div key={item.id} className="cozy-card shop-card">
                    <WorldItemArt id={item.id} evening={false} size={68} />
                    <div className="stack" style={{ gap: 4, flex: 1 }}>
                      <strong>{item.name}</strong>
                      <small>{item.description}</small>
                      {item.unlockHint && !owned && <small style={{ color: 'var(--accent)' }}>{item.unlockHint}</small>}
                    </div>
                    <button type="button" className={owned ? '' : 'primary'} disabled={!owned && game.stardust < item.cost} onClick={() => { if (!owned) { updateGame(g => buyItem(g, item.id, item.cost)); playDiscovery() } else setTab('planet') }}>
                      {owned ? <><Check size={15} /> В наличии</> : `Открыть · ${item.cost} пыли`}
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'badges' && (
        <div className="stack">
          <p style={{ margin: 0, color: 'var(--muted)' }}>Открыто значков: {Object.keys(game.badges).length} из {ACHIEVEMENTS.length}. Награждаем понимание, самостоятельность и заботу о себе.</p>
          <div className="badges-grid">
            {ACHIEVEMENTS.map(a => {
              const unlocked = Boolean(game.badges[a.id])
              return (
                <div key={a.id} className={`badge-card ${unlocked ? 'is-earned' : 'is-locked'}`} style={{ ['--bc' as string]: a.color }}>
                  <div className="badge-medal">
                    {(() => {
                      const ICONS = { spark: Sparkles, search: Search, zap: Zap, droplet: Droplet, clock: Clock, heart: Heart, compass: Compass, rocket: Rocket, star: Star, award: Award, crown: Crown, map: MapIcon, key: KeyRound, book: BookOpen, flag: Flag, home: Home, shield: Shield, smile: Smile } as Record<string, typeof Sparkles>
                      const Icon = ICONS[a.icon] || Sparkles
                      return <Icon size={23} />
                    })()}
                  </div>
                  <strong>{a.title}</strong>
                  <small>{a.category}</small>
                  <p>{a.description}</p>
                  {unlocked ? <span className="pill-ok"><Check size={13} /> Получено</span> : <small>+{a.stardust} пыли</small>}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
