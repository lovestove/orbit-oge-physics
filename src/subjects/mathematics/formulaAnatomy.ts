import type { FormulaChipItem } from '../../core/MathText'

/**
 * Человекопонятная расшифровка символов для всех 53 тем математики:
 * чтобы новичок с нуля видел, «кто за что отвечает» в каждой формуле.
 */
export const MATH_FORMULA_ANATOMY: Record<string, FormulaChipItem[]> = {
  // ── Арифметика (11) ────────────────────────────────────────────────────────
  negatives: [
    { tex: 'a', label: 'точка старта на прямой', color: 'blue' },
    { tex: '-b', label: 'шагаем влево на b', color: 'coral' },
    { tex: '(-1)\\cdot(-1)', label: 'два разворота = вперёд', color: 'green' }
  ],
  'order-ops': [
    { tex: '()', label: 'сначала всё в скобках', color: 'purple' },
    { tex: 'a^n,\\sqrt{a}', label: 'потом степени и корни', color: 'blue' },
    { tex: '\\times,\\div', label: 'затем умножение и деление', color: 'amber' },
    { tex: '+,-', label: 'в самом конце сложение', color: 'green' }
  ],
  divisibility: [
    { tex: '\\operatorname{НОД}', label: 'наибольший общий делитель', color: 'blue' },
    { tex: '\\operatorname{НОК}', label: 'наименьшее общее кратное', color: 'green' },
    { tex: 'a,b', label: 'два натуральных числа', color: 'amber' }
  ],
  'fractions-ops': [
    { tex: 'a,c', label: 'сколько долей взяли (верх)', color: 'blue' },
    { tex: 'b,d', label: 'на сколько частей разрезали (низ)', color: 'amber' },
    { tex: 'bd', label: 'общий размер кусочков', color: 'green' }
  ],
  decimals: [
    { tex: '\\tfrac{1}{2}', label: 'половина = 0,5', color: 'blue' },
    { tex: '\\tfrac{1}{4}', label: 'четверть = 0,25', color: 'green' },
    { tex: '\\tfrac{1}{8}', label: 'восьмушка = 0,125', color: 'purple' }
  ],
  percents: [
    { tex: 'p\\%', label: 'сколько сотых частей', color: 'blue' },
    { tex: 'A', label: 'исходное число (это 100%)', color: 'amber' },
    { tex: '1\\pm\\tfrac{p}{100}', label: 'множитель роста/скидки', color: 'green' }
  ],
  proportions: [
    { tex: 'a,d', label: 'крайние члены (крест-накрест)', color: 'blue' },
    { tex: 'b,c', label: 'средние члены (крест-накрест)', color: 'green' }
  ],
  'abs-value': [
    { tex: '|x|', label: 'расстояние от числа до нуля (всегда ≥ 0)', color: 'blue' },
    { tex: '-x', label: 'переворачивает минус в плюс', color: 'amber' }
  ],
  'powers-props': [
    { tex: 'a', label: 'основание (что умножаем)', color: 'blue' },
    { tex: 'm,n', label: 'сколько раз умножаем', color: 'green' },
    { tex: 'a^{-n}', label: 'переворот в знаменатель', color: 'coral' }
  ],
  roots: [
    { tex: '\\sqrt{a}', label: 'число, квадрат которого равен a', color: 'blue' },
    { tex: 'a,b\\ge 0', label: 'под корнем нет минусов', color: 'amber' },
    { tex: '|a|', label: 'результат всегда не отрицателен', color: 'green' }
  ],
  'number-line': [
    { tex: 'n', label: 'число под корнем', color: 'blue' },
    { tex: 'k,k+1', label: 'соседние целые «границы»', color: 'green' }
  ],

  // ── Алгебра (13) ───────────────────────────────────────────────────────────
  'alg-expressions': [
    { tex: 'a,b', label: 'числа перед буквой (коэффициенты)', color: 'blue' },
    { tex: 'x', label: 'одинаковая «вещь» (буквенная часть)', color: 'green' }
  ],
  'brackets-factoring': [
    { tex: 'a', label: 'общий множитель для всех в скобках', color: 'blue' },
    { tex: 'b,c', label: 'каждое слагаемое внутри', color: 'amber' },
    { tex: '-(b-c)', label: 'минус меняет все знаки внутри', color: 'coral' }
  ],
  'short-mult': [
    { tex: 'a^2,b^2', label: 'два квадрата по углам', color: 'blue' },
    { tex: '2ab', label: 'два одинаковых прямоугольника', color: 'green' },
    { tex: '(a-b)(a+b)', label: 'переложенный прямоугольник', color: 'purple' }
  ],
  'alg-fractions': [
    { tex: 'C', label: 'общий множитель (сокращается)', color: 'green' },
    { tex: 'B\\neq 0', label: 'на ноль делить нельзя', color: 'coral' }
  ],
  'algebra-transform': [
    { tex: 'I', label: 'искомая величина слева', color: 'blue' },
    { tex: 'U', label: 'числитель (делимое)', color: 'green' },
    { tex: 'R', label: 'знаменатель (делитель)', color: 'amber' }
  ],
  'linear-eq': [
    { tex: 'x', label: 'неизвестное, которое ищем', color: 'blue' },
    { tex: 'a', label: 'число при x (на него делим)', color: 'purple' },
    { tex: 'b', label: 'свободное число (переносим со знаком −)', color: 'amber' }
  ],
  'quadratic-eq': [
    { tex: 'a,b,c', label: 'числа перед x², x и без x', color: 'blue' },
    { tex: 'D', label: '«датчик» количества корней', color: 'amber' },
    { tex: 'x_{1,2}', label: 'корни (пересечения с осью Ox)', color: 'green' }
  ],
  'rational-eq': [
    { tex: 'P(x)', label: 'числитель (приравниваем к 0)', color: 'blue' },
    { tex: 'Q(x)\\neq 0', label: 'знаменатель (запрещённые точки)', color: 'coral' }
  ],
  'systems-eq': [
    { tex: 'a_1,b_1,c_1', label: 'первая прямая / условие', color: 'blue' },
    { tex: 'a_2,b_2,c_2', label: 'вторая прямая / условие', color: 'green' },
    { tex: '(x;y)', label: 'общая точка, верная для обоих сразу', color: 'purple' }
  ],
  'linear-ineq': [
    { tex: '-k', label: 'отрицательный множитель', color: 'coral' },
    { tex: '>', label: 'разворачивается в < при делении на минус', color: 'amber' }
  ],
  'quadratic-ineq': [
    { tex: 'x_1,x_2', label: 'точки, где произведение равно 0', color: 'blue' },
    { tex: '(x_1;x_2)', label: 'промежуток, где знак минус (< 0)', color: 'green' }
  ],
  'arith-prog': [
    { tex: 'a_1', label: 'первый элемент ряда', color: 'blue' },
    { tex: 'd', label: 'постоянная прибавка на каждом шаге', color: 'amber' },
    { tex: 'n', label: 'номер шага / сколько всего чисел', color: 'purple' },
    { tex: 'S_n', label: 'сумма первых n чисел', color: 'green' }
  ],
  'geom-prog': [
    { tex: 'b_1', label: 'стартовое число', color: 'blue' },
    { tex: 'q', label: 'множитель роста на каждом шаге', color: 'amber' },
    { tex: 'n-1', label: 'сколько раз успели умножить на q', color: 'purple' }
  ],

  // ── Функции и графики (7) ──────────────────────────────────────────────────
  'coord-plane': [
    { tex: 'x', label: 'вход (горизонтальная ось)', color: 'blue' },
    { tex: 'y=f(x)', label: 'выход (высота точки)', color: 'green' },
    { tex: 'D(f)', label: 'где график вообще существует', color: 'amber' }
  ],
  'linear-fn': [
    { tex: 'k', label: 'крутизна / наклон прямой', color: 'blue' },
    { tex: 'b', label: 'высота старта на оси Oy', color: 'green' }
  ],
  'hyperbola-fn': [
    { tex: 'k', label: 'выбор четвертей и «отлёта» от осей', color: 'blue' },
    { tex: 'x\\neq 0', label: 'прямая x = 0 запрещена (разрыв)', color: 'coral' }
  ],
  'parabola-fn': [
    { tex: 'a', label: 'ветви вверх (+) или вниз (−) и ширина', color: 'blue' },
    { tex: 'x_0', label: 'середина / вершина параболы', color: 'amber' },
    { tex: 'c', label: 'где график пересекает ось Oy', color: 'green' }
  ],
  'sqrt-abs-fn': [
    { tex: '\\sqrt{x}', label: 'половина дуги только при x ≥ 0', color: 'blue' },
    { tex: '|x|', label: 'симметричная «галочка» с углом в нуле', color: 'purple' }
  ],
  'piecewise-abs': [
    { tex: 'a', label: 'сдвиг влево/вправо (противоположно знаку!)', color: 'blue' },
    { tex: 'b', label: 'сдвиг вверх/вниз', color: 'green' },
    { tex: 'y=m', label: 'горизонтальная линейка-сканер', color: 'amber' }
  ],
  'graphical-solving': [
    { tex: 'f(x),g(x)', label: 'два отдельных графика', color: 'blue' },
    { tex: 'x', label: 'координата точки их встречи', color: 'green' }
  ],

  // ── Геометрия (13) ─────────────────────────────────────────────────────────
  'angles-lines': [
    { tex: '\\alpha+\\beta=180^\\circ', label: 'вместе образуют прямую линию', color: 'blue' },
    { tex: '\\alpha=\\beta', label: 'вертикальные или накрест лежащие', color: 'green' }
  ],
  'triangles-basic': [
    { tex: '\\angle A,\\angle B,\\angle C', label: 'в сумме всегда 180°', color: 'blue' },
    { tex: 'a+b>c', label: 'короткий путь — всегда по прямой', color: 'amber' }
  ],
  'medians-midlines': [
    { tex: 'MN', label: 'соединяет середины двух сторон', color: 'green' },
    { tex: 'AO:OM=2:1', label: 'от вершины в 2 раза длиннее', color: 'blue' }
  ],
  pythagoras: [
    { tex: 'a,b', label: 'катеты (рядом с углом 90°)', color: 'blue' },
    { tex: 'c', label: 'гипотенуза (напротив 90°, самая длинная)', color: 'green' }
  ],
  similarity: [
    { tex: 'k', label: 'во сколько раз увеличили длины', color: 'blue' },
    { tex: 'k^2', label: 'во сколько раз выросла площадь', color: 'green' }
  ],
  'trig-right': [
    { tex: 'a', label: 'катет НАПРОТИВ угла α', color: 'blue' },
    { tex: 'b', label: 'катет РЯДОМ с углом α', color: 'amber' },
    { tex: 'c', label: 'гипотенуза', color: 'green' }
  ],
  'areas-basic': [
    { tex: 'a,b', label: 'основания фигур', color: 'blue' },
    { tex: 'h', label: 'высота строго под 90°', color: 'amber' },
    { tex: 'd_1,d_2', label: 'диагонали ромба', color: 'purple' }
  ],
  quadrilaterals: [
    { tex: '\\angle A+\\angle B=180^\\circ', label: 'соседние углы параллелограмма', color: 'blue' },
    { tex: 'a\\sqrt{2}', label: 'диагональ квадрата со стороной a', color: 'green' }
  ],
  trapezoid: [
    { tex: 'a,b', label: 'верхнее и нижнее основания', color: 'blue' },
    { tex: 'm', label: 'средняя линия (среднее a и b)', color: 'green' },
    { tex: 'h', label: 'расстояние между основаниями', color: 'amber' }
  ],
  'circles-angles': [
    { tex: '\\angle_{\\text{впис}}', label: 'вершина на ободе окружности', color: 'blue' },
    { tex: '\\angle_{\\text{центр}}', label: 'вершина в центре (вдвое больше!)', color: 'purple' },
    { tex: 'AE\\cdot EB', label: 'произведение частей одной хорды', color: 'green' }
  ],
  'tangents-chords': [
    { tex: 'OA\\perp l', label: 'радиус всегда под 90° к касательной', color: 'blue' },
    { tex: 'AB=AC', label: 'отрезки касательных из одной точки равны', color: 'green' }
  ],
  'coord-geometry': [
    { tex: 'x_2-x_1', label: 'шаг по горизонтали (катет 1)', color: 'blue' },
    { tex: 'y_2-y_1', label: 'шаг по вертикали (катет 2)', color: 'amber' },
    { tex: 'M', label: 'середина = среднее координат', color: 'green' }
  ],
  'geometry-proofs': [
    { tex: '\\text{Дано}', label: 'кирпичики условия', color: 'blue' },
    { tex: '\\text{Теоремы}', label: 'правила-связки', color: 'purple' },
    { tex: '\\text{Ч.т.д.}', label: 'что и требовалось доказать', color: 'green' }
  ],

  // ── Вероятность и статистика (4) ───────────────────────────────────────────
  'classical-prob': [
    { tex: 'm', label: 'подходящие исходы (что нужно)', color: 'green' },
    { tex: 'n', label: 'всего равновозможных исходов', color: 'blue' }
  ],
  'complementary-events': [
    { tex: 'P(\\overline{A})', label: 'шанс, что событие НЕ случится', color: 'coral' },
    { tex: '\\nu=k/N', label: 'реальная частота в опытах', color: 'blue' }
  ],
  'stats-measures': [
    { tex: '\\bar{x}', label: 'среднее арифметическое', color: 'blue' },
    { tex: 'R', label: 'размах (максимум минус минимум)', color: 'amber' }
  ],
  'tables-charts': [
    { tex: '\\text{Новое}-\\text{Старое}', label: 'на сколько изменилось', color: 'blue' },
    { tex: '\\text{Старое}', label: 'база сравнения (всегда внизу!)', color: 'amber' }
  ],

  // ── Практическая математика (5) ────────────────────────────────────────────
  'plans-scale': [
    { tex: 'N', label: 'сколько клеток занято', color: 'blue' },
    { tex: 'a^2', label: 'реальная площадь одной клетки', color: 'amber' },
    { tex: '\\lceil\\cdot\\rceil', label: 'округляем число пачек ВВЕРХ', color: 'green' }
  ],
  'discounts-tariffs': [
    { tex: '\\Delta C', label: 'переплата за покупку / установку', color: 'amber' },
    { tex: '\\Delta R', label: 'экономия за один месяц', color: 'green' }
  ],
  'tires-sheets': [
    { tex: 'B,H', label: 'ширина (мм) и профиль (%)', color: 'blue' },
    { tex: '25{,}4\\,d', label: 'диаметр диска из дюймов в мм', color: 'amber' },
    { tex: '10\\,000/2^n', label: 'лист A0 = 1 м², каждый рез делит пополам', color: 'green' }
  ],
  'motion-work': [
    { tex: 'S=vt', label: 'путь = скорость × время', color: 'blue' },
    { tex: 'v_{\\text{ср}}', label: 'весь путь ÷ всё время (не среднее скоростей!)', color: 'amber' }
  ],
  'mixtures-percents': [
    { tex: 'M_1,M_2', label: 'массы двух растворов', color: 'blue' },
    { tex: 'c_1,c_2', label: 'доли вещества в каждом', color: 'green' }
  ]
}

export function getFormulaAnatomy(topicId: string): FormulaChipItem[] {
  return MATH_FORMULA_ANATOMY[topicId] || []
}
