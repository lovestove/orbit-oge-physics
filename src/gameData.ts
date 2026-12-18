export interface Region {
  id: string
  title: string
  subtitle: string
  biome: 'measure' | 'motion' | 'mechanics' | 'pressure' | 'thermal' | 'electric' | 'magnet' | 'optics' | 'atomic' | 'orbital'
  x: number
  y: number
  palette: { bg: string; accent: string; soft: string; ink: string }
  topicIds: string[]
  capstone: string
  missionId?: MissionId
  secret: { id: string; title: string; riddle: string; fact: string; stardust: number }
  research: string
}

export type MissionId = 'lander' | 'satellite' | 'circuit' | 'greenhouse' | 'submarine' | 'telescope' | 'cargo'

export interface MissionMeta {
  id: MissionId
  title: string
  subtitle: string
  topicId: string
  skillLabel: string
  formula: string
  color: string
  rewardXp: number
  rewardStardust: number
  question: { text: string; options: string[]; answer: number; explain: string }
}

export interface StoryChapter {
  id: string
  number: number
  title: string
  subtitle: string
  regionId: string
  topicId: string
  labId: string
  missionId?: MissionId
  intro: string
  oriLine: string
  discovery: string
  unlockItem?: string
}

export type ItemCategory = 'building' | 'nature' | 'science' | 'decor'

export interface WorldItemDef {
  id: string
  name: string
  category: ItemCategory
  cost: number
  starter?: boolean
  unlockHint?: string
  unlockTopic?: string
  unlockMission?: MissionId
  unlockXp?: number
  territory: 'meadow' | 'hill' | 'cove' | 'orbit'
  maxLevel: number
  description: string
}

export interface WorldSlot {
  id: string
  x: number
  y: number
  rotate: number
  territory: 'meadow' | 'hill' | 'cove' | 'orbit'
  label: string
}

export interface WorldThemeDef {
  id: string
  name: string
  cost: number
  starter?: boolean
  skyDay: [string, string, string]
  skyEvening: [string, string, string]
  skyNight: [string, string, string]
  planetTop: string
  planetMid: string
  planetBottom: string
  grass: string
  glow: string
}

export interface CollectionItem {
  id: string
  title: string
  category: 'Планеты' | 'Звёзды' | 'Спутники' | 'Галактики' | 'Ракеты' | 'Явления' | 'Приборы' | 'Эксперименты' | 'Открытия'
  fact: string
  detail: string
  topicId?: string
  missionId?: MissionId
  secret?: boolean
  unlockText: string
  art: string
  color: string
}

export interface AchievementDef {
  id: string
  title: string
  description: string
  category: 'Понимание' | 'Настойчивость' | 'Самостоятельность' | 'Исследование' | 'Перенос' | 'Ошибки' | 'Память' | 'Рекорды'
  color: string
  icon: string
  stardust: number
}

export const REGIONS: Region[] = [
  {
    id: 'measure',
    title: 'Мир измерений',
    subtitle: 'Шкалы, формулы и первые приборы',
    biome: 'measure',
    x: 16, y: 80,
    palette: { bg: '#E6F5EE', accent: '#3E9B7D', soft: '#C7EBD9', ink: '#22473B' },
    topicIds: ['units', 'algebra', 'scale', 'graph', 'text'],
    capstone: 'scale',
    secret: {
      id: 'sec-measure',
      title: 'Секрет первой линейки',
      riddle: 'Почему на старых линейках ставят метку не с самого края?',
      fact: 'Край линейки стирается быстрее всего — смещённый ноль спасает точность измерений на долгие годы.',
      stardust: 25
    },
    research: 'Измерь цену деления в опыте с пружиной и проверь, как меняется точность.'
  },
  {
    id: 'motion',
    title: 'Долина движения',
    subtitle: 'Скорость, траектории и волны',
    biome: 'motion',
    x: 36, y: 70,
    palette: { bg: '#E6F2FC', accent: '#3B82B8', soft: '#CBE4F7', ink: '#1E3C57' },
    topicIds: ['motion', 'speed', 'uniform', 'accel', 'fall', 'circle', 'oscillations', 'pendulum', 'resonance', 'wave', 'sound'],
    capstone: 'accel',
    missionId: 'lander',
    secret: {
      id: 'sec-motion',
      title: 'Тайна маятника Галилея',
      riddle: 'Что зависит от длины нити маятника, а что — нет?',
      fact: 'При малых углах период колебаний зависит от длины нити и ускорения свободного падения, а не от массы грузика.',
      stardust: 25
    },
    research: 'Сравни свободное падение с ускорением на Земле и в миссии посадки на Луну.'
  },
  {
    id: 'mechanics',
    title: 'Планета механики',
    subtitle: 'Силы, импульс, работа и энергия',
    biome: 'mechanics',
    x: 24, y: 51,
    palette: { bg: '#FCEEE6', accent: '#D9774A', soft: '#F9D6C2', ink: '#572C1A' },
    topicIds: ['density', 'force', 'inertia', 'newton', 'third', 'friction', 'spring', 'gravity', 'momentum', 'crash', 'work', 'energy', 'conservation', 'lever', 'ramp', 'pulley', 'weight'],
    capstone: 'conservation',
    missionId: 'cargo',
    secret: {
      id: 'sec-mechanics',
      title: 'Загадка Архимедова рычага',
      riddle: 'Можно ли проиграть в расстоянии, но сэкономить в работе?',
      fact: 'Золотое правило механики: ни один простой механизм не даёт выигрыша в работе — выигрываешь в силе, теряешь в пути.',
      stardust: 25
    },
    research: 'Найди угол рампы, при котором груз поднимается с минимальной затратой топлива.'
  },
  {
    id: 'pressure',
    title: 'Океан давления',
    subtitle: 'Глубина, сообщающиеся сосуды и плавание',
    biome: 'pressure',
    x: 49, y: 54,
    palette: { bg: '#E1F4F7', accent: '#2A8FA0', soft: '#BEE8EE', ink: '#17434B' },
    topicIds: ['pressure', 'press', 'archimedes', 'vessels', 'buoyancy'],
    capstone: 'archimedes',
    missionId: 'submarine',
    secret: {
      id: 'sec-pressure',
      title: 'Шёпот Марианской впадины',
      riddle: 'Какая форма лучше всего выдерживает давление глубины?',
      fact: 'Сфера равномерно распределяет огромное давление воды по всей поверхности, поэтому корпуса батискафов — шары.',
      stardust: 25
    },
    research: 'Отрегулируй балласт батискафа, чтобы зависнуть на глубине без двигателя.'
  },
  {
    id: 'thermal',
    title: 'Вулкан тепловых явлений',
    subtitle: 'Теплопередача, пар и тепловой баланс',
    biome: 'thermal',
    x: 74, y: 63,
    palette: { bg: '#FDF3DF', accent: '#C98A1F', soft: '#F8E3B4', ink: '#4F3609' },
    topicIds: ['molecules', 'diffusion', 'capillary', 'expansion', 'equilibrium', 'internal', 'transfer', 'heat', 'balance', 'evaporation', 'humidity', 'melt', 'fuel', 'engine', 'calorimeter', 'psychrometer'],
    capstone: 'balance',
    missionId: 'greenhouse',
    secret: {
      id: 'sec-thermal',
      title: 'Почему термос хранит тепло?',
      riddle: 'От каких видов теплопередачи защищает вакуум между стенками?',
      fact: 'Вакуум отсекает теплопроводность и конвекцию, а зеркальное покрытие отражает тепловое излучение.',
      stardust: 25
    },
    research: 'Удерживай температуру космической теплицы с минимальным расходом энергии.'
  },
  {
    id: 'electric',
    title: 'Электрический город',
    subtitle: 'Цепи, закон Ома и мощность',
    biome: 'electric',
    x: 68, y: 39,
    palette: { bg: '#EFEAFB', accent: '#6C56C4', soft: '#DDD2F7', ink: '#2F235D' },
    topicIds: ['charge', 'field', 'current', 'wire', 'ohm', 'series', 'parallel', 'power', 'joule', 'ammeter', 'circuitLab'],
    capstone: 'ohm',
    missionId: 'circuit',
    secret: {
      id: 'sec-electric',
      title: 'Секрет тёплого провода',
      riddle: 'Почему нить лампы раскаляется, а подводящий провод остаётся прохладным?',
      fact: 'При одинаковом токе в последовательной цепи выделяется больше тепла там, где выше сопротивление (Q = I²Rt).',
      stardust: 25
    },
    research: 'Подбери схему цепи станции так, чтобы светильник работал ровно и без перегрузки.'
  },
  {
    id: 'magnet',
    title: 'Магнитные острова',
    subtitle: 'Поля, индукция и радиосвязь',
    biome: 'magnet',
    x: 44, y: 34,
    palette: { bg: '#F8EBF3', accent: '#B85B93', soft: '#F0D3E5', ink: '#52223E' },
    topicIds: ['magnet', 'induction', 'radiation'],
    capstone: 'induction',
    secret: {
      id: 'sec-magnet',
      title: 'Защита планеты',
      riddle: 'Как магнитное поле Земли создаёт полярные сияния?',
      fact: 'Магнитное поле отклоняет заряженные частицы солнечного ветра к полюсам, где они красиво подсвечивают атмосферу.',
      stardust: 25
    },
    research: 'Понаблюдай в лаборатории, когда возникает индукционный ток в катушке.'
  },
  {
    id: 'optics',
    title: 'Страна света',
    subtitle: 'Лучи, зеркала, линзы и телескопы',
    biome: 'optics',
    x: 22, y: 27,
    palette: { bg: '#FFF5F0', accent: '#CF6A7E', soft: '#FAD7DF', ink: '#572230' },
    topicIds: ['reflection', 'refraction', 'dispersion', 'lens', 'eye', 'opticsLab'],
    capstone: 'lens',
    missionId: 'telescope',
    secret: {
      id: 'sec-optics',
      title: 'Почему небо голубое днём?',
      riddle: 'Какие лучи сильнее рассеиваются в атмосфере?',
      fact: 'Короткие синие волны рассеиваются молекулами воздуха намного сильнее красных — а на закате свет проходит больший путь.',
      stardust: 25
    },
    research: 'Сфокусируй далёкую звезду на матрице телескопа в игровой миссии.'
  },
  {
    id: 'atomic',
    title: 'Атомная обсерватория',
    subtitle: 'Ядро, изотопы и свет далёких звёзд',
    biome: 'atomic',
    x: 52, y: 17,
    palette: { bg: '#ECEBF8', accent: '#5A5CA8', soft: '#D5D4F0', ink: '#262755' },
    topicIds: ['nucleus', 'decay', 'half', 'reaction', 'dose'],
    capstone: 'half',
    secret: {
      id: 'sec-atomic',
      title: 'Батарейки дальних зондов',
      riddle: 'Откуда «Вояджеры» берут энергию вдали от Солнца?',
      fact: 'На краю Солнечной системы солнечные панели почти не работают — зонды питаются теплом радиоизотопных генераторов.',
      stardust: 30
    },
    research: 'Построй кривую распада и найди момент, когда остаётся четверть вещества.'
  },
  {
    id: 'orbital',
    title: 'Орбитальная академия',
    subtitle: 'Спутники, ракеты и большая экспедиция',
    biome: 'orbital',
    x: 80, y: 18,
    palette: { bg: '#E7E4F5', accent: '#5E4FA2', soft: '#CFC9EC', ink: '#231D45' },
    topicIds: ['orbit'],
    capstone: 'orbit',
    missionId: 'satellite',
    secret: {
      id: 'sec-orbital',
      title: 'Тайна невесомости на МКС',
      riddle: 'Исчезает ли притяжение Земли на высоте 400 км?',
      fact: 'Нет! Там гравитация почти 90% от земной. Станция просто непрерывно «падает» вокруг Земли, не успевая задеть её.',
      stardust: 40
    },
    research: 'Выведи спутник на устойчивую круговую орбиту первой космической скоростью.'
  }
]

