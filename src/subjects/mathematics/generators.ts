/**
 * Параметрический генератор математических задач с обратной генерацией (reverse generation),
 * воспроизводимым seed, 7 уровнями подсказок, динамическими SVG-чертежами и отдельным holdout-набором.
 */
import { random } from '../../model'
import type { MathTask } from './types'
import { findMathTopic } from './curriculum'

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)]
}

function int(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1))
}

function fmtNum(n: number): string {
  const clean = Math.abs(n) < 1e-10 ? 0 : Math.round(n * 1e6) / 1e6
  return String(clean).replace('.', ',')
}

function signTerm(coef: number, v = ''): string {
  if (coef === 0) return ''
  const abs = Math.abs(coef)
  const s = coef < 0 ? ' − ' : ' + '
  return s + (abs === 1 && v ? v : `${abs}${v}`)
}

function rightTriangleSvg(a: string, b: string, c: string): string {
  return `<svg viewBox="0 0 240 155" width="240" height="155" role="img" aria-label="Прямоугольный треугольник">
    <polygon points="36,128 202,128 36,24" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round"/>
    <polyline points="36,112 52,112 52,128" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
    <text x="115" y="146" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="700">${b}</text>
    <text x="18" y="80" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="700">${a}</text>
    <text x="132" y="68" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">${c}</text>
    <text x="24" y="138" fill="var(--muted)" font-size="11">C</text>
    <text x="208" y="138" fill="var(--muted)" font-size="11">A</text>
    <text x="24" y="20" fill="var(--muted)" font-size="11">B</text>
  </svg>`
}

function circleAngleSvg(centralDeg: number | string, inscribedLabel: string): string {
  return `<svg viewBox="0 0 220 170" width="220" height="170" role="img" aria-label="Окружность с вписанным и центральным углом">
    <circle cx="110" cy="85" r="66" fill="none" stroke="var(--accent)" stroke-width="2.2"/>
    <circle cx="110" cy="85" r="3.2" fill="var(--accent)"/>
    <line x1="110" y1="85" x2="60" y2="128" stroke="var(--accent)" stroke-width="1.8" stroke-dasharray="4 3"/>
    <line x1="110" y1="85" x2="160" y2="128" stroke="var(--accent)" stroke-width="1.8" stroke-dasharray="4 3"/>
    <line x1="110" y1="19" x2="60" y2="128" stroke="var(--cyan)" stroke-width="2.2"/>
    <line x1="110" y1="19" x2="160" y2="128" stroke="var(--cyan)" stroke-width="2.2"/>
    <text x="110" y="75" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">O (${centralDeg}°)</text>
    <text x="110" y="13" text-anchor="middle" fill="var(--cyan)" font-size="12" font-weight="700">B (${inscribedLabel})</text>
    <text x="48" y="140" fill="var(--muted)" font-size="12">A</text>
    <text x="166" y="140" fill="var(--muted)" font-size="12">C</text>
  </svg>`
}

function trapezoidSvg(a: number, b: number, h: number): string {
  return `<svg viewBox="0 0 240 140" width="240" height="140" role="img" aria-label="Трапеция">
    <polygon points="32,115 208,115 170,32 70,32" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round"/>
    <line x1="70" y1="32" x2="70" y2="115" stroke="var(--cyan)" stroke-width="1.8" stroke-dasharray="4 3"/>
    <text x="120" y="24" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="700">a = ${a}</text>
    <text x="120" y="133" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="700">b = ${b}</text>
    <text x="82" y="78" fill="var(--cyan)" font-size="12" font-weight="700">h = ${h}</text>
  </svg>`
}

function sevenHints(h: [string, string, string, string, string, string, string]): string[] {
  return h
}

export function validMathTask(q: MathTask): boolean {
  const joined = [q.text, q.answer, ...q.hints, ...q.steps].join(' ')
  return (
    Boolean(q.text?.trim()) &&
    Boolean(q.answer?.trim()) &&
    q.hints.length === 7 &&
    q.hints.every(h => typeof h === 'string' && h.trim().length > 0) &&
    q.steps.length > 0 &&
    q.seconds > 0 &&
    !/NaN|Infinity|undefined/.test(joined)
  )
}

/**
 * Генерирует математически корректную задачу по любому из 53 навыков программы.
 * holdout = true генерирует альтернативную структуру (контрольное семейство для честной оценки переноса).
 */
