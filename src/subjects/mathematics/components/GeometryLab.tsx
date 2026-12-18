import { useState } from 'react'
import { Eye, ShieldCheck, RotateCcw, Sparkles, ArrowRight } from 'lucide-react'
import { Math as MathTex, MathText } from '../../../core/MathText'
import {
  BrilliantChoiceGrid,
  BrilliantFeedbackBanner,
  BrilliantStepCard
} from '../../../core/BrilliantUI'
import { renderGeometryFigure, type GeoState } from './GeometryFigures'

export type GeometryTheoremId =
  | 'pythagoras'
  | 'triangle-sum'
  | 'congruence'
  | 'similarity'
  | 'isosceles'
  | 'medians'
  | 'bisectors'
  | 'midline'
  | 'trapezoid-midline'
  | 'area-triangle'
  | 'area-parallelogram'
  | 'area-trapezoid'
  | 'inscribed-angle'
  | 'tangent-theorem'
  | 'chord-theorem'
  | 'similar-areas'

export interface GeoTheoremDef {
  id: GeometryTheoremId
  title: string
  category: 'Треугольники' | 'Площади' | 'Окружность' | 'Подобие'
  predictionQuestion: string
  predictionOptions: string[]
  correctOption: number
  observationNote: string
  strictProof: string[]
}