export const MISSION_META: MissionMeta[] = [
  {
    id: 'lander',
    title: 'Посадка на Луну',
    subtitle: 'Управляй тягой двигателя, чтобы мягко коснуться поверхности',
    topicId: 'accel',
    skillLabel: 'Ускорение и торможение',
    formula: 'a = Fтяг/m − g',
    color: '#5B8FD9',
    rewardXp: 45,
    rewardStardust: 35,
    question: {
      text: 'Лунный модуль снижается со скоростью 4 м/с. На Луне g ≈ 1,6 м/с². Чтобы зависнуть с постоянной скоростью, тяга двигателя должна быть…',
      options: ['Равна силе тяжести mg', 'Равна нулю', 'Вдвое меньше mg', 'Бесконечно большой'],
      answer: 0,
      explain: 'При постоянной скорости ускорение равно нулю, значит тяга точно уравновешивает силу тяжести.'
    }
  },
  {
    id: 'satellite',
    title: 'Спасение спутника',
    subtitle: 'Подбери орбитальную скорость, чтобы спутник не упал и не улетел',
    topicId: 'orbit',
    skillLabel: 'Первая космическая скорость',
    formula: 'v₁ = √(GM / R)',
    color: '#7B61CC',
    rewardXp: 60,
    rewardStardust: 45,
    question: {
      text: 'Если спутник движется по круговой орбите чуть медленнее первой космической скорости, что произойдёт?',
      options: ['Орбита начнёт опускаться к планете', 'Он мгновенно остановится', 'Он улетит в глубокий космос', 'Ничего не изменится'],
      answer: 0,
      explain: 'Центростремительного ускорения v²/R не хватает, чтобы компенсировать притяжение — спутник переходит на более низкий эллипс.'
    }
  },
  {
    id: 'circuit',
    title: 'Электроснабжение станции',
    subtitle: 'Собери цепь для маяка, рассчитав ток, сопротивление и мощность',
    topicId: 'ohm',
    skillLabel: 'Закон Ома и соединения',
    formula: 'I = U / R,  P = U · I',
    color: '#8865D4',
    rewardXp: 45,
    rewardStardust: 35,
    question: {
      text: 'Два одинаковых резистора по 10 Ом соединили параллельно. Чему равно их общее сопротивление?',
      options: ['5 Ом', '20 Ом', '10 Ом', '100 Ом'],
      answer: 0,
      explain: 'Току открываются два одинаковых пути, поэтому сопротивление уменьшается вдвое: R = 10 / 2 = 5 Ом.'
    }
  },
  {
    id: 'greenhouse',
    title: 'Космическая теплица',
    subtitle: 'Удерживай уютные +22 °C, балансируя нагрев и теплопотери',
    topicId: 'balance',
    skillLabel: 'Тепловой баланс и мощность',
    formula: 'Q = c · m · Δt',
    color: '#D99B29',
    rewardXp: 45,
    rewardStardust: 35,
    question: {
      text: 'Когда температура в теплице перестаёт меняться при включённом обогревателе?',
      options: ['Когда мощность нагрева равна тепловым потерям', 'Когда обогреватель выключен', 'Когда внутри 0 °C', 'Всегда через 1 минуту'],
      answer: 0,
      explain: 'Тепловое равновесие наступает при равенстве притока и оттока энергии.'
    }
  },
  {
    id: 'submarine',
    title: 'Подводная экспедиция',
    subtitle: 'Регулируй массу балласта и объём, чтобы собрать образцы на глубине',
    topicId: 'archimedes',
    skillLabel: 'Сила Архимеда и плавучесть',
    formula: 'FА = ρ · g · V',
    color: '#2F9AA6',
    rewardXp: 45,
    rewardStardust: 35,
    question: {
      text: 'Батискаф завис неподвижно под водой. Как связаны сила Архимеда и сила тяжести?',
      options: ['FА = m · g', 'FА > m · g', 'FА < m · g', 'FА = 0'],
      answer: 0,
      explain: 'Условие покоя внутри жидкости — равенство выталкивающей силы и силы тяжести.'
    }
  },
  {
    id: 'telescope',
    title: 'Сборка телескопа',
    subtitle: 'Расположи линзу так, чтобы поймать чёткий образ далёкой звезды',
    topicId: 'lens',
    skillLabel: 'Тонкая линза',
    formula: '1/F = 1/d + 1/f',
    color: '#CE6B83',
    rewardXp: 50,
    rewardStardust: 40,
    question: {
      text: 'Предмет стоит на расстоянии 2F от собирающей линзы. Где появится чёткое изображение?',
      options: ['На расстоянии 2F за линзой', 'В фокусе F', 'В самой линзе', 'На бесконечности'],
      answer: 0,
      explain: 'Подставим d = 2F в формулу тонкой линзы: 1/f = 1/F − 1/(2F) = 1/(2F), значит f = 2F.'
    }
  },
  {
    id: 'cargo',
    title: 'Грузовая доставка',
    subtitle: 'Настрой наклонную плоскость и мощность лебёдки для доставки модуля',
    topicId: 'work',
    skillLabel: 'Работа, КПД и механизмы',
    formula: 'η = A_пол / A_затр',
    color: '#DA7E53',
    rewardXp: 50,
    rewardStardust: 40,
    question: {
      text: 'Зачем строители используют длинный пологий пандус, если общая работа не уменьшается?',
      options: ['Чтобы уменьшить нужную силу тяги', 'Чтобы убрать силу тяжести', 'Чтобы увеличить КПД выше 100%', 'Чтобы груз стал легче'],
      answer: 0,
      explain: 'Пандус даёт выигрыш в силе за счёт более длинного пути — тащить становится значительно легче.'
    }
  }
]

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'ch1', number: 1, title: 'Первая лаборатория',
    subtitle: 'Измерения и приборы', regionId: 'measure', topicId: 'scale', labId: 'spring',
    intro: 'На окраине тихой луны зажигается свет маленького домика. Это твоя станция — пока пустая, только стол, линейка и маленький помощник Ори.',
    oriLine: 'Ура, мы проснулись! Давай откалибруем первые шкалы — без точных измерений ни одна ракета не взлетит.',
    discovery: 'Открыта домашняя измерительная стойка и первое воспоминание станции.',
    unlockItem: 'bench'
  },
  {
    id: 'ch2', number: 2, title: 'Маленький луноход',
    subtitle: 'Скорость и графики', regionId: 'motion', topicId: 'speed', labId: 'speed', missionId: 'lander',
    intro: 'За холмом упал метеоритный кристалл. Чтобы доехать до него и вернуться до темноты, рассчитаем путь и время лунохода.',
    oriLine: 'Смотри, на графике скорости площадь под линией — это весь наш путь! Как удобно!',
    discovery: 'Маршрут по долине отмечен мягкими фонариками.',
    unlockItem: 'lantern'
  },
  {
    id: 'ch3', number: 3, title: 'Проектирование двигателя',
    subtitle: 'Силы и законы Ньютона', regionId: 'mechanics', topicId: 'newton', labId: 'incline', missionId: 'cargo',
    intro: 'Пришёл ящик с деталями для обсерватории. Нужно правильно направить тягу и рассчитать трение на подъёме.',
    oriLine: 'Ускорение любит честность: складываем все силы и смотрим, куда тянет равнодействующая.',
    discovery: 'Рампы и лебёдка готовы к большим запускам.',
    unlockItem: 'mini_rocket'
  },
  {
    id: 'ch4', number: 4, title: 'Исследование океана',
    subtitle: 'Давление и сила Архимеда', regionId: 'pressure', topicId: 'archimedes', labId: 'archimedes', missionId: 'submarine',
    intro: 'Под кристальной коркой планеты обнаружилось тёплое подземное море. Опустим туда крошечный батискаф!',
    oriLine: 'Ура, мы не тонем и не всплываем — просто парим в воде, как рыбки!',
    discovery: 'Открыт светящийся пруд и мостик у берега.',
    unlockItem: 'pond_bridge'
  },
  {
    id: 'ch5', number: 5, title: 'Тепло для станции',
    subtitle: 'Теплопередача и теплица', regionId: 'thermal', topicId: 'balance', labId: 'balance', missionId: 'greenhouse',
    intro: 'Ночи на планете становятся прохладными, а наши ростки в горшочках любят уют. Пора настроить тепловой баланс!',
    oriLine: 'Тепло не пропадает — оно лишь переходит от тёплого к холодному. Теперь цветы не замёрзнут.',
    discovery: 'Возле домика можно построить уютную оранжерею.',
    unlockItem: 'greenhouse'
  },
  {
    id: 'ch6', number: 6, title: 'Электричество на планете',
    subtitle: 'Закон Ома и цепи', regionId: 'electric', topicId: 'ohm', labId: 'ohm', missionId: 'circuit',
    intro: 'Чтобы включить маяк и подсветку дорожек, проведём первую надёжную электрическую цепь без коротких замыканий.',
    oriLine: 'Когда I = U / R на месте, вся поляна светится мягким золотым светом!',
    discovery: 'На планете открылись солнечная панель и гирлянда дорожек.',
    unlockItem: 'solar_panel'
  },
  {
    id: 'ch7', number: 7, title: 'Связь со спутником',
    subtitle: 'Магнитные явления', regionId: 'magnet', topicId: 'induction', labId: 'induction',
    intro: 'Над горизонтом пролетает учебный спутник «Лаванда-1». Чтобы поймать его сигнал, настроим катушку и антенну.',
    oriLine: 'Приём! Поймали тёплый сигнал со звёздной орбиты.',
    discovery: 'Открыта радиоантенна и магнитный глобус.',
    unlockItem: 'antenna'
  },
  {
    id: 'ch8', number: 8, title: 'Собственный телескоп',
    subtitle: 'Оптика и линзы', regionId: 'optics', topicId: 'lens', labId: 'lens', missionId: 'telescope',
    intro: 'Стеклянные линзы уже отшлифованы. Сложим их на нужном фокусном расстоянии, чтобы увидеть кольца далёкой планеты.',
    oriLine: 'Ой! Точка превратилась в целую планету с кольцами. Это так красиво!',
    discovery: 'Обсерватория открыла путь к новым созвездиям.',
    unlockItem: 'observatory'
  },
  {
    id: 'ch9', number: 9, title: 'Исследование звёзд',
    subtitle: 'Атомная физика', regionId: 'atomic', topicId: 'half', labId: 'decay',
    intro: 'Спектры звёзд рассказывают, из каких атомов они рождены и сколько энергии хранят ядра.',
    oriLine: 'Мы буквально сделаны из звёздной пыли — и теперь понимаем, как она устроена.',
    discovery: 'Открыта модель атома и звёздный проектор.',
    unlockItem: 'atom_model'
  },
  {
    id: 'ch10', number: 10, title: 'Большая экспедиция',
    subtitle: 'Орбита и выпускной проект', regionId: 'orbital', topicId: 'orbit', labId: 'rocket', missionId: 'satellite',
    intro: 'Всё готово к главному запуску твоей маленькой ракеты! Объединим механику, теплоту, электричество и оптику на орбите.',
    oriLine: 'Я так горжусь тобой, Аня! Куда полетим дальше?',
    discovery: 'Твоя планета сияет как настоящая Орбитальная академия.',
    unlockItem: 'satellite'
  }
]