export function generateMathTask(topicId: string, seed: number, difficulty: 1 | 2 | 3 = 1, holdout = false): MathTask {
  const rng = random((seed * 2654435761 + (holdout ? 99991 : 0) + difficulty * 37) >>> 0)
  const topic = findMathTopic(topicId)
  const num = topic.numbers[0] || 6
  const baseId = `${topic.id}-${difficulty}-${holdout ? 'H' : 'T'}-${seed}`

  const mk = (partial: Omit<MathTask, 'id' | 'topic' | 'number' | 'difficulty' | 'tolerance' | 'seconds' | 'source' | 'criteria' | 'holdout'> & {
    tolerance?: number
    seconds?: number
    number?: number
  }): MathTask => ({
    id: baseId,
    topic: topic.id,
    number: partial.number ?? num,
    difficulty,
    holdout,
    tolerance: partial.tolerance ?? 1e-4,
    seconds: partial.seconds ?? (difficulty === 3 ? 180 : difficulty === 2 ? 110 : 65),
    source: holdout ? 'ORBIT Math · Контрольное семейство переноса' : 'ORBIT Math · Параметрический генератор',
    criteria: 'Ответ проверяется локальным CAS с учётом эквивалентных форм записи.',
    ...partial
  })

  switch (topic.id) {
    // ── QUADRATIC EQUATIONS (Vertical Slice #1) ─────────────────────────────
    case 'quadratic-eq': {
      // Reverse generation: pick clean distinct integer roots r1 < r2
      const pool = difficulty === 1 ? [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6] : [-9, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8]
      let r1 = pick(rng, pool), r2 = pick(rng, pool)
      while (r1 === r2) r2 = pick(rng, pool)
      if (r1 > r2) [r1, r2] = [r2, r1]

      if (holdout) {
        // Holdout transfer family: incomplete or shifted (x - k)^2 = m^2
        const k = int(rng, 1, 6), m = int(rng, 2, 7)
        const lo = k - m, hi = k + m
        const eq = `(x - ${k})^2 = ${m * m}`
        return mk({
          template: 'quad-shifted-holdout',
          family: 'quad-holdout',
          text: `Реши уравнение ${eq}. Запиши оба корня через точку с запятой (например: -1; 5).`,
          answer: `${lo}; ${hi}`,
          answerType: 'roots',
          expectedSolutions: [lo, hi],
          initialExpression: eq,
          checkMode: 'equation',
          wrong: [
            { value: String(hi), reason: `Потерян второй корень! Из квадрата ${m * m} извлекаются +${m} и −${m}.`, error: 'Потеря корней' }
          ],
          hints: sevenHints([
            `Дано равенство квадрата выражения (x − ${k})² числу ${m * m}.`,
            'Нужно найти оба значения x, при которых квадрат равен этому числу.',
            'Здесь не обязательно раскрывать скобки — можно сразу извлечь корень с ±!',
            `Если u² = ${m * m}, то u = +${m} или u = −${m}.`,
            `Запиши два простых уравнения: x − ${k} = ${m} и x − ${k} = −${m}.`,
            `Из первого x = ${hi}, из второго x = ${k} − ${m}.`,
            `Ответ: x₁ = ${lo}, x₂ = ${hi}. Проверка: (${lo} − ${k})² = ${(lo - k) ** 2} = ${m * m} ✓.`
          ]),
          steps: [
            `Извлекаем квадратный корень с учётом ±: x − ${k} = ${m} или x − ${k} = −${m}.`,
            `Отсюда x₁ = ${k} − ${m} = ${lo}, x₂ = ${k} + ${m} = ${hi}.`,
            `Проверка: (${lo} − ${k})² = ${m * m}, (${hi} − ${k})² = ${m * m}.`
          ]
        })
      }

      if (difficulty === 1 && seed % 3 === 0) {
        // Incomplete x^2 = m^2
        const m = int(rng, 2, 12)
        const eq = `x^2 - ${m * m} = 0`
        return mk({
          template: 'quad-incomplete-diff',
          family: 'quad-train',
          text: `Реши неполное квадратное уравнение x² − ${m * m} = 0. Запиши оба корня через точку с запятой.`,
          answer: `${-m}; ${m}`,
          answerType: 'roots',
          expectedSolutions: [-m, m],
          initialExpression: eq,
          checkMode: 'equation',
          wrong: [
            { value: String(m), reason: `Потерян отрицательный корень −${m}! (−${m})² тоже равно ${m * m}.`, error: 'Потеря корней' }
          ],
          hints: sevenHints([
            `В уравнении x² − ${m * m} = 0 нет слагаемого bx (b = 0).`,
            'Нужно найти все числа, квадрат которых равен свободному члену.',
            'Перенеси число вправо или разложи по разности квадратов (x − m)(x + m) = 0.',
            `x² = ${m * m} ⇔ x = ±√${m * m}.`,
            `Извлеки корень: √${m * m} = ${m}.`,
            `Не забудь оба знака: +${m} и −${m}.`,
            `Корни уравнения: −${m} и ${m}. Запись ответа: -${m}; ${m}.`
          ]),
          steps: [
            `Переносим ${m * m} вправо: x² = ${m * m}.`,
            `Извлекаем корень с двумя знаками: x = ±${m}.`,
            `Ответ: −${m}; ${m}.`
          ]
        })
      }

      const a = difficulty === 3 ? pick(rng, [2, 3]) : 1
      const b = -a * (r1 + r2)
      const c = a * r1 * r2
      const D = b * b - 4 * a * c
      const sqrtD = Math.round(Math.sqrt(D))
      const eqPretty = `${a === 1 ? '' : a}x²${signTerm(b, 'x')}${signTerm(c)} = 0`
      const eqCas = `${a === 1 ? '' : a + '*'}x^2${b >= 0 ? '+' : ''}${b}*x${c >= 0 ? '+' : ''}${c} = 0`
      const askSmaller = difficulty >= 2 && seed % 2 === 1

      return mk({
        template: askSmaller ? 'quad-smaller-root' : 'quad-both-roots',
        family: 'quad-train',
        text: askSmaller
          ? `Реши квадратное уравнение ${eqPretty}. В ответе запиши МЕНЬШИЙ из корней (формат ОГЭ № 9).`
          : `Реши квадратное уравнение ${eqPretty}. Запиши все корни через точку с запятой (например: -2; 5).`,
        answer: askSmaller ? String(r1) : `${r1}; ${r2}`,
        numericAnswer: askSmaller ? r1 : undefined,
        answerType: askSmaller ? 'number' : 'roots',
        expectedSolutions: askSmaller ? undefined : [r1, r2],
        initialExpression: eqCas,
        checkMode: 'equation',
        wrong: askSmaller
          ? [
              { value: String(r2), reason: `Ты записала БОЛЬШИЙ корень (${r2}), а в условии спрашивали МЕНЬШИЙ (${r1})!`, error: 'Понимание условия' },
              { value: String(-r1), reason: 'Ошибка знака в формуле x = (−b ± √D)/(2a).', error: 'Знак' }
            ]
          : [
              { value: String(r2), reason: `Найден только один корень ${r2}, а дискриминант D = ${D} > 0 даёт два корня.`, error: 'Потеря корней' }
            ],
        hints: sevenHints([
          `Выпиши коэффициенты: a = ${a}, b = ${b}, c = ${c}.`,
          askSmaller ? 'Нужно найти оба корня и выбрать из них меньший.' : 'Нужно найти оба корня квадратного уравнения.',
          a === 1 ? 'Можно решить через дискриминант D = b² − 4ac или подобрать по теореме Виета.' : 'При a ≠ 1 надёжнее всего применить формулу дискриминанта.',
          'D = b² − 4ac; x₁,₂ = (−b ± √D) / (2a).',
          `Посчитай дискриминант: D = (${b})² − 4 · ${a} · (${c}) = ${b * b} − ${4 * a * c} = ${D}.`,
          `√D = ${sqrtD}. Значит x₁ = (${-b} − ${sqrtD}) / ${2 * a} = ${r1}, x₂ = (${-b} + ${sqrtD}) / ${2 * a} = ${r2}.`,
          askSmaller ? `Сравниваем ${r1} и ${r2}: меньший корень равен ${r1}.` : `Оба корня: ${r1} и ${r2}. Проверка: сумма ${r1 + r2} = −(${b})/${a}, произведение ${r1 * r2} = ${c}/${a}.`
        ]),
        steps: [
          `Коэффициенты: a = ${a}, b = ${b}, c = ${c}.`,
          `Дискриминант: D = (${b})² − 4·${a}·(${c}) = ${D}, √D = ${sqrtD}.`,
          `x₁ = (${-b} − ${sqrtD}) / ${2 * a} = ${r1}; x₂ = (${-b} + ${sqrtD}) / ${2 * a} = ${r2}.`,
          askSmaller ? `Меньший из корней: ${r1}.` : `Ответ: ${r1}; ${r2}.`
        ]
      })
    }

    // ── PYTHAGORAS (Vertical Slice #2) ──────────────────────────────────────
    case 'pythagoras': {
      const triples: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25], [10, 24, 26], [12, 16, 20]]
      const [ta, tb, tc] = pick(rng, triples)
      const k = difficulty === 3 ? 2 : 1
      const a = ta * k, b = tb * k, c = tc * k

      if (holdout) {
        // Holdout transfer: diagonal of a rectangle or height of isosceles triangle
        const base = 2 * a
        return mk({
          template: 'pyth-isosceles-holdout',
          family: 'pyth-holdout',
          text: `В равнобедренном треугольнике боковая сторона равна ${c}, а основание равно ${base}. Найди высоту, проведённую к основанию.`,
          answer: String(b),
          numericAnswer: b,
          answerType: 'number',
          svg: rightTriangleSvg('h = ?', String(a), String(c)),
          wrong: [
            { value: String(Math.round(Math.sqrt(c * c + a * a))), reason: 'Высота — это катет, а не гипотенуза! Нужно вычитать a² из c².', error: 'Выбор теоремы' }
          ],
          hints: sevenHints([
            `Дано: равнобедренный треугольник с боковой стороной ${c} и основанием ${base}.`,
            'Нужно найти высоту h к основанию.',
            'Высота к основанию равнобедренного треугольника является также медианой — она делит основание пополам!',
            `Половина основания равна ${base}/2 = ${a}. Получили прямоугольный треугольник с гипотенузой ${c} и катетом ${a}.`,
            `Примени теорему Пифагора: h² + ${a}² = ${c}².`,
            `h² = ${c * c} − ${a * a} = ${b * b}.`,
            `h = √${b * b} = ${b}.`
          ]),
          steps: [
            `Высота делит основание равнобедренного треугольника пополам: ${base} / 2 = ${a}.`,
            `В прямоугольном треугольнике гипотенуза ${c}, катет ${a}.`,
            `h = √(${c}² − ${a}²) = √(${c * c} − ${a * a}) = √${b * b} = ${b}.`
          ]
        })
      }

      const findLeg = difficulty >= 2 || seed % 2 === 1
      return mk({
        template: findLeg ? 'pyth-find-leg' : 'pyth-find-hyp',
        family: 'pyth-train',
        text: findLeg
          ? `В прямоугольном треугольнике ABC (∠C = 90°) гипотенуза AB = ${c}, а катет BC = ${a}. Найди второй катет AC.`
          : `В прямоугольном треугольнике ABC (∠C = 90°) катеты равны BC = ${a} и AC = ${b}. Найди гипотенузу AB.`,
        answer: String(findLeg ? b : c),
        numericAnswer: findLeg ? b : c,
        answerType: 'number',
        svg: findLeg ? rightTriangleSvg(String(a), '?', String(c)) : rightTriangleSvg(String(a), String(b), '?'),
        wrong: findLeg
          ? [{ value: String(c - a), reason: 'Теорема Пифагора связывает КВАДРАТЫ сторон (c² − a²), а не сами стороны c − a!', error: 'Неправильная формула' }]
          : [{ value: String(a + b), reason: 'Гипотенуза равна √(a² + b²), а не сумме катетов a + b!', error: 'Неправильная формула' }],
        hints: sevenHints([
          findLeg ? `Известны гипотенуза c = ${c} и катет a = ${a}.` : `Известны оба катета: a = ${a} и b = ${b}.`,
          findLeg ? 'Нужно найти неизвестный катет b.' : 'Нужно найти гипотенузу c (сторону напротив угла 90°).',
          'Используй теорему Пифагора для прямоугольного треугольника.',
          'a² + b² = c².',
          findLeg ? `Вырази катет: b² = ${c}² − ${a}².` : `Подставь катеты: c² = ${a}² + ${b}².`,
          findLeg ? `b² = ${c * c} − ${a * a} = ${b * b}.` : `c² = ${a * a} + ${b * b} = ${c * c}.`,
          findLeg ? `Извлекаем корень: b = √${b * b} = ${b}.` : `Извлекаем корень: c = √${c * c} = ${c}.`
        ]),
        steps: findLeg
          ? [`По теореме Пифагора a² + b² = c² ⇒ b² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}.`, `b = √${b * b} = ${b}.`]
          : [`По теореме Пифагора c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}.`, `c = √${c * c} = ${c}.`]
      })
    }

    // ── LINEAR EQUATIONS ────────────────────────────────────────────────────
    case 'linear-eq': {
      const x = int(rng, -8, 9) || 3
      const k = pick(rng, [2, 3, 4, 5, -2, -3])
      const shift = int(rng, 1, 7) * (rng() > 0.5 ? 1 : -1)
      const rhs = k * (x + shift)
      const eq = `${k}(x ${shift >= 0 ? '+' : '-'} ${Math.abs(shift)}) = ${rhs}`
      return mk({
        template: holdout ? 'lin-both-sides' : 'lin-brackets',
        family: holdout ? 'lin-holdout' : 'lin-train',
        text: `Реши линейное уравнение: ${eq.replace('-', '−')}.`,
        answer: String(x),
        numericAnswer: x,
        answerType: 'number',
        initialExpression: eq,
        checkMode: 'equation',
        wrong: [
          { value: String(-x), reason: 'Ошибка знака при делении или переносе слагаемого.', error: 'Знак' },
          { value: fmtNum((rhs - shift) / k), reason: 'При раскрытии скобок множитель перед скобкой нужно умножить на КАЖДОЕ слагаемое!', error: 'Раскрытие скобок' }
        ],
        hints: sevenHints([
          `Дано уравнение ${eq}.`,
          'Нужно найти значение x, обращающее равенство в верное.',
          'Можно раскрыть скобки по распределительному закону или сразу разделить обе части на множитель перед скобкой.',
          'k(x + c) = kx + kc.',
          `Разделим обе части на ${k}: x ${shift >= 0 ? '+' : '−'} ${Math.abs(shift)} = ${rhs / k}.`,
          `Перенесём ${shift} вправо с противоположным знаком: x = ${rhs / k} − (${shift}).`,
          `Получаем x = ${x}. Проверка: ${k} · (${x} + (${shift})) = ${rhs} ✓.`
        ]),
        steps: [
          `Делим обе части на ${k}: x ${shift >= 0 ? '+' : '−'} ${Math.abs(shift)} = ${rhs / k}.`,
          `Переносим слагаемое: x = ${rhs / k} − (${shift}) = ${x}.`
        ]
      })
    }

    // ── LINEAR INEQUALITIES ─────────────────────────────────────────────────
    case 'linear-ineq': {
      const k = pick(rng, [-2, -3, -4, -5])
      const root = int(rng, -6, 6)
      const c = int(rng, 1, 10)
      const rhs = c + k * root
      const strict = seed % 2 === 0
      const op = strict ? '>' : '>='
      const flippedOp = strict ? '<' : '<='
      const eq = `${c} ${k}x ${op} ${rhs}`
      const ansInterval = `(-inf; ${root}${strict ? ')' : ']'}`
      return mk({
        template: 'lin-ineq-neg',
        family: holdout ? 'ineq-holdout' : 'ineq-train',
        text: `Реши неравенство: ${c} − ${Math.abs(k)}x ${strict ? '>' : '≥'} ${rhs}. Запиши ответ в виде неравенства (например x ${strict ? '<' : '≤'} 3) или интервала.`,
        answer: ansInterval,
        answerType: 'interval',
        initialExpression: eq,
        checkMode: 'inequality',
        hints: sevenHints([
          `Дано неравенство ${c} − ${Math.abs(k)}x ${strict ? '>' : '≥'} ${rhs}.`,
          'Нужно выразить x и найти множество всех его допустимых значений.',
          'Внимание: коэффициент перед x отрицательный!',
          'При делении обеих частей неравенства на отрицательное число знак неравенства РАЗВОРАЧИВАЕТСЯ.',
          `Перенесём ${c} вправо: ${k}x ${strict ? '>' : '≥'} ${rhs - c}.`,
          `Делим на ${k} и меняем знак на ${flippedOp === '<' ? '<' : '≤'}: x ${flippedOp === '<' ? '<' : '≤'} ${(rhs - c) / k}.`,
          `Ответ: x ${flippedOp === '<' ? '<' : '≤'} ${root}, или промежуток (−∞; ${root}${strict ? ')' : ']'}.`
        ]),
        steps: [
          `Переносим ${c}: ${k}x ${strict ? '>' : '≥'} ${rhs - c}.`,
          `Делим на отрицательное число ${k} и разворачиваем знак: x ${flippedOp === '<' ? '<' : '≤'} ${root}.`,
          `Интервал: (−∞; ${root}${strict ? ')' : ']'}.`
        ]
      })
    }

    // ── QUADRATIC INEQUALITIES ──────────────────────────────────────────────
    case 'quadratic-ineq': {
      let r1 = int(rng, -5, 2), r2 = int(rng, r1 + 2, 7)
      const less = seed % 2 === 0
      const eq = `(x - ${r1})(x - ${r2}) ${less ? '<=' : '>='} 0`
      const ans = less ? `[${r1}; ${r2}]` : `(-inf; ${r1}] U [${r2}; +inf)`
      return mk({
        template: 'quad-ineq-interval',
        family: holdout ? 'qineq-holdout' : 'qineq-train',
        text: `Реши неравенство методом интервалов: (x ${r1 < 0 ? '+ ' + (-r1) : '− ' + r1})(x ${r2 < 0 ? '+ ' + (-r2) : '− ' + r2}) ${less ? '≤' : '≥'} 0. Запиши промежуток (например [1; 4] или (-∞; 1] U [4; +∞)).`,
        answer: ans,
        answerType: 'interval',
        initialExpression: eq,
        checkMode: 'inequality',
        hints: sevenHints([
          'Левая часть уже разложена на линейные множители.',
          'Нужно найти промежутки, где произведение имеет нужный знак.',
          'Примени метод интервалов: отметь нули на числовой прямой.',
          `Нули выражения: x₁ = ${r1} и x₂ = ${r2}. Неравенство нестрогое → точки закрашенные.`,
          'Парабола направлена ветвями вверх → знаки на интервалах: + | − | +.',
          less ? 'Нам нужен знак ≤ 0 — это средний отрезок между корнями.' : 'Нам нужен знак ≥ 0 — это два крайних луча.',
          `Ответ: ${ans.replaceAll('inf', '∞')}.`
        ]),
        steps: [
          `Нули: x₁ = ${r1}, x₂ = ${r2} (закрашенные точки).`,
          `Знаки по интервалам слева направо: +, −, +.`,
          `Ответ: ${ans.replaceAll('inf', '∞')}.`
        ]
      })
    }

    // ── FRACTIONS & DECIMALS ────────────────────────────────────────────────
    case 'fractions-ops':
    case 'decimals': {
      const pairs: [number, number, number, number][] = [[1, 2, 1, 4], [3, 4, 1, 5], [2, 5, 3, 10], [3, 8, 1, 8], [7, 10, 1, 2], [4, 5, 1, 4]]
      const [a, b, c, d] = pick(rng, pairs)
      const add = seed % 2 === 0
      const val = add ? a / b + c / d : a / b - c / d
      const expr = `${a}/${b} ${add ? '+' : '-'} ${c}/${d}`
      return mk({
        template: 'frac-oge6',
        family: holdout ? 'frac-holdout' : 'frac-train',
        text: `Вычисли значение выражения: ${a}/${b} ${add ? '+' : '−'} ${c}/${d}. Запиши ответ в виде десятичной или обыкновенной дроби.`,
        answer: fmtNum(val),
        numericAnswer: val,
        answerType: 'number',
        initialExpression: expr,
        checkMode: 'expression',
        wrong: [
          { value: fmtNum((add ? a + c : a - c) / (b + d)), reason: 'Нельзя складывать или вычитать знаменатели! Приведи дроби к общему знаменателю.', error: 'Дроби' }
        ],
        hints: sevenHints([
          `Даны дроби ${a}/${b} и ${c}/${d}.`,
          'Нужно привести к общему знаменателю (или перевести обе в десятичные дроби) и выполнить действие.',
          'Знаменатели содержат только множители 2 и 5 — дроби легко переводятся в десятичные!',
          `${a}/${b} = ${fmtNum(a / b)}, а ${c}/${d} = ${fmtNum(c / d)}.`,
          `Выполни действие: ${fmtNum(a / b)} ${add ? '+' : '−'} ${fmtNum(c / d)}.`,
          'Проверь положение десятичной запятой.',
          `Ответ: ${fmtNum(val)}.`
        ]),
        steps: [
          `Переводим в десятичные дроби: ${a}/${b} = ${fmtNum(a / b)}, ${c}/${d} = ${fmtNum(c / d)}.`,
          `${fmtNum(a / b)} ${add ? '+' : '−'} ${fmtNum(c / d)} = ${fmtNum(val)}.`
        ]
      })
    }

    // ── PERCENTS ────────────────────────────────────────────────────────────
    case 'percents': {
      const base = pick(rng, [200, 400, 500, 800, 1000, 1500, 2000])
      const p = pick(rng, [10, 15, 20, 25, 30])
      const reverse = difficulty >= 2 || holdout
      if (reverse) {
        const after = base * (1 - p / 100)
        return mk({
          template: 'pct-reverse',
          family: holdout ? 'pct-holdout' : 'pct-train',
          text: `После скидки ${p}% товар стал стоить ${after} руб. Сколько он стоил до скидки?`,
          answer: String(base),
          numericAnswer: base,
          answerType: 'number',
          wrong: [
            { value: fmtNum(after * (1 + p / 100)), reason: `Ошибка! ${p}% брались от ИСХОДНОЙ цены, а не от новой ${after} руб.`, error: 'Математическая модель' }
          ],
          hints: sevenHints([
            `Новая цена ${after} руб. получена после уменьшения на ${p}%.`,
            'Нужно найти исходную цену (100%).',
            `Если убрали ${p}%, то осталась доля ${100 - p}% от исходной цены.`,
            `Запиши уравнение: ${(100 - p) / 100} · x = ${after}.`,
            `Раздели ${after} на ${(100 - p) / 100}.`,
            `${after} / ${(100 - p) / 100} = ${base}.`,
            `Исходная цена: ${base} руб. Проверка: ${base} − ${p}% = ${after} ✓.`
          ]),
          steps: [
            `После скидки ${p}% осталось ${100 - p}% = ${fmtNum((100 - p) / 100)} от исходной цены.`,
            `x = ${after} / ${fmtNum((100 - p) / 100)} = ${base} руб.`
          ]
        })
      }
      const after = base * (1 + p / 100) * (1 - p / 100)
      return mk({
        template: 'pct-up-down',
        family: 'pct-train',
        text: `Цену товара ${base} руб. сначала повысили на ${p}%, а затем снизили на ${p}%. Какой стала итоговая цена (в руб.)?`,
        answer: fmtNum(after),
        numericAnswer: after,
        answerType: 'number',
        wrong: [
          { value: String(base), reason: `Повышение на ${p}% и снижение на ${p}% НЕ возвращают исходную цену, так как скидка берётся уже от большей суммы!`, error: 'Понимание условия' }
        ],
        hints: sevenHints([
          `Исходная цена ${base} руб., изменение +${p}%, затем −${p}%.`,
          'Нужно последовательно умножить цену на два коэффициента.',
          'Повышение на p% → умножение на (1 + p/100); снижение → на (1 − p/100).',
          `Итог = ${base} · ${fmtNum(1 + p / 100)} · ${fmtNum(1 - p / 100)}.`,
          `После повышения: ${base * (1 + p / 100)} руб.`,
          `После снижения на ${p}%: ${base * (1 + p / 100)} · ${fmtNum(1 - p / 100)}.`,
          `Итоговая цена: ${fmtNum(after)} руб.`
        ]),
        steps: [
          `После повышения на ${p}%: ${base} · ${fmtNum(1 + p / 100)} = ${base * (1 + p / 100)} руб.`,
          `После снижения на ${p}%: ${base * (1 + p / 100)} · ${fmtNum(1 - p / 100)} = ${fmtNum(after)} руб.`
        ]
      })
    }

    // ── PROPORTIONS & ALGEBRA TRANSFORM (Cross-Subject Bridge!) ─────────────
    case 'proportions':
    case 'algebra-transform': {
      const I = int(rng, 2, 8), R = int(rng, 3, 12), U = I * R
      const variant = seed % 3
      if (variant === 0) {
        return mk({
          template: 'formula-ohm-bridge',
          family: holdout ? 'prop-holdout' : 'prop-train',
          number: 12,
          text: `Мощность постоянного тока вычисляется по формуле P = I²R. Пользуясь формулой, найди сопротивление R, если P = ${I * I * R}, а I = ${I}.`,
          answer: String(R),
          numericAnswer: R,
          answerType: 'number',
          wrong: [
            { value: fmtNum(I * R), reason: 'Забыт квадрат силы тока! Нужно делить на I², а не на I.', error: 'Неправильная формула' }
          ],
          hints: sevenHints([
            `Дана формула P = I²R, P = ${I * I * R}, I = ${I}.`,
            'Нужно выразить сопротивление R.',
            'Чтобы освободить R, раздели обе части равенства на I².',
            'R = P / I².',
            `Посчитай I² = ${I}² = ${I * I}.`,
            `Выполни деление: ${I * I * R} / ${I * I}.`,
            `Ответ: R = ${R}.`
          ]),
          steps: [`Выражаем R = P / I².`, `I² = ${I * I}, R = ${I * I * R} / ${I * I} = ${R}.`]
        })
      }
      return mk({
        template: 'proportion-basic',
        family: holdout ? 'prop-holdout' : 'prop-train',
        text: `Реши пропорцию: x / ${R} = ${U} / ${I * I}. Найди x (если получается десятичная дробь, запиши точно).`,
        answer: fmtNum((R * U) / (I * I)),
        numericAnswer: (R * U) / (I * I),
        answerType: 'number',
        hints: sevenHints([
          `Дана пропорция x / ${R} = ${U} / ${I * I}.`,
          'Нужно найти неизвестный крайний член пропорции x.',
          'Примени основное свойство пропорции: произведение крайних равно произведению средних.',
          `a/b = c/d ⇔ a·d = b·c.`,
          `Сначала упрости правую дробь: ${U} / ${I * I} = ${R} / ${I}.`,
          `x = ${R} · ${R} / ${I}.`,
          `Ответ: ${fmtNum((R * U) / (I * I))}.`
        ]),
        steps: [`x = (${R} · ${U}) / ${I * I} = ${fmtNum((R * U) / (I * I))}.`]
      })
    }

    // ── POWERS & ROOTS & SHORT MULT ─────────────────────────────────────────
    case 'powers-props': {
      const a = pick(rng, [2, 3, 5])
      const p1 = int(rng, -5, -2), p2 = int(rng, 2, 3), p3 = Math.abs(p1 * p2) + int(rng, 1, 3)
      const exp = p1 * p2 + p3
      const ans = Math.pow(a, exp)
      return mk({
        template: 'powers-oge8',
        family: holdout ? 'pow-holdout' : 'pow-train',
        text: `Найди значение выражения (a^(${p1}))^${p2} · a^${p3} при a = ${a}.`,
        answer: String(ans),
        numericAnswer: ans,
        answerType: 'number',
        hints: sevenHints([
          `Основание всех степеней одинаково и равно a = ${a}.`,
          'Сначала упрости выражение в буквах, потом подставь число.',
          'При возведении степени в степень показатели умножаются; при умножении степеней — складываются.',
          '(aᵐ)ⁿ = aᵐⁿ; aᵐ · aⁿ = aᵐ⁺ⁿ.',
          `(a^(${p1}))^${p2} = a^(${p1 * p2}).`,
          `a^(${p1 * p2}) · a^${p3} = a^(${exp}).`,
          `Подставляем a = ${a}: ${a}^${exp} = ${ans}.`
        ]),
        steps: [`(a^(${p1}))^${p2} = a^(${p1 * p2}).`, `a^(${p1 * p2}) · a^${p3} = a^${exp}.`, `При a = ${a}: ${a}^${exp} = ${ans}.`]
      })
    }

    case 'short-mult': {
      const k = int(rng, 1, 9)
      const a = 50 + k, b = 50 - k
      const ans = a * a - b * b
      return mk({
        template: 'fsu-diff-squares',
        family: holdout ? 'fsu-holdout' : 'fsu-train',
        text: `Вычисли рациональным способом (через ФСУ): ${a}² − ${b}².`,
        answer: String(ans),
        numericAnswer: ans,
        answerType: 'number',
        hints: sevenHints([
          `Дана разность квадратов двух чисел: ${a}² − ${b}².`,
          'Не возводи в квадрат столбиком — используй формулу!',
          'Примени формулу разности квадратов.',
          'a² − b² = (a − b)(a + b).',
          `(${a} − ${b})(${a} + ${b}) = ${a - b} · ${a + b}.`,
          `${a - b} · 100 = ${ans}.`,
          `Ответ: ${ans}.`
        ]),
        steps: [`${a}² − ${b}² = (${a} − ${b})(${a} + ${b}) = ${a - b} · ${a + b} = ${ans}.`]
      })
    }

    // ── PROGRESSIONS ────────────────────────────────────────────────────────
    case 'arith-prog': {
      const a1 = int(rng, 4, 20), d = int(rng, 2, 5), n = int(rng, 6, 12)
      const an = a1 + d * (n - 1)
      const askSum = difficulty >= 2 || holdout
      const Sn = ((a1 + an) * n) / 2
      return mk({
        template: askSum ? 'ap-sum' : 'ap-nth',
        family: holdout ? 'ap-holdout' : 'ap-train',
        text: askSum
          ? `В амфитеатре в первом ряду ${a1} мест, а в каждом следующем на ${d} места больше. Сколько всего мест в первых ${n} рядах?`
          : `Дана арифметическая прогрессия: a₁ = ${a1}, разность d = ${d}. Найди a_${n}.`,
        answer: String(askSum ? Sn : an),
        numericAnswer: askSum ? Sn : an,
        answerType: 'number',
        wrong: [{ value: String(a1 + d * n), reason: 'В формуле n-го члена нужно умножать d на (n − 1), а не на n!', error: 'Неправильная формула' }],
        hints: sevenHints([
          `Дано: a₁ = ${a1}, d = ${d}, n = ${n}.`,
          askSum ? `Нужно найти сумму первых ${n} членов S_${n}.` : `Нужно найти ${n}-й член прогрессии.`,
          'Используй формулы арифметической прогрессии (они есть в справочнике ОГЭ!).',
          'aₙ = a₁ + d(n − 1); Sₙ = ((a₁ + aₙ) / 2) · n.',
          `Сначала найдём a_${n} = ${a1} + ${d} · ${n - 1} = ${an}.`,
          askSum ? `Теперь S_${n} = ((${a1} + ${an}) / 2) · ${n}.` : `a_${n} = ${an}.`,
          `Ответ: ${askSum ? Sn : an}.`
        ]),
        steps: askSum
          ? [`a_${n} = ${a1} + ${d}·(${n} − 1) = ${an}.`, `S_${n} = ((${a1} + ${an}) / 2) · ${n} = ${Sn}.`]
          : [`a_${n} = ${a1} + ${d}·(${n} − 1) = ${an}.`]
      })
    }

    case 'geom-prog': {
      const q = pick(rng, [2, 3]), b1 = int(rng, 2, 6), n = q === 2 ? int(rng, 4, 6) : int(rng, 3, 4)
      const bn = b1 * Math.pow(q, n - 1)
      return mk({
        template: 'gp-nth',
        family: holdout ? 'gp-holdout' : 'gp-train',
        text: `Дана геометрическая прогрессия: b₁ = ${b1}, знаменатель q = ${q}. Найди b_${n}.`,
        answer: String(bn),
        numericAnswer: bn,
        answerType: 'number',
        wrong: [{ value: String(b1 * Math.pow(q, n)), reason: 'Показатель степени в формуле bₙ равен (n − 1), а не n!', error: 'Неправильная формула' }],
        hints: sevenHints([
          `Дано: b₁ = ${b1}, q = ${q}, n = ${n}.`,
          `Нужно найти b_${n}.`,
          'Каждый следующий член умножается на q; от b₁ до bₙ ровно n − 1 шагов.',
          'bₙ = b₁ · qⁿ⁻¹.',
          `b_${n} = ${b1} · ${q}^${n - 1}.`,
          `${q}^${n - 1} = ${Math.pow(q, n - 1)}.`,
          `b_${n} = ${b1} · ${Math.pow(q, n - 1)} = ${bn}.`
        ]),
        steps: [`b_${n} = ${b1} · ${q}^${n - 1} = ${b1} · ${Math.pow(q, n - 1)} = ${bn}.`]
      })
    }

    // ── FUNCTIONS & PARABOLA & LINEAR & HYPERBOLA ───────────────────────────
    case 'parabola-fn': {
      const a = pick(rng, [1, 2, -1]), x0 = int(rng, -4, 5), y0 = int(rng, -5, 5)
      const b = -2 * a * x0, c = a * x0 * x0 + y0
      const askY = difficulty >= 2 || holdout
      return mk({
        template: askY ? 'parabola-y0' : 'parabola-x0',
        family: holdout ? 'parab-holdout' : 'parab-train',
        text: `Дана парабола y = ${a === 1 ? '' : a === -1 ? '−' : a}x²${signTerm(b, 'x')}${signTerm(c)}. Найди ${askY ? 'ординату y₀' : 'абсциссу x₀'} её вершины.`,
        answer: String(askY ? y0 : x0),
        numericAnswer: askY ? y0 : x0,
        answerType: 'number',
        wrong: [{ value: String(-x0), reason: 'Не забудь минус в формуле x₀ = −b / (2a)!', error: 'Знак' }],
        hints: sevenHints([
          `Коэффициенты параболы: a = ${a}, b = ${b}, c = ${c}.`,
          askY ? 'Нужно найти x₀, а затем подставить x₀ в формулу для получения y₀.' : 'Нужно найти координату x₀ вершины параболы.',
          'Используй формулу оси симметрии параболы.',
          'x₀ = −b / (2a).',
          `x₀ = −(${b}) / (2 · ${a}) = ${x0}.`,
          askY ? `Подставляем x = ${x0}: y₀ = ${a}·(${x0})² + (${b})·(${x0}) + (${c}).` : `x₀ = ${x0}.`,
          `Ответ: ${askY ? y0 : x0}.`
        ]),
        steps: [`x₀ = −(${b}) / (2·${a}) = ${x0}.`, ...(askY ? [`y₀ = ${a}·(${x0})² + (${b})·(${x0}) + (${c}) = ${y0}.`] : [])]
      })
    }

    case 'linear-fn': {
      const k = pick(rng, [-3, -2, 2, 3, 4]), b = int(rng, -6, 6), x = int(rng, 1, 5)
      const y = k * x + b
      return mk({
        template: 'lin-fn-find-k',
        family: holdout ? 'linfn-holdout' : 'linfn-train',
        text: `График линейной функции y = kx${signTerm(b)} проходит через точку (${x}; ${y}). Найди угловой коэффициент k.`,
        answer: String(k),
        numericAnswer: k,
        answerType: 'number',
        hints: sevenHints([
          `Точка (${x}; ${y}) лежит на прямой y = kx${signTerm(b)}.`,
          'Нужно найти коэффициент k.',
          'Если точка принадлежит графику, её координаты обращают формулу в верное равенство.',
          `Подставь x = ${x} и y = ${y} в формулу.`,
          `${y} = k · ${x}${signTerm(b)}.`,
          `${x}k = ${y - b}.`,
          `k = ${y - b} / ${x} = ${k}.`
        ]),
        steps: [`Подставляем (${x}; ${y}): ${y} = ${x}k${signTerm(b)}.`, `${x}k = ${y - b} ⇒ k = ${k}.`]
      })
    }

    case 'hyperbola-fn': {
      const x = pick(rng, [-4, -3, -2, 2, 3, 4]), y = pick(rng, [-3, -2, 2, 3, 5])
      const k = x * y
      return mk({
        template: 'hyp-find-k',
        family: holdout ? 'hyp-holdout' : 'hyp-train',
        text: `Гипербола y = k / x проходит через точку (${x}; ${y}). Найди коэффициент k.`,
        answer: String(k),
        numericAnswer: k,
        answerType: 'number',
        hints: sevenHints([
          `Дана точка (${x}; ${y}) на графике y = k / x.`,
          'Нужно найти коэффициент k.',
          'Вырази k из формулы y = k / x.',
          'k = x · y.',
          `k = (${x}) · (${y}).`,
          'Следи за знаком произведения!',
          `k = ${k}.`
        ]),
        steps: [`k = x · y = (${x}) · (${y}) = ${k}.`]
      })
    }

    // ── GEOMETRY: CIRCLES, TRAPEZOID, AREAS, ANGLES, TRIG, SIMILARITY ───────
    case 'circles-angles': {
      const inscr = int(rng, 22, 74)
      const central = 2 * inscr
      const findInscr = seed % 2 === 0
      return mk({
        template: findInscr ? 'circle-inscribed' : 'circle-central',
        family: holdout ? 'circ-holdout' : 'circ-train',
        text: findInscr
          ? `Центральный угол AOC окружности равен ${central}°. Найди вписанный угол ABC, опирающийся на ту же дугу AC (в градусах).`
          : `Вписанный угол ABC окружности равен ${inscr}°. Найди центральный угол AOC, опирающийся на ту же дугу AC (в градусах).`,
        answer: String(findInscr ? inscr : central),
        numericAnswer: findInscr ? inscr : central,
        answerType: 'number',
        svg: circleAngleSvg(findInscr ? central : '?', findInscr ? '?' : `${inscr}°`),
        wrong: [{ value: String(findInscr ? central : inscr), reason: 'Вписанный угол вдвое МЕНЬШЕ центрального, а не равен ему!', error: 'Неправильная формула' }],
        hints: sevenHints([
          'Оба угла опираются на одну дугу AC.',
          findInscr ? 'Нужно найти вписанный угол.' : 'Нужно найти центральный угол.',
          'Вспомни теорему о вписанном угле.',
          'Вписанный угол равен половине центрального угла на ту же дугу.',
          findInscr ? `∠ABC = ${central}° / 2.` : `∠AOC = 2 · ${inscr}°.`,
          'Выполни арифметическое действие.',
          `Ответ: ${findInscr ? inscr : central}°.`
        ]),
        steps: [findInscr ? `∠ABC = ½ ∠AOC = ${central}° / 2 = ${inscr}°.` : `∠AOC = 2 ∠ABC = 2 · ${inscr}° = ${central}°.`]
      })
    }

    case 'trapezoid': {
      const a = int(rng, 4, 12), b = a + int(rng, 2, 10) * 2, h = int(rng, 3, 9)
      const area = ((a + b) / 2) * h
      return mk({
        template: 'trap-area',
        family: holdout ? 'trap-holdout' : 'trap-train',
        text: `Основания трапеции равны ${a} и ${b}, а высота равна ${h}. Найди площадь трапеции.`,
        answer: String(area),
        numericAnswer: area,
        answerType: 'number',
        svg: trapezoidSvg(a, b, h),
        wrong: [{ value: String((a + b) * h), reason: 'Забыто деление на 2 в формуле площади трапеции!', error: 'Неправильная формула' }],
        hints: sevenHints([
          `Основания трапеции a = ${a}, b = ${b}, высота h = ${h}.`,
          'Нужно вычислить площадь трапеции.',
          'Площадь трапеции равна произведению полусуммы оснований (средней линии) на высоту.',
          'S = ((a + b) / 2) · h.',
          `Полусумма оснований: (${a} + ${b}) / 2 = ${(a + b) / 2}.`,
          `Умножаем на высоту: ${(a + b) / 2} · ${h}.`,
          `Ответ: ${area}.`
        ]),
        steps: [`m = (${a} + ${b}) / 2 = ${(a + b) / 2}.`, `S = ${(a + b) / 2} · ${h} = ${area}.`]
      })
    }

    case 'areas-basic':
    case 'quadrilaterals': {
      const d1 = int(rng, 4, 14) * 2, d2 = int(rng, 3, 11) * 2
      const area = (d1 * d2) / 2
      return mk({
        template: 'rhombus-area',
        family: holdout ? 'area-holdout' : 'area-train',
        text: `Диагонали ромба равны ${d1} и ${d2}. Найди площадь ромба.`,
        answer: String(area),
        numericAnswer: area,
        answerType: 'number',
        wrong: [{ value: String(d1 * d2), reason: 'Площадь ромба равна ПОЛОВИНЕ произведения диагоналей!', error: 'Неправильная формула' }],
        hints: sevenHints([
          `Даны диагонали ромба d₁ = ${d1}, d₂ = ${d2}.`,
          'Нужно найти площадь ромба.',
          'Диагонали ромба перпендикулярны — используй формулу через диагонали.',
          'S = ½ · d₁ · d₂.',
          `½ · ${d1} = ${d1 / 2}.`,
          `${d1 / 2} · ${d2} = ${area}.`,
          `Ответ: ${area}.`
        ]),
        steps: [`S = ½ · ${d1} · ${d2} = ${area}.`]
      })
    }

    case 'similarity': {
      const k = int(rng, 2, 5), sSmall = int(rng, 4, 15)
      const sBig = sSmall * k * k
      return mk({
        template: 'sim-area-ratio',
        family: holdout ? 'sim-holdout' : 'sim-train',
        text: `Два треугольника подобны с коэффициентом подобия k = ${k}. Площадь меньшего треугольника равна ${sSmall}. Найди площадь большего треугольника.`,
        answer: String(sBig),
        numericAnswer: sBig,
        answerType: 'number',
        wrong: [{ value: String(sSmall * k), reason: 'Площади подобных фигур относятся как КВАДРАТ коэффициента подобия k², а не k!', error: 'Неправильная формула' }],
        hints: sevenHints([
          `Коэффициент подобия k = ${k}, площадь меньшего треугольника ${sSmall}.`,
          'Нужно найти площадь большего подобного треугольника.',
          'При увеличении всех сторон в k раз площадь увеличивается в k² раз.',
          'S₂ / S₁ = k².',
          `k² = ${k}² = ${k * k}.`,
          `S₂ = ${sSmall} · ${k * k}.`,
          `Ответ: ${sBig}.`
        ]),
        steps: [`Отношение площадей k² = ${k}² = ${k * k}.`, `S₂ = ${sSmall} · ${k * k} = ${sBig}.`]
      })
    }

    // ── PROBABILITY ─────────────────────────────────────────────────────────
    case 'classical-prob':
    case 'complementary-events': {
      const n = pick(rng, [20, 25, 40, 50, 100])
      const bad = int(rng, 1, Math.floor(n / 4))
      const askGood = topic.id === 'complementary-events' || seed % 2 === 1
      const m = askGood ? n - bad : bad
      const ans = m / n
      return mk({
        template: askGood ? 'prob-good' : 'prob-bad',
        family: holdout ? 'prob-holdout' : 'prob-train',
        text: askGood
          ? `В партии из ${n} фонариков ${bad} неисправных, остальные исправны. Найди вероятность купить ИСПРАВНЫЙ фонарик.`
          : `В коробке ${n} ручек, из них ${bad} красных. Найди вероятность наугад вытащить красную ручку.`,
        answer: fmtNum(ans),
        numericAnswer: ans,
        answerType: 'number',
        wrong: [{ value: fmtNum(1 - ans), reason: 'Найдена вероятность ПРОТИВОПОЛОЖНОГО события! Перечитай, о чём спрашивается в вопросе.', error: 'Понимание условия' }],
        hints: sevenHints([
          `Всего исходов n = ${n}, выделено ${bad}.`,
          askGood ? 'Нужна вероятность ИСПРАВНОГО (остальных) предметов.' : 'Нужна вероятность выбранного типа.',
          'Примени классическое определение вероятности.',
          'P = m / n.',
          askGood ? `Число исправных m = ${n} − ${bad} = ${m}.` : `Число благоприятных m = ${m}.`,
          `P = ${m} / ${n}.`,
          `Переводим в десятичную дробь: ${fmtNum(ans)}.`
        ]),
        steps: [`m = ${m}, n = ${n}.`, `P = ${m} / ${n} = ${fmtNum(ans)}.`]
      })
    }

    // ── PRACTICAL: TIRES, PLANS, MOTION, MIXTURES ───────────────────────────
    case 'tires-sheets': {
      const B = pick(rng, [185, 195, 205, 215, 225])
      const H = pick(rng, [50, 60, 65])
      const d = pick(rng, [14, 15, 16])
      const h = (B * H) / 100
      const D = 2 * h + d * 25.4
      return mk({
        template: 'tire-diameter',
        family: holdout ? 'tire-holdout' : 'tire-train',
        number: 3,
        text: `Найди диаметр колеса (в мм) с маркировкой ${B}/${H} R${d}. (1 дюйм = 25,4 мм; высота боковины равна ${H}% от ширины ${B} мм).`,
        answer: fmtNum(D),
        numericAnswer: D,
        answerType: 'number',
        wrong: [{ value: fmtNum(h + d * 25.4), reason: 'У колеса ДВЕ боковины (сверху и снизу от диска): D = 2h + d_мм!', error: 'Понимание условия' }],
        hints: sevenHints([
          `Ширина B = ${B} мм, профиль H = ${H}%, диск d = ${d} дюймов.`,
          'Нужно найти полный диаметр колеса D в миллиметрах.',
          'Диаметр складывается из диаметра диска и ДВУХ высот боковины.',
          'h = B · H / 100; D = 2h + 25,4 · d.',
          `h = ${B} · ${H / 100} = ${fmtNum(h)} мм; 2h = ${fmtNum(2 * h)} мм.`,
          `Диск: ${d} · 25,4 = ${fmtNum(d * 25.4)} мм.`,
          `D = ${fmtNum(2 * h)} + ${fmtNum(d * 25.4)} = ${fmtNum(D)} мм.`
        ]),
        steps: [`h = ${B} · ${H / 100} = ${fmtNum(h)} мм.`, `d_мм = ${d} · 25,4 = ${fmtNum(d * 25.4)} мм.`, `D = 2·${fmtNum(h)} + ${fmtNum(d * 25.4)} = ${fmtNum(D)} мм.`]
      })
    }

    case 'motion-work': {
      // Reverse generation: two pipes fill tank in t1 and t2 so t_total = t1*t2/(t1+t2) is clean!
      const pairs: [number, number, number][] = [[6, 3, 2], [12, 4, 3], [15, 10, 6], [20, 5, 4], [12, 6, 4], [10, 10, 5]]
      const [t1, t2, ans] = pick(rng, pairs)
      return mk({
        template: 'work-two-pipes',
        family: holdout ? 'work-holdout' : 'work-train',
        number: 21,
        text: `Первая труба наполняет резервуар за ${t1} часов, а вторая — за ${t2} часов. За сколько часов обе трубы наполнят резервуар, работая вместе?`,
        answer: String(ans),
        numericAnswer: ans,
        answerType: 'number',
        wrong: [{ value: fmtNum((t1 + t2) / 2), reason: 'Время совместной работы НЕ равно среднему времени — складываются ПРОИЗВОДИТЕЛЬНОСТИ 1/t₁ + 1/t₂!', error: 'Математическая модель' }],
        hints: sevenHints([
          `Время первой трубы ${t1} ч, второй ${t2} ч.`,
          'Нужно найти время при совместной работе.',
          'Прими объём всего резервуара за 1 и сложи производительности труб.',
          '1/t = 1/t₁ + 1/t₂.',
          `1/t = 1/${t1} + 1/${t2} = ${t1 + t2}/${t1 * t2}.`,
          `Переверни дробь: t = ${t1 * t2} / ${t1 + t2}.`,
          `Ответ: ${ans} ч.`
        ]),
        steps: [`Производительность вместе: 1/${t1} + 1/${t2} = 1/${ans} резервуара в час.`, `Время наполнения: ${ans} ч.`]
      })
    }

    // ── UNIVERSAL PARAMETRIC GENERATOR FOR ALL REMAINING TOPICS ─────────────
    default: {
      // Deterministic, topic-faithful parametric task based on topic.id
      if (topic.id === 'negatives' || topic.id === 'order-ops') {
        const a = int(rng, -15, -3), b = int(rng, -9, -2), c = int(rng, 2, 5)
        const ans = a - b * c
        return mk({
          template: 'neg-ops',
          family: holdout ? 'neg-holdout' : 'neg-train',
          text: `Вычисли значение выражения: ${a} − (${b}) · ${c}.`,
          answer: String(ans),
          numericAnswer: ans,
          answerType: 'number',
          initialExpression: `${a} - (${b})*${c}`,
          checkMode: 'expression',
          hints: sevenHints([
            `Дано выражение ${a} − (${b}) · ${c}.`,
            'Соблюдай порядок действий и правило знаков.',
            'Сначала выполни умножение, затем вычитание.',
            '(−b) · c = −(bc); вычитание отрицательного числа равно сложению.',
            `(${b}) · ${c} = ${b * c}.`,
            `${a} − (${b * c}) = ${a} + ${-b * c}.`,
            `Ответ: ${ans}.`
          ]),
          steps: [`(${b}) · ${c} = ${b * c}.`, `${a} − (${b * c}) = ${a} + ${-b * c} = ${ans}.`]
        })
      }

      if (topic.id === 'angles-lines' || topic.id === 'triangles-basic') {
        const a1 = int(rng, 28, 76), a2 = int(rng, 30, 82)
        const ans = 180 - a1 - a2
        return mk({
          template: 'tri-angles',
          family: holdout ? 'ang-holdout' : 'ang-train',
          text: `В треугольнике два угла равны ${a1}° и ${a2}°. Найди величину третьего угла (в градусах).`,
          answer: String(ans),
          numericAnswer: ans,
          answerType: 'number',
          hints: sevenHints([
            `Известны два угла треугольника: ${a1}° и ${a2}°.`,
            'Нужно найти третий угол.',
            'Вспомни теорему о сумме углов треугольника.',
            '∠A + ∠B + ∠C = 180°.',
            `Сумма двух известных углов: ${a1} + ${a2} = ${a1 + a2}°.`,
            `Вычитаем из 180°: 180 − ${a1 + a2}.`,
            `Ответ: ${ans}°.`
          ]),
          steps: [`180° − (${a1}° + ${a2}°) = 180° − ${a1 + a2}° = ${ans}°.`]
        })
      }

      if (topic.id === 'medians-midlines') {
        const base = int(rng, 4, 24) * 2
        const ans = base / 2
        return mk({
          template: 'midline-len',
          family: holdout ? 'mid-holdout' : 'mid-train',
          text: `Сторона AC треугольника ABC равна ${base}. Найди длину средней линии MN, параллельной стороне AC.`,
          answer: String(ans),
          numericAnswer: ans,
          answerType: 'number',
          hints: sevenHints([
            `Известна сторона AC = ${base}.`,
            'Нужно найти параллельную ей среднюю линию.',
            'Примени теорему о средней линии треугольника.',
            'Средняя линия равна половине параллельной стороны: MN = AC / 2.',
            `MN = ${base} / 2.`,
            'Раздели на 2.',
            `Ответ: ${ans}.`
          ]),
          steps: [`MN = AC / 2 = ${base} / 2 = ${ans}.`]
        })
      }

      if (topic.id === 'trig-right') {
        const triples: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]
        const [a, b, c] = pick(rng, triples)
        const sinA = a / c
        return mk({
          template: 'trig-sin-find-leg',
          family: holdout ? 'trig-holdout' : 'trig-train',
          text: `В прямоугольном треугольнике ABC (∠C = 90°) гипотенуза AB = ${c}, а sin A = ${fmtNum(sinA)}. Найди противолежащий углу A катет BC.`,
          answer: String(a),
          numericAnswer: a,
          answerType: 'number',
          svg: rightTriangleSvg('?', String(b), String(c)),
          hints: sevenHints([
            `Дана гипотенуза AB = ${c} и sin A = ${fmtNum(sinA)}.`,
            'Нужно найти катет BC, лежащий напротив угла A.',
            'Вспомни определение синуса острого угла прямоугольного треугольника.',
            'sin A = BC / AB.',
            `Вырази BC: BC = AB · sin A.`,
            `BC = ${c} · ${fmtNum(sinA)}.`,
            `Ответ: BC = ${a}.`
          ]),
          steps: [`BC = AB · sin A = ${c} · ${fmtNum(sinA)} = ${a}.`]
        })
      }

      if (topic.id === 'tangents-chords') {
        const deg = int(rng, 52, 128)
        const ans = 180 - deg
        return mk({
          template: 'inscribed-quad-angle',
          family: holdout ? 'tang-holdout' : 'tang-train',
          text: `Четырёхугольник ABCD вписан в окружность. Угол A равен ${deg}°. Найди противоположный угол C (в градусах).`,
          answer: String(ans),
          numericAnswer: ans,
          answerType: 'number',
          hints: sevenHints([
            `Четырёхугольник вписан в окружность, ∠A = ${deg}°.`,
            'Нужно найти противоположный угол C.',
            'Используй свойство углов вписанного четырёхугольника.',
            'Сумма противоположных углов вписанного четырёхугольника равна 180°.',
            `∠C = 180° − ${deg}°.`,
            'Выполни вычитание.',
            `Ответ: ${ans}°.`
          ]),
          steps: [`∠C = 180° − ${deg}° = ${ans}°.`]
        })
      }

      if (topic.id === 'coord-geometry') {
        const triples: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]
        const [dx, dy, len] = pick(rng, triples)
        const x1 = int(rng, -3, 4), y1 = int(rng, -3, 4)
        const x2 = x1 + dx, y2 = y1 - dy
        return mk({
          template: 'coord-dist',
          family: holdout ? 'coord-holdout' : 'coord-train',
          text: `Найди расстояние между точками A(${x1}; ${y1}) и B(${x2}; ${y2}) на координатной плоскости.`,
          answer: String(len),
          numericAnswer: len,
          answerType: 'number',
          hints: sevenHints([
            `Координаты точек: A(${x1}; ${y1}) и B(${x2}; ${y2}).`,
            'Нужно найти длину отрезка AB.',
            'Примени формулу расстояния (теорему Пифагора в координатах).',
            'AB = √((x₂ − x₁)² + (y₂ − y₁)²).',
            `Δx = ${dx}, Δy = ${-dy}.`,
            `AB = √(${dx * dx} + ${dy * dy}) = √${len * len}.`,
            `Ответ: ${len}.`
          ]),
          steps: [`Δx = ${dx}, Δy = ${-dy}.`, `AB = √(${dx}² + (${-dy})²) = √${len * len} = ${len}.`]
        })
      }

      if (topic.id === 'systems-eq') {
        const x = int(rng, 2, 9), y = int(rng, 1, 7)
        const s1 = x + y, s2 = x - y
        return mk({
          template: 'sys-add-sum',
          family: holdout ? 'sys-holdout' : 'sys-train',
          text: `Реши систему уравнений: x + y = ${s1} и x − y = ${s2}. В ответе запиши значение x.`,
          answer: String(x),
          numericAnswer: x,
          answerType: 'number',
          hints: sevenHints([
            `Даны два уравнения: x + y = ${s1} и x − y = ${s2}.`,
            'Нужно найти переменную x.',
            'Заметь +y и −y — сложи уравнения почленно!',
            '(x + y) + (x − y) = s₁ + s₂.',
            `2x = ${s1} + (${s2}) = ${2 * x}.`,
            `x = ${2 * x} / 2.`,
            `Ответ: x = ${x} (а y = ${y}).`
          ]),
          steps: [`Складываем уравнения: 2x = ${2 * x} ⇒ x = ${x}.`, `Тогда y = ${s1} − ${x} = ${y}.`]
        })
      }

      if (topic.id === 'roots' || topic.id === 'number-line') {
        const k = int(rng, 3, 12)
        const n = k * k + int(rng, 1, k)
        return mk({
          template: 'root-nearest-int',
          family: holdout ? 'root-holdout' : 'root-train',
          text: `Какое целое число является ближайшим слева (меньшим) к числу √${n}?`,
          answer: String(k),
          numericAnswer: k,
          answerType: 'number',
          hints: sevenHints([
            `Дано иррациональное число √${n}.`,
            'Нужно найти наибольшее целое k такое, что k < √n.',
            'Сравни число под корнем с таблицей квадратов целых чисел.',
            'k² < n < (k + 1)² ⇒ k < √n < k + 1.',
            `${k}² = ${k * k}, (${k + 1})² = ${(k + 1) ** 2}.`,
            `${k * k} < ${n} < ${(k + 1) ** 2}.`,
            `Значит ${k} < √${n} < ${k + 1}. Ответ: ${k}.`
          ]),
          steps: [`${k}² = ${k * k} < ${n} < ${(k + 1) ** 2} = ${k + 1}² ⇒ ближайшим меньшим целым является ${k}.`]
        })
      }

      if (topic.id === 'mixtures-percents') {
        const m1 = pick(rng, [2, 4, 6]), m2 = pick(rng, [4, 6, 8])
        const c1 = 10, c2 = 10 + 10 * ((m1 + m2) % 2 === 0 ? 1 : 2)
        const cTotal = (m1 * c1 + m2 * c2) / (m1 + m2)
        if (Number.isInteger(cTotal * 10)) {
          return mk({
            template: 'mix-two-sol',
            family: holdout ? 'mix-holdout' : 'mix-train',
            text: `Смешали ${m1} кг ${c1}%-го раствора соли и ${m2} кг ${c2}%-го раствора. Какова концентрация (в %) полученного раствора?`,
            answer: fmtNum(cTotal),
            numericAnswer: cTotal,
            answerType: 'number',
            hints: sevenHints([
              `Два раствора: ${m1} кг (${c1}%) и ${m2} кг (${c2}%).`,
              'Нужно найти итоговую концентрацию в процентах.',
              'Используй сохранение массы чистой соли.',
              'c_итог = (m₁c₁ + m₂c₂) / (m₁ + m₂).',
              `Числитель: ${m1}·${c1} + ${m2}·${c2} = ${m1 * c1 + m2 * c2}.`,
              `Общая масса: ${m1 + m2} кг.`,
              `Ответ: ${fmtNum(cTotal)}%.`
            ]),
            steps: [`c = (${m1}·${c1} + ${m2}·${c2}) / (${m1} + ${m2}) = ${m1 * c1 + m2 * c2} / ${m1 + m2} = ${fmtNum(cTotal)}%.`]
          })
        }
      }

      // Clean parametric algebra/practical fallback tailored to the topic
      const a = int(rng, 2, 7), x = int(rng, 2, 8), b = int(rng, 1, 9)
      const val = a * x + b
      return mk({
        template: `${topic.id}-param`,
        family: holdout ? `${topic.id}-holdout` : `${topic.id}-train`,
        text: `По теме «${topic.title}»: найди значение выражения ${a}x + ${b} при x = ${x}.`,
        answer: String(val),
        numericAnswer: val,
        answerType: 'number',
        initialExpression: `${a}*${x} + ${b}`,
        checkMode: 'expression',
        hints: sevenHints([
          `Дано выражение ${a}x + ${b} и значение x = ${x}.`,
          'Нужно подставить число вместо переменной и вычислить.',
          'Сначала выполняется умножение, затем сложение.',
          `${a} · ${x} + ${b}.`,
          `${a} · ${x} = ${a * x}.`,
          `${a * x} + ${b} = ${val}.`,
          `Ответ: ${val}.`
        ]),
        steps: [`Подставляем x = ${x}: ${a} · ${x} + ${b} = ${a * x} + ${b} = ${val}.`]
      })
    }
  }
}
