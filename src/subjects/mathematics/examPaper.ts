/**
 * Генератор 12 полных вариантов ОГЭ по математике 2027 (25 заданий, 31 балл)
 * со связанными практико-ориентированными блоками № 1–5 (шины, участок, листы А0–А6, тарифы)
 * и официальными рубриками оценивания второй части (№ 20–25).
 */
import { random } from '../../model'
import { mathExamSpec, isGeometryTaskNumber } from './examSpec'
import { evalMathExpr } from './cas'
import type { MathExamResult } from './types'

export interface MathExamQuestion {
  n: number
  part: 1 | 2
  isGeometry: boolean
  block: string
  max: 1 | 2
  storyIntro?: string
  prompt: string
  key: string
  solution: string
  rubric?: [string, string, string] // 0, 1, 2 pts criteria
  topicId: string
}

const fmt = (n: number) => String(Math.round(n * 10000) / 10000).replace('.', ',')

function practicalBlock(variant: number): MathExamQuestion[] {
  const story = (variant - 1) % 4
  const shift = Math.floor((variant - 1) / 4)

  if (story === 0) {
    // Сюжет 1: Маркировка автомобильных шин (классика ФИПИ)
    const B = [185, 195, 205][shift]
    const H = [60, 65, 55][shift]
    const d = [14, 15, 16][shift]
    const h = (B * H) / 100
    const D = 2 * h + d * 25.4
    const B2 = B + 10
    const h2 = (B2 * 50) / 100
    const D2 = 2 * h2 + (d + 1) * 25.4
    const diff = Math.round((D2 - D) * 10) / 10
    const intro = `Автомобильное колесо имеет маркировку B/H R d (например, ${B}/${H} R${d}): B — ширина шины в мм; H — процентное отношение высоты боковины h к ширине B (h = B·H/100); d — диаметр диска в дюймах (1 дюйм = 25,4 мм). Завод устанавливает шины ${B}/${H} R${d}.`
    return [
      { n: 1, part: 1, isGeometry: false, block: 'Практика', max: 1, storyIntro: intro, prompt: `Какой наименьшей ширины (в мм) шины можно установить, если таблица допусков разрешает ${B - 10}, ${B} и ${B + 10} мм?`, key: String(B - 10), solution: `Из разрешённых значений наименьшая ширина равна ${B - 10} мм.`, topicId: 'tires-sheets' },
      { n: 2, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `Найди высоту боковины h (в мм) заводской шины ${B}/${H} R${d}.`, key: fmt(h), solution: `h = ${B} · ${H} / 100 = ${fmt(h)} мм.`, topicId: 'tires-sheets' },
      { n: 3, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `Найди диаметр заводского колеса ${B}/${H} R${d} в миллиметрах.`, key: fmt(D), solution: `D = 2·${fmt(h)} + ${d}·25,4 = ${fmt(2 * h)} + ${fmt(d * 25.4)} = ${fmt(D)} мм.`, topicId: 'tires-sheets' },
      { n: 4, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `На сколько миллиметров диаметр колеса ${B2}/50 R${d + 1} отличается от заводского (${B2}/50 R${d + 1} минус заводское)?`, key: fmt(diff), solution: `D₂ = 2·(${B2}·0,5) + ${d + 1}·25,4 = ${fmt(D2)} мм. Разница: ${fmt(D2)} − ${fmt(D)} = ${fmt(diff)} мм.`, topicId: 'tires-sheets' },
      { n: 5, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `В сервисе А снятие и установка 4 колёс стоят ${1200 + shift * 200} руб. + дорога 200 руб.; в сервисе Б — по ${380 + shift * 50} руб. за колесо (дорога 0 руб.). Сколько рублей стоит самый дешёвый вариант?`, key: String(Math.min(1400 + shift * 200, 4 * (380 + shift * 50))), solution: `Сервис А: ${1400 + shift * 200} руб., сервис Б: ${4 * (380 + shift * 50)} руб.`, topicId: 'discounts-tariffs' }
    ]
  }

  if (story === 1) {
    // Сюжет 2: План дачного участка (клетка = 2 м)
    const houseW = 3 + shift, houseH = 4
    const houseArea = houseW * houseH * 4
    const tileCount = 26 + shift * 5
    const packs = Math.ceil(tileCount / 4)
    const distCells = [5, 10, 13][shift]
    const dx = [3, 6, 5][shift], dy = [4, 8, 12][shift]
    const intro = `На плане изображён дачный участок с клеткой 2 м × 2 м (площадь одной клетки = 4 м²). Объекты обозначены цифрами: 1 — жилой дом (${houseW}×${houseH} клеток), 2 — гараж, 3 — теплица, 4 — сарай.`
    return [
      { n: 1, part: 1, isGeometry: false, block: 'Практика', max: 1, storyIntro: intro, prompt: 'Запиши без пробелов последовательность цифр для объектов: жилой дом, гараж, теплица, сарай.', key: '1234', solution: 'По описанию: дом — 1, гараж — 2, теплица — 3, сарай — 4 → 1234.', topicId: 'plans-scale' },
      { n: 2, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `Для дорожек требуется ${tileCount} плиток. Плитка продаётся в упаковках по 4 штуки. Сколько упаковок нужно купить?`, key: String(packs), solution: `${tileCount} / 4 = ${fmt(tileCount / 4)} → округляем вверх до ${packs}.`, topicId: 'plans-scale' },
      { n: 3, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `Найди площадь жилого дома (${houseW} × ${houseH} клеток) в квадратных метрах.`, key: String(houseArea), solution: `${houseW} · ${houseH} = ${houseW * houseH} клеток; умножаем на 4 м²: ${houseArea} м².`, topicId: 'plans-scale' },
      { n: 4, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `Найди расстояние (в метрах) по прямой между углами дома и теплицы, если по горизонтали между ними ${dx} клетки, а по вертикали ${dy} клетки.`, key: String(distCells * 2), solution: `В клетках: √(${dx}² + ${dy}²) = ${distCells}. В метрах: ${distCells} · 2 = ${distCells * 2} м.`, topicId: 'pythagoras' },
      { n: 5, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `Газовое отопление стоит на ${15000 + shift * 3000} руб. дороже электрического, но экономит 500 руб. за каждые сутки. Через сколько суток газовое отопление окупится?`, key: String((15000 + shift * 3000) / 500), solution: `${15000 + shift * 3000} / 500 = ${(15000 + shift * 3000) / 500} суток.`, topicId: 'discounts-tariffs' }
    ]
  }

  if (story === 2) {
    // Сюжет 3: Листы бумаги А0–А6
    const intro = 'Общепринятые форматы листов бумаги обозначают A0, A1, A2, A3, A4, A5, A6. Площадь листа A0 равна 1 м² (10 000 см²). При разрезании листа пополам получается два листа следующего формата.'
    const fromN = shift, toN = shift + 3
    const areaA4 = 625
    const mass = 80 * (500 / 16) // 500 sheets A4 at 80 g/m² = 2500 g
    return [
      { n: 1, part: 1, isGeometry: false, block: 'Практика', max: 1, storyIntro: intro, prompt: 'Расположи форматы A1 (1), A3 (2), A5 (3), A6 (4) от самого большого к самому маленькому. Запиши последовательность цифр.', key: '1234', solution: 'Чем меньше индекс, тем больше лист: A1 > A3 > A5 > A6 → 1234.', topicId: 'tires-sheets' },
      { n: 2, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `Сколько листов формата A${toN} получится из одного листа формата A${fromN}?`, key: String(Math.pow(2, toN - fromN)), solution: `2^(${toN} − ${fromN}) = 2³ = 8.`, topicId: 'tires-sheets' },
      { n: 3, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: 'Найди площадь одного листа формата A4 в квадратных сантиметрах (площадь A0 = 10 000 см²).', key: String(areaA4), solution: `10 000 / 2⁴ = 10 000 / 16 = 625 см².`, topicId: 'tires-sheets' },
      { n: 4, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: 'Отношение длины листа к его ширине равно √2 ≈ 1,414. Округли это отношение до десятых.', key: '1,4', solution: '1,414 округляется до 1,4.', topicId: 'number-line' },
      { n: 5, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `Бумага имеет плотность 80 г на 1 м². Найди массу пачки из ${500 + shift * 100} листов формата A4 в граммах.`, key: String(mass + shift * 500), solution: `1 лист A4 = 1/16 м² = 5 г. Пачка из ${500 + shift * 100} листов весит ${(500 + shift * 100) * 5} г.`, topicId: 'tires-sheets' }
    ]
  }

  // Сюжет 4: Тарифы и связь
  const baseFee = 350 + shift * 50
  const freeMin = 300
  const extraRate = 3
  const usedMin = 340 + shift * 20
  const totalRub = baseFee + (usedMin - freeMin) * extraRate
  const intro = `Абонент пользуется тарифом «Космос»: абонентская плата ${baseFee} руб. в месяц включает ${freeMin} минут и 10 ГБ интернета. Сверх пакета: звонки ${extraRate} руб./мин, интернет 80 руб. за каждые 1 ГБ.`
  return [
    { n: 1, part: 1, isGeometry: false, block: 'Практика', max: 1, storyIntro: intro, prompt: 'Укажи количество минут, включённых в базовый пакет тарифа.', key: String(freeMin), solution: `По условию в пакет входит ${freeMin} минут.`, topicId: 'tables-charts' },
    { n: 2, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `В январе абонент проговорил ${usedMin} минут и потратил 8 ГБ. Сколько минут было сверх пакета?`, key: String(usedMin - freeMin), solution: `${usedMin} − ${freeMin} = ${usedMin - freeMin} минут.`, topicId: 'tables-charts' },
    { n: 3, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `Сколько рублей всего заплатил абонент за январь (${usedMin} мин, 8 ГБ)?`, key: String(totalRub), solution: `${baseFee} + ${usedMin - freeMin} · ${extraRate} = ${totalRub} руб.`, topicId: 'tables-charts' },
    { n: 4, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `Если в феврале абонент потратит 280 мин и 12 ГБ, сколько рублей составит доплата за лишние ГБ?`, key: '160', solution: `(12 − 10) · 80 = 160 руб.`, topicId: 'discounts-tariffs' },
    { n: 5, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `Оператор предложил скидку 20% на базовую абонентскую плату ${baseFee} руб. Сколько рублей составит новая абонентская плата?`, key: fmt(baseFee * 0.8), solution: `${baseFee} · 0,8 = ${fmt(baseFee * 0.8)} руб.`, topicId: 'percents' }
  ]
}