export const WORLD_SLOTS: WorldSlot[] = [
  // Exact polar positions on planet circle cx=400, cy=472, r=250 in 800x440 viewBox (100x100% normalized)
  { id: 'center', x: 50, y: 50.5, rotate: 0, territory: 'meadow', label: 'Центр поляны' },
  { id: 'left_near', x: 40.3, y: 53.2, rotate: -18, territory: 'meadow', label: 'Западный склон' },
  { id: 'right_near', x: 59.7, y: 53.2, rotate: 18, territory: 'meadow', label: 'Восточный склон' },
  { id: 'left_far', x: 32.1, y: 60.7, rotate: -35, territory: 'meadow', label: 'Край у холма' },
  { id: 'right_far', x: 67.9, y: 60.7, rotate: 35, territory: 'meadow', label: 'Садовая терраса' },
  { id: 'hill_top', x: 45.1, y: 51.1, rotate: -9, territory: 'hill', label: 'Вершина обсерватории' },
  { id: 'hill_east', x: 54.9, y: 51.1, rotate: 9, territory: 'hill', label: 'Звёздная площадка' },
  { id: 'cove_west', x: 26.0, y: 70.7, rotate: -50, territory: 'cove', label: 'Кристальная бухта' },
  { id: 'cove_east', x: 74.0, y: 70.7, rotate: 50, territory: 'cove', label: 'Тихий залив' },
  { id: 'orbit_left', x: 18, y: 27, rotate: -12, territory: 'orbit', label: 'Западная орбита' },
  { id: 'orbit_right', x: 82, y: 25, rotate: 15, territory: 'orbit', label: 'Восточная орбита' }
]

