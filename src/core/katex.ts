import katex from 'katex'
import { FORMULA_TEX_OVERRIDES } from './formulaTex'

export interface MathSegment {
  type: 'text' | 'math'
  value: string
  display?: boolean
  explicit?: boolean
}

const renderCache = new Map<string, string>()

const SUB_MAP: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  'ₙ': 'n', 'ₓ': 'x', 'ᵧ': 'y', 'ₐ': 'a', 'ᵢ': 'i', 'ⱼ': 'j', 'ₖ': 'k', 'ₘ': 'm', 'ₚ': 'p', 'ₜ': 't'
}

const SUP_MAP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  'ⁿ': 'n', 'ᵐ': 'm', '⁺': '+', '⁻': '-'
}

const GREEK_MAP: Record<string, string> = {
  'α': '\\alpha ', 'β': '\\beta ', 'γ': '\\gamma ', 'δ': '\\delta ',
  'Δ': '\\Delta ', 'ε': '\\varepsilon ', 'η': '\\eta ', 'θ': '\\theta ',
  'λ': '\\lambda ', 'μ': '\\mu ', 'ν': '\\nu ', 'π': '\\pi ',
  'ρ': '\\rho ', 'σ': '\\sigma ', 'τ': '\\tau ', 'φ': '\\varphi ',
  'Φ': '\\Phi ', 'ω': '\\omega ', 'Ω': '\\Omega ', 'Σ': '\\sum '
}

const NON_MATH_SLASH_RE = /^(?:км\/ч|м\/с|м\/с²|м\/с2|см\/с|г\/см³|кг\/м³|руб\.?\/кг|р\.?\/кг|и\/или|или\/и|да\/нет)$/i

/**
 * Безопасный рендер LaTeX через локальный KaTeX с кэшированием.
 * Никогда не бросает исключение даже при неполном пользовательском вводе.
 */
export function renderLatex(tex: string, displayMode = false, htmlOnly = false): string {
  const clean = tex.trim()
  if (!clean) return ''
  const key = `${displayMode ? 1 : 0}|${htmlOnly ? 1 : 0}|${clean}`
  const cached = renderCache.get(key)
  if (cached !== undefined) return cached
  let html = ''
  try {
    html = katex.renderToString(clean, {
      displayMode,
      output: htmlOnly ? 'html' : 'htmlAndMathml',
      throwOnError: false,
      strict: 'ignore',
      trust: false,
      errorColor: '#C62E2E'
    })
  } catch {
    html = ''
  }
  if (renderCache.size > 2000) renderCache.clear()
  renderCache.set(key, html)
  return html
}

function replaceGroupRuns(s: string, map: Record<string, string>, prefix: '_' | '^'): string {
  const chars = Object.keys(map).join('')
  const re = new RegExp(`[${chars}]+`, 'g')
  return s.replace(re, match => {
    const body = [...match].map(ch => map[ch] ?? ch).join('')
    return `${prefix}{${body}}`
  })
}

