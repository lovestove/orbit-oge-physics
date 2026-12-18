import { useState } from 'react'
import { Check, Eye, ShieldCheck, RotateCcw, Sparkles } from 'lucide-react'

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
    predictionQuestion: 'Потяни вершины прямоугольного треугольника (угол C всегда 90°!). Как связаны площади квадратов на катетах a², b² и на гипотенузе c²?',
    predictionOptions: ['a² + b² = c² всегда', 'a + b = c', 'a² + b² > c²'],
    correctOption: 0,
    observationNote: 'Как бы ты ни меняла длины катетов, сохраняя прямой угол C = 90°, сумма a² + b² в точности равна c².',
    strictProof: [
      'Построим квадрат со стороной (a + b) и впишем в него 4 равных прямоугольных треугольника (a, b, c).',
      'В центре образуется четырёхугольник со сторонами c и углами 180° − (α + β) = 90° — это квадрат площади c².',
      'С одной стороны площадь большого квадрата равна (a + b)² = a² + 2ab + b².',
      'С другой — сумме площадей: c² + 4 · (½ab) = c² + 2ab.',
      'Вычитая 2ab из обеих частей, получаем a² + b² = c². Ч.т.д.'
    ]
  },
  {
    id: 'triangle-sum',
    title: 'Сумма углов треугольника',
    category: 'Треугольники',
    predictionQuestion: 'Если перетаскивать вершины A, B, C любого треугольника, как меняется сумма ∠A + ∠B + ∠C?',
    predictionOptions: ['Растёт с размером сторон', 'Всегда остаётся ровно 180°', 'Зависит от того, тупоугольный ли он'],
    correctOption: 1,
    observationNote: 'При любом положении вершин A, B, C сумма измеренных углов остаётся 180°.',
    strictProof: [
      'Проведём через вершину B прямую l, параллельную основанию AC.',
      'Углы при прямой l, образованные сторонами BA и BC, равны ∠A и ∠C как накрест лежащие при l ∥ AC.',
      'Вместе с углом ∠B они образуют развёрнутый угол на прямой l, равный 180°.',
      'Следовательно, ∠A + ∠B + ∠C = 180°. Ч.т.д.'
    ]
  },
  {
    id: 'inscribed-angle',
    title: 'Свойства вписанных углов',
    category: 'Окружность',
    predictionQuestion: 'Двигай точку B вдоль окружности (дуга AC не меняется). Как связан вписанный угол ∠ABC с центральным ∠AOC?',
    predictionOptions: ['∠ABC = ∠AOC', '∠ABC = ½ ∠AOC и не зависит от положения B', '∠ABC = 2 ∠AOC'],
    correctOption: 1,
    observationNote: 'Все вписанные углы на одну дугу равны между собой и вдвое меньше центрального.',
    strictProof: [
      'Рассмотрим случай, когда центр O лежит на стороне BC (общий случай сводится проведением диаметра через B).',
      '△AOB равнобедренный (OA = OB = R), значит ∠OAB = ∠OBA = α.',
      'Центральный ∠AOC — внешний угол для △AOB, поэтому ∠AOC = α + α = 2α = 2∠ABC. Ч.т.д.'
    ]
  },
  {
    id: 'midline',
    title: 'Средняя линия треугольника',
    category: 'Треугольники',
    predictionQuestion: 'M и N — середины сторон AB и BC. Как длина отрезка MN связана с основанием AC?',
    predictionOptions: ['MN = AC / 2 и MN ∥ AC', 'MN = AC / 3', 'Зависит от углов'],
    correctOption: 0,
    observationNote: 'При любом перемещении вершин отношение MN / AC остаётся 0,500.',
    strictProof: [
      'В △MBN и △ABC угол B общий, а BM/BA = BN/BC = 1/2.',
      'По второму признаку подобия △MBN ~ △ABC с коэффициентом k = 1/2.',
      'Отсюда ∠BMN = ∠BAC (значит MN ∥ AC) и MN = ½ AC. Ч.т.д.'
    ]
  },
  {
    id: 'area-triangle',
    title: 'Площадь треугольника',
    category: 'Площади',
    predictionQuestion: 'Если двигать вершину B строго параллельно основанию AC (высота h не меняется), что происходит с площадью треугольника?',
    predictionOptions: ['Увеличивается при наклоне', 'Остаётся неизменной: S = ½ah', 'Уменьшается'],
    correctOption: 1,
    observationNote: 'Все треугольники с одинаковым основанием и вершиной на параллельной прямой имеют равные площади!',
    strictProof: [
      'Достроим △ABC до параллелограмма ABCD, проведя через A и C прямые, параллельные противоположным сторонам.',
      '△ABC = △CDA по трём сторонам, значит S_△ = ½ S_пар = ½ · a · h. Ч.т.д.'
    ]
  },
  {
    id: 'area-parallelogram',
    title: 'Площадь параллелограмма',
    category: 'Площади',
    predictionQuestion: 'Как площадь параллелограмма зависит от его «наклона» при фиксированном основании a и высоте h?',
    predictionOptions: ['Не зависит: S = a · h', 'Равна произведению сторон a · b', 'Зависит от длины диагоналей'],
    correctOption: 0,
    observationNote: 'Отрезав прямоугольный треугольник слева и приставив его справа, получаем равновеликий прямоугольник a × h.',
    strictProof: [
      'Опустим две высоты BH и CK на прямую AD.',
      'Прямоугольные треугольники △ABH и △DCK равны по гипотенузе (AB = DC) и острому углу.',
      'Переставив △ABH на место △DCK, получим прямоугольник HBCK со сторонами a и h, значит S = a · h. Ч.т.д.'
    ]
  },
  {
    id: 'area-trapezoid',
    title: 'Площадь трапеции',
    category: 'Площади',
    predictionQuestion: 'Как выражается площадь трапеции с основаниями a, b и высотой h?',
    predictionOptions: ['(a + b) · h', '((a + b) / 2) · h', 'a · b · h'],
    correctOption: 1,
    observationNote: 'Диагональ разбивает трапецию на два треугольника с основаниями a и b и общей высотой h.',
    strictProof: [
      'Проведём диагональ AC, разбивающую трапецию ABCD на △ABC (основание a, высота h) и △ACD (основание b, высота h).',
      'S = S_ABC + S_ACD = ½ah + ½bh = ((a + b) / 2) · h. Ч.т.д.'
    ]
  },
  {
    id: 'trapezoid-midline',
    title: 'Средняя линия трапеции',
    category: 'Площади',
    predictionQuestion: 'Чему равна длина отрезка, соединяющего середины боковых сторон трапеции с основаниями a и b?',
    predictionOptions: ['(a + b) / 2', '(b − a) / 2', '√(ab)'],
    correctOption: 0,
    observationNote: 'Средняя линия трапеции параллельна основаниям и равна их среднему арифметическому.',
    strictProof: [
      'Проведём диагональ BD; она делит среднюю линию MN точкой K на средние линии двух треугольников △ABD и △BCD.',
      'MK = b/2, KN = a/2 ⇒ MN = (a + b) / 2. Ч.т.д.'
    ]
  },
  {
    id: 'tangent-theorem',
    title: 'Теорема о касательной',
    category: 'Окружность',
    predictionQuestion: 'Какой угол всегда образует радиус, проведённый в точку касания, с касательной к окружности?',
    predictionOptions: ['60°', '90° (перпендикуляр)', 'Зависит от радиуса'],
    correctOption: 1,
    observationNote: 'Касательная и радиус в точку касания всегда образуют прямой угол 90°.',
    strictProof: [
      'Если бы радиус OA не был перпендикулярен касательной l, то перпендикуляр OH из центра к l был бы короче радиуса (OH < R).',
      'Тогда точка H лежала бы внутри круга, и прямая l пересекла бы окружность в двух точках — противоречие определению касательной. Ч.т.д.'
    ]
  },
  {
    id: 'chord-theorem',
    title: 'Свойства пересекающихся хорд',
    category: 'Окружность',
    predictionQuestion: 'Хорды AB и CD пересекаются в точке E. Какое равенство сохраняется при повороте хорд?',
    predictionOptions: ['AE + EB = CE + ED', 'AE · EB = CE · ED', 'AE / EB = CE / ED'],
    correctOption: 1,
    observationNote: 'Произведение отрезков одной хорды всегда равно произведению отрезков другой!',
    strictProof: [
      'Соединим A с C и B с D. В △AEC и △DEB: ∠AEC = ∠DEB (вертикальные), ∠CAE = ∠BDE (вписанные на дугу BC).',
      'Следовательно △AEC ~ △DEB по двум углам ⇒ AE/DE = CE/BE ⇒ AE · EB = CE · ED. Ч.т.д.'
    ]
  },
  {
    id: 'similarity',
    title: 'Подобие треугольников',
    category: 'Подобие',
    predictionQuestion: 'Если два угла одного треугольника соответственно равны двум углам другого, что верно для их сторон?',
    predictionOptions: ['Стороны равны', 'Отношения сходственных сторон одинаковы (= k)', 'Связи нет'],
    correctOption: 1,
    observationNote: 'Равные углы фиксируют форму треугольника с точностью до масштаба k.',
    strictProof: [
      'Сумма углов 180°, значит равны и третьи углы.',
      'Наложив равный угол меньшего треугольника на больший, получим параллельные противоположные стороны по соответственным углам.',
      'По теореме Фалеса о пропорциональных отрезках отношения всех трёх пар сторон равны k. Ч.т.д.'
    ]
  },
  {
    id: 'similar-areas',
    title: 'Отношения площадей подобных фигур',
    category: 'Подобие',
    predictionQuestion: 'Если увеличить все стороны треугольника в k = 2 раза, во сколько раз вырастет его площадь?',
    predictionOptions: ['В 2 раза', 'В 4 раза (k²)', 'В 8 раз'],
    correctOption: 1,
    observationNote: 'И основание, и высота растут в k раз → площадь растёт в k · k = k² раз!',
    strictProof: [
      'Пусть основания a₁ = ka, высоты h₁ = kh (из подобия треугольников, образованных высотами).',
      'S₁ = ½ a₁h₁ = ½ (ka)(kh) = k² · (½ ah) = k² S. Ч.т.д.'
    ]
  },
  {
    id: 'isosceles',
    title: 'Свойства равнобедренного треугольника',
    category: 'Треугольники',
    predictionQuestion: 'В равнобедренном треугольнике (AC = BC) проведена медиана CM к основанию AB. Чем ещё она является?',
    predictionOptions: ['Только медианой', 'И биссектрисой, и высотой', 'Средней линией'],
    correctOption: 1,
    observationNote: 'Симметрия равнобедренного треугольника совмещает медиану, биссектрису и высоту к основанию.',
    strictProof: [
      '△ACM = △BCM по трём сторонам (AC = BC, AM = BM, CM общая).',
      'Отсюда ∠ACM = ∠BCM (биссектриса) и ∠AMC = ∠BMC = 180°/2 = 90° (высота). Ч.т.д.'
    ]
  },
  {
    id: 'medians',
    title: 'Свойства медиан треугольника',
    category: 'Треугольники',
    predictionQuestion: 'В каком отношении точка пересечения медиан делит каждую медиану, считая от вершины?',
    predictionOptions: ['1 : 1', '2 : 1', '3 : 1'],
    correctOption: 1,
    observationNote: 'Центроид O всегда делит каждую медиану в отношении 2 : 1 от вершины и является центром масс!',
    strictProof: [
      'Проведём среднюю линию MN к стороне AC; MN ∥ AC и MN = ½ AC.',
      '△AOC ~ △MON по двум углам (накрест лежащие) с коэффициентом k = AC / MN = 2.',
      'Значит AO / OM = CO / ON = 2 / 1. Ч.т.д.'
    ]
  },
  {
    id: 'bisectors',
    title: 'Свойства биссектрисы',
    category: 'Треугольники',
    predictionQuestion: 'Любая точка на биссектрисе угла равноудалена от…',
    predictionOptions: ['Вершины и середины', 'Сторон этого угла', 'Противоположных вершин'],
    correctOption: 1,
    observationNote: 'Точка пересечения трёх биссектрис — центр вписанной окружности (равноудалена от всех трёх сторон).',
    strictProof: [
      'Опустим перпендикуляры MK и ML из точки M биссектрисы на стороны угла.',
      'Прямоугольные △AMK и △AML равны по гипотенузе AM и острому углу ∠KAM = ∠LAM ⇒ MK = ML. Ч.т.д.'
    ]
  },
  {
    id: 'congruence',
    title: 'Признаки равенства треугольников',
    category: 'Треугольники',
    predictionQuestion: 'Какой набор данных НЕ гарантирует равенство двух треугольников?',
    predictionOptions: ['Три стороны (ССС)', 'Две стороны и угол между ними (СУС)', 'Три равных угла (УУУ)'],
    correctOption: 2,
    observationNote: 'Три угла задают только подобие — треугольник можно масштабировать, не меняя углов!',
    strictProof: [
      'Контрпример: равносторонние треугольники со сторонами 2 и 5 имеют одинаковые углы (60°, 60°, 60°), но не равны.',
      'А признаки СУС, УСУ и ССС однозначно фиксируют жесткую конструкцию треугольника на плоскости. Ч.т.д.'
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

  // Constrained interactive geometry state
  // Right triangle (Pythagoras): C fixed at (130, 210), A slides along X (y=210), B slides along Y (x=130) -> ALWAYS 90°!
  const [legA, setLegA] = useState(120) // vertical BC
  const [legB, setLegB] = useState(160) // horizontal AC
  // Free draggable triangle vertices A, B, C
  const [tri, setTri] = useState({ A: { x: 80, y: 230 }, B: { x: 210, y: 60 }, C: { x: 370, y: 230 } })
  // Circle draggable point B angle (in radians) & arc half-angle
  const [circleB, setCircleB] = useState(-1.35)
  const [arcHalf, setArcHalf] = useState(0.85)
  // Scale factor for similarity
  const [simK, setSimK] = useState(2)
  // Trapezoid bases & height
  const [trapA, setTrapA] = useState(100)
  const [trapB, setTrapB] = useState(220)
  const [trapH, setTrapH] = useState(110)

  const [dragging, setDragging] = useState<string | null>(null)

  const theorem = GEOMETRY_THEOREMS.find(t => t.id === activeId) || GEOMETRY_THEOREMS[0]

  const switchTheorem = (id: GeometryTheoremId) => {
    setActiveId(id)
    setPrediction(null)
    setShowProof(false)
  }

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 460
    const y = ((e.clientY - rect.top) / rect.height) * 280

    if (dragging === 'pythA') {
      setLegB(Math.max(40, Math.min(240, x - 130)))
    } else if (dragging === 'pythB') {
      setLegA(Math.max(40, Math.min(180, 210 - y)))
    } else if (dragging === 'triA' || dragging === 'triB' || dragging === 'triC') {
      const k = dragging.slice(3) as 'A' | 'B' | 'C'
      setTri(prev => ({
        ...prev,
        [k]: {
          x: Math.max(25, Math.min(435, x)),
          y: activeId === 'area-triangle' && k === 'B' ? prev.B.y : Math.max(25, Math.min(255, y))
        }
      }))
    } else if (dragging === 'circleB') {
      setCircleB(Math.atan2(y - 140, x - 230))
    }
  }

  // Computed live measurements
  const uScale = 20 // 20 px = 1 unit
  const pa = legA / uScale, pb = legB / uScale, pc = Math.hypot(pa, pb)

  const angA = angleDeg(tri.B.x, tri.B.y, tri.A.x, tri.A.y, tri.C.x, tri.C.y)
  const angB = angleDeg(tri.A.x, tri.A.y, tri.B.x, tri.B.y, tri.C.x, tri.C.y)
  const angC = angleDeg(tri.A.x, tri.A.y, tri.C.x, tri.C.y, tri.B.x, tri.B.y)
  const triArea = Math.abs((tri.A.x * (tri.B.y - tri.C.y) + tri.B.x * (tri.C.y - tri.A.y) + tri.C.x * (tri.A.y - tri.B.y)) / 2) / (uScale * uScale)
  const M_ab = { x: (tri.A.x + tri.B.x) / 2, y: (tri.A.y + tri.B.y) / 2 }
  const N_bc = { x: (tri.B.x + tri.C.x) / 2, y: (tri.B.y + tri.C.y) / 2 }
  const centroid = { x: (tri.A.x + tri.B.x + tri.C.x) / 3, y: (tri.A.y + tri.B.y + tri.C.y) / 3 }

  const isCircleMode = ['inscribed-angle', 'tangent-theorem', 'chord-theorem'].includes(activeId)
  const isTrapMode = ['area-trapezoid', 'trapezoid-midline', 'area-parallelogram'].includes(activeId)
  const isSimMode = ['similarity', 'similar-areas'].includes(activeId)
  const isPythMode = activeId === 'pythagoras'

  // Circle geometry points (center 230, 140, R = 95)
  const R = 95, ox = 230, oy = 140
  const pA = { x: ox + R * Math.cos(Math.PI / 2 + arcHalf), y: oy + R * Math.sin(Math.PI / 2 + arcHalf) }
  const pC = { x: ox + R * Math.cos(Math.PI / 2 - arcHalf), y: oy + R * Math.sin(Math.PI / 2 - arcHalf) }
  const pB = { x: ox + R * Math.cos(circleB), y: oy + R * Math.sin(circleB) }
  const centralDeg = Math.round((2 * arcHalf * 180) / Math.PI)
  const inscrDeg = angleDeg(pA.x, pA.y, pB.x, pB.y, pC.x, pC.y)

  return (
    <div className="stack">
      {!embedded && (
        <div className="row" style={{ gap: 8 }}>
          <label style={{ flex: 1 }}>
            Выбери интерактивную теорему ({GEOMETRY_THEOREMS.length} конструкций)
            <select value={activeId} onChange={e => switchTheorem(e.target.value as GeometryTheoremId)}>
              {GEOMETRY_THEOREMS.map(t => (
                <option key={t.id} value={t.id}>{t.category} · {t.title}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            style={{ alignSelf: 'end' }}
            onClick={() => {
              setLegA(120); setLegB(160)
              setTri({ A: { x: 80, y: 230 }, B: { x: 210, y: 60 }, C: { x: 370, y: 230 } })
              setCircleB(-1.35); setArcHalf(0.85); setSimK(2)
            }}
          >
            <RotateCcw size={15} /> Сброс
          </button>
        </div>
      )}

      {/* Step 1: Student Prediction BEFORE proof */}
      <section className="cozy-card stack" style={{ gap: 10 }}>
        <div className="row">
          <h3 style={{ margin: 0 }}>{theorem.title}</h3>
          <span className="pill-soft">{theorem.category}</span>
        </div>
        <p style={{ margin: 0, fontWeight: 600 }}>1. Сначала сделай предположение: {theorem.predictionQuestion}</p>
        <div className="flex">
          {theorem.predictionOptions.map((opt, idx) => (
            <button
              key={opt}
              type="button"
              aria-pressed={prediction === idx}
              className={prediction === idx ? (idx === theorem.correctOption ? 'primary' : '') : ''}
              onClick={() => setPrediction(idx)}
            >
              {opt}
            </button>
          ))}
        </div>
        {prediction !== null && (
          <small style={{ color: prediction === theorem.correctOption ? 'var(--mint-ink)' : 'var(--accent)', fontWeight: 600 }}>
            {prediction === theorem.correctOption
              ? 'Отличная гипотеза! Теперь проверь её в динамической модели ниже и открой строгое доказательство.'
              : 'Интересное предположение — давай проверим его прямо сейчас на живом чертеже!'}
          </small>
        )}
      </section>

      {/* Step 2: Interactive Dynamic Geometry Canvas (SVG with pointer dragging) */}
      <section className="cozy-card stack" style={{ gap: 12 }}>
        <div className="row">
          <strong style={{ fontSize: 14 }}>2. Интерактивный чертёж (перетаскивай цветные вершины пальцем или мышью!)</strong>
          <span className="pill-soft"><Eye size={14} /> Экспериментальное наблюдение</span>
        </div>

        <svg
          viewBox="0 0 460 280"
          width="100%"
          style={{ background: 'var(--surface)', borderRadius: 14, touchAction: 'none', userSelect: 'none' }}
          onPointerMove={handleSvgPointerMove}
          onPointerUp={() => setDragging(null)}
          onPointerLeave={() => setDragging(null)}
        >
          {/* Subtle coordinate grid */}
          {Array.from({ length: 24 }, (_, i) => i * 20).map(gx => (
            <line key={`gx-${gx}`} x1={gx} y1={0} x2={gx} y2={280} stroke="var(--line)" strokeWidth="0.8" />
          ))}
          {Array.from({ length: 15 }, (_, i) => i * 20).map(gy => (
            <line key={`gy-${gy}`} x1={0} y1={gy} x2={460} y2={gy} stroke="var(--line)" strokeWidth="0.8" />
          ))}

          {/* PYTHAGORAS CONSTRAINED RIGHT TRIANGLE */}
          {isPythMode && (
            <g>
              {/* Squares on legs */}
              <rect x={130 - legA} y={210 - legA} width={legA} height={legA} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.6" opacity="0.65" />
              <rect x={130} y={210} width={legB} height={Math.min(65, legB)} fill="var(--mint)" stroke="var(--mint-ink)" strokeWidth="1.6" opacity="0.65" />
              {/* Triangle */}
              <polygon points={`130,210 ${130 + legB},210 130,${210 - legA}`} fill="var(--panel)" fillOpacity="0.85" stroke="var(--accent)" strokeWidth="2.8" strokeLinejoin="round" />
              {/* Right angle marker */}
              <polyline points="130,194 146,194 146,210" fill="none" stroke="var(--accent)" strokeWidth="2" />
              <text x={130 - legA / 2} y={210 - legA / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent)">a² = {(pa * pa).toFixed(1)}</text>
              <text x={130 + legB / 2} y={244} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mint-ink)">b² = {(pb * pb).toFixed(1)}</text>
              <text x={130 + legB / 2 + 12} y={210 - legA / 2 - 8} fontSize="13" fontWeight="800" fill="var(--cyan)">c = {pc.toFixed(2)} (c² = {(pc * pc).toFixed(1)})</text>
              {/* Draggable handles A and B */}
              <circle
                cx={130 + legB} cy={210} r="10" fill="var(--cyan)" stroke="#fff" strokeWidth="2.5" style={{ cursor: 'ew-resize' }}
                onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setDragging('pythA') }}
              />
              <circle
                cx={130} cy={210 - legA} r="10" fill="var(--accent)" stroke="#fff" strokeWidth="2.5" style={{ cursor: 'ns-resize' }}
                onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setDragging('pythB') }}
              />
              <text x="118" y="224" fontSize="12" fontWeight="700" fill="var(--text)">C (90°)</text>
              <text x={130 + legB + 12} y="214" fontSize="12" fontWeight="700" fill="var(--cyan)">A</text>
              <text x="130" y={210 - legA - 14} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent)">B</text>
            </g>
          )}

          {/* CIRCLE THEOREMS */}
          {isCircleMode && (
            <g>
              <circle cx={ox} cy={oy} r={R} fill="none" stroke="var(--accent)" strokeWidth="2.4" />
              <circle cx={ox} cy={oy} r="4" fill="var(--accent)" />
              {activeId === 'tangent-theorem' ? (
                <>
                  <line x1={ox} y1={oy} x2={pB.x} y2={pB.y} stroke="var(--accent)" strokeWidth="2.4" />
                  {/* Tangent perpendicular to radius at pB */}
                  <line
                    x1={pB.x - Math.sin(circleB) * 140}
                    y1={pB.y + Math.cos(circleB) * 140}
                    x2={pB.x + Math.sin(circleB) * 140}
                    y2={pB.y - Math.cos(circleB) * 140}
                    stroke="var(--cyan)" strokeWidth="2.6"
                  />
                  <text x={pB.x + 14} y={pB.y - 10} fontSize="12" fontWeight="700" fill="var(--cyan)">∠ = 90°</text>
                </>
              ) : (
                <>
                  <line x1={ox} y1={oy} x2={pA.x} y2={pA.y} stroke="var(--accent)" strokeWidth="1.8" strokeDasharray="4 3" />
                  <line x1={ox} y1={oy} x2={pC.x} y2={pC.y} stroke="var(--accent)" strokeWidth="1.8" strokeDasharray="4 3" />
                  <line x1={pB.x} y1={pB.y} x2={pA.x} y2={pA.y} stroke="var(--cyan)" strokeWidth="2.5" />
                  <line x1={pB.x} y1={pB.y} x2={pC.x} y2={pC.y} stroke="var(--cyan)" strokeWidth="2.5" />
                  <text x={ox} y={oy - 10} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent)">∠O = {centralDeg}°</text>
                  <text x={pB.x} y={pB.y - 14} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--cyan)">∠B = {inscrDeg.toFixed(1)}°</text>
                </>
              )}
              <circle
                cx={pB.x} cy={pB.y} r="10" fill="var(--cyan)" stroke="#fff" strokeWidth="2.5" style={{ cursor: 'grab' }}
                onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setDragging('circleB') }}
              />
            </g>
          )}

          {/* TRAPEZOID / PARALLELOGRAM */}
          {isTrapMode && (
            <g>
              {activeId === 'area-parallelogram' ? (
                <>
                  <polygon points={`70,220 ${70 + trapB},220 ${120 + trapB},${220 - trapH} 120,${220 - trapH}`} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2.6" />
                  <line x1="120" y1={220 - trapH} x2="120" y2="220" stroke="var(--cyan)" strokeWidth="2" strokeDasharray="5 3" />
                  <text x={70 + trapB / 2} y="242" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--text)">a = {(trapB / uScale).toFixed(1)}</text>
                  <text x="132" y={220 - trapH / 2} fontSize="13" fontWeight="700" fill="var(--cyan)">h = {(trapH / uScale).toFixed(1)}</text>
                </>
              ) : (
                <>
                  <polygon
                    points={`${230 - trapB / 2},220 ${230 + trapB / 2},220 ${230 + trapA / 2},${220 - trapH} ${230 - trapA / 2},${220 - trapH}`}
                    fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2.6"
                  />
                  {/* Midline */}
                  <line
                    x1={230 - (trapA + trapB) / 4} y1={220 - trapH / 2}
                    x2={230 + (trapA + trapB) / 4} y2={220 - trapH / 2}
                    stroke="#10B981" strokeWidth="2.8"
                  />
                  <line x1={230 - trapA / 2} y1={220 - trapH} x2={230 - trapA / 2} y2="220" stroke="var(--cyan)" strokeWidth="1.8" strokeDasharray="4 3" />
                  <text x="230" y={220 - trapH - 8} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text)">a = {(trapA / uScale).toFixed(1)}</text>
                  <text x="230" y="242" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text)">b = {(trapB / uScale).toFixed(1)}</text>
                  <text x="230" y={220 - trapH / 2 - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="#10B981">m = {(((trapA + trapB) / 2) / uScale).toFixed(1)}</text>
                </>
              )}
            </g>
          )}

          {/* SIMILARITY */}
          {isSimMode && (
            <g>
              <polygon points="40,220 120,220 75,160" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2.4" />
              <text x="80" y="240" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent)">S₁ = 6</text>
              <polygon
                points={`180,220 ${180 + 80 * simK},220 ${180 + 35 * simK},${220 - 60 * simK}`}
                fill="var(--mint)" stroke="var(--mint-ink)" strokeWidth="2.4"
              />
              <text x={180 + 40 * simK} y="240" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mint-ink)">
                k = {simK.toFixed(1)} · S₂ = {(6 * simK * simK).toFixed(1)} (= k²·S₁)
              </text>
            </g>
          )}

          {/* FREE DRAGGABLE TRIANGLE (sum of angles, midline, medians, area, isosceles, bisectors, congruence) */}
          {!isPythMode && !isCircleMode && !isTrapMode && !isSimMode && (
            <g>
              {activeId === 'area-triangle' && (
                <line x1="20" y1={tri.B.y} x2="440" y2={tri.B.y} stroke="var(--cyan)" strokeWidth="1.6" strokeDasharray="6 4" />
              )}
              <polygon
                points={`${tri.A.x},${tri.A.y} ${tri.B.x},${tri.B.y} ${tri.C.x},${tri.C.y}`}
                fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2.6" strokeLinejoin="round"
              />
              {activeId === 'midline' && (
                <>
                  <line x1={M_ab.x} y1={M_ab.y} x2={N_bc.x} y2={N_bc.y} stroke="#10B981" strokeWidth="3" />
                  <circle cx={M_ab.x} cy={M_ab.y} r="4.5" fill="#10B981" />
                  <circle cx={N_bc.x} cy={N_bc.y} r="4.5" fill="#10B981" />
                </>
              )}
              {activeId === 'medians' && (
                <>
                  <line x1={tri.A.x} y1={tri.A.y} x2={N_bc.x} y2={N_bc.y} stroke="var(--cyan)" strokeWidth="1.8" strokeDasharray="4 3" />
                  <line x1={tri.C.x} y1={tri.C.y} x2={M_ab.x} y2={M_ab.y} stroke="var(--cyan)" strokeWidth="1.8" strokeDasharray="4 3" />
                  <line x1={tri.B.x} y1={tri.B.y} x2={(tri.A.x + tri.C.x) / 2} y2={(tri.A.y + tri.C.y) / 2} stroke="var(--cyan)" strokeWidth="1.8" strokeDasharray="4 3" />
                  <circle cx={centroid.x} cy={centroid.y} r="5.5" fill="#F59E0B" />
                </>
              )}
              {(['A', 'B', 'C'] as const).map(k => (
                <g key={k}>
                  <circle
                    cx={tri[k].x} cy={tri[k].y} r="10" fill={k === 'B' ? 'var(--cyan)' : 'var(--accent)'} stroke="#fff" strokeWidth="2.5" style={{ cursor: 'grab' }}
                    onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setDragging('tri' + k) }}
                  />
                  <text x={tri[k].x} y={tri[k].y - 14} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text)">{k}</text>
                </g>
              ))}
            </g>
          )}
        </svg>

        {/* Controls for non-drag parameters */}
        {isCircleMode && activeId !== 'tangent-theorem' && (
          <label>Раствор дуги AC ({centralDeg}°)<input type="range" min={0.35} max={1.4} step={0.05} value={arcHalf} onChange={e => setArcHalf(+e.target.value)} /></label>
        )}
        {isTrapMode && (
          <div className="two-col">
            <label>Верхнее основание a = {(trapA / uScale).toFixed(1)}<input type="range" min={40} max={180} value={trapA} onChange={e => setTrapA(+e.target.value)} /></label>
            <label>Нижнее основание b = {(trapB / uScale).toFixed(1)}<input type="range" min={100} max={320} value={trapB} onChange={e => setTrapB(+e.target.value)} /></label>
            <label>Высота h = {(trapH / uScale).toFixed(1)}<input type="range" min={50} max={150} value={trapH} onChange={e => setTrapH(+e.target.value)} /></label>
          </div>
        )}
        {isSimMode && (
          <label>Коэффициент подобия k = {simK.toFixed(1)}<input type="range" min={1} max={3} step={0.25} value={simK} onChange={e => setSimK(+e.target.value)} /></label>
        )}

        {/* Live numeric readout */}
        <div className="formula-card" style={{ fontSize: 14 }}>
          {isPythMode && `a = ${pa.toFixed(2)}, b = ${pb.toFixed(2)}, c = ${pc.toFixed(2)}  |  a² + b² = ${(pa * pa + pb * pb).toFixed(2)} = c²`}
          {isCircleMode && activeId === 'tangent-theorem' && 'Радиус OA ⊥ касательной l: угол касания = 90,0° при любом положении точки B'}
          {isCircleMode && activeId !== 'tangent-theorem' && `∠AOC = ${centralDeg}° · ∠ABC = ${inscrDeg.toFixed(1)}° · Отношение = ${(centralDeg / Math.max(1, inscrDeg)).toFixed(2)}`}
          {isTrapMode && activeId === 'area-parallelogram' && `S = a · h = ${((trapB / uScale) * (trapH / uScale)).toFixed(2)}`}
          {isTrapMode && activeId !== 'area-parallelogram' && `m = ${(((trapA + trapB) / 2) / uScale).toFixed(2)} · S = m · h = ${((((trapA + trapB) / 2) / uScale) * (trapH / uScale)).toFixed(2)}`}
          {isSimMode && `Отношение сторон k = ${simK.toFixed(2)} · Отношение площадей k² = ${(simK * simK).toFixed(2)}`}
          {!isPythMode && !isCircleMode && !isTrapMode && !isSimMode && (
            activeId === 'midline'
              ? `AC = ${(dist(tri.A.x, tri.A.y, tri.C.x, tri.C.y) / uScale).toFixed(2)} · MN = ${(dist(M_ab.x, M_ab.y, N_bc.x, N_bc.y) / uScale).toFixed(2)} · MN / AC = 0,50`
              : `∠A = ${angA.toFixed(1)}°, ∠B = ${angB.toFixed(1)}°, ∠C = ${angC.toFixed(1)}° · Сумма = ${(angA + angB + angC).toFixed(1)}° · S = ${triArea.toFixed(2)}`
          )}
        </div>
        <p className="muted" style={{ margin: 0 }}>{theorem.observationNote}</p>
      </section>

      {/* Step 3: Strict Proof (explicit distinction from empirical check) */}
      <section className="cozy-card stack" style={{ gap: 10 }}>
        <div className="row">
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={17} color="var(--accent)" /> 3. Строгое математическое доказательство
          </strong>
          <button type="button" className={showProof ? '' : 'primary'} onClick={() => setShowProof(p => !p)}>
            {showProof ? 'Скрыть доказательство' : 'Показать строгое доказательство'}
          </button>
        </div>
        <div className="pill-note" style={{ margin: 0 }}>
          <Sparkles size={14} style={{ marginRight: 6 }} />
          Важно различать: на чертеже мы проверили теорему для нескольких положений вершин (эксперимент), а доказательство ниже гарантирует её истинность для БЕСКОНЕЧНОГО числа всех таких фигур!
        </div>
        {showProof && (
          <ol className="solve-steps">
            {theorem.strictProof.map((step, i) => <li key={i}>{step}</li>)}
          </ol>
        )}
      </section>
    </div>
  )
}