export const WORLD_ITEMS: WorldItemDef[] = [
  { id: 'house', name: 'Домик исследователя', category: 'building', cost: 0, starter: true, territory: 'meadow', maxLevel: 3, description: 'Твой тёплый дом с круглыми окнами и звёздным флюгером.' },
  { id: 'telescope', name: 'Телескоп', category: 'science', cost: 0, starter: true, territory: 'meadow', maxLevel: 3, description: 'Помогает рассматривать кратеры Луны и туманности.' },
  { id: 'tree_pine', name: 'Мятная сосна', category: 'nature', cost: 0, starter: true, territory: 'meadow', maxLevel: 3, description: 'Мягко покачивается от солнечного ветра.' },
  { id: 'flower_patch', name: 'Полевые цветы', category: 'nature', cost: 0, starter: true, territory: 'meadow', maxLevel: 3, description: 'Клевер, лаванда и тёплые маргаритки.' },
  { id: 'lantern', name: 'Уютный фонарик', category: 'decor', cost: 20, starter: true, territory: 'meadow', maxLevel: 3, description: 'Сам зажигается тёплым светом с наступлением вечера.' },
  { id: 'stone_path', name: 'Садовая дорожка', category: 'decor', cost: 20, territory: 'meadow', maxLevel: 2, description: 'Аккуратные камушки, ведущие к новым открытиям.' },
  { id: 'bench', name: 'Скамейка и книги', category: 'decor', cost: 30, territory: 'meadow', maxLevel: 2, description: 'Место, где Ори читает любимый атлас созвездий.' },
  { id: 'tree_sakura', name: 'Дерево сакуры', category: 'nature', cost: 40, territory: 'meadow', maxLevel: 3, description: 'Отпускает мягкие розовые лепестки в воздух.' },
  { id: 'rose_dome', name: 'Роза в колбе', category: 'nature', cost: 45, territory: 'meadow', maxLevel: 2, description: 'Маленькая напоминалка о Маленьком принце и заботе.' },
  { id: 'campfire', name: 'Тёплый костёр', category: 'decor', cost: 35, territory: 'meadow', maxLevel: 2, description: 'Тихо потрескивает и греет вечером на склоне.' },
  { id: 'pond_bridge', name: 'Пруд с мостиком', category: 'nature', cost: 55, unlockTopic: 'archimedes', unlockHint: 'или изучи силу Архимеда', territory: 'cove', maxLevel: 3, description: 'Тихая вода, где можно запускать бумажные кораблики.' },
  { id: 'crystal_cluster', name: 'Аметистовые кристаллы', category: 'nature', cost: 45, territory: 'cove', maxLevel: 3, description: 'Мягко переливаются в сумерках.' },
  { id: 'solar_panel', name: 'Солнечная панель', category: 'science', cost: 50, unlockTopic: 'ohm', unlockHint: 'или освой закон Ома', territory: 'meadow', maxLevel: 3, description: 'Собирает тёплые лучи и питает домик чистой энергией.' },
  { id: 'greenhouse', name: 'Космическая теплица', category: 'building', cost: 65, unlockTopic: 'balance', unlockHint: 'или изучи тепловой баланс', territory: 'meadow', maxLevel: 3, description: 'Стеклянный купол с земляникой и лунной мятой.' },
  { id: 'observatory', name: 'Большая обсерватория', category: 'building', cost: 85, unlockTopic: 'lens', unlockHint: 'или изучи линзы', territory: 'hill', maxLevel: 3, description: 'Купол, который открывается к самым ярким звёздам.' },
  { id: 'lab_dome', name: 'Лабораторный купол', category: 'building', cost: 75, unlockXp: 150, unlockHint: 'или достигни 150 XP', territory: 'hill', maxLevel: 3, description: 'Уютная мастерская для опытов и чертежей.' },
  { id: 'antenna', name: 'Звёздная антенна', category: 'science', cost: 55, unlockTopic: 'induction', unlockHint: 'или изучи индукцию', territory: 'hill', maxLevel: 3, description: 'Ловит шёпот далёких спутников.' },
  { id: 'mini_rocket', name: 'Мини-ракета', category: 'science', cost: 80, unlockMission: 'lander', unlockHint: 'или пройди посадку на Луну', territory: 'hill', maxLevel: 3, description: 'Пастельная ракета с иллюминатором, готовая к старту.' },
  { id: 'satellite', name: 'Спутник «Лаванда»', category: 'science', cost: 90, unlockMission: 'satellite', unlockHint: 'или спаси спутник', territory: 'orbit', maxLevel: 3, description: 'Плавно кружит по орбите вокруг твоей планеты.' },
  { id: 'mini_planet', name: 'Мини-планета с кольцом', category: 'decor', cost: 75, territory: 'orbit', maxLevel: 2, description: 'Маленькая игрушечная луна в небе над поляной.' },
  { id: 'magnetic_globe', name: 'Магнитный глобус', category: 'science', cost: 45, unlockTopic: 'magnet', territory: 'meadow', maxLevel: 2, description: 'Парит над подставкой без видимых опор.' },
  { id: 'prism_tower', name: 'Стеклянная призма', category: 'science', cost: 40, unlockTopic: 'dispersion', territory: 'meadow', maxLevel: 2, description: 'Превращает солнечный луч в мягкую радугу.' },
  { id: 'atom_model', name: 'Модель атома', category: 'science', cost: 60, unlockTopic: 'nucleus', territory: 'hill', maxLevel: 2, description: 'Крошечные орбиты электронов кружатся под куполом.' },
  { id: 'star_projector', name: 'Звёздный проектор', category: 'decor', cost: 55, territory: 'hill', maxLevel: 2, description: 'Рисует на облаках созвездия из учебника.' },
  { id: 'weather_vane', name: 'Флюгер-ракета', category: 'decor', cost: 35, territory: 'meadow', maxLevel: 2, description: 'Показывает направление солнечного бриза.' },
  { id: 'bookshelf_nook', name: 'Уличный книжный домик', category: 'decor', cost: 40, territory: 'meadow', maxLevel: 2, description: 'Мини-библиотека с заметками по физике и математике.' },
  // Награды за математику
  { id: 'math_geo_garden', name: 'Геометрический сад', category: 'nature', cost: 40, unlockTopic: 'math:areas-basic', unlockHint: 'или изучи площади в математике', territory: 'meadow', maxLevel: 3, description: 'Идеально симметричные клумбы с золотым сечением и дорожками.' },
  { id: 'math_arch_bridge', name: 'Параболический мост', category: 'building', cost: 55, unlockTopic: 'math:quadratic-eq', unlockHint: 'или освой квадратные уравнения', territory: 'cove', maxLevel: 3, description: 'Изящный арочный мост, рассчитанный по уравнению параболы.' },
  { id: 'math_geo_dome', name: 'Геодезический купол', category: 'building', cost: 70, unlockTopic: 'math:pythagoras', unlockHint: 'или освой теорему Пифагора', territory: 'hill', maxLevel: 3, description: 'Прочный купол из треугольников — архитектура лунных баз.' },
  { id: 'math_fractal_spire', name: 'Фрактальное дерево', category: 'decor', cost: 50, unlockTopic: 'math:geom-prog', unlockHint: 'или изучи геометрическую прогрессию', territory: 'meadow', maxLevel: 3, description: 'Декоративный светящийся фрактал с бесконечной симметрией.' },
  { id: 'math_nav_beacon', name: 'Навигационная башня', category: 'science', cost: 65, unlockTopic: 'math:coord-geometry', unlockHint: 'или изучи координаты и векторы', territory: 'hill', maxLevel: 3, description: 'Точная система координат и векторов для посадки ракет.' },
  { id: 'math_pavilion', name: 'Павильон доказательств', category: 'building', cost: 80, unlockTopic: 'math:geometry-proofs', unlockHint: 'или изучи доказательства ОГЭ №24', territory: 'hill', maxLevel: 3, description: 'Исследовательское здание с чертежами Евклида и Архимеда.' }
]