function findMatchingParen(s: string, openIdx: number): number {
  let depth = 0
  for (let i = openIdx; i < s.length; i++) {
    if (s[i] === '(') depth++
    else if (s[i] === ')') {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

function convertSqrtCalls(s: string): string {
  let out = s
  // sqrt(...) and √(...)
  for (const token of ['sqrt(', '√(']) {
    let idx = out.indexOf(token)
    let guard = 0
    while (idx !== -1 && guard++ < 20) {
      const openIdx = idx + token.length - 1
      const closeIdx = findMatchingParen(out, openIdx)
      if (closeIdx === -1) break
      const inner = out.slice(openIdx + 1, closeIdx)
      out = out.slice(0, idx) + `\\sqrt{${inner}}` + out.slice(closeIdx + 1)
      idx = out.indexOf(token)
    }
  }
  // √x or √12 or √a
  out = out.replace(/√([0-9A-Za-z]+(?:\^\{[^}]+\})?)/g, '\\sqrt{$1}')
  out = out.replace(/√\(/g, '\\sqrt{(')
  return out
}

function convertSimpleFractions(s: string): string {
  // Replace simple parenthesized or single-token fractions like (a+b)/(c+d) or 3/4 or x/2
  // Skip already-escaped LaTeX or URL-like patterns.
  let out = s
  // (expr) / (expr)
  out = out.replace(/\(([^()]{1,36})\)\s*\/\s*\(([^()]{1,36})\)/g, '\\frac{$1}{$2}')
  // (expr) / token
  out = out.replace(/\(([^()]{1,36})\)\s*\/\s*([A-Za-z0-9\\]+(?:\^\{[^}]+\}|_\{[^}]+\})?)/g, '\\frac{$1}{$2}')
  // token / (expr)
  out = out.replace(/([A-Za-z0-9\\]+(?:\^\{[^}]+\}|_\{[^}]+\})?)\s*\/\s*\(([^()]{1,36})\)/g, '\\frac{$1}{$2}')
  // simple numeric/symbol fractions (avoid touching Russian unit slashes)
  out = out.replace(
    /(?<![\\A-Za-zА-Яа-яЁё0-9])([0-9]+|[A-Za-z]|\\sqrt\{[^}]+\}|\\pi|\\Delta[A-Za-z]?)\s*\/\s*([0-9]+|[A-Za-z]|\\sqrt\{[^}]+\}|\\pi)(?![A-Za-zА-Яа-яЁё0-9])/g,
    '\\frac{$1}{$2}'
  )
  return out
}

/**
 * Конвертер произвольной ASCII/Unicode формулы в аккуратный LaTeX для KaTeX.
 */
export function normalizeFormulaToLatex(raw: string): string {
  let s = raw.trim()
  if (!s) return ''

  // Direct lookup in curated table
  if (FORMULA_TEX_OVERRIDES[s]) return FORMULA_TEX_OVERRIDES[s]

  // Special braces systems like "{ a₁x + b₁y = c₁; a₂x + b₂y = c₂ }"
  const sysMatch = s.match(/^\{\s*([^;{}]+);\s*([^;{}]+)\s*\}$/)
  if (sysMatch) {
    return `\\begin{cases} ${normalizeFormulaToLatex(sysMatch[1])} \\\\ ${normalizeFormulaToLatex(sysMatch[2])} \\end{cases}`
  }

  // Combining overbars & precomposed bars
  s = s.replace(/Ā/g, '\\overline{A}')
  s = s.replace(/([A-Za-z])\u0304/g, '\\bar{$1}')
  // Combining vector arrow (e.g. F⃗)
  s = s.replace(/([A-Za-z])\u20D7/g, '\\vec{$1}')

  // Convert Unicode super/subscripts before operator replacements
  s = replaceGroupRuns(s, SUB_MAP, '_')
  s = replaceGroupRuns(s, SUP_MAP, '^')

  // Decimal comma inside numbers -> {,} so KaTeX keeps tight decimal spacing
  s = s.replace(/(\d),(\d)/g, '$1{,}$2')

  // Vulgar fractions
  s = s
    .replaceAll('½', '\\tfrac{1}{2}')
    .replaceAll('⅓', '\\tfrac{1}{3}')
    .replaceAll('⅔', '\\tfrac{2}{3}')
    .replaceAll('¼', '\\tfrac{1}{4}')
    .replaceAll('¾', '\\tfrac{3}{4}')

  // Operators and symbols
  s = s
    .replaceAll('−', '-')
    .replaceAll('–', '-')
    .replaceAll('·', '\\cdot ')
    .replaceAll('*', '\\cdot ')
    .replaceAll('×', '\\times ')
    .replaceAll('÷', '\\div ')
    .replaceAll('<=', '\\le ')
    .replaceAll('>=', '\\ge ')
    .replaceAll('!=', '\\neq ')
    .replaceAll('≤', '\\le ')
    .replaceAll('≥', '\\ge ')
    .replaceAll('≠', '\\neq ')
    .replaceAll('±', '\\pm ')
    .replaceAll('≈', '\\approx ')
    .replaceAll('⇔', '\\iff ')
    .replaceAll('⇒', '\\implies ')
    .replaceAll('→', '\\to ')
    .replaceAll('∈', '\\in ')
    .replaceAll('∉', '\\notin ')
    .replaceAll('∞', '\\infty ')
    .replaceAll('inf', '\\infty ')
    .replaceAll('∥', '\\parallel ')
    .replaceAll('⊥', '\\perp ')
    .replaceAll('∠', '\\angle ')
    .replaceAll('△', '\\triangle ')
    .replaceAll('°', '^\\circ ')
    .replaceAll('…', '\\dots ')
    .replaceAll('ℓ', '\\ell ')
    .replaceAll('⌈', '\\lceil ')
    .replaceAll('⌉', '\\rceil ')

  // Greek letters
  for (const [ch, cmd] of Object.entries(GREEK_MAP)) {
    s = s.replaceAll(ch, cmd)
  }

  // Named functions
  s = s.replace(/\btg\b/g, '\\operatorname{tg}')
  s = s.replace(/\bctg\b/g, '\\operatorname{ctg}')
  s = s.replace(/\bsin\b/g, '\\sin')
  s = s.replace(/\bcos\b/g, '\\cos')
  s = s.replace(/\bconst\b/g, '\\text{const}')

  // Wrap bare ^digits / ^-digits / ^letter into braces for KaTeX safety
  s = s.replace(/\^(-?[A-Za-z0-9]+)/g, '^{$1}')

  // Roots
  s = convertSqrtCalls(s)

  // Wrap stray Cyrillic words as \text{...}
  s = s.replace(/[А-Яа-яЁё]+(?:\s+[А-Яа-яЁё]+)*/g, m => `\\text{${m}}`)

  // Convert safe fractions
  s = convertSimpleFractions(s)

  // Clean double spaces
  s = s.replace(/\s+/g, ' ').trim()

  // Handle incomplete trailing "^" / "_" / unclosed "(" cleanly for live MathEditor preview
  s = s.replace(/[\^_]\s*$/, '')
  const openP = (s.match(/\(/g) || []).length
  const closeP = (s.match(/\)/g) || []).length
  if (openP > closeP) s += ')'.repeat(openP - closeP)

  return s
}

