/**
 * Курированные эталонные LaTeX-представления для всех формул
 * курсов Математики (53 темы) и Физики (80 тем), а также
 * сложных выражений из справочника ФИПИ ОГЭ-2027.
 */
export const FORMULA_TEX_OVERRIDES: Record<string, string> = {
  // ── Математика: 53 темы ───────────────────────────────────────────────────
  'a − b = a + (−b); (−1) · (−1) = +1':
    'a - b = a + (-b), \\quad (-1)\\cdot(-1) = +1',
  'Скобки → Степень/Корень → × / ÷ → + / −':
    '\\text{Скобки} \\to \\text{Степень / Корень} \\to \\times,\\div \\to +,-',
  'НОД(a, b) · НОК(a, b) = a · b':
    '\\operatorname{НОД}(a,b) \\cdot \\operatorname{НОК}(a,b) = a \\cdot b',
  'a/b + c/d = (ad + bc)/(bd); (a/b) : (c/d) = (ad)/(bc)':
    '\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + bc}{bd}, \\quad \\frac{a}{b} : \\frac{c}{d} = \\frac{ad}{bc}',
  '1/2 = 0,5; 1/4 = 0,25; 1/5 = 0,2; 1/8 = 0,125':
    '\\frac{1}{2} = 0{,}5, \\quad \\frac{1}{4} = 0{,}25, \\quad \\frac{1}{5} = 0{,}2, \\quad \\frac{1}{8} = 0{,}125',
  'p% = p / 100; A · (1 ± p/100)':
    'p\\% = \\frac{p}{100}, \\quad A \\cdot \\left(1 \\pm \\frac{p}{100}\\right)',
  'a / b = c / d  ⇔  a · d = b · c':
    '\\frac{a}{b} = \\frac{c}{d} \\iff a \\cdot d = b \\cdot c',
  '|x| = { x, x ≥ 0; −x, x < 0 }; √(x²) = |x|':
    '|x| = \\begin{cases} x, & x \\ge 0 \\\\ -x, & x < 0 \\end{cases}, \\quad \\sqrt{x^2} = |x|',
  'aᵐ · aⁿ = aᵐ⁺ⁿ; (aᵐ)ⁿ = aᵐⁿ; a⁻ⁿ = 1/aⁿ':
    'a^m \\cdot a^n = a^{m+n}, \\quad (a^m)^n = a^{mn}, \\quad a^{-n} = \\frac{1}{a^n}',
  '√(ab) = √a · √b (a, b ≥ 0); √(a²) = |a|':
    '\\sqrt{ab} = \\sqrt{a}\\cdot\\sqrt{b}\\;(a,b\\ge 0), \\quad \\sqrt{a^2} = |a|',
  'k² < n < (k + 1)²  ⇒  k < √n < k + 1':
    'k^2 < n < (k+1)^2 \\implies k < \\sqrt{n} < k+1',
  'ax + bx = (a + b)x': 'ax + bx = (a + b)x',
  'a(b + c) = ab + ac;  −(b − c) = −b + c':
    'a(b + c) = ab + ac, \\quad -(b - c) = -b + c',
  '(a ± b)² = a² ± 2ab + b²;  a² − b² = (a − b)(a + b)':
    '(a \\pm b)^2 = a^2 \\pm 2ab + b^2, \\quad a^2 - b^2 = (a - b)(a + b)',
  '(A·C)/(B·C) = A/B  при B ≠ 0, C ≠ 0':
    '\\frac{A \\cdot C}{B \\cdot C} = \\frac{A}{B} \\quad (B \\neq 0,\\; C \\neq 0)',
  'I = U / R  ⇔  U = I · R  ⇔  R = U / I':
    'I = \\frac{U}{R} \\iff U = I \\cdot R \\iff R = \\frac{U}{I}',
  'ax + b = 0  ⇒  x = −b / a  (a ≠ 0)':
    'ax + b = 0 \\implies x = -\\frac{b}{a} \\quad (a \\neq 0)',
  'D = b² − 4ac;  x₁,₂ = (−b ± √D) / (2a);  x₁ + x₂ = −b/a, x₁x₂ = c/a':
    'D = b^2 - 4ac, \\quad x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a}, \\quad x_1 + x_2 = -\\frac{b}{a},\\; x_1 x_2 = \\frac{c}{a}',
  'P(x) / Q(x) = 0  ⇔  P(x) = 0 и Q(x) ≠ 0':
    '\\frac{P(x)}{Q(x)} = 0 \\iff \\begin{cases} P(x) = 0 \\\\ Q(x) \\neq 0 \\end{cases}',
  '{ a₁x + b₁y = c₁; a₂x + b₂y = c₂ }':
    '\\begin{cases} a_1 x + b_1 y = c_1 \\\\ a_2 x + b_2 y = c_2 \\end{cases}',
  '−kx > b (k > 0)  ⇔  x < −b / k':
    '-kx > b\\;(k > 0) \\iff x < -\\frac{b}{k}',
  '(x − x₁)(x − x₂) < 0  ⇔  x ∈ (x₁; x₂)':
    '(x - x_1)(x - x_2) < 0 \\iff x \\in (x_1;\\, x_2)',
  'aₙ = a₁ + d(n − 1);  Sₙ = (a₁ + aₙ) · n / 2':
    'a_n = a_1 + d(n - 1), \\quad S_n = \\frac{a_1 + a_n}{2} \\cdot n',
  'bₙ = b₁ · qⁿ⁻¹;  Sₙ = b₁(qⁿ − 1) / (q − 1)':
    'b_n = b_1 \\cdot q^{n-1}, \\quad S_n = \\frac{b_1(q^n - 1)}{q - 1}',
  'y = f(x);  D(f) — допустимые x;  нули: f(x) = 0':
    'y = f(x), \\quad D(f)\\text{ — допустимые }x, \\quad \\text{нули: } f(x) = 0',
  'y = kx + b;  k = (y₂ − y₁) / (x₂ − x₁)':
    'y = kx + b, \\quad k = \\frac{y_2 - y_1}{x_2 - x_1}',
  'y = k / x  (x ≠ 0);  x · y = k':
    'y = \\frac{k}{x}\\;(x \\neq 0) \\iff x \\cdot y = k',
  'y = ax² + bx + c;  x₀ = −b / (2a);  y(0) = c':
    'y = ax^2 + bx + c, \\quad x_0 = -\\frac{b}{2a}, \\quad y(0) = c',
  'y = √x (x ≥ 0);  y = |x|':
    'y = \\sqrt{x}\\;(x \\ge 0), \\quad y = |x|',
  'y = f(x − a) + b;  прямая y = m пересекает график в k точках':
    'y = f(x - a) + b, \\quad y = m \\cap f(x)',
  'f(x) = g(x)  ⇔  точки пересечения графиков':
    'f(x) = g(x) \\iff \\text{точки пересечения графиков}',
  'α + β = 180° (смежные/односторонние);  α = β (вертикальные/накрест лежащие)':
    '\\alpha + \\beta = 180^\\circ, \\quad \\alpha = \\beta',
  '∠A + ∠B + ∠C = 180°;  a + b > c (неравенство треугольника)':
    '\\angle A + \\angle B + \\angle C = 180^\\circ, \\quad a + b > c',
  'MN = AB / 2;  AO : OM = 2 : 1':
    'MN = \\frac{AB}{2}, \\quad AO : OM = 2 : 1',
  'a² + b² = c²;  катет напротив 30° равен c / 2':
    'a^2 + b^2 = c^2, \\quad a_{30^\\circ} = \\frac{c}{2}',
  'a₁/a₂ = b₁/b₂ = c₁/c₂ = k;  S₁ / S₂ = k²':
    '\\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2} = k, \\quad \\frac{S_1}{S_2} = k^2',
  'sin α = a/c;  cos α = b/c;  tg α = a/b;  sin²α + cos²α = 1':
    '\\sin\\alpha = \\frac{a}{c}, \\quad \\cos\\alpha = \\frac{b}{c}, \\quad \\operatorname{tg}\\alpha = \\frac{a}{b}, \\quad \\sin^2\\alpha + \\cos^2\\alpha = 1',
  'S_△ = ½ah;  S_пар = ah;  S_ромб = ½d₁d₂;  S_трап = (a+b)h / 2':
    'S_{\\triangle} = \\tfrac{1}{2}ah, \\quad S_{\\text{пар}} = ah, \\quad S_{\\text{ромб}} = \\tfrac{1}{2}d_1 d_2, \\quad S_{\\text{трап}} = \\frac{a+b}{2}h',
  '∠A + ∠B = 180°;  d_квадр = a√2;  d₁ ⊥ d₂ (ромб)':
    '\\angle A + \\angle B = 180^\\circ, \\quad d_{\\text{кв}} = a\\sqrt{2}, \\quad d_1 \\perp d_2',
  'm = (a + b) / 2;  S = m · h = ((a + b) / 2) · h':
    'm = \\frac{a + b}{2}, \\quad S = m \\cdot h = \\frac{a + b}{2} \\cdot h',
  '∠впис = ½ ∠центр;  угол на диаметр = 90°;  AE·EB = CE·ED':
    '\\angle_{\\text{впис}} = \\tfrac{1}{2}\\angle_{\\text{центр}}, \\quad \\angle_{\\text{диам}} = 90^\\circ, \\quad AE \\cdot EB = CE \\cdot ED',
  'OA ⊥ l;  AB = AC;  ∠A + ∠C = 180° (впис.);  a + c = b + d (опис.)':
    'OA \\perp l, \\quad AB = AC, \\quad \\angle A + \\angle C = 180^\\circ, \\quad a + c = b + d',
  '|AB| = √((x₂−x₁)² + (y₂−y₁)²);  M = ((x₁+x₂)/2; (y₁+y₂)/2)':
    '|AB| = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}, \\quad M\\!\\left(\\frac{x_1+x_2}{2};\\,\\frac{y_1+y_2}{2}\\right)',
  'Дано → [Теоремы / Признаки] → Промежуточные факты → Вывод (Ч.Т.Д.)':
    '\\text{Дано} \\longrightarrow \\text{Теоремы} \\longrightarrow \\text{Факты} \\longrightarrow \\text{Ч.т.д.}',
  'P(A) = m / n   (0 ≤ P(A) ≤ 1)':
    'P(A) = \\frac{m}{n} \\quad (0 \\le P(A) \\le 1)',
  'P(не A) = 1 − P(A);  ν = k / N':
    'P(\\overline{A}) = 1 - P(A), \\quad \\nu = \\frac{k}{N}',
  'P(Ā) = 1 − P(A)': 'P(\\overline{A}) = 1 - P(A)',
  'x̄ = Σxᵢ / n;  R = x_max − x_min':
    '\\bar{x} = \\frac{\\sum x_i}{n}, \\quad R = x_{\\max} - x_{\\min}',
  'x̄ = (x₁ + … + xₙ)/n':
    '\\bar{x} = \\frac{x_1 + \\dots + x_n}{n}',
  'Относительное изменение = (Новое − Старое) / Старое · 100%':
    '\\delta = \\frac{\\text{Новое} - \\text{Старое}}{\\text{Старое}} \\cdot 100\\%',
  'S = N · a²;  упаковок = ⌈всего / в_упаковке⌉':
    'S = N \\cdot a^2, \\quad n_{\\text{уп}} = \\left\\lceil \\frac{\\text{всего}}{\\text{в уп.}} \\right\\rceil',
  'T_окупаемости = ΔC / ΔR':
    'T_{\\text{окуп}} = \\frac{\\Delta C}{\\Delta R}',
  'D = 2 · (B·H/100) + 25,4 · d;  S(Aₙ) = 10 000 / 2ⁿ см²':
    'D = 2 \\cdot \\frac{B \\cdot H}{100} + 25{,}4\\,d, \\quad S(A_n) = \\frac{10\\,000}{2^n}\\text{ см}^2',
  'S = v · t;  A = p · t;  v_ср = S_общ / t_общ':
    'S = v \\cdot t, \\quad A = p \\cdot t, \\quad v_{\\text{ср}} = \\frac{S_{\\text{общ}}}{t_{\\text{общ}}}',
  'M₁·c₁ + M₂·c₂ = (M₁ + M₂)·c_итог':
    'M_1 c_1 + M_2 c_2 = (M_1 + M_2) c_{\\text{итог}}',

  // ── Физика: 80 тем ────────────────────────────────────────────────────────
  '1 км = 10³ м, 1 см² = 10⁻⁴ м²':
    '1\\text{ км} = 10^3\\text{ м}, \\quad 1\\text{ см}^2 = 10^{-4}\\text{ м}^2',
  's = vt, t = s/v': 's = vt, \\quad t = \\frac{s}{v}',
  'c = (x₂ − x₁)/n': 'c = \\frac{x_2 - x_1}{n}',
  'vₓ = Δx/Δt': 'v_x = \\frac{\\Delta x}{\\Delta t}',
  'v₁₂ = v₁ − v₂': 'v_{12} = v_1 - v_2',
  'vср = s/t': 'v_{\\text{ср}} = \\frac{s}{t}',
  'x = x₀ + vₓt': 'x = x_0 + v_x t',
  'vₓ = v₀ₓ + aₓt, Δx = v₀ₓt + aₓt²/2':
    'v_x = v_{0x} + a_x t, \\quad \\Delta x = v_{0x} t + \\frac{a_x t^2}{2}',
  'vᵧ = v₀ᵧ − gt, Δy = v₀ᵧt − gt²/2':
    'v_y = v_{0y} - gt, \\quad \\Delta y = v_{0y} t - \\frac{gt^2}{2}',
  'v = 2πR/T, a = v²/R': 'v = \\frac{2\\pi R}{T}, \\quad a = \\frac{v^2}{R}',
  'ρ = m/V': '\\rho = \\frac{m}{V}',
  'Fₓ = F₁ₓ + F₂ₓ': 'F_x = F_{1x} + F_{2x}',
  'ΣF = 0 ⇒ v⃗ = const': '\\sum \\vec{F} = 0 \\implies \\vec{v} = \\text{const}',
  'ΣF⃗ = ma⃗': '\\sum \\vec{F} = m\\vec{a}',
  'F⃗₁₂ = −F⃗₂₁': '\\vec{F}_{12} = -\\vec{F}_{21}',
  'Fтр = μN': 'F_{\\text{тр}} = \\mu N',
  'F = k·|Δℓ|': 'F = k \\cdot |\\Delta \\ell|',
  'F = Gm₁m₂/r², Fтяж = mg': 'F = G\\frac{m_1 m_2}{r^2}, \\quad F_{\\text{тяж}} = mg',
  'p⃗ = mv⃗, Δp⃗ = F⃗Δt': '\\vec{p} = m\\vec{v}, \\quad \\Delta\\vec{p} = \\vec{F}\\Delta t',
  'Σp⃗ до = Σp⃗ после': '\\sum \\vec{p}_{\\text{до}} = \\sum \\vec{p}_{\\text{после}}',
  'A = Fs cos α, N = A/t': 'A = Fs\\cos\\alpha, \\quad N = \\frac{A}{t}',
  'Eк = mv²/2, Eп = mgh, Eпруж = kx²/2':
    'E_{\\text{к}} = \\frac{mv^2}{2}, \\quad E_{\\text{п}} = mgh, \\quad E_{\\text{пруж}} = \\frac{kx^2}{2}',
  'Eк₁ + Eп₁ = Eк₂ + Eп₂':
    'E_{\\text{к}1} + E_{\\text{п}1} = E_{\\text{к}2} + E_{\\text{п}2}',
  'M = Fℓ, F₁ℓ₁ = F₂ℓ₂': 'M = F\\ell, \\quad F_1 \\ell_1 = F_2 \\ell_2',
  'p = F⊥/S, p = p₀ + ρgh': 'p = \\frac{F_\\perp}{S}, \\quad p = p_0 + \\rho gh',
  'F₁/S₁ = F₂/S₂': '\\frac{F_1}{S_1} = \\frac{F_2}{S_2}',
  'Fₐ = ρжgVпогр': 'F_\\text{А} = \\rho_{\\text{ж}} g V_{\\text{погр}}',
  'T = t/N, ν = 1/T': 'T = \\frac{t}{N}, \\quad \\nu = \\frac{1}{T}',
  'T = 2π√(ℓ/g), Tпруж = 2π√(m/k)':
    'T = 2\\pi\\sqrt{\\frac{\\ell}{g}}, \\quad T_{\\text{пруж}} = 2\\pi\\sqrt{\\frac{m}{k}}',
  'νвозб ≈ νсоб': '\\nu_{\\text{возб}} \\approx \\nu_{\\text{соб}}',
  'λ = vT = v/ν': '\\lambda = vT = \\frac{v}{\\nu}',
  's = vt/2': 's = \\frac{vt}{2}',
  'm = Nm₀': 'm = N m_0',
  'h₁r₁ = h₂r₂': 'h_1 r_1 = h_2 r_2',
  'Δℓ = αℓ₀ΔT': '\\Delta \\ell = \\alpha \\ell_0 \\Delta T',
  'T₁ = T₂': 'T_1 = T_2',
  'ΔU = Q + Aвнеш': '\\Delta U = Q + A_{\\text{внеш}}',
  'Q = Pt': 'Q = Pt',
  'Q = cmΔT': 'Q = cm\\Delta T',
  'ΣQ = 0': '\\sum Q = 0',
  'Q = Lm': 'Q = Lm',
  'φ = ρ/ρнас · 100 %': '\\varphi = \\frac{\\rho}{\\rho_{\\text{нас}}} \\cdot 100\\%',
  'Q = λm': 'Q = \\lambda m',
  'Q = qm': 'Q = qm',
  'η = A/Q₁ · 100 %': '\\eta = \\frac{A}{Q_1} \\cdot 100\\%',
  'Σq до = Σq после': '\\sum q_{\\text{до}} = \\sum q_{\\text{после}}',
  'F = k·|q₁q₂|/r², E = F/|q|': 'F = k\\frac{|q_1 q_2|}{r^2}, \\quad E = \\frac{F}{|q|}',
  'I = q/t, U = A/q': 'I = \\frac{q}{t}, \\quad U = \\frac{A}{q}',
  'R = ρℓ/S': 'R = \\frac{\\rho \\ell}{S}',
  'I = U/R': 'I = \\frac{U}{R}',
  'R = R₁ + R₂, U = U₁ + U₂': 'R = R_1 + R_2, \\quad U = U_1 + U_2',
  '1/R = 1/R₁ + 1/R₂': '\\frac{1}{R} = \\frac{1}{R_1} + \\frac{1}{R_2}',
  'P = UI, A = Pt': 'P = UI, \\quad A = Pt',
  'Q = I²Rt': 'Q = I^2 Rt',
  'R = U/I, P = UI, A = UIt': 'R = \\frac{U}{I}, \\quad P = UI, \\quad A = UIt',
  'F = BIℓ при угле 90°': 'F = BI\\ell \\quad (\\alpha = 90^\\circ)',
  '|ЭДС|ср = N·|ΔΦ|/Δt': '|\\mathcal{E}|_{\\text{ср}} = N\\frac{|\\Delta \\Phi|}{\\Delta t}',
  'λ = c/ν': '\\lambda = \\frac{c}{\\nu}',
  'α = β, dпредм = dизобр': '\\alpha = \\beta, \\quad d_{\\text{предм}} = d_{\\text{изобр}}',
  'n₁ sin α = n₂ sin β': 'n_1 \\sin\\alpha = n_2 \\sin\\beta',
  'n = c/v': 'n = \\frac{c}{v}',
  'D = 1/F': 'D = \\frac{1}{F}',
  'A = Z + N': 'A = Z + N',
  'α → ΔA = −4, ΔZ = −2, β⁻ → ΔZ = +1':
    '\\alpha:\\; \\Delta A = -4,\\; \\Delta Z = -2; \\quad \\beta^-:\\; \\Delta Z = +1',
  'N = N₀/2ⁿ, n = t/T': 'N = \\frac{N_0}{2^n}, \\quad n = \\frac{t}{T}',
  'ΣAдо = ΣAпосле, ΣZдо = ΣZпосле':
    '\\sum A_{\\text{до}} = \\sum A_{\\text{после}}, \\quad \\sum Z_{\\text{до}} = \\sum Z_{\\text{после}}',
  'H = P·t': 'H = P \\cdot t',
  'Δm = μt': '\\Delta m = \\mu t',
  'v = √(GM/r) = √(gr)': 'v = \\sqrt{\\frac{GM}{r}} = \\sqrt{gr}',
  'P = m(g + aᵧ)': 'P = m(g + a_y)',
  'vср = s/t, a = 2s/t²': 'v_{\\text{ср}} = \\frac{s}{t}, \\quad a = \\frac{2s}{t^2}',
  'η = mgh/(Fs) · 100 %': '\\eta = \\frac{mgh}{Fs} \\cdot 100\\%',
  'ρ₁gh₁ = ρ₂gh₂': '\\rho_1 g h_1 = \\rho_2 g h_2',
  'Fₐ ≈ Fвозд − Fж': 'F_{\\text{А}} \\approx F_{\\text{возд}} - F_{\\text{ж}}',
  'cм = cвmв(T − Tв)/(mм(Tм − T))':
    'c_{\\text{м}} = \\frac{c_{\\text{в}} m_{\\text{в}}(T - T_{\\text{в}})}{m_{\\text{м}}(T_{\\text{м}} - T)}',
  'Δt = tсух − tвл': '\\Delta t = t_{\\text{сух}} - t_{\\text{вл}}',
  'I = I₁ + I₂, U = U₁ + U₂': 'I = I_1 + I_2, \\quad U = U_1 + U_2',
  'D = D₁ + D₂, F = 1/D': 'D = D_1 + D_2, \\quad F = \\frac{1}{D}',

  // ── Особые строки справочника ФИПИ ОГЭ-2027 ──────────────────────────────
  'sin 30° = ½, sin 45° = √2/2, sin 60° = √3/2 | cos 30° = √3/2, cos 45° = √2/2, cos 60° = ½ | tg 30° = √3/3, tg 45° = 1, tg 60° = √3':
    '\\sin 30^\\circ = \\tfrac{1}{2},\\; \\sin 45^\\circ = \\tfrac{\\sqrt{2}}{2},\\; \\sin 60^\\circ = \\tfrac{\\sqrt{3}}{2} \\;\\big|\\; \\cos 30^\\circ = \\tfrac{\\sqrt{3}}{2},\\; \\cos 45^\\circ = \\tfrac{\\sqrt{2}}{2},\\; \\cos 60^\\circ = \\tfrac{1}{2} \\;\\big|\\; \\operatorname{tg} 30^\\circ = \\tfrac{\\sqrt{3}}{3},\\; \\operatorname{tg} 45^\\circ = 1,\\; \\operatorname{tg} 60^\\circ = \\sqrt{3}',
  'Корни квадратного уравнения ax² + bx + c = 0: D = b² − 4ac, x₁,₂ = (−b ± √D) / (2a)':
    'ax^2 + bx + c = 0:\\quad D = b^2 - 4ac,\\quad x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a}',
  'Разложение квадратного трёхчлена: ax² + bx + c = a(x − x₁)(x − x₂)':
    'ax^2 + bx + c = a(x - x_1)(x - x_2)',
  'Арифметическая прогрессия: aₙ = a₁ + d(n − 1); Sₙ = ((a₁ + aₙ) / 2) · n':
    'a_n = a_1 + d(n - 1);\\quad S_n = \\frac{a_1 + a_n}{2} \\cdot n',
  'Геометрическая прогрессия: bₙ = b₁ · qⁿ⁻¹; Sₙ = b₁(qⁿ − 1) / (q − 1) при q ≠ 1':
    'b_n = b_1 \\cdot q^{n-1};\\quad S_n = \\frac{b_1(q^n - 1)}{q - 1}\\;(q \\neq 1)',
  'Формулы сокращённого умножения: (a ± b)² = a² ± 2ab + b²; a² − b² = (a − b)(a + b)':
    '(a \\pm b)^2 = a^2 \\pm 2ab + b^2;\\quad a^2 - b^2 = (a - b)(a + b)',
  'Площадь треугольника: S = ½ah = ½ab·sin γ':
    'S = \\tfrac{1}{2}ah = \\tfrac{1}{2}ab\\sin\\gamma',
  'Площадь параллелограмма: S = ah = ab·sin α; ромба: S = ½d₁d₂':
    'S_{\\text{пар}} = ah = ab\\sin\\alpha;\\quad S_{\\text{ромб}} = \\tfrac{1}{2}d_1 d_2',
  'Площадь трапеции: S = ((a + b) / 2) · h':
    'S = \\frac{a + b}{2} \\cdot h',
  'Длина окружности: C = 2πR; площадь круга: S = πR²':
    'C = 2\\pi R;\\quad S = \\pi R^2',
  'Теорема Пифагора: a² + b² = c²; средняя линия треугольника = ½a; трапеции = (a + b) / 2':
    'a^2 + b^2 = c^2;\\quad m_{\\triangle} = \\tfrac{1}{2}a;\\quad m_{\\text{трап}} = \\frac{a+b}{2}',
  'Теорема синусов: a/sin A = b/sin B = c/sin C = 2R':
    '\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R',
  'Теорема косинусов: c² = a² + b² − 2ab·cos C':
    'c^2 = a^2 + b^2 - 2ab\\cos C'
}