export interface CrossSubjectProject {
  id: string
  title: string
  subtitle: string
  physicsTopics: string[]
  mathTopics: string[]
  physicsLabel: string
  mathLabel: string
  rewardStardust: number
  rewardItem: string
}

export const CROSS_SUBJECT_PROJECTS: CrossSubjectProject[] = [
  {
    id: 'proj_rocket',
    title: 'Постройка ракеты',
    subtitle: 'Тяга двигателя + расчёт квадратичной траектории',
    physicsTopics: ['newton', 'accel'],
    mathTopics: ['quadratic-eq', 'linear-eq'],
    physicsLabel: 'Законы Ньютона и ускорение',
    mathLabel: 'Линейные и квадратные уравнения',
    rewardStardust: 70,
    rewardItem: 'mini_rocket'
  },
  {
    id: 'proj_satellite',
    title: 'Запуск спутника',
    subtitle: 'Первая космическая скорость + круговые орбиты',
    physicsTopics: ['gravity', 'circle'],
    mathTopics: ['circles-angles', 'pythagoras'],
    physicsLabel: 'Тяготение и движение по окружности',
    mathLabel: 'Окружности и теорема Пифагора',
    rewardStardust: 80,
    rewardItem: 'satellite'
  },
  {
    id: 'proj_moon_base',
    title: 'Создание лунной базы',
    subtitle: 'Энергосеть и тепловой баланс + геодезические купола',
    physicsTopics: ['ohm', 'balance'],
    mathTopics: ['proportions', 'areas-basic'],
    physicsLabel: 'Закон Ома и тепловой баланс',
    mathLabel: 'Пропорции и площади фигур',
    rewardStardust: 90,
    rewardItem: 'math_geo_dome'
  },
  {
    id: 'proj_station',
    title: 'Проектирование космической станции',
    subtitle: 'Оптика и системы цепей + системы уравнений и подобие',
    physicsTopics: ['lens', 'parallel'],
    mathTopics: ['systems-eq', 'similarity'],
    physicsLabel: 'Линзы и параллельные цепи',
    mathLabel: 'Системы уравнений и подобие',
    rewardStardust: 100,
    rewardItem: 'math_pavilion'
  },
  {
    id: 'proj_mars',
    title: 'Исследовательская экспедиция на Марс',
    subtitle: 'Орбитальная механика + графики, прогрессии и вероятность',
    physicsTopics: ['orbit', 'conservation'],
    mathTopics: ['parabola-fn', 'classical-prob'],
    physicsLabel: 'Орбиты и сохранение энергии',
    mathLabel: 'Параболы и теория вероятностей',
    rewardStardust: 120,
    rewardItem: 'math_nav_beacon'
  }
]

export const WORLD_THEMES: WorldThemeDef[] = [
  {
    id: 'lavender', name: 'Лавандовый рассвет', cost: 0, starter: true,
    skyDay: ['#E5ECFA', '#F4EBFA', '#FDE9DD'],
    skyEvening: ['#59568B', '#9D82B5', '#F3BFA8'],
    skyNight: ['#1D1C38', '#2E2B54', '#4A416E'],
    planetTop: '#C9E9DC', planetMid: '#A5D6C8', planetBottom: '#8A81B8',
    grass: '#B7E2CF', glow: '#FFF0C2'
  },
  {
    id: 'peach', name: 'Персиковый закат', cost: 50,
    skyDay: ['#FCE9DC', '#FDEFD4', '#E8E6F8'],
    skyEvening: ['#8D5F82', '#D48C86', '#F8CCA1'],
    skyNight: ['#261B33', '#49314A', '#6D4960'],
    planetTop: '#F7D9C2', planetMid: '#E8BFA7', planetBottom: '#98759C',
    grass: '#EBD3B5', glow: '#FFE3B0'
  },
  {
    id: 'mint', name: 'Мятная поляна', cost: 50,
    skyDay: ['#DDF3F1', '#EDF9F3', '#FDF5DF'],
    skyEvening: ['#3E6D7A', '#6E9DA6', '#E4C9A9'],
    skyNight: ['#16262F', '#233D48', '#335966'],
    planetTop: '#CBEBD4', planetMid: '#9FD3BA', planetBottom: '#5D8C96',
    grass: '#B4E3C3', glow: '#F7EFA8'
  },
  {
    id: 'sakura', name: 'Вечерняя сакура', cost: 65,
    skyDay: ['#FDECF2', '#F0EBF9', '#DFF0FA'],
    skyEvening: ['#7E5A88', '#C68CA9', '#F9C9CE'],
    skyNight: ['#241C36', '#3D2E54', '#60456E'],
    planetTop: '#F4DAE6', planetMid: '#DFBED3', planetBottom: '#7E6C9E',
    grass: '#EED2E0', glow: '#FFE4EE'
  },
  {
    id: 'midnight', name: 'Звёздная полночь', cost: 80,
    skyDay: ['#CFDDF4', '#E4E2F8', '#F4E8EE'],
    skyEvening: ['#2E325D', '#524F86', '#9D83B8'],
    skyNight: ['#121329', '#1E2042', '#333163'],
    planetTop: '#B5C8E8', planetMid: '#8EA5CF', planetBottom: '#4B4B7D',
    grass: '#9BB8DC', glow: '#FFE7A3'
  }
]