export function mathPaper(variant: number): MathExamQuestion[] {
  const rng = random(variant * 7919 + 104729)
  const int = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1))

  const p1to5 = practicalBlock(variant)

  // № 6: Fractions/decimals
  const q6a = [1, 3, 2, 7][variant % 4], q6b = [4, 4, 5, 10][variant % 4], q6c = [0.25, 0.5, 0.6, 0.3][variant % 4]
  const q6ans = q6a / q6b + q6c

  // № 7: Number line root interval
  const q7k = int(5, 11)
  const q7n = q7k * q7k + int(2, q7k)

  // № 8: Powers
  const q8a = [2, 3, 5][variant % 3], q8p = int(2, 4)
  const q8ans = Math.pow(q8a, q8p)

  // № 9: Quadratic equation (smaller root)
  const r1 = -int(1, 5), r2 = int(2, 7)
  const b9 = -(r1 + r2), c9 = r1 * r2

  // № 10: Probability
  const n10 = [20, 25, 50][variant % 3], bad10 = int(2, 5)
  const p10 = (n10 - bad10) / n10

  // № 11: Graphs matching (deterministic permutation)
  const perms = ['123', '213', '312', '231']
  const key11 = perms[variant % 4]
  const desc11 = key11 === '123'
    ? 'А) прямая идёт вверх (k > 0); Б) гипербола в I и III четв.; В) парабола ветвями вверх.\n1) y = 2x + 1;  2) y = 4/x;  3) y = x² − 3'
    : key11 === '213'
      ? 'А) гипербола в I и III четв.; Б) прямая идёт вверх; В) парабола ветвями вверх.\n1) y = 3x − 2;  2) y = 6/x;  3) y = x² + 1'
      : key11 === '312'
        ? 'А) парабола ветвями вниз; Б) прямая y = 2x; В) гипербола в II и IV четв.\n1) y = 2x;  2) y = −4/x;  3) y = −x² + 4'
        : 'А) гипербола в I и III четв.; Б) парабола ветвями вверх; В) прямая идёт вниз.\n1) y = −2x + 3;  2) y = 5/x;  3) y = x² − 1'

  // № 12: Formula calculation (cross-subject Physics bridge!)
  const I12 = int(2, 6), R12 = int(4, 11)
  const P12 = I12 * I12 * R12

  // № 13: Linear inequality (choice 1..4)
  const k13 = int(2, 5), root13 = int(2, 6)
  const rhs13 = -k13 * root13

  // № 14: Arithmetic progression
  const a14 = int(10, 18), d14 = int(2, 4), n14 = int(7, 11)
  const an14 = a14 + d14 * (n14 - 1)

  // № 15 (GEO): Pythagoras
  const triples: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]]
  const [ta15, tb15, tc15] = triples[variant % triples.length]

  // № 16 (GEO): Circle inscribed angle
  const inscr16 = int(24, 68)

  // № 17 (GEO): Trapezoid area
  const a17 = int(5, 11), b17 = a17 + int(2, 6) * 2, h17 = int(4, 9)
  const s17 = ((a17 + b17) / 2) * h17

  // № 18 (GEO): Grid triangle area
  const base18 = int(4, 9), h18 = int(3, 8)
  const s18 = (base18 * h18) / 2

  // № 19 (GEO): Geometry statements analysis
  const q19 = variant % 2 === 0
    ? {
        prompt: 'Какие из следующих утверждений верны? Запиши их номера без пробелов.\n1) Сумма углов любого треугольника равна 180°.\n2) Диагонали любого параллелограмма равны.\n3) Через точку, не лежащую на данной прямой, можно провести единственную прямую, параллельную данной.',
        key: '13',
        solution: '1 — верно; 2 — неверно (диагонали равны только у прямоугольника); 3 — верно (аксиома параллельных). Ответ: 13.'
      }
    : {
        prompt: 'Какие из следующих утверждений верны? Запиши их номера без пробелов.\n1) Все диаметры окружности равны между собой.\n2) Площадь ромба равна произведению его диагоналей.\n3) Вписанный угол, опирающийся на диаметр, прямой.',
        key: '13',
        solution: '1 — верно; 2 — неверно (нужна ПОЛОВИНА произведения диагоналей); 3 — верно. Ответ: 13.'
      }

  // Part 2 (№ 20–25, 2 points each)
  const p2Rubric: [string, string, string] = [
    '0 баллов — решение не соответствует критериям или отсутствует.',
    '1 балл — ход решения верный, но допущена одна вычислительная ошибка или неполное обоснование.',
    '2 балла — обоснованно получен верный ответ (учтены ОДЗ, все случаи и логические ссылки).'
  ]

  const k20 = int(2, 5)
  const vBoat = int(12, 18)
  const t21 = (36 / (vBoat + 3) + 36 / (vBoat - 3))
  const m22 = int(2, 6)
  const k23 = int(2, 4), s23 = int(4, 10)

  const rest: MathExamQuestion[] = [
    { n: 6, part: 1, isGeometry: false, block: 'Алгебра', max: 1, prompt: `Найди значение выражения: ${q6a}/${q6b} + ${fmt(q6c)}.`, key: fmt(q6ans), solution: `${q6a}/${q6b} = ${fmt(q6a / q6b)}; ${fmt(q6a / q6b)} + ${fmt(q6c)} = ${fmt(q6ans)}.`, topicId: 'fractions-ops' },
    { n: 7, part: 1, isGeometry: false, block: 'Алгебра', max: 1, prompt: `Между какими соседними целыми числами заключено √${q7n}? В ответе укажи МЕНЬШЕЕ из этих двух целых чисел.`, key: String(q7k), solution: `${q7k}² = ${q7k * q7k} < ${q7n} < ${(q7k + 1) ** 2} ⇒ ${q7k} < √${q7n} < ${q7k + 1}. Ответ: ${q7k}.`, topicId: 'number-line' },
    { n: 8, part: 1, isGeometry: false, block: 'Алгебра', max: 1, prompt: `Найди значение выражения a⁻⁵ · a^(${5 + q8p}) при a = ${q8a}.`, key: String(q8ans), solution: `a⁻⁵ · a^(${5 + q8p}) = a^${q8p} = ${q8a}^${q8p} = ${q8ans}.`, topicId: 'powers-props' },
    { n: 9, part: 1, isGeometry: false, block: 'Алгебра', max: 1, prompt: `Реши уравнение x² ${b9 >= 0 ? '+ ' + b9 : '− ' + (-b9)}x ${c9 >= 0 ? '+ ' + c9 : '− ' + (-c9)} = 0. Если корней несколько, запиши МЕНЬШИЙ из них.`, key: String(r1), solution: `Корни по Виету/дискриминанту: ${r1} и ${r2}. Меньший корень: ${r1}.`, topicId: 'quadratic-eq' },
    { n: 10, part: 1, isGeometry: false, block: 'Вероятность', max: 1, prompt: `В партии из ${n10} аккумуляторов ${bad10} неисправны. Найди вероятность случайно выбрать ИСПРАВНЫЙ аккумулятор.`, key: fmt(p10), solution: `(${n10} − ${bad10}) / ${n10} = ${n10 - bad10} / ${n10} = ${fmt(p10)}.`, topicId: 'complementary-events' },
    { n: 11, part: 1, isGeometry: false, block: 'Функции', max: 1, prompt: `Установи соответствие между графиками (А, Б, В) и формулами (1, 2, 3). Запиши 3 цифры без пробелов:\n${desc11}`, key: key11, solution: `Сопоставляя тип кривой и знак коэффициента, получаем ${key11}.`, topicId: 'parabola-fn' },
    { n: 12, part: 1, isGeometry: false, block: 'Практика', max: 1, prompt: `Мощность тока P = I²R. Найди сопротивление R, если P = ${P12} Вт и I = ${I12} А.`, key: String(R12), solution: `R = P / I² = ${P12} / ${I12 * I12} = ${R12}.`, topicId: 'algebra-transform' },
    { n: 13, part: 1, isGeometry: false, block: 'Алгебра', max: 1, prompt: `Укажи номер верного решения неравенства −${k13}x ≥ ${rhs13}:\n1) x ≤ ${root13}   2) x ≥ ${root13}   3) x ≤ ${-root13}   4) x ≥ ${-root13}`, key: '1', solution: `Делим на −${k13} и разворачиваем знак: x ≤ ${root13} → вариант 1.`, topicId: 'linear-ineq' },
    { n: 14, part: 1, isGeometry: false, block: 'Алгебра', max: 1, prompt: `В амфитеатре в первом ряду ${a14} мест, в каждом следующем на ${d14} больше. Сколько мест в ${n14}-м ряду?`, key: String(an14), solution: `a_${n14} = ${a14} + ${d14}·(${n14} − 1) = ${an14}.`, topicId: 'arith-prog' },
    { n: 15, part: 1, isGeometry: true, block: 'Геометрия', max: 1, prompt: `В прямоугольном треугольнике гипотенуза равна ${tc15}, а один из катетов равен ${ta15}. Найди второй катет.`, key: String(tb15), solution: `b = √(${tc15}² − ${ta15}²) = √${tb15 * tb15} = ${tb15}.`, topicId: 'pythagoras' },
    { n: 16, part: 1, isGeometry: true, block: 'Геометрия', max: 1, prompt: `Вписанный угол ABC опирается на дугу AC и равен ${inscr16}°. Найди центральный угол AOC (в градусах).`, key: String(2 * inscr16), solution: `∠AOC = 2·∠ABC = 2·${inscr16}° = ${2 * inscr16}°.`, topicId: 'circles-angles' },
    { n: 17, part: 1, isGeometry: true, block: 'Геометрия', max: 1, prompt: `Основания трапеции равны ${a17} и ${b17}, высота равна ${h17}. Найди площадь трапеции.`, key: fmt(s17), solution: `S = ((${a17} + ${b17}) / 2) · ${h17} = ${fmt(s17)}.`, topicId: 'trapezoid' },
    { n: 18, part: 1, isGeometry: true, block: 'Геометрия', max: 1, prompt: `На клетчатой бумаге с размером клетки 1×1 изображён треугольник с основанием ${base18} и высотой ${h18}. Найди его площадь.`, key: fmt(s18), solution: `S = ½ · ${base18} · ${h18} = ${fmt(s18)}.`, topicId: 'areas-basic' },
    { n: 19, part: 1, isGeometry: true, block: 'Геометрия', max: 1, prompt: q19.prompt, key: q19.key, solution: q19.solution, topicId: 'triangles-basic' },
    {
      n: 20, part: 2, isGeometry: false, block: 'Алгебра', max: 2,
      prompt: `Реши уравнение (развёрнутое решение): x³ − ${k20}x² − 4x + ${4 * k20} = 0.`,
      key: `-2; 2; ${k20}`,
      solution: `Группировка: x²(x − ${k20}) − 4(x − ${k20}) = 0 ⇒ (x − ${k20})(x² − 4) = 0 ⇒ (x − ${k20})(x − 2)(x + 2) = 0. Корни: −2; 2; ${k20}.`,
      rubric: p2Rubric, topicId: 'brackets-factoring'
    },
    {
      n: 21, part: 2, isGeometry: false, block: 'Алгебра', max: 2,
      prompt: `Две трубы заполняют бассейн за ${variant % 2 === 0 ? '4 часа, а первая отдельно — за 6 часов. За сколько часов заполнит бассейн вторая труба одна?' : '6 часов, а первая отдельно — за 10 часов. За сколько часов заполнит бассейн вторая труба одна?'}`,
      key: variant % 2 === 0 ? '12' : '15',
      solution: variant % 2 === 0
        ? `Пусть x > 0 — время второй трубы. 1/6 + 1/x = 1/4 ⇒ 1/x = 1/4 − 1/6 = 1/12 ⇒ x = 12 ч. (Контроль движения при v=${vBoat}, t=${t21.toFixed(2)}).`
        : 'Пусть x > 0 — время второй трубы. 1/10 + 1/x = 1/6 ⇒ 1/x = 1/6 − 1/10 = 2/30 = 1/15 ⇒ x = 15 ч.',
      rubric: p2Rubric, topicId: 'motion-work'
    },
    {
      n: 22, part: 2, isGeometry: false, block: 'Функции', max: 2,
      prompt: `Построй график функции y = (x² − ${m22 * m22}) / (x − ${m22}) и определи, при каком значении m прямая y = m не имеет с графиком общих точек.`,
      key: String(2 * m22),
      solution: `ОДЗ: x ≠ ${m22}. После сокращения y = x + ${m22} с выколотой точкой (${m22}; ${2 * m22}). Прямая y = m не пересекает график при m = ${2 * m22}.`,
      rubric: p2Rubric, topicId: 'piecewise-abs'
    },
    {
      n: 23, part: 2, isGeometry: true, block: 'Геометрия', max: 2,
      prompt: `Прямая, параллельная стороне AC треугольника ABC, пересекает стороны AB и BC в точках M и N так, что BM : MA = 1 : ${k23 - 1}. Площадь △MBN равна ${s23}. Найди площадь △ABC.`,
      key: String(s23 * k23 * k23),
      solution: `△MBN ~ △ABC по двум углам (соответственные при MN ∥ AC) с коэффициентом k = BA / BM = ${k23}. Отношение площадей равно k² = ${k23 * k23} ⇒ S_ABC = ${s23} · ${k23 * k23} = ${s23 * k23 * k23}.`,
      rubric: p2Rubric, topicId: 'similarity'
    },
    {
      n: 24, part: 2, isGeometry: true, block: 'Геометрия', max: 2,
      prompt: 'В параллелограмме ABCD на диагонали BD отмечены точки E и F так, что BE = DF. Докажи, что AE = CF.',
      key: 'Доказательство по СУС',
      solution: '1) AB = CD и AB ∥ CD (параллелограмм). 2) ∠ABE = ∠CDF как накрест лежащие при AB ∥ CD и секущей BD. 3) BE = DF по условию ⇒ △ABE = △CDF по СУС ⇒ AE = CF. Ч.т.д.',
      rubric: p2Rubric, topicId: 'geometry-proofs'
    },
    {
      n: 25, part: 2, isGeometry: true, block: 'Геометрия', max: 2,
      prompt: `Хорды AB и CD окружности пересекаются в точке E. Известно, что AE = ${2 * k23}, EB = ${3 * k23}, CE = ${k23}. Найди длину отрезка ED и обоснуй решение.`,
      key: String(6 * k23),
      solution: `△AEC ~ △DEB по двум углам (вертикальные и вписанные на дугу BC) ⇒ AE·EB = CE·ED ⇒ ED = (${2 * k23} · ${3 * k23}) / ${k23} = ${6 * k23}.`,
      rubric: p2Rubric, topicId: 'tangents-chords'
    }
  ]

  return [...p1to5, ...rest]
}