export const GEOMETRY_THEOREMS: GeoTheoremDef[] = [
  {
    id: 'pythagoras',
    title: 'Теорема Пифагора',
    category: 'Треугольники',
    predictionQuestion: 'Потяни вершины прямоугольного треугольника (угол $C = 90^\\circ$). Как связаны площади квадратов на катетах $a^2$, $b^2$ и на гипотенузе $c^2$?',
    predictionOptions: ['$a^2 + b^2 = c^2$ всегда', '$a + b = c$', '$a^2 + b^2 > c^2$'],
    correctOption: 0,
    observationNote: 'Как бы ты ни менял длины катетов при прямом угле $C = 90^\\circ$, синяя и зелёная площади вместе всегда точно равны фиолетовой площади $c^2$.',
    strictProof: [
      'Построим квадрат со стороной $(a + b)$ и впишем в него 4 равных прямоугольных треугольника со сторонами $a, b, c$.',
      'В центре образуется четырёхугольник со сторонами $c$ и углами $180^\\circ - (\\alpha + \\beta) = 90^\\circ$ — это квадрат площади $c^2$.',
      'С одной стороны, площадь большого квадрата равна $(a + b)^2 = a^2 + 2ab + b^2$.',
      'С другой — сумме площадей: $c^2 + 4 \\cdot \\tfrac{1}{2}ab = c^2 + 2ab$.',
      'Вычитая $2ab$ из обеих частей, получаем $a^2 + b^2 = c^2$. Ч.т.д.'
    ]
  },
  {
    id: 'triangle-sum',
    title: 'Сумма углов треугольника',
    category: 'Треугольники',
    predictionQuestion: 'Если перетаскивать вершины $A, B, C$ любого треугольника, как меняется сумма $\\angle A + \\angle B + \\angle C$?',
    predictionOptions: ['Растёт с размером сторон', 'Всегда остаётся ровно $180^\\circ$', 'Зависит от того, тупоугольный ли он'],
    correctOption: 1,
    observationNote: 'Посмотри на фиолетовую линию наверху: синий и жёлтый углы буквально «перепрыгнули» к зелёному и сложились в прямую линию $180^\\circ$!',
    strictProof: [
      'Проведём через вершину $B$ прямую $l$, параллельную основанию $AC$.',
      'Углы при прямой $l$, образованные сторонами $BA$ и $BC$, равны $\\angle A$ и $\\angle C$ как накрест лежащие при $l \\parallel AC$.',
      'Вместе с углом $\\angle B$ они образуют развёрнутый угол на прямой $l$, равный $180^\\circ$.',
      'Следовательно, $\\angle A + \\angle B + \\angle C = 180^\\circ$. Ч.т.д.'
    ]
  },
  {
    id: 'inscribed-angle',
    title: 'Свойства вписанных углов',
    category: 'Окружность',
    predictionQuestion: 'Двигай точку $B$ вдоль окружности (жёлтая дуга $AC$ не меняется). Как связан вписанный $\\angle ABC$ с центральным $\\angle AOC$?',
    predictionOptions: ['$\\angle ABC = \\angle AOC$', '$\\angle ABC = \\tfrac{1}{2}\\angle AOC$ и не зависит от $B$', '$\\angle ABC = 2\\angle AOC$'],
    correctOption: 1,
    observationNote: 'Все вписанные углы на одну дугу равны между собой и всегда ровно вдвое меньше центрального.',
    strictProof: [
      'Рассмотрим случай, когда центр $O$ лежит на стороне $BC$ (общий случай сводится проведением диаметра через $B$).',
      '$\\triangle AOB$ равнобедренный ($OA = OB = R$), значит $\\angle OAB = \\angle OBA = \\alpha$.',
      'Центральный $\\angle AOC$ — внешний угол для $\\triangle AOB$, поэтому $\\angle AOC = 2\\alpha = 2\\angle ABC$. Ч.т.д.'
    ]
  },
  {
    id: 'midline',
    title: 'Средняя линия треугольника',
    category: 'Треугольники',
    predictionQuestion: '$M$ и $N$ — середины сторон $AB$ и $BC$. Как отрезок $MN$ связан с основанием $AC$?',
    predictionOptions: ['$MN = AC / 2$ и $MN \\parallel AC$', '$MN = AC / 3$', 'Зависит от углов'],
    correctOption: 0,
    observationNote: 'Двигай вершины как угодно: средняя линия всегда ровно вдвое короче основания и параллельна ему.',
    strictProof: [
      'В $\\triangle MBN$ и $\\triangle ABC$ угол $B$ общий, а $BM/BA = BN/BC = \\tfrac{1}{2}$.',
      'По второму признаку подобия $\\triangle MBN \\sim \\triangle ABC$ с коэффициентом $k = \\tfrac{1}{2}$.',
      'Отсюда $\\angle BMN = \\angle BAC$ (значит $MN \\parallel AC$) и $MN = \\tfrac{1}{2}AC$. Ч.т.д.'
    ]
  },
  {
    id: 'area-triangle',
    title: 'Площадь треугольника',
    category: 'Площади',
    predictionQuestion: 'Если двигать вершину $B$ строго вдоль «рельса», параллельного основанию $AC$, что произойдёт с площадью?',
    predictionOptions: ['Вырастет при наклоне', 'Останется неизменной: $S = \\tfrac{1}{2}ah$', 'Уменьшится'],
    correctOption: 1,
    observationNote: 'Меняется форма, но ни основание $a$, ни высота $h$ не меняются — площадь замирает на месте!',
    strictProof: [
      'Достроим $\\triangle ABC$ до параллелограмма $ABCD$, проведя через $A$ и $C$ прямые, параллельные противоположным сторонам.',
      '$\\triangle ABC = \\triangle CDA$ по трём сторонам, значит $S_{\\triangle} = \\tfrac{1}{2}S_{\\text{пар}} = \\tfrac{1}{2}ah$. Ч.т.д.'
    ]
  },
  {
    id: 'area-parallelogram',
    title: 'Площадь параллелограмма',
    category: 'Площади',
    predictionQuestion: 'Как площадь параллелограмма зависит от «наклона» при фиксированных основании $a$ и высоте $h$?',
    predictionOptions: ['Не зависит: $S = a \\cdot h$', 'Равна $a \\cdot b$', 'Зависит от диагоналей'],
    correctOption: 0,
    observationNote: 'Потяни ползунок «Переложить треугольник»: отрезанный слева кусочек идеально встаёт справа — получается прямоугольник $a \\times h$!',
    strictProof: [
      'Опустим высоты $BH$ и $CK$ на прямую $AD$.',
      'Прямоугольные $\\triangle ABH$ и $\\triangle DCK$ равны по гипотенузе ($AB = DC$) и острому углу.',
      'Переставив $\\triangle ABH$ на место $\\triangle DCK$, получим прямоугольник $HBCK$, значит $S = ah$. Ч.т.д.'
    ]
  },
  {
    id: 'area-trapezoid',
    title: 'Площадь трапеции',
    category: 'Площади',
    predictionQuestion: 'Чему равна площадь трапеции с основаниями $a, b$ и высотой $h$?',
    predictionOptions: ['$(a + b) \\cdot h$', '$\\frac{a + b}{2} \\cdot h$', '$a \\cdot b \\cdot h$'],
    correctOption: 1,
    observationNote: 'Включи «Добавить перевёрнутую копию»: две одинаковые трапеции складываются в параллелограмм площадью $(a+b)\\cdot h$ — значит одна трапеция равна половине!',
    strictProof: [
      'Проведём диагональ $AC$, разбивающую трапецию на два треугольника с основаниями $a$ и $b$ и общей высотой $h$.',
      '$S = \\tfrac{1}{2}ah + \\tfrac{1}{2}bh = \\frac{a + b}{2} \\cdot h$. Ч.т.д.'
    ]
  },
  {
    id: 'trapezoid-midline',
    title: 'Средняя линия трапеции',
    category: 'Площади',
    predictionQuestion: 'Чему равна длина отрезка, соединяющего середины боковых сторон трапеции с основаниями $a$ и $b$?',
    predictionOptions: ['$\\frac{a + b}{2}$', '$\\frac{b - a}{2}$', '$\\sqrt{ab}$'],
    correctOption: 0,
    observationNote: 'Диагональ делит среднюю линию на две средние линии треугольников: синюю ($b/2$) и зелёную ($a/2$). Вместе $(a+b)/2$!',
    strictProof: [
      'Проведём диагональ $BD$; она делит среднюю линию $MN$ точкой $K$ на средние линии $\\triangle ABD$ и $\\triangle BCD$.',
      '$MK = \\tfrac{b}{2}$, $KN = \\tfrac{a}{2} \\implies MN = \\frac{a + b}{2}$. Ч.т.д.'
    ]
  },
  {
    id: 'tangent-theorem',
    title: 'Теорема о касательной',
    category: 'Окружность',
    predictionQuestion: 'Какой угол образует радиус, проведённый в точку касания, с касательной прямой?',
    predictionOptions: ['$60^\\circ$', '$90^\\circ$ (перпендикуляр)', 'Зависит от радиуса'],
    correctOption: 1,
    observationNote: 'Посмотри на красный отрезок $OP$: любая другая точка на касательной дальше от центра, чем точка $T$, поэтому кратчайший путь $OT$ обязан идти под $90^\\circ$!',
    strictProof: [
      'Если бы радиус $OT$ не был перпендикулярен касательной $l$, то перпендикуляр $OH$ был бы короче радиуса ($OH < R$).',
      'Тогда точка $H$ лежала бы внутри круга, и прямая $l$ пересекла бы окружность в двух точках — противоречие. Ч.т.д.'
    ]
  },
  {
    id: 'chord-theorem',
    title: 'Свойства пересекающихся хорд',
    category: 'Окружность',
    predictionQuestion: 'Хорды $AB$ и $CD$ пересекаются в точке $E$. Какое равенство всегда сохраняется?',
    predictionOptions: ['$AE + EB = CE + ED$', '$AE \\cdot EB = CE \\cdot ED$', '$AE / EB = CE / ED$'],
    correctOption: 1,
    observationNote: 'Меняй наклон и положение точки $E$: произведение синей и бирюзовой частей всегда совпадает с произведением зелёной и жёлтой!',
    strictProof: [
      'Соединим $A$ с $C$ и $B$ с $D$. В $\\triangle AEC$ и $\\triangle DEB$: $\\angle AEC = \\angle DEB$ (вертикальные), $\\angle CAE = \\angle BDE$ (вписанные на дугу $BC$).',
      'Значит $\\triangle AEC \\sim \\triangle DEB \\implies \\frac{AE}{DE} = \\frac{CE}{BE} \\implies AE \\cdot EB = CE \\cdot ED$. Ч.т.д.'
    ]
  },
  {
    id: 'similarity',
    title: 'Подобие треугольников',
    category: 'Подобие',
    predictionQuestion: 'Если два угла одного треугольника соответственно равны двум углам другого, что верно для сторон?',
    predictionOptions: ['Стороны равны', 'Все отношения сторон равны одному числу $k$', 'Связи нет'],
    correctOption: 1,
    observationNote: 'Равные углы «замораживают» форму — менять можно только общий масштаб $k$ (как при зуме фотографии).',
    strictProof: [
      'Так как сумма углов $180^\\circ$, равны и третьи углы.',
      'Наложив равный угол меньшего треугольника на больший, получим параллельные противоположные стороны.',
      'По теореме Фалеса отношения всех трёх пар сторон равны $k$. Ч.т.д.'
    ]
  },
  {
    id: 'similar-areas',
    title: 'Отношения площадей подобных фигур',
    category: 'Подобие',
    predictionQuestion: 'Если увеличить все стороны треугольника в $k = 2$ раза, во сколько раз вырастет площадь?',
    predictionOptions: ['В 2 раза', 'В 4 раза ($k^2$)', 'В 8 раз'],
    correctOption: 1,
    observationNote: 'Просто посчитай плитки внутри большого треугольника: при $k = 2$ влезает 4 штуки, при $k = 3$ — ровно 9!',
    strictProof: [
      'Основание растёт в $k$ раз ($a_1 = ka$) и высота растёт в $k$ раз ($h_1 = kh$).',
      '$S_1 = \\tfrac{1}{2}(ka)(kh) = k^2 \\cdot (\\tfrac{1}{2}ah) = k^2 S$. Ч.т.д.'
    ]
  },
  {
    id: 'isosceles',
    title: 'Свойства равнобедренного треугольника',
    category: 'Треугольники',
    predictionQuestion: 'В равнобедренном треугольнике ($AC = BC$) проведена медиана $CM$ к основанию $AB$. Чем ещё она является?',
    predictionOptions: ['Только медианой', 'И биссектрисой, и высотой', 'Средней линией'],
    correctOption: 1,
    observationNote: 'Если сложить такой треугольник пополам вдоль $CM$, левая и правая половины идеально совпадут!',
    strictProof: [
      '$\\triangle ACM = \\triangle BCM$ по трём сторонам ($AC = BC$, $AM = BM$, $CM$ общая).',
      'Отсюда $\\angle ACM = \\angle BCM$ (биссектриса) и $\\angle AMC = \\angle BMC = 90^\\circ$ (высота). Ч.т.д.'
    ]
  },
  {
    id: 'medians',
    title: 'Свойства медиан треугольника',
    category: 'Треугольники',
    predictionQuestion: 'В каком отношении точка пересечения медиан $O$ делит каждую медиану от вершины?',
    predictionOptions: ['$1 : 1$', '$2 : 1$', '$3 : 1$'],
    correctOption: 1,
    observationNote: 'Синий отрезок $AO$ (от вершины до точки $O$) всегда ровно в 2 раза длиннее жёлтого $OM$!',
    strictProof: [
      'Проведём среднюю линию $MN$ к стороне $AC$: $MN \\parallel AC$ и $MN = \\tfrac{1}{2}AC$.',
      '$\\triangle AOC \\sim \\triangle MON$ по двум углам с коэффициентом $k = AC/MN = 2$.',
      'Значит $AO / OM = CO / ON = 2 / 1$. Ч.т.д.'
    ]
  },
  {
    id: 'bisectors',
    title: 'Свойства биссектрисы',
    category: 'Треугольники',
    predictionQuestion: 'Любая точка на биссектрисе угла равноудалена от…',
    predictionOptions: ['Вершины и середины', 'Сторон этого угла', 'Противоположных вершин'],
    correctOption: 1,
    observationNote: 'Все три красных перпендикуляра из центра $I$ одинаковы — поэтому вокруг него идеально вписывается зелёная окружность!',
    strictProof: [
      'Опустим перпендикуляры $MK$ и $ML$ из точки $M$ биссектрисы на стороны угла.',
      'Прямоугольные $\\triangle AMK = \\triangle AML$ по гипотенузе $AM$ и углу $\\angle KAM = \\angle LAM \\implies MK = ML$. Ч.т.д.'
    ]
  },
  {
    id: 'congruence',
    title: 'Признаки равенства треугольников',
    category: 'Треугольники',
    predictionQuestion: 'Какой набор данных НЕ гарантирует равенство двух треугольников?',
    predictionOptions: ['Три стороны (ССС)', 'Две стороны и угол между ними (СУС)', 'Три равных угла (УУУ)'],
    correctOption: 2,
    observationNote: 'Включи режим «УУУ» и подвигай масштаб: углы остаются точно теми же, а размеры треугольника меняются!',
    strictProof: [
      'Контрпример: два равносторонних треугольника со сторонами $2$ и $5$ имеют равные углы ($60^\\circ, 60^\\circ, 60^\\circ$), но не равны.',
      'А признаки СУС, УСУ и ССС жёстко фиксируют форму и размер треугольника. Ч.т.д.'
    ]
  }
]