export const ORI_PARTS = {
  body: [
    { id: 'lavender', name: 'Лавандовый фарфор', color: '#E8E2FA', shade: '#C4B6EA', cost: 0 },
    { id: 'cream', name: 'Тёплое молоко', color: '#FAF3E7', shade: '#DFCEB4', cost: 0 },
    { id: 'mint', name: 'Светлая мята', color: '#D6F1E6', shade: '#A3D8C3', cost: 25 },
    { id: 'peach', name: 'Персиковый шёлк', color: '#FDE3D2', shade: '#EDB99A', cost: 25 },
    { id: 'sky', name: 'Небесный зефир', color: '#D9EEFC', shade: '#A7CFEA', cost: 30 }
  ],
  hat: [
    { id: 'none', name: 'Без шапки', cost: 0 },
    { id: 'sprout', name: 'Росток', cost: 0 },
    { id: 'beanie', name: 'Уютная шапка', cost: 20 },
    { id: 'beret', name: 'Лавандовый берет', cost: 30 },
    { id: 'bow', name: 'Персиковый бантик', cost: 20 },
    { id: 'starhat', name: 'Шляпа звездочёта', cost: 45 },
    { id: 'headphones', name: 'Наушники', cost: 35 },
    { id: 'crown', name: 'Звёздная корона', cost: 60 }
  ],
  neck: [
    { id: 'none', name: 'Без аксессуара', cost: 0 },
    { id: 'scarf', name: 'Персиковый шарфик', cost: 0 },
    { id: 'bandana', name: 'Мятная косынка', cost: 20 },
    { id: 'bowtie', name: 'Маленький галстук-бант', cost: 20 },
    { id: 'medal', name: 'Медаль-компас', cost: 35 },
    { id: 'satchel', name: 'Сумочка исследователя', cost: 40 }
  ],
  prop: [
    { id: 'none', name: 'Пустые ручки', cost: 0 },
    { id: 'book', name: 'Книжка', cost: 0 },
    { id: 'magnet', name: 'Магнитик', cost: 20 },
    { id: 'lantern', name: 'Фонарик', cost: 25 },
    { id: 'magnifier', name: 'Лупа', cost: 25 },
    { id: 'flower', name: 'Ромашка', cost: 15 },
    { id: 'rocket', name: 'Бумажная ракета', cost: 35 }
  ]
} as const