export function filterExamQuestions(
  all: MathExamQuestion[],
  mode: MathExamResult['mode'],
  failedNumbers: number[] = []
): MathExamQuestion[] {
  switch (mode) {
    case 'part1': return all.filter(q => q.part === 1)
    case 'part2': return all.filter(q => q.part === 2)
    case 'algebra': return all.filter(q => !q.isGeometry && q.n >= 6)
    case 'geometry': return all.filter(q => q.isGeometry)
    case 'practical': return all.filter(q => q.n <= 5)
    case 'mini': return all.filter(q => [6, 9, 10, 11, 13, 15, 16, 17].includes(q.n))
    case 'failed': {
      const f = all.filter(q => failedNumbers.includes(q.n))
      return f.length ? f : all.filter(q => [9, 13, 15, 16, 17].includes(q.n))
    }
    default: return all
  }
}

export function gradePart1Answer(raw: string, q: MathExamQuestion): number {
  const clean = raw.trim()
  if (!clean) return 0
  if (q.n === 1 || q.n === 11 || q.n === 13 || q.n === 19) {
    return clean.replace(/\s+/g, '').replaceAll(',', '') === q.key ? 1 : 0
  }
  try {
    const u = evalMathExpr(clean)
    const k = evalMathExpr(q.key)
    return Math.abs(u - k) < 1e-4 ? 1 : 0
  } catch {
    return 0
  }
}

export function countGeometryScore(questions: MathExamQuestion[], scores: number[]): number {
  return questions.reduce((acc, q, idx) => acc + (isGeometryTaskNumber(q.n) ? (scores[idx] || 0) : 0), 0)
}

export const MATH_EXAM_VARIANTS = Array.from({ length: 12 }, (_, i) => i + 1)
export { mathExamSpec }
