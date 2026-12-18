/**
 * Машиночитаемая спецификация ОГЭ по математике 2027 (ФИПИ).
 * 25 заданий, 235 минут, 31 первичный балл, обязательный минимум ≥ 2 балла по геометрии.
 * Калькулятор запрещён; разрешены линейка и официальные справочные материалы ФИПИ.
 */

export type MathExamLevel = 'Б' | 'П' | 'В'
export type MathExamFormat = 'число' | 'последовательность' | 'выбор' | 'развёрнутый'
export type MathExamBlock = 'Практика' | 'Алгебра' | 'Функции' | 'Вероятность' | 'Геометрия'

export interface MathExamTaskSpec {
  n: number
  part: 1 | 2
  block: MathExamBlock
  isGeometry: boolean
  title: string
  format: MathExamFormat
  level: MathExamLevel
  max: 1 | 2
  minutes: number
  codifier: string[]
  prereqSkills: string[]
  varieties: string[]
  commonErrors: string[]
  relatedNumbers: number[]
  criteria: string
}

const part1Rule = '1 балл за точный верный ответ (число, конечная десятичная дробь или последовательность цифр без пробелов и запятых).'
const part2Rule = '2 балла — обоснованно получен верный ответ; 1 балл — ход решения верный, но допущена вычислительная ошибка или неполное обоснование; 0 баллов — решение не соответствует критериям.'