export const COLLECTION_ITEMS: CollectionItem[] = [
  { id: 'c-earth', title: 'Земля', category: 'Планеты', fact: 'Единственная известная планета, где вода спокойно живёт сразу в трёх состояниях.', detail: 'Атмосфера смягчает перепады температур и защищает от большинства метеоритов.', topicId: 'gravity', unlockText: 'Изучи всемирное тяготение', art: 'planet', color: '#5FA6CE' },
  { id: 'c-moon', title: 'Луна', category: 'Спутники', fact: 'Сила тяжести на Луне в 6 раз меньше земной — поэтому там легко подпрыгивать и садиться мягче.', detail: 'Мы всегда видим одну её сторону из-за приливного захвата.', missionId: 'lander', unlockText: 'Пройди миссию «Посадка на Луну»', art: 'moon', color: '#D8CEBF' },
  { id: 'c-saturn', title: 'Сатурн', category: 'Планеты', fact: 'Его средняя плотность меньше плотности воды: теоретически он бы не утонул в гигантском океане.', detail: 'Кольца состоят из миллиардов кусочков льда и пыли.', topicId: 'density', unlockText: 'Изучи массу и плотность', art: 'saturn', color: '#E3B977' },
  { id: 'c-mars', title: 'Марс', category: 'Планеты', fact: 'Красный оттенок планете придаёт оксид железа — по сути, тончайшая ржавчина.', detail: 'На Марсе стоит вулкан Олимп высотой почти 22 км.', topicId: 'speed', unlockText: 'Изучи среднюю скорость', art: 'planet', color: '#DB8360' },
  { id: 'c-jupiter', title: 'Юпитер', category: 'Планеты', fact: 'Его огромное магнитное поле защищает внутренние планеты от части комет и радиации.', detail: 'Большое Красное Пятно — шторм, бушующий сотни лет.', topicId: 'magnet', unlockText: 'Изучи магнитное поле', art: 'jupiter', color: '#D69D7E' },
  { id: 'c-sun', title: 'Солнце', category: 'Звёзды', fact: 'Свет от Солнца добирается до Земли примерно за 8 минут 20 секунд.', detail: 'Источник его тепла — термоядерный синтез водорода в гелий.', topicId: 'reaction', unlockText: 'Изучи ядерные реакции', art: 'star', color: '#F0B84C' },
  { id: 'c-sirius', title: 'Сириус', category: 'Звёзды', fact: 'Самая яркая звезда ночного неба — на самом деле это двойная система.', detail: 'Свет от него идёт около 8,6 световых лет.', topicId: 'reflection', unlockText: 'Изучи отражение света', art: 'star', color: '#9CC8F2' },
  { id: 'c-polaris', title: 'Полярная звезда', category: 'Звёзды', fact: 'Стоит почти прямо над северным полюсом Земли, поэтому помогает не сбиться с курса.', detail: 'На самом деле это тройная звёздная система в Малой Медведице.', topicId: 'motion', unlockText: 'Изучи системы отсчёта', art: 'star', color: '#E8E3FA' },
  { id: 'c-iss', title: 'МКС', category: 'Спутники', fact: 'Совершает один виток вокруг Земли всего за ~92 минуты.', detail: 'Экипаж встречает около 16 рассветов за одни сутки!', missionId: 'satellite', unlockText: 'Пройди миссию «Спасение спутника»', art: 'satellite', color: '#8D80D9' },
  { id: 'c-sputnik', title: 'Спутник-1', category: 'Спутники', fact: 'Первый искусственный спутник в истории — маленький блестящий шар с четырьмя антеннами.', detail: 'Запущен в 1957 году и открыл космическую эру.', topicId: 'orbit', unlockText: 'Изучи первую космическую скорость', art: 'sputnik', color: '#B7B2DA' },
  { id: 'c-milkyway', title: 'Млечный Путь', category: 'Галактики', fact: 'В нашей спиральной галактике больше ста миллиардов звёзд.', detail: 'Солнце делает один круг вокруг центра примерно за 230 млн лет.', topicId: 'dispersion', unlockText: 'Изучи дисперсию света', art: 'galaxy', color: '#8E7AD6' },
  { id: 'c-andromeda', title: 'Туманность Андромеды', category: 'Галактики', fact: 'Самый далёкий объект, который иногда видно невооружённым глазом в тёмном небе.', detail: 'Свет оттуда летел 2,5 миллиона лет.', topicId: 'lens', unlockText: 'Изучи линзы', art: 'galaxy', color: '#C68EB8' },
  { id: 'c-vostok', title: 'Ракета «Восток»', category: 'Ракеты', fact: 'Вывела первого человека в космос, используя принцип реактивного движения.', detail: 'Идея многоступенчатых ракет родилась у Константина Циолковского.', topicId: 'third', unlockText: 'Изучи третий закон Ньютона', art: 'rocket', color: '#DF8B70' },
  { id: 'c-falcon', title: 'Возвращаемая ступень', category: 'Ракеты', fact: 'Чтобы мягко сесть вертикально, ракета точно гасит скорость тягой двигателя.', detail: 'Именно эту задачу ты решаешь в миссии «Посадка на Луну»!', topicId: 'newton', unlockText: 'Изучи второй закон Ньютона', art: 'rocket', color: '#7CA8D6' },
  { id: 'c-aurora', title: 'Полярное сияние', category: 'Явления', fact: 'Красочный танец заряженных частиц солнечного ветра в атмосфере у полюсов.', detail: 'Зелёный свет рождает кислород, а розовый и фиолетовый — азот.', topicId: 'induction', unlockText: 'Изучи электромагнитную индукцию', art: 'wave', color: '#5BC2A3' },
  { id: 'c-rainbow', title: 'Радуга', category: 'Явления', fact: 'Каждая капля дождя работает как крошечная призма и зеркало одновременно.', detail: 'У каждого наблюдателя в небе своя собственная радуга!', topicId: 'refraction', unlockText: 'Изучи преломление света', art: 'rainbow', color: '#DC8AA0' },
  { id: 'c-echo', title: 'Эхо в горах', category: 'Явления', fact: 'Чтобы услышать отчётливое эхо, звук должен вернуться не раньше чем через 0,1 секунды.', detail: 'Поэтому стена или скала должна быть хотя бы в 17 метрах.', topicId: 'sound', unlockText: 'Изучи звук и эхо', art: 'wave', color: '#79A7DA' },
  { id: 'c-lightning', title: 'Гроза и молния', category: 'Явления', fact: 'Молния — гигантский электрический разряд, разогревающий воздух до 30 000 °C.', detail: 'Звук идёт медленнее света, поэтому мы сначала видим вспышку.', topicId: 'charge', unlockText: 'Изучи электризацию', art: 'bolt', color: '#F0B646' },
  { id: 'c-galileo', title: 'Телескоп Галилея', category: 'Приборы', fact: 'Позволил впервые рассмотреть кратеры Луны и четыре спутника Юпитера.', detail: 'Состоит всего из двух линз — собирающей и рассеивающей.', missionId: 'telescope', unlockText: 'Собери телескоп в миссии', art: 'instrument', color: '#CE6B83' },
  { id: 'c-ammeter', title: 'Амперметр и вольтметр', category: 'Приборы', fact: 'Амперметр ставят последовательно, а вольтметр — параллельно участку цепи.', detail: 'Их внутренние сопротивления специально делают разными.', topicId: 'ammeter', unlockText: 'Изучи измерения в цепи', art: 'instrument', color: '#6F63C4' },
  { id: 'c-calorimeter', title: 'Калориметр', category: 'Приборы', fact: 'Термос-помощник, в котором удобно измерять тепловой баланс веществ.', detail: 'Чем меньше потери тепла в стенки, тем точнее опыт.', topicId: 'heat', unlockText: 'Изучи нагревание и охлаждение', art: 'instrument', color: '#D79832' },
  { id: 'c-barometer', title: 'Барометр-анероид', category: 'Приборы', fact: 'Чуткая металлическая коробочка без воздуха реагирует на перемены давления атмосферы.', detail: 'По падению давления можно предсказать приближение дождя.', topicId: 'pressure', unlockText: 'Изучи давление и глубину', art: 'instrument', color: '#3F98A8' },
  { id: 'c-archimedes-exp', title: 'Опыт Архимеда', category: 'Эксперименты', fact: 'Погружение тела в воду вытесняет ровно его собственный объём жидкости.', detail: 'Вес тела в воде уменьшается на величину выталкивающей силы.', missionId: 'submarine', unlockText: 'Пройди подводную экспедицию', art: 'discovery', color: '#2F9AA6' },
  { id: 'c-faraday-exp', title: 'Опыт Фарадея', category: 'Эксперименты', fact: 'Движущийся магнит внутри катушки сам рождает электрический ток.', detail: 'Этот принцип лежит в основе почти всех электростанций мира.', topicId: 'ohm', unlockText: 'Изучи закон Ома', art: 'discovery', color: '#9D62A8' },
  { id: 'c-secret-paper', title: 'Секрет бумажного самолётика', category: 'Открытия', secret: true, fact: 'Ты нашла пасхалку! Даже бумажный самолётик держится в воздухе благодаря подъемной силе и углу атаки.', detail: 'Тонкий сгиб крыльев меняет давление воздуха сверху и снизу.', unlockText: 'Секрет: найди кнопку в мире или изучи 1-й секрет региона', art: 'rocket', color: '#F09D78' },
  { id: 'c-secret-cat', title: 'Котёнок из созвездия Лиры', category: 'Открытия', secret: true, fact: 'Секретная карточка! Когда-то астрономы рисовали на картах даже забытое созвездие Кошки (Felis).', detail: 'Созвездия — это удобный атлас, а звёзды в них могут быть на разных расстояниях.', unlockText: 'Секрет: погладь Ори трижды', art: 'star', color: '#C695E3' },
  { id: 'c-secret-tea', title: 'Чашка чая в невесомости', category: 'Открытия', secret: true, fact: 'Секретная карточка! На МКС воду пьют из специальных чашек с острым уголком — работает смачивание и капиллярность.', detail: 'Поверхностное натяжение само тянет жидкость к краю!', unlockText: 'Секрет: открой 3 секрета на карте мира', art: 'wave', color: '#5AB79A' },
  { id: 'c-secret-comet', title: 'Пушистый хвост кометы', category: 'Открытия', secret: true, fact: 'Секретная карточка! Хвост кометы всегда направлен от Солнца, даже когда она сама улетает от него.', detail: 'Солнечный ветер и давление света сдувают частицы пыли и газа.', unlockText: 'Секрет: сфотографируй свою планету', art: 'galaxy', color: '#E09B4B' },
  { id: 'c-math-pythagoras', title: 'Тайна теоремы Пифагора', category: 'Открытия', fact: 'У теоремы Пифагора известно более 400 различных математических доказательств!', detail: 'Она связывает геометрию треугольников, расстояния в координатах и расчёт орбит.', topicId: 'math:pythagoras', unlockText: 'Реши задачу по теореме Пифагора', art: 'discovery', color: '#0D9488' },
  { id: 'c-math-parabola', title: 'Зеркало параболы', category: 'Открытия', fact: 'Все лучи, падающие параллельно оси параболы, отражаются точно в одну точку — фокус!', detail: 'Поэтому тарелки радиотелескопов и фары имеют форму параболоида.', topicId: 'math:quadratic-eq', unlockText: 'Реши квадратное уравнение в ORBIT Math', art: 'wave', color: '#EA580C' },
  { id: 'c-math-fractal', title: 'Снежинка Коха', category: 'Открытия', fact: 'Фрактал имеет конечную площадь, но бесконечно длинную границу!', detail: 'На каждом шаге длина периметра умножается на 4/3 — геометрическая прогрессия в действии.', topicId: 'math:geom-prog', unlockText: 'Изучи геометрическую прогрессию', art: 'star', color: '#14B8A6' }
]

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_discovery', title: 'Первое открытие', description: 'Самостоятельно освоить первую задачу или закон.', category: 'Понимание', color: '#7D67C9', icon: 'spark', stardust: 25 },
  { id: 'sherlock', title: 'Шерлок', description: 'Самостоятельно исправить прошлую ошибку без подсказки.', category: 'Ошибки', color: '#D7845B', icon: 'search', stardust: 35 },
  { id: 'engineer', title: 'Инженер', description: 'Собрать работающую электрическую цепь в миссии.', category: 'Исследование', color: '#6F5AC4', icon: 'zap', stardust: 35 },
  { id: 'archimedes', title: 'Архимед', description: 'Успешно провести подводную экспедицию и понять плавучесть.', category: 'Понимание', color: '#3398A6', icon: 'droplet', stardust: 35 },
  { id: 'still_remember', title: 'Я всё ещё помню', description: 'Успешно вспомнить тему спустя несколько дней.', category: 'Память', color: '#45A07E', icon: 'clock', stardust: 40 },
  { id: 'now_i_get_it', title: 'Теперь я понимаю', description: 'Освоить тему, в которой раньше были ошибки.', category: 'Настойчивость', color: '#CC7393', icon: 'heart', stardust: 40 },
  { id: 'explorer', title: 'Исследователь', description: 'Записать наблюдение в виртуальной лаборатории.', category: 'Исследование', color: '#4D8EC4', icon: 'compass', stardust: 30 },
  { id: 'rocket_builder', title: 'Будущий ракетостроитель', description: 'Пройти миссию «Посадка на Луну» или «Спасение спутника».', category: 'Перенос', color: '#785AC2', icon: 'rocket', stardust: 45 },
  { id: 'solo_five', title: 'Своим умом', description: 'Решить 5 задач самостоятельно без подсказок.', category: 'Самостоятельность', color: '#499E86', icon: 'star', stardust: 35 },
  { id: 'solo_twenty', title: 'Ясная голова', description: 'Решить 20 задач самостоятельно без подсказок.', category: 'Самостоятельность', color: '#C99528', icon: 'award', stardust: 60 },
  { id: 'first_mastery', title: 'Настоящее мастерство', description: 'Довести первую тему до устойчивого освоения.', category: 'Понимание', color: '#6E56C4', icon: 'crown', stardust: 50 },
  { id: 'transfer_star', title: 'Мастер переноса', description: 'Успешно решить новые типы задач в 3 разных темах.', category: 'Перенос', color: '#4684B8', icon: 'map', stardust: 45 },
  { id: 'secret_hunter', title: 'Охотница за тайнами', description: 'Открыть 3 секрета на карте мира.', category: 'Исследование', color: '#BA659A', icon: 'key', stardust: 35 },
  { id: 'collector_five', title: 'Уютная энциклопедия', description: 'Собрать 5 карточек в научной коллекции.', category: 'Исследование', color: '#C8922E', icon: 'book', stardust: 30 },
  { id: 'mission_trio', title: 'Командир миссий', description: 'Пройти 3 разные игровые физические миссии.', category: 'Перенос', color: '#5D7EC9', icon: 'flag', stardust: 50 },
  { id: 'world_decorator', title: 'Архитектор планеты', description: 'Обустроить планету, добавив новые предметы или улучшения.', category: 'Настойчивость', color: '#439E84', icon: 'home', stardust: 25 },
  { id: 'first_exam', title: 'Смелый пробник', description: 'Полностью завершить свой первый пробный вариант ОГЭ.', category: 'Рекорды', color: '#8363CA', icon: 'shield', stardust: 60 },
  { id: 'ori_friend', title: 'Дружба с Ори', description: 'Пообщаться с Ори и заглянуть в гости на планету.', category: 'Настойчивость', color: '#DF8B73', icon: 'smile', stardust: 20 },
  { id: 'math_pioneer', title: 'Исследователь математики', description: 'Решить первую самостоятельную задачу в модуле ORBIT Math.', category: 'Понимание', color: '#0D9488', icon: 'spark', stardust: 30 },
  { id: 'geometry_guardian', title: 'Страж геометрии', description: 'Освоить или уверенно решить задачи по геометрии ОГЭ (порог ≥ 2 б.).', category: 'Понимание', color: '#0891B2', icon: 'compass', stardust: 45 },
  { id: 'proof_architect', title: 'Архитектор доказательств', description: 'Безошибочно собрать геометрическое доказательство в тренажёре.', category: 'Перенос', color: '#14B8A6', icon: 'shield', stardust: 45 },
  { id: 'dual_scientist', title: 'Учёный двух миров', description: 'Решить самостоятельные задачи и по физике, и по математике!', category: 'Перенос', color: '#EA580C', icon: 'rocket', stardust: 60 }
]