/**
 * Основная функция перевода формулы (сначала ищет точный эталон, потом нормализует).
 */
export function formulaToLatex(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (FORMULA_TEX_OVERRIDES[trimmed]) return FORMULA_TEX_OVERRIDES[trimmed]
  return normalizeFormulaToLatex(trimmed)
}

const HAS_MATH_HINT = /[=≠≤≥≈⇔⇒∈±·×÷√^²³⁴⁵⁶⁷⁸⁹⁰⁻₁₂₃₄₅₆₇₈₉₀ₙₓᵧ∠△∥⊥∞πΔαβγλμνρφΩΣ]|sqrt\(|(?:\d|\))\s*\/\s*(?:\d|\()|(?:\b[a-zA-Z]\s*\/\s*[a-zA-Z]\b)/

/**
 * Проверяет, похож ли короткий фрагмент на настоящую формулу (не единицы и не дата).
 */
function looksLikeInlineMath(frag: string): boolean {
  const t = frag.trim()
  if (!t || t.length < 2) return false
  if (NON_MATH_SLASH_RE.test(t)) return false
  if (/^\d{1,2}\.\d{1,2}\.\d{2,4}$/.test(t)) return false
  if (/^№\s*\d/.test(t)) return false
  return HAS_MATH_HINT.test(t)
}

/**
 * Разделяет смешанный русский текст с формулами на текстовые и математические сегменты.
 * Поддерживает:
 *  1. Явную разметку $$...$$ (display) и $...$ (inline)
 *  2. Автораспознавание известных формул и выражений (не трогая км/ч, даты, № 1/2, и/или)
 */
export function splitMixedMath(text: string): MathSegment[] {
  if (!text) return []

  // First check exact curated full-string override (only if string itself is a pure formula entry)
  const trimmed = text.trim()
  if (FORMULA_TEX_OVERRIDES[trimmed]) {
    // Special case: FIPI lines that start with Russian label followed by ": "
    const colonIdx = trimmed.indexOf(': ')
    if (colonIdx > 0 && /[А-Яа-яЁё]/.test(trimmed.slice(0, colonIdx)) && !/[=<>]/.test(trimmed.slice(0, colonIdx))) {
      return [
        { type: 'text', value: trimmed.slice(0, colonIdx + 2) },
        { type: 'math', value: FORMULA_TEX_OVERRIDES[trimmed], display: false, explicit: true }
      ]
    }
    return [{ type: 'math', value: FORMULA_TEX_OVERRIDES[trimmed], display: false, explicit: true }]
  }

  // If explicit $...$ or $$...$$ markers are present, parse strictly by delimiters
  if (text.includes('$')) {
    const out: MathSegment[] = []
    const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g
    let last = 0
    let m: RegExpExecArray | null
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) out.push({ type: 'text', value: text.slice(last, m.index) })
      if (m[1] !== undefined) {
        out.push({ type: 'math', value: m[1].trim(), display: true, explicit: true })
      } else if (m[2] !== undefined) {
        out.push({ type: 'math', value: m[2].trim(), display: false, explicit: true })
      }
      last = m.index + m[0].length
    }
    if (last < text.length) out.push({ type: 'text', value: text.slice(last) })
    return out
  }

  // Auto-detect safe inline math fragments inside Russian prose
  // We split on clause boundaries (Cyrillic words of length >= 2 except math function words)
  // and render pure mathematical chunks as KaTeX.
  const out: MathSegment[] = []
  const mathTokenRe =
    /(?:(?<![А-Яа-яЁёA-Za-z0-9№])(?:\{[^{}]+\}|[∠△][A-Za-z]{1,3}(?:\s*[=<>≤≥≈]\s*[\w°+\-−]+)?|\b(?:sin|cos|tg|ctg)\s*(?:\d+°|[αβγABC])(?:\s*=\s*[√\d½⅓⅔¼¾\/]+)?|\b(?:[A-Za-zxyabckmnSDFRPIUQEvhptN]{1,3}[₀₁₂₃₄₅₆₇₈₉ₙₓᵧ²³⁴⁵⁶⁷⁸⁹⁰⁻]*|\d+(?:[.,]\d+)?|√\([^)]+\)|√[0-9A-Za-z]+|\([A-Za-z0-9+\-−·\s₀₁₂₃₄₅₆₇₈₉²³⁴]+\))(?:\s*(?:[=≠≤≥≈⇔⇒+−\-·×÷\/^]|<|>)\s*(?:\([^)]+\)|√\([^)]+\)|√[0-9A-Za-z]+|[A-Za-zxyabckmnSDFRPIUQEvhptNαβγπΔλμνρφΩΣ₀₁₂₃₄₅₆₇₈₉ₙₓᵧ²³⁴⁵⁶⁷⁸⁹⁰⁻°½⅓⅔¼¾]+|\d+(?:[.,]\d+)?))+)(?![А-Яа-яЁё]))/g

  let last = 0
  let m: RegExpExecArray | null
  while ((m = mathTokenRe.exec(text)) !== null) {
    const raw = m[0]
    const before = text.slice(Math.max(0, m.index - 4), m.index)
    const after = text.slice(m.index + raw.length, m.index + raw.length + 6)
    // Skip dates, № numbers, and unit slashes like "км/ч", "руб./кг", "и/или"
    if (
      /№\s*$/.test(before) ||
      /^\d{1,2}\/\d{1,2}$/.test(raw) && /\.\d/.test(after) ||
      NON_MATH_SLASH_RE.test(raw) ||
      /[А-Яа-яЁё]$/.test(before) ||
      !looksLikeInlineMath(raw)
    ) {
      continue
    }
    // Skip plain word-slash like "1/2" immediately preceded by "№ "
    if (/^\d+\/\d+$/.test(raw) && /№\s+$/.test(text.slice(Math.max(0, m.index - 6), m.index))) {
      continue
    }
    // Skip expressions that are just "x + 2" -> keep! Skip single subtraction dates like "2026-2027"
    if (/^\d{4}\s*[-–]\s*\d{4}$/.test(raw)) continue

    if (m.index > last) out.push({ type: 'text', value: text.slice(last, m.index) })
    out.push({ type: 'math', value: normalizeFormulaToLatex(raw), display: false, explicit: false })
    last = m.index + raw.length
  }
  if (last < text.length) out.push({ type: 'text', value: text.slice(last) })
  return out.length ? out : [{ type: 'text', value: text }]
}