export const mathExamSpec = {
  version: '2027.1-math',
  year: 2027,
  minutes: 235,
  max: 31,
  part1Max: 19,
  part2Max: 12,
  minGeometryPoints: 2,
  calculatorAllowed: false,
  source: 'https://fipi.ru/oge/demoversii-specifikacii-kodifikatory',
  scale: [
    { mark: 2 as const, min: 0, max: 7, minGeo: 0, label: 'Не сдан (или < 2 баллов по геометрии)' },
    { mark: 3 as const, min: 8, max: 14, minGeo: 2, label: 'Удовлетворительно (8–14, геометрия ≥ 2)' },
    { mark: 4 as const, min: 15, max: 21, minGeo: 2, label: 'Хорошо (15–21, геометрия ≥ 2)' },
    { mark: 5 as const, min: 22, max: 31, minGeo: 2, label: 'Отлично (22–31, геометрия ≥ 2)' }
  ],
  tasks: [
    {
      n: 1, part: 1, block: 'Практика', isGeometry: false, title: 'Анализ практической схемы / таблицы',
      format: 'последовательность', level: 'Б', max: 1, minutes: 4,
      codifier: ['1.1', '7.1'], prereqSkills: ['fractions-decimals', 'plans-scale'],
      varieties: ['План участка/квартиры', 'Маркировка шин', 'Листы А0–А6', 'Маршруты и дороги', 'Тарифы', 'Печь для бани'],
      commonErrors: ['Перепутан порядок цифр в таблице', 'Невнимательное чтение обозначений'],
      relatedNumbers: [2, 3, 4, 5], criteria: part1Rule
    },
    {
      n: 2, part: 1, block: 'Практика', isGeometry: false, title: 'Практический расчёт базовой величины',
      format: 'число', level: 'Б', max: 1, minutes: 5,
      codifier: ['1.2', '7.2'], prereqSkills: ['decimals', 'percents', 'plans-scale'],
      varieties: ['Упаковки плитки', 'Высота боковины шины', 'Длина маршрута', 'Площадь помещения'],
      commonErrors: ['Забыто округление в большую сторону для упаковок', 'Путаница с единицами (мм/см/м)'],
      relatedNumbers: [1, 3, 4, 5], criteria: part1Rule
    },
    {
      n: 3, part: 1, block: 'Практика', isGeometry: false, title: 'Геометрический или масштабный расчёт по сюжету',
      format: 'число', level: 'Б', max: 1, minutes: 6,
      codifier: ['1.3', '5.1', '7.2'], prereqSkills: ['areas-basic', 'pythagoras', 'plans-scale'],
      varieties: ['Площадь объекта на плане', 'Диаметр колеса', 'Расстояние по теореме Пифагора', 'Объём печи'],
      commonErrors: ['Забыли умножить на площадь одной клетки', 'Перевели радиус вместо диаметра'],
      relatedNumbers: [1, 2, 4, 17, 18], criteria: part1Rule
    },
    {
      n: 4, part: 1, block: 'Практика', isGeometry: false, title: 'Процентное сравнение или изменение параметров',
      format: 'число', level: 'Б', max: 1, minutes: 7,
      codifier: ['1.4', '7.2'], prereqSkills: ['percents', 'proportions', 'pythagoras'],
      varieties: ['На сколько процентов больше/меньше', 'Разница диаметров', 'Сравнение расстояний'],
      commonErrors: ['Деление не на ту базу сравнения при подсчёте процентов', 'Округление раньше финального шага'],
      relatedNumbers: [2, 3, 5], criteria: part1Rule
    },
    {
      n: 5, part: 1, block: 'Практика', isGeometry: false, title: 'Оптимизация выбора / экономический расчёт',
      format: 'число', level: 'Б', max: 1, minutes: 9,
      codifier: ['1.5', '7.3'], prereqSkills: ['percents', 'discounts-tariffs', 'motion-work'],
      varieties: ['Сравнение двух вариантов отопления', 'Выбор тарифа/доставки', 'Пробег колеса', 'Окупаемость'],
      commonErrors: ['Забыли учесть разовую установку/доставку', 'Ошибки в арифметике больших чисел'],
      relatedNumbers: [1, 2, 3, 4, 21], criteria: part1Rule
    },
    {
      n: 6, part: 1, block: 'Алгебра', isGeometry: false, title: 'Числа и вычисления',
      format: 'число', level: 'Б', max: 1, minutes: 4,
      codifier: ['1.1', '1.2', '1.3'], prereqSkills: ['fractions-ops', 'decimals', 'negatives', 'powers-props'],
      varieties: ['Сложение/деление обыкновенных дробей', 'Десятичные дроби', 'Степени числа 10'],
      commonErrors: ['Ошибка при приведении к общему знаменателю', 'Потеря минуса', 'Неправильный порядок действий'],
      relatedNumbers: [7, 8, 12], criteria: part1Rule
    },
    {
      n: 7, part: 1, block: 'Алгебра', isGeometry: false, title: 'Числовая прямая и неравенства',
      format: 'выбор', level: 'Б', max: 1, minutes: 4,
      codifier: ['1.2', '1.4'], prereqSkills: ['number-line', 'roots', 'negatives'],
      varieties: ['Сравнение чисел по координатной прямой', 'Какому промежутку принадлежит корень', 'Оценка дроби'],
      commonErrors: ['Неверная оценка квадратного корня', 'Ошибка в знаке разности отрицательных чисел'],
      relatedNumbers: [6, 13], criteria: part1Rule
    },
    {
      n: 8, part: 1, block: 'Алгебра', isGeometry: false, title: 'Алгебраические выражения, степени и корни',
      format: 'число', level: 'Б', max: 1, minutes: 5,
      codifier: ['2.1', '2.2', '2.3'], prereqSkills: ['powers-props', 'roots', 'short-mult', 'alg-fractions'],
      varieties: ['Свойства степеней', 'Упрощение выражений с корнями', 'Сокращение алгебраических дробей и подстановка'],
      commonErrors: ['Сложение показателей вместо умножения при возведении степени в степень', 'Сокращение слагаемых'],
      relatedNumbers: [6, 20], criteria: part1Rule
    },
    {
      n: 9, part: 1, block: 'Алгебра', isGeometry: false, title: 'Уравнения',
      format: 'число', level: 'Б', max: 1, minutes: 5,
      codifier: ['3.1', '3.2'], prereqSkills: ['linear-eq', 'quadratic-eq', 'rational-eq'],
      varieties: ['Линейное уравнение', 'Полное и неполное квадратное уравнение', 'Дробно-рациональное уравнение'],
      commonErrors: ['Записали больший корень вместо меньшего', 'Потеря корня x = 0 или отрицательного корня', 'Ошибка знака в D'],
      relatedNumbers: [20, 21], criteria: part1Rule
    },
    {
      n: 10, part: 1, block: 'Вероятность', isGeometry: false, title: 'Вероятность событий',
      format: 'число', level: 'Б', max: 1, minutes: 4,
      codifier: ['6.1', '6.2'], prereqSkills: ['classical-prob', 'complementary-events', 'fractions-decimals'],
      varieties: ['Классическая формула m/n', 'Противоположное событие 1−p', 'Броски монеты/кубика', 'Дефектные изделия'],
      commonErrors: ['Нашли вероятность обратного события', 'Записали ответ в процентах вместо десятичной дроби'],
      relatedNumbers: [6], criteria: part1Rule
    },
    {
      n: 11, part: 1, block: 'Функции', isGeometry: false, title: 'Графики функций',
      format: 'последовательность', level: 'Б', max: 1, minutes: 5,
      codifier: ['4.1', '4.2', '4.3'], prereqSkills: ['linear-fn', 'parabola-fn', 'hyperbola-fn'],
      varieties: ['Соответствие 3 графиков и 3 формул', 'Знаки коэффициентов k, b или a, c'],
      commonErrors: ['Перепутаны знаки k и b у прямой', 'Перепутано направление ветвей или смещение вершины параболы'],
      relatedNumbers: [22], criteria: part1Rule
    },
    {
      n: 12, part: 1, block: 'Практика', isGeometry: false, title: 'Расчёты по формулам',
      format: 'число', level: 'Б', max: 1, minutes: 5,
      codifier: ['2.1', '3.1', '7.2'], prereqSkills: ['algebra-transform', 'linear-eq', 'proportions'],
      varieties: ['Выражение величины из физической/прикладной формулы', 'Перевод температур', 'Закон Кулона/Ома/энергия'],
      commonErrors: ['Неправильно выражена неизвестная переменная', 'Забыт квадрат скорости или тока'],
      relatedNumbers: [8, 9], criteria: part1Rule
    },
    {
      n: 13, part: 1, block: 'Алгебра', isGeometry: false, title: 'Неравенства и их системы',
      format: 'выбор', level: 'Б', max: 1, minutes: 5,
      codifier: ['3.3', '3.4'], prereqSkills: ['linear-ineq', 'quadratic-ineq', 'interval-method'],
      varieties: ['Линейное неравенство', 'Система линейных неравенств', 'Квадратное неравенство методом интервалов'],
      commonErrors: ['Не развернули знак неравенства при делении на отрицательное число', 'Перепутали выколотые и закрашенные точки'],
      relatedNumbers: [7, 9, 20], criteria: part1Rule
    },
    {
      n: 14, part: 1, block: 'Алгебра', isGeometry: false, title: 'Арифметическая и геометрическая прогрессии',
      format: 'число', level: 'Б', max: 1, minutes: 6,
      codifier: ['4.4', '4.5'], prereqSkills: ['arith-prog', 'geom-prog'],
      varieties: ['Амфитеатр / ряды', 'Распад / охлаждение', 'Прирост температуры / расстояния'],
      commonErrors: ['Путаница между n и n−1 в формуле n-го члена', 'Нашли n-й член вместо суммы S_n'],
      relatedNumbers: [6, 12], criteria: part1Rule
    },
    {
      n: 15, part: 1, block: 'Геометрия', isGeometry: true, title: 'Треугольники',
      format: 'число', level: 'Б', max: 1, minutes: 6,
      codifier: ['5.1', '5.2', '5.3'], prereqSkills: ['angles-lines', 'triangles-basic', 'pythagoras', 'trig-right'],
      varieties: ['Сумма углов и внешний угол', 'Теорема Пифагора', 'sin/cos/tg в прямоугольном треугольнике', 'Средняя линия', 'Подобие'],
      commonErrors: ['Перепутаны sin и cos (противолежащий/прилежащий катет)', 'Применили Пифагора к непрямоугольному треугольнику'],
      relatedNumbers: [17, 18, 23, 24], criteria: part1Rule
    },
    {
      n: 16, part: 1, block: 'Геометрия', isGeometry: true, title: 'Окружность, круг и их элементы',
      format: 'число', level: 'Б', max: 1, minutes: 6,
      codifier: ['5.4'], prereqSkills: ['circles-angles', 'tangents-chords', 'inscribed-circumscribed'],
      varieties: ['Вписанный и центральный угол', 'Касательная и радиус', 'Вписанный четырёхугольник', 'Описанная окружность'],
      commonErrors: ['Забыли коэффициент 2 между центральным и вписанным углом', 'Не заметили угол 90° между радиусом и касательной'],
      relatedNumbers: [15, 23, 24, 25], criteria: part1Rule
    },
    {
      n: 17, part: 1, block: 'Геометрия', isGeometry: true, title: 'Четырёхугольники и площади',
      format: 'число', level: 'Б', max: 1, minutes: 6,
      codifier: ['5.2', '5.5'], prereqSkills: ['quadrilaterals', 'areas-basic', 'trapezoid'],
      varieties: ['Площадь трапеции, ромба, параллелограмма', 'Углы параллелограмма и трапеции', 'Диагонали ромба'],
      commonErrors: ['Забыли деление на 2 в площади треугольника/трапеции/ромба', 'Перепутали сторону и высоту'],
      relatedNumbers: [15, 18, 23], criteria: part1Rule
    },
    {
      n: 18, part: 1, block: 'Геометрия', isGeometry: true, title: 'Фигуры на квадратной решётке',
      format: 'число', level: 'Б', max: 1, minutes: 4,
      codifier: ['5.5', '5.6'], prereqSkills: ['areas-basic', 'pythagoras', 'trig-right', 'coord-geometry'],
      varieties: ['Площадь многоугольника на клетках', 'Тангенс угла', 'Длина средней линии / диагонали / расстояния'],
      commonErrors: ['Неверно посчитаны клетки', 'Посчитали котангенс вместо тангенса'],
      relatedNumbers: [15, 17], criteria: part1Rule
    },
    {
      n: 19, part: 1, block: 'Геометрия', isGeometry: true, title: 'Анализ геометрических высказываний',
      format: 'последовательность', level: 'Б', max: 1, minutes: 5,
      codifier: ['5.1', '5.2', '5.4'], prereqSkills: ['angles-lines', 'triangles-basic', 'quadrilaterals', 'circles-angles'],
      varieties: ['Выбор одного или нескольких верных утверждений', 'Проверка контрпримерами'],
      commonErrors: ['Спутали «существует» и «для любого»', 'Выбрали неверное утверждение вместо верного'],
      relatedNumbers: [15, 16, 17, 24], criteria: part1Rule
    },
    {
      n: 20, part: 2, block: 'Алгебра', isGeometry: false, title: 'Уравнения, неравенства, выражения и системы (ч. 2)',
      format: 'развёрнутый', level: 'П', max: 2, minutes: 18,
      codifier: ['2.2', '3.2', '3.4'], prereqSkills: ['factoring', 'rational-eq', 'systems-eq', 'quadratic-ineq'],
      varieties: ['Уравнение 3–4 степени разложением/заменой', 'Дробно-рациональное уравнение с ОДЗ', 'Система 2-й степени', 'Сложное неравенство'],
      commonErrors: ['Потеря корня при делении на выражение с x', 'Отсутствие проверки ОДЗ', 'Ошибки знака при замене переменной'],
      relatedNumbers: [8, 9, 13], criteria: part2Rule
    },
    {
      n: 21, part: 2, block: 'Алгебра', isGeometry: false, title: 'Текстовая задача (движение, работа, смеси)',
      format: 'развёрнутый', level: 'П', max: 2, minutes: 20,
      codifier: ['3.2', '7.3'], prereqSkills: ['motion-work', 'mixtures-percents', 'rational-eq'],
      varieties: ['Движение по реке и навстречу', 'Совместная работа труб/мастеров', 'Сплавы, смеси, сушка фруктов'],
      commonErrors: ['Не переведены минуты в часы', 'Нашли скорость не того объекта', 'Нет обоснования отбора положительного корня'],
      relatedNumbers: [5, 9, 20], criteria: part2Rule
    },
    {
      n: 22, part: 2, block: 'Функции', isGeometry: false, title: 'Построение графика функции и исследование параметра',
      format: 'развёрнутый', level: 'В', max: 2, minutes: 25,
      codifier: ['4.2', '4.3'], prereqSkills: ['piecewise-abs', 'parabola-fn', 'hyperbola-fn', 'alg-fractions'],
      varieties: ['Кусочная функция', 'Дробь с сокращением и выколотой точкой', 'Функция с модулем', 'Количество общих точек с y = m или y = kx'],
      commonErrors: ['Забыта выколотая точка ОДЗ', 'Не подписаны оси и ключевые точки', 'Упущен случай касания прямой y = kx'],
      relatedNumbers: [11, 20], criteria: part2Rule
    },
    {
      n: 23, part: 2, block: 'Геометрия', isGeometry: true, title: 'Геометрическая задача на вычисление',
      format: 'развёрнутый', level: 'П', max: 2, minutes: 20,
      codifier: ['5.2', '5.3', '5.4'], prereqSkills: ['similarity', 'pythagoras', 'trapezoid', 'circles-angles'],
      varieties: ['Подобие в трапеции и треугольнике', 'Биссектриса и параллелограмм', 'Окружность и хорды/касательные'],
      commonErrors: ['Ответ без доказательства подобия', 'Необоснованное утверждение о равенстве углов'],
      relatedNumbers: [15, 16, 17, 24], criteria: part2Rule
    },
    {
      n: 24, part: 2, block: 'Геометрия', isGeometry: true, title: 'Геометрическая задача на доказательство',
      format: 'развёрнутый', level: 'П', max: 2, minutes: 20,
      codifier: ['5.1', '5.2', '5.3', '5.4'], prereqSkills: ['geometry-proofs', 'similarity', 'triangles-basic', 'circles-angles'],
      varieties: ['Доказательство равенства отрезков/углов', 'Доказательство подобия', 'Принадлежность 4 точек окружности', 'Равенство площадей'],
      commonErrors: ['Использование доказываемого утверждения в качестве аргумента', 'Пропуск ссылки на признак равенства/подобия'],
      relatedNumbers: [19, 23, 25], criteria: part2Rule
    },
    {
      n: 25, part: 2, block: 'Геометрия', isGeometry: true, title: 'Геометрическая задача повышенной сложности',
      format: 'развёрнутый', level: 'В', max: 2, minutes: 25,
      codifier: ['5.2', '5.3', '5.4', '5.5'], prereqSkills: ['similarity', 'inscribed-circumscribed', 'areas-basic', 'geometry-proofs'],
      varieties: ['Комбинированная задача на окружности и треугольники', 'Дополнительное построение и площади', 'Касающиеся окружности'],
      commonErrors: ['Рассмотрен только один случай взаимного расположения', 'Нет обоснования дополнительного построения'],
      relatedNumbers: [23, 24], criteria: part2Rule
    }
  ] as MathExamTaskSpec[],
  referenceSheet: [
    {
      section: 'Алгебра',
      items: [
        'Корни квадратного уравнения ax² + bx + c = 0: D = b² − 4ac, x₁,₂ = (−b ± √D) / (2a)',
        'Разложение квадратного трёхчлена: ax² + bx + c = a(x − x₁)(x − x₂)',
        'Арифметическая прогрессия: aₙ = a₁ + d(n − 1); Sₙ = ((a₁ + aₙ) / 2) · n',
        'Геометрическая прогрессия: bₙ = b₁ · qⁿ⁻¹; Sₙ = b₁(qⁿ − 1) / (q − 1) при q ≠ 1',
        'Формулы сокращённого умножения: (a ± b)² = a² ± 2ab + b²; a² − b² = (a − b)(a + b)'
      ]
    },
    {
      section: 'Таблица квадратов (10²–30²)',
      items: [
        '11²=121, 12²=144, 13²=169, 14²=196, 15²=225, 16²=256, 17²=289, 18²=324, 19²=361',
        '21²=441, 22²=484, 23²=529, 24²=576, 25²=625, 26²=676, 27²=729, 28²=784, 29²=841'
      ]
    },
    {
      section: 'Геометрия',
      items: [
        'Площадь треугольника: S = ½ah = ½ab·sin γ',
        'Площадь параллелограмма: S = ah = ab·sin α; ромба: S = ½d₁d₂',
        'Площадь трапеции: S = ((a + b) / 2) · h',
        'Длина окружности: C = 2πR; площадь круга: S = πR²',
        'Теорема Пифагора: a² + b² = c²; средняя линия треугольника = ½a; трапеции = (a + b) / 2',
        'Теорема синусов: a/sin A = b/sin B = c/sin C = 2R',
        'Теорема косинусов: c² = a² + b² − 2ab·cos C',
        'sin 30° = ½, sin 45° = √2/2, sin 60° = √3/2 | cos 30° = √3/2, cos 45° = √2/2, cos 60° = ½ | tg 30° = √3/3, tg 45° = 1, tg 60° = √3'
      ]
    }
  ]
}

export function mathMarkFromScores(total: number, geoScore: number): 2 | 3 | 4 | 5 {
  if (geoScore < mathExamSpec.minGeometryPoints || total < 8) return 2
  if (total <= 14) return 3
  if (total <= 21) return 4
  return 5
}

export function isGeometryTaskNumber(n: number): boolean {
  return (n >= 15 && n <= 19) || (n >= 23 && n <= 25)
}