export const ORI_LINES = {
  morning: [
    'Доброе утро, Аня! Заглянем в одно маленькое открытие перед делами?',
    'Утренний чай готов, телескоп протёрт. С чего начнём?',
    'Привет! Сегодня воздух особенно ясный — отличное время для одной спокойной задачки.'
  ],
  day: [
    'Привет, Аня! Как проходит день? Я тут разглядывал облака и кое-что придумал.',
    'Рад тебя видеть! Выбирай свой темп — даже 5 минут приносят пользу.',
    'Эй! У меня на столе новая загадка про космос. Заглянем?'
  ],
  evening: [
    'Добрый вечер, Аня! После школьного дня не спеши — сделаем один уютный шаг.',
    'Фонарики уже зажглись. Давай разберёмся, почему спутники не падают на Землю?',
    'Вечер идеально подходит для спокойного открытия и чашки чего-нибудь тёплого.'
  ],
  night: [
    'Тихая звёздная ночь… Я немного посторожу телескоп. Хочешь одно лёгкое повторение?',
    'Ого, как красиво светится небо! Не засиживайся допоздна, хорошо?',
    'Звёзды сегодня особенно близко. Если хочется отдохнуть — это тоже важно.'
  ],
  welcomeBack: [
    'Ты вернулась — я так рад! Всё на месте, ничего не пропало. Посмотрим, что сегодня?',
    'Как здорово снова тебя видеть! Продолжим спокойно с любого удобного места.'
  ],
  curiosity: [
    'Сегодня узнаем, почему спутники падают… и всё никак не упадут?',
    'А знаешь, почему термос держит тепло лучше обычной банки?',
    'Интересно, какую силу надо приложить, чтобы ракета оторвалась от Луны?',
    'Проверим, куда прячется электрический ток в параллельной цепи?',
    'Почему лёд в стакане плавает, а камень сразу ныряет на дно?',
    'Узнаем, как одна стеклянная линза собирает свет далёкой звезды?',
    'Правда ли, что цвет неба — это игра коротких и длинных световых волн?',
    'Как маленький рычаг помогает поднять то, что кажется слишком тяжёлым?'
  ],
  solvedSolo: [
    'Вот это да — сама догадалась! Записываю в бортовой журнал.',
    'Чистое и красивое решение! У тебя получается всё увереннее.',
    'Блестяще! Ты поймала самую суть этого закона.',
    'Ура! Это именно то чувство, ради которого хочется изучать физику.'
  ],
  solvedHint: [
    'Отлично, мы разобрались вместе! В следующий раз попробуешь на шаг раньше?',
    'Хорошая работа! Подсказки для того и нужны, чтобы видеть ход мысли.',
    'Ты довела задачу до ответа — и это здорово. Закрепим на новой!'
  ],
  errorSupport: [
    'Ничего страшного — даже инженеры ракет сначала ловят ошибки на макете.',
    'Ошибки — просто фонарики, которые подсвечивают, где интересно разобраться глубже.',
    'Спокойно выдохнем и глянем, на каком шаге пути разошлись. Я рядом!',
    'Отличная находка для тренировки! Теперь ты будешь знать эту ловушку.'
  ],
  pet: [
    'Хи-хи, щекотно! Антенна аж зазвенела от радости.',
    'Ты лучшая напарница в этой галактике!',
    'Мурр… то есть бип-бип! Спасибо за тепло.',
    'Полетим потом смотреть кольца Сатурна? Я уже взял бинокль!',
    'От твоей улыбки у меня заряжается солнечная батарея!'
  ],
  idle: [
    'Читает атлас созвездий…',
    'Кружит магнитик вокруг винтика…',
    'Считает падающие звёзды…',
    'Любуется розой в стеклянной колбе…',
    'Проверяет фокус маленького телескопа…',
    'Тёплое чаепитие у фонарика…'
  ]
}