function dist(ax: number, ay: number, bx: number, by: number) {
  return Math.hypot(bx - ax, by - ay)
}

function angleDeg(ax: number, ay: number, vx: number, vy: number, bx: number, by: number) {
  const u1 = ax - vx, u2 = ay - vy, v1 = bx - vx, v2 = by - vy
  const d = Math.hypot(u1, u2) * Math.hypot(v1, v2)
  if (d < 1e-6) return 0
  return (Math.acos(Math.max(-1, Math.min(1, (u1 * v1 + u2 * v2) / d))) * 180) / Math.PI
}

export function GeometryLab({ initial = 'pythagoras', embedded = false }: { initial?: GeometryTheoremId; embedded?: boolean }) {
  const [activeId, setActiveId] = useState<GeometryTheoremId>(initial)
  const [prediction, setPrediction] = useState<number | null>(null)
  const [showProof, setShowProof] = useState(false)

  const [state, setState] = useState<GeoState>({
    legA: 72,
    legB: 96,
    tri: { A: { x: 85, y: 230 }, B: { x: 215, y: 74 }, C: { x: 375, y: 230 } },
    circleB: -1.35,
    arcHalf: 0.85,
    chordShift: 30,
    chordAngle: 0.95,
    simK: 2,
    trapA: 96,
    trapB: 210,
    trapH: 104,
    paraSlide: 0,
    trapCopy: false,
    congMode: 'AAA',
    congScale: 1.35,
    isoHalf: 112,
    isoH: 145
  })

  const [dragging, setDragging] = useState<string | null>(null)
  const theorem = GEOMETRY_THEOREMS.find(t => t.id === activeId) || GEOMETRY_THEOREMS[0]
  const uScale = 20

  const switchTheorem = (id: GeometryTheoremId) => {
    setActiveId(id)
    setPrediction(null)
    setShowProof(false)
  }

  const startDrag = (name: string) => (e: React.PointerEvent<SVGCircleElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(name)
  }

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 460
    const y = ((e.clientY - rect.top) / rect.height) * 280

    setState(prev => {
      if (dragging === 'pythA') return { ...prev, legB: Math.max(40, Math.min(130, x - 166)) }
      if (dragging === 'pythB') return { ...prev, legA: Math.max(40, Math.min(92, 204 - y)) }
      if (dragging === 'circleB') return { ...prev, circleB: Math.atan2(y - 140, x - 230) }
      if (dragging === 'triA' || dragging === 'triB' || dragging === 'triC') {
        const k = dragging.slice(3) as 'A' | 'B' | 'C'
        return {
          ...prev,
          tri: {
            ...prev.tri,
            [k]: {
              x: Math.max(30, Math.min(430, x)),
              y: activeId === 'area-triangle' && k === 'B' ? prev.tri.B.y : Math.max(32, Math.min(250, y))
            }
          }
        }
      }
      return prev
    })
  }

  const pa = state.legA / uScale
  const pb = state.legB / uScale
  const pc = Math.hypot(pa, pb)
  const angA = angleDeg(state.tri.B.x, state.tri.B.y, state.tri.A.x, state.tri.A.y, state.tri.C.x, state.tri.C.y)
  const angB = angleDeg(state.tri.A.x, state.tri.A.y, state.tri.B.x, state.tri.B.y, state.tri.C.x, state.tri.C.y)
  const angC = angleDeg(state.tri.A.x, state.tri.A.y, state.tri.C.x, state.tri.C.y, state.tri.B.x, state.tri.B.y)
  const M_ab = { x: (state.tri.A.x + state.tri.B.x) / 2, y: (state.tri.A.y + state.tri.B.y) / 2 }
  const N_bc = { x: (state.tri.B.x + state.tri.C.x) / 2, y: (state.tri.B.y + state.tri.C.y) / 2 }
  const O_c = { x: (state.tri.A.x + state.tri.B.x + state.tri.C.x) / 3, y: (state.tri.A.y + state.tri.B.y + state.tri.C.y) / 3 }
  const R = 95, ox = 230, oy = 140
  const pA = { x: ox + R * Math.cos(Math.PI / 2 + state.arcHalf), y: oy + R * Math.sin(Math.PI / 2 + state.arcHalf) }
  const pC = { x: ox + R * Math.cos(Math.PI / 2 - state.arcHalf), y: oy + R * Math.sin(Math.PI / 2 - state.arcHalf) }
  const pB = { x: ox + R * Math.cos(state.circleB), y: oy + R * Math.sin(state.circleB) }
  const centralDeg = Math.round((2 * state.arcHalf * 180) / Math.PI)
  const inscrDeg = angleDeg(pA.x, pA.y, pB.x, pB.y, pC.x, pC.y)

  // Live chord lengths for chord-theorem readout
  const Rch = 98
  const chordLens = (() => {
    const inter = (ang: number) => {
      const dx = Math.cos(ang), dy = Math.sin(ang)
      const ex = state.chordShift, ey = 0
      const b = 2 * ex * dx
      const c = ex * ex + ey * ey - Rch * Rch
      const d = Math.sqrt(Math.max(0, b * b - 4 * c))
      return [Math.abs((-b - d) / 2) / uScale, Math.abs((-b + d) / 2) / uScale]
    }
    const [ae, eb] = inter(-0.22)
    const [ce, ed] = inter(state.chordAngle)
    return { ae, eb, ce, ed }
  })()

  const readoutTex = (() => {
    switch (activeId) {
      case 'pythagoras':
        return `a^2 + b^2 = ${(pa * pa).toFixed(1)} + ${(pb * pb).toFixed(1)} = ${(pa * pa + pb * pb).toFixed(1)} = c^2`
      case 'triangle-sum':
        return `\\angle A + \\angle B + \\angle C = ${angA.toFixed(0)}^\\circ + ${angB.toFixed(0)}^\\circ + ${angC.toFixed(0)}^\\circ = 180^\\circ`
      case 'inscribed-angle':
        return `\\angle AOC = ${centralDeg}^\\circ, \\quad \\angle ABC = ${inscrDeg.toFixed(1)}^\\circ = \\tfrac{1}{2}\\angle AOC`
      case 'tangent-theorem':
        return `OT \\perp l \\implies \\angle O = 90^\\circ, \\quad OP > R`
      case 'chord-theorem':
        return `AE \\cdot EB = ${chordLens.ae.toFixed(2)}\\cdot${chordLens.eb.toFixed(2)} = ${(chordLens.ae * chordLens.eb).toFixed(1)} = CE \\cdot ED`
      case 'midline':
        return `MN = ${(dist(M_ab.x, M_ab.y, N_bc.x, N_bc.y) / uScale).toFixed(2)}, \\quad AC = ${(dist(state.tri.A.x, state.tri.A.y, state.tri.C.x, state.tri.C.y) / uScale).toFixed(2)}, \\quad \\frac{MN}{AC} = \\frac{1}{2}`
      case 'medians':
        return `AO = ${(dist(state.tri.A.x, state.tri.A.y, O_c.x, O_c.y) / uScale).toFixed(2)}, \\quad OM = ${(dist(O_c.x, O_c.y, N_bc.x, N_bc.y) / uScale).toFixed(2)}, \\quad \\frac{AO}{OM} = 2`
      case 'area-triangle':
        return `S = \\tfrac{1}{2} \\cdot ${(250 / uScale).toFixed(1)} \\cdot ${((228 - 84) / uScale).toFixed(1)} = ${((250 * 144) / 2 / uScale / uScale).toFixed(1)}`
      case 'area-parallelogram':
        return `S = a \\cdot h = ${(state.trapB / uScale).toFixed(1)} \\cdot ${(state.trapH / uScale).toFixed(1)} = ${((state.trapB / uScale) * (state.trapH / uScale)).toFixed(1)}`
      case 'area-trapezoid':
      case 'trapezoid-midline':
        return `m = \\frac{${(state.trapA / uScale).toFixed(1)} + ${(state.trapB / uScale).toFixed(1)}}{2} = ${(((state.trapA + state.trapB) / 2) / uScale).toFixed(2)}, \\quad S = m\\cdot h = ${((((state.trapA + state.trapB) / 2) / uScale) * (state.trapH / uScale)).toFixed(1)}`
      case 'similarity':
        return `\\frac{a_1}{a} = \\frac{b_1}{b} = k = ${state.simK.toFixed(2)}`
      case 'similar-areas': {
        const ki = Math.max(1, Math.min(3, Math.round(state.simK)))
        return `k = ${ki} \\implies \\frac{S_2}{S_1} = k^2 = ${ki * ki}`
      }
      case 'isosceles':
        return `AC = BC, \\quad AM = MB = ${(state.isoHalf / uScale).toFixed(1)}, \\quad CM \\perp AB`
      case 'bisectors':
        return `IK = IL = IM = r \\quad (\\text{центр вписанной окружности})`
      default:
        return state.congMode === 'AAA' ? `\\text{УУУ: углы равны, но } \\triangle_1 \\not\\equiv \\triangle_2` : `\\text{${state.congMode}: } \\triangle_1 = \\triangle_2`
    }
  })()

  return (
    <div className="stack">
      {!embedded && (
        <div className="row" style={{ gap: 8 }}>
          <label style={{ flex: 1 }}>
            Выбери интерактивную теорему ({GEOMETRY_THEOREMS.length} уникальных чертежей)
            <select value={activeId} onChange={e => switchTheorem(e.target.value as GeometryTheoremId)}>
              {GEOMETRY_THEOREMS.map(t => (
                <option key={t.id} value={t.id}>{t.category} · {t.title}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            style={{ alignSelf: 'end' }}
            onClick={() => setState(s => ({
              ...s,
              legA: 72, legB: 96,
              tri: { A: { x: 85, y: 230 }, B: { x: 215, y: 74 }, C: { x: 375, y: 230 } },
              circleB: -1.35, arcHalf: 0.85, chordShift: 30, chordAngle: 0.95,
              simK: 2, paraSlide: 0, trapCopy: false, congScale: 1.35
            }))}
          >
            <RotateCcw size={15} /> Сброс
          </button>
        </div>
      )}

      {/* Step 1: Prediction */}
      <BrilliantStepCard badge="Шаг 1 · Предскажи" badgeTone="blue" title={theorem.title}>
        <p style={{ margin: 0, fontWeight: 600 }}>
          <MathText text={theorem.predictionQuestion} />
        </p>
        <BrilliantChoiceGrid
          options={theorem.predictionOptions}
          selected={prediction}
          correct={theorem.correctOption}
          revealed={prediction !== null}
          onSelect={setPrediction}
        />
        {prediction !== null && (
          <BrilliantFeedbackBanner
            ok={prediction === theorem.correctOption}
            title={prediction === theorem.correctOption ? 'Отличная интуиция!' : 'Хорошая попытка!'}
            summary="Теперь проверь это своими руками на живом чертеже ниже."
          />
        )}
      </BrilliantStepCard>

      {/* Step 2: Unique Interactive Dynamic Geometry Canvas */}
      <BrilliantStepCard badge="Шаг 2 · Потрогай чертёж" badgeTone="green" icon={<Eye size={13} />}>
        <div className="br-canvas">
          <svg
            viewBox="0 0 460 280"
            width="100%"
            style={{ touchAction: 'none', userSelect: 'none' }}
            onPointerMove={handleSvgPointerMove}
            onPointerUp={() => setDragging(null)}
            onPointerLeave={() => setDragging(null)}
          >
            {renderGeometryFigure(activeId, state, uScale, startDrag)}
          </svg>
        </div>

        {/* Theorem-specific interactive sliders/toggles */}
        {activeId === 'inscribed-angle' && (
          <label>Раствор дуги AC ({centralDeg}°)<input type="range" min={0.35} max={1.35} step={0.05} value={state.arcHalf} onChange={e => setState(s => ({ ...s, arcHalf: +e.target.value }))} /></label>
        )}
        {activeId === 'chord-theorem' && (
          <div className="two-col">
            <label>Сдвиг точки E<input type="range" min={-55} max={55} value={state.chordShift} onChange={e => setState(s => ({ ...s, chordShift: +e.target.value }))} /></label>
            <label>Поворот хорды CD<input type="range" min={0.45} max={2.35} step={0.05} value={state.chordAngle} onChange={e => setState(s => ({ ...s, chordAngle: +e.target.value }))} /></label>
          </div>
        )}
        {activeId === 'congruence' && (
          <div className="stack" style={{ gap: 8 }}>
            <div className="flex">
              {(['SSS', 'SAS', 'ASA', 'AAA'] as const).map((m, i) => (
                <button key={m} type="button" aria-pressed={state.congMode === m} onClick={() => setState(s => ({ ...s, congMode: m }))}>
                  {['ССС (3 стороны)', 'СУС', 'УСУ', 'УУУ (3 угла)'][i]}
                </button>
              ))}
            </div>
            {state.congMode === 'AAA' && (
              <label>Масштаб второго треугольника (×{state.congScale.toFixed(1)})<input type="range" min={0.7} max={1.5} step={0.1} value={state.congScale} onChange={e => setState(s => ({ ...s, congScale: +e.target.value }))} /></label>
            )}
          </div>
        )}
        {activeId === 'isosceles' && (
          <div className="two-col">
            <label>Половина основания<input type="range" min={55} max={165} value={state.isoHalf} onChange={e => setState(s => ({ ...s, isoHalf: +e.target.value }))} /></label>
            <label>Высота CM<input type="range" min={75} max={185} value={state.isoH} onChange={e => setState(s => ({ ...s, isoH: +e.target.value }))} /></label>
          </div>
        )}
        {activeId === 'area-parallelogram' && (
          <div className="row" style={{ gap: 10 }}>
            <label style={{ flex: 1 }}>Переложить треугольник ({Math.round(state.paraSlide * 100)}%)<input type="range" min={0} max={1} step={0.05} value={state.paraSlide} onChange={e => setState(s => ({ ...s, paraSlide: +e.target.value }))} /></label>
            <button type="button" className="br-btn-blue" onClick={() => setState(s => ({ ...s, paraSlide: s.paraSlide > 0.5 ? 0 : 1 }))}>
              {state.paraSlide > 0.5 ? 'Назад' : 'Сложить в прямоугольник!'}
            </button>
          </div>
        )}
        {activeId === 'area-trapezoid' && (
          <button type="button" aria-pressed={state.trapCopy} style={{ alignSelf: 'start' }} onClick={() => setState(s => ({ ...s, trapCopy: !s.trapCopy }))}>
            {state.trapCopy ? 'Скрыть копию' : 'Добавить перевёрнутую копию!'}
          </button>
        )}
        {['area-trapezoid', 'trapezoid-midline', 'area-parallelogram'].includes(activeId) && (
          <div className="two-col">
            {activeId !== 'area-parallelogram' && (
              <label>Верхнее a = {(state.trapA / uScale).toFixed(1)}<input type="range" min={40} max={170} value={state.trapA} onChange={e => setState(s => ({ ...s, trapA: +e.target.value }))} /></label>
            )}
            <label>Основание b = {(state.trapB / uScale).toFixed(1)}<input type="range" min={100} max={280} value={state.trapB} onChange={e => setState(s => ({ ...s, trapB: +e.target.value }))} /></label>
            <label>Высота h = {(state.trapH / uScale).toFixed(1)}<input type="range" min={55} max={140} value={state.trapH} onChange={e => setState(s => ({ ...s, trapH: +e.target.value }))} /></label>
          </div>
        )}
        {activeId === 'similarity' && (
          <label>Коэффициент подобия k = {state.simK.toFixed(1)}<input type="range" min={1} max={2.5} step={0.25} value={state.simK} onChange={e => setState(s => ({ ...s, simK: +e.target.value }))} /></label>
        )}
        {activeId === 'similar-areas' && (
          <div className="flex">
            {[1, 2, 3].map(k => (
              <button key={k} type="button" aria-pressed={Math.round(state.simK) === k} onClick={() => setState(s => ({ ...s, simK: k }))}>
                k = {k} ({k * k} плиток!)
              </button>
            ))}
          </div>
        )}

        <div className="br-formula-box">
          <div className="br-formula-main"><MathTex tex={readoutTex} display /></div>
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>
          <MathText text={theorem.observationNote} />
        </p>
      </BrilliantStepCard>

      {/* Step 3: Strict Proof */}
      <BrilliantStepCard badge="Шаг 3 · Строгое доказательство" badgeTone="purple" icon={<ShieldCheck size={13} />}>
        <div className="row">
          <strong style={{ fontSize: 14.5 }}>Почему это работает ВСЕГДА, а не только на этом чертеже?</strong>
          <button type="button" className={showProof ? '' : 'primary'} onClick={() => setShowProof(p => !p)}>
            {showProof ? 'Скрыть доказательство' : 'Показать строгое доказательство'}
          </button>
        </div>
        <div className="br-callout is-purple">
          <Sparkles size={14} style={{ marginRight: 6 }} />
          Чертёж даёт уверенность на примерах, а доказательство гарантирует истинность для <b>бесконечного</b> числа любых таких фигур!
        </div>
        {showProof && (
          <ol className="solve-steps" style={{ margin: 0 }}>
            {theorem.strictProof.map((step, i) => (
              <li key={i} style={{ padding: '4px 0' }}>
                <MathText text={step} />
              </li>
            ))}
          </ol>
        )}
        {!embedded && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => {
                const idx = GEOMETRY_THEOREMS.findIndex(t => t.id === activeId)
                switchTheorem(GEOMETRY_THEOREMS[(idx + 1) % GEOMETRY_THEOREMS.length].id)
              }}
            >
              Следующая теорема <ArrowRight size={15} />
            </button>
          </div>
        )}
      </BrilliantStepCard>
    </div>
  )
}
