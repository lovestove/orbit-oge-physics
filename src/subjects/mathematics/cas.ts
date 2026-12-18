/**
 * Детерминированная локальная система компьютерной алгебры (CAS) и пошаговой проверки решений ORBIT Math.
 * Без ИИ, без eval/Function, без внешнего сервера.
 *
 * Возможности:
 * 1. Безопасный парсер математических выражений, уравнений, неравенств, корней, дробей, модулей и интервалов.
 * 2. Точная символьная арифметика многочленов и рациональных дробей (без накопления ошибок округления).
 * 3. Извлечение ОДЗ (нулевые знаменатели, подкоренные выражения ≥ 0).
 * 4. Решение линейных, квадратных и простых дробно-рациональных уравнений и неравенств.
 * 5. Пошаговая проверка преобразований с диагностикой типичных математических заблуждений.
 */

import type { MathErrorCategory, MathTask } from './types'

// ── Exact Rational Arithmetic ───────────────────────────────────────────────

export interface Rat {
  n: number
  d: number
}

function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a))
  b = Math.abs(Math.round(b))
  while (b) { const t = a % b; a = b; b = t }
  return a || 1
}

export function rat(n: number, d = 1): Rat {
  if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) throw Error('Деление на ноль')
  if (!Number.isInteger(n) || !Number.isInteger(d)) {
    // Convert decimal up to 6 decimal places exactly
    const scale = 1000000
    n = Math.round(n * scale)
    d = Math.round(d * scale)
  }
  if (d < 0) { n = -n; d = -d }
  const g = gcd(n, d)
  return { n: n / g, d: d / g }
}

const rAdd = (a: Rat, b: Rat): Rat => rat(a.n * b.d + b.n * a.d, a.d * b.d)
const rSub = (a: Rat, b: Rat): Rat => rat(a.n * b.d - b.n * a.d, a.d * b.d)
const rMul = (a: Rat, b: Rat): Rat => rat(a.n * b.n, a.d * b.d)
const rDiv = (a: Rat, b: Rat): Rat => {
  if (b.n === 0) throw Error('Деление на ноль')
  return rat(a.n * b.d, a.d * b.n)
}
const rNum = (a: Rat): number => a.n / a.d

// ── AST ─────────────────────────────────────────────────────────────────────

export type AstNode =
  | { type: 'num'; value: number }
  | { type: 'var'; name: string }
  | { type: 'unary'; op: '-' | '+'; arg: AstNode }
  | { type: 'bin'; op: '+' | '-' | '*' | '/' | '^'; left: AstNode; right: AstNode }
  | { type: 'call'; fn: 'sqrt' | 'abs'; arg: AstNode }

type Tok =
  | { k: 'num'; v: number }
  | { k: 'id'; v: string }
  | { k: 'op'; v: string }

function normalizeMathString(raw: string): string {
  return raw
    .trim()
    .replaceAll('−', '-')
    .replaceAll('–', '-')
    .replaceAll('—', '-')
    .replaceAll('×', '*')
    .replaceAll('·', '*')
    .replaceAll('⋅', '*')
    .replaceAll('÷', '/')
    .replaceAll(':', '/')
    .replaceAll('²', '^2')
    .replaceAll('³', '^3')
    .replaceAll('√', 'sqrt')
    .replaceAll('≤', '<=')
    .replaceAll('≥', '>=')
    .replaceAll('≠', '!=')
    .replaceAll('∞', 'inf')
    .replace(/(\d),(\d)/g, '$1.$2') // decimal comma -> dot
}

function tokenize(raw: string): Tok[] {
  const s = normalizeMathString(raw)
  if (!s) throw Error('Пустое выражение')
  if (s.length > 220) throw Error('Слишком длинное выражение')
  if (/__proto__|constructor|prototype|window|document|eval|Function/i.test(s)) {
    throw Error('Недопустимые символы в выражении')
  }

  const out: Tok[] = []
  let i = 0
  while (i < s.length) {
    const ch = s[i]
    if (/\s/.test(ch)) { i++; continue }
    if (/\d/.test(ch) || (ch === '.' && /\d/.test(s[i + 1] || ''))) {
      let j = i
      while (j < s.length && /[\d.]/.test(s[j])) j++
      const val = Number(s.slice(i, j))
      if (!Number.isFinite(val)) throw Error('Некорректное число')
      out.push({ k: 'num', v: val })
      i = j
      continue
    }
    if (/[a-zA-Z]/.test(ch)) {
      let j = i
      while (j < s.length && /[a-zA-Z]/.test(s[j])) j++
      const word = s.slice(i, j)
      if (word === 'sqrt' || word === 'abs' || word === 'pi' || word === 'inf') {
        out.push({ k: 'id', v: word })
      } else {
        // Split implicit product of single-letter variables like "ab" -> a * b
        for (let k = 0; k < word.length; k++) {
          if (k > 0) out.push({ k: 'op', v: '*' })
          out.push({ k: 'id', v: word[k] })
        }
      }
      i = j
      continue
    }
    if ('+-*/^()|'.includes(ch)) {
      out.push({ k: 'op', v: ch })
      i++
      continue
    }
    throw Error(`Непонятный символ «${ch}»`)
  }

  // Insert implicit multiplication: 2x -> 2*x, 2(x+1) -> 2*(x+1), (x+1)(x-1) -> (x+1)*(x-1), x(x+1) -> x*(x+1)
  const expanded: Tok[] = []
  for (let idx = 0; idx < out.length; idx++) {
    const cur = out[idx]
    const prev = expanded.at(-1)
    if (prev) {
      const prevIsVal = prev.k === 'num' || (prev.k === 'id' && prev.v !== 'sqrt' && prev.v !== 'abs') || (prev.k === 'op' && prev.v === ')')
      const curStartsVal = cur.k === 'id' || (cur.k === 'op' && cur.v === '(')
      if (prevIsVal && curStartsVal) {
        expanded.push({ k: 'op', v: '*' })
      }
    }
    expanded.push(cur)
  }
  return expanded
}

export function parseAst(raw: string): AstNode {
  const toks = tokenize(raw)
  let pos = 0

  const peek = () => toks[pos]
  const eat = () => toks[pos++]

  function parseAdd(): AstNode {
    let left = parseMul()
    while (peek()?.k === 'op' && (peek().v === '+' || peek().v === '-')) {
      const op = (eat() as { k: 'op'; v: '+' | '-' }).v
      left = { type: 'bin', op, left, right: parseMul() }
    }
    return left
  }

  function parseMul(): AstNode {
    let left = parsePow()
    while (peek()?.k === 'op' && (peek().v === '*' || peek().v === '/')) {
      const op = (eat() as { k: 'op'; v: '*' | '/' }).v
      left = { type: 'bin', op, left, right: parsePow() }
    }
    return left
  }

  function parsePow(): AstNode {
    let left = parseUnary()
    if (peek()?.k === 'op' && peek().v === '^') {
      eat()
      const right = parseUnary()
      left = { type: 'bin', op: '^', left, right }
    }
    return left
  }

  function parseUnary(): AstNode {
    if (peek()?.k === 'op' && (peek().v === '-' || peek().v === '+')) {
      const op = (eat() as { k: 'op'; v: '-' | '+' }).v
      return { type: 'unary', op, arg: parsePow() }
    }
    return parseAtom()
  }

  function parseAtom(): AstNode {
    const t = peek()
    if (!t) throw Error('Ожидалось число или переменная')
    if (t.k === 'num') { eat(); return { type: 'num', value: t.v } }
    if (t.k === 'id') {
      eat()
      if (t.v === 'pi') return { type: 'num', value: Math.PI }
      if (t.v === 'sqrt' || t.v === 'abs') {
        const arg = peek()?.k === 'op' && peek().v === '(' ? parseAtom() : parseUnary()
        return { type: 'call', fn: t.v, arg }
      }
      return { type: 'var', name: t.v }
    }
    if (t.k === 'op' && t.v === '(') {
      eat()
      const inner = parseAdd()
      if (!(peek()?.k === 'op' && peek().v === ')')) throw Error('Не закрыта скобка')
      eat()
      return inner
    }
    if (t.k === 'op' && t.v === '|') {
      eat()
      const inner = parseAdd()
      if (!(peek()?.k === 'op' && peek().v === '|')) throw Error('Не закрыт знак модуля |...|')
      eat()
      return { type: 'call', fn: 'abs', arg: inner }
    }
    throw Error('Проверь расстановку знаков')
  }

  const node = parseAdd()
  if (pos !== toks.length) throw Error('Лишние символы в конце выражения')
  return node
}

export function collectVars(node: AstNode, out = new Set<string>()): Set<string> {
  if (node.type === 'var') out.add(node.name)
  else if (node.type === 'unary' || node.type === 'call') collectVars(node.arg, out)
  else if (node.type === 'bin') { collectVars(node.left, out); collectVars(node.right, out) }
  return out
}

export function evalAst(node: AstNode, vars: Record<string, number> = {}): number {
  switch (node.type) {
    case 'num': return node.value
    case 'var': {
      if (!Object.hasOwn(vars, node.name)) throw Error(`Неизвестная переменная ${node.name}`)
      return vars[node.name]
    }
    case 'unary': return node.op === '-' ? -evalAst(node.arg, vars) : evalAst(node.arg, vars)
    case 'call': {
      const a = evalAst(node.arg, vars)
      if (node.fn === 'abs') return Math.abs(a)
      if (a < -1e-12) throw Error('Отрицательное число под квадратным корнем')
      return Math.sqrt(Math.max(0, a))
    }
    case 'bin': {
      const l = evalAst(node.left, vars)
      const r = evalAst(node.right, vars)
      if (node.op === '+') return l + r
      if (node.op === '-') return l - r
      if (node.op === '*') return l * r
      if (node.op === '/') {
        if (Math.abs(r) < 1e-12) throw Error('Деление на ноль')
        return l / r
      }
      if (node.op === '^') {
        if (l < 0 && !Number.isInteger(r)) throw Error('Дробная степень отрицательного числа')
        return Math.pow(l, r)
      }
    }
  }
  throw Error('Ошибка вычисления')
}

export function evalMathExpr(raw: string, vars: Record<string, number> = {}): number {
  const ast = parseAst(raw)
  const val = evalAst(ast, vars)
  if (!Number.isFinite(val)) throw Error('Результат не определён (деление на ноль или переполнение)')
  return val
}

// ── Domain (ОДЗ) Extraction ─────────────────────────────────────────────────

export interface DomainConstraints {
  denominators: AstNode[]
  radicands: AstNode[]
}

export function extractDomain(node: AstNode, out: DomainConstraints = { denominators: [], radicands: [] }): DomainConstraints {
  if (node.type === 'bin') {
    if (node.op === '/') out.denominators.push(node.right)
    extractDomain(node.left, out)
    extractDomain(node.right, out)
  } else if (node.type === 'call') {
    if (node.fn === 'sqrt') out.radicands.push(node.arg)
    extractDomain(node.arg, out)
  } else if (node.type === 'unary') {
    extractDomain(node.arg, out)
  }
  return out
}

export function pointInDomain(dom: DomainConstraints, vars: Record<string, number>): boolean {
  try {
    for (const d of dom.denominators) {
      if (Math.abs(evalAst(d, vars)) < 1e-9) return false
    }
    for (const r of dom.radicands) {
      if (evalAst(r, vars) < -1e-9) return false
    }
    return true
  } catch {
    return false
  }
}

// ── Exact Multivariate Polynomial Representation ────────────────────────────

// Monomial key: sorted "a^2*x^1" or "" for constant
type PolyMap = Map<string, Rat>

function parseMono(k: string): Record<string, number> {
  const res: Record<string, number> = {}
  if (!k) return res
  for (const part of k.split('*')) {
    const [v, p] = part.split('^')
    res[v] = Number(p || 1)
  }
  return res
}

function formatMono(m: Record<string, number>): string {
  return Object.entries(m)
    .filter(([, p]) => p > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([v, p]) => `${v}^${p}`)
    .join('*')
}

function polyZero(): PolyMap { return new Map() }
function polyConst(r: Rat): PolyMap { const m = new Map<string, Rat>(); if (r.n !== 0) m.set('', r); return m }
function polyVar(v: string): PolyMap { const m = new Map<string, Rat>(); m.set(`${v}^1`, rat(1)); return m }

function polyAdd(a: PolyMap, b: PolyMap, sign = 1): PolyMap {
  const out = new Map(a)
  for (const [k, v] of b) {
    const bv = sign === 1 ? v : rat(-v.n, v.d)
    const next = out.has(k) ? rAdd(out.get(k)!, bv) : bv
    if (next.n === 0) out.delete(k)
    else out.set(k, next)
  }
  return out
}

function polyMul(a: PolyMap, b: PolyMap): PolyMap {
  const out = polyZero()
  for (const [ka, va] of a) {
    const ma = parseMono(ka)
    for (const [kb, vb] of b) {
      const mb = parseMono(kb)
      const combined = { ...ma }
      for (const [v, p] of Object.entries(mb)) combined[v] = (combined[v] || 0) + p
      const key = formatMono(combined)
      const prod = rMul(va, vb)
      const next = out.has(key) ? rAdd(out.get(key)!, prod) : prod
      if (next.n === 0) out.delete(key)
      else out.set(key, next)
    }
  }
  return out
}

function polyPow(a: PolyMap, exp: number): PolyMap {
  if (!Number.isInteger(exp) || exp < 0 || exp > 8) throw Error('Неподдерживаемая степень для символьного раскрытия')
  let res = polyConst(rat(1))
  for (let i = 0; i < exp; i++) res = polyMul(res, a)
  return res
}

interface RatFunc {
  num: PolyMap
  den: PolyMap
}

function astToRatFunc(node: AstNode): RatFunc | null {
  try {
    switch (node.type) {
      case 'num': return { num: polyConst(rat(node.value)), den: polyConst(rat(1)) }
      case 'var': return { num: polyVar(node.name), den: polyConst(rat(1)) }
      case 'unary': {
        const a = astToRatFunc(node.arg)
        if (!a) return null
        return node.op === '-' ? { num: polyMul(a.num, polyConst(rat(-1))), den: a.den } : a
      }
      case 'call': return null // non-rational (sqrt/abs) -> fallback to hybrid check
      case 'bin': {
        const l = astToRatFunc(node.left)
        const r = astToRatFunc(node.right)
        if (!l || !r) return null
        if (node.op === '+') return { num: polyAdd(polyMul(l.num, r.den), polyMul(r.num, l.den), 1), den: polyMul(l.den, r.den) }
        if (node.op === '-') return { num: polyAdd(polyMul(l.num, r.den), polyMul(r.num, l.den), -1), den: polyMul(l.den, r.den) }
        if (node.op === '*') return { num: polyMul(l.num, r.num), den: polyMul(l.den, r.den) }
        if (node.op === '/') {
          if (r.num.size === 0) throw Error('Деление на ноль')
          return { num: polyMul(l.num, r.den), den: polyMul(l.den, r.num) }
        }
        if (node.op === '^') {
          if (node.right.type !== 'num' || !Number.isInteger(node.right.value)) return null
          const e = node.right.value
          if (e >= 0) return { num: polyPow(l.num, e), den: polyPow(l.den, e) }
          return { num: polyPow(l.den, -e), den: polyPow(l.num, -e) }
        }
      }
    }
  } catch {
    return null
  }
  return null
}

function polyIsZero(p: PolyMap): boolean {
  for (const v of p.values()) if (v.n !== 0) return false
  return true
}

export interface EquivalenceResult {
  equivalent: boolean
  method: 'symbolic' | 'hybrid-numeric' | 'unsupported'
  domainChanged?: boolean
  note?: string
}

/**
 * Проверяет символьную эквивалентность двух алгебраических выражений.
 * Для рациональных выражений используется ТОЧНОЕ символьное доказательство (num1*den2 - num2*den1 === 0).
 * Для выражений с корнями/модулями — многоточечная проверка с учётом ОДЗ и явным указанием метода.
 */
export function areExpressionsEquivalent(rawA: string, rawB: string): EquivalenceResult {
  const astA = parseAst(rawA)
  const astB = parseAst(rawB)
  const rfA = astToRatFunc(astA)
  const rfB = astToRatFunc(astB)

  if (rfA && rfB) {
    const diff = polyAdd(polyMul(rfA.num, rfB.den), polyMul(rfB.num, rfA.den), -1)
    const eq = polyIsZero(diff)
    const domA = extractDomain(astA)
    const domB = extractDomain(astB)
    const domainChanged = domA.denominators.length !== domB.denominators.length
    return { equivalent: eq, method: 'symbolic', domainChanged }
  }

  // Fallback for sqrt / abs: evaluate across 24 deterministic points in intersection of domains
  const vars = [...new Set([...collectVars(astA), ...collectVars(astB)])]
  const domA = extractDomain(astA)
  const domB = extractDomain(astB)
  const testVals = [0.7, 1.3, 2.5, 4.1, 7.3, 11.2, -0.7, -2.3, -5.1, 0.25, 3.7, 9.4]
  let tested = 0
  for (let i = 0; i < 24; i++) {
    const env: Record<string, number> = {}
    vars.forEach((v, idx) => { env[v] = testVals[(i + idx * 3) % testVals.length] })
    const inA = pointInDomain(domA, env)
    const inB = pointInDomain(domB, env)
    if (!inA && !inB) continue
    if (inA !== inB) return { equivalent: false, method: 'hybrid-numeric', domainChanged: true, note: 'Область допустимых значений изменилась.' }
    try {
      const va = evalAst(astA, env)
      const vb = evalAst(astB, env)
      if (Math.abs(va - vb) > 1e-7 * (1 + Math.abs(va))) {
        return { equivalent: false, method: 'hybrid-numeric' }
      }
      tested++
    } catch {
      continue
    }
  }
  if (tested === 0) return { equivalent: false, method: 'unsupported', note: 'Не удалось автоматически проверить эквивалентность на общей ОДЗ.' }
  return { equivalent: true, method: 'hybrid-numeric', note: 'Проверено на области допустимых значений (выражение содержит корни или модуль).' }
}

// ── Equation & Inequality Solving (1 variable) ──────────────────────────────

export type RelationOp = '=' | '<' | '>' | '<=' | '>='

export interface ParsedRelation {
  op: RelationOp
  left: AstNode
  right: AstNode
  leftRaw: string
  rightRaw: string
}

export function parseRelation(raw: string): ParsedRelation | null {
  const s = normalizeMathString(raw)
  const m = s.match(/^(.*?)(<=|>=|=|<|>)(.*)$/)
  if (!m) return null
  const leftRaw = m[1].trim()
  const op = m[2] as RelationOp
  const rightRaw = m[3].trim()
  if (!leftRaw || !rightRaw) throw Error('Запиши обе части равенства или неравенства')
  return { op, left: parseAst(leftRaw), right: parseAst(rightRaw), leftRaw, rightRaw }
}

export interface EquationSolution {
  kind: 'finite' | 'all' | 'none' | 'unsupported'
  roots: number[]
  excludedByDomain: number[]
  variable?: string
}

function extractUniPoly(p: PolyMap, v: string): { degree: number; coeffs: number[] } | null {
  let maxDeg = 0
  const map = new Map<number, number>()
  for (const [k, r] of p) {
    if (!k) {
      map.set(0, (map.get(0) || 0) + rNum(r))
      continue
    }
    const mono = parseMono(k)
    const keys = Object.keys(mono)
    if (keys.length > 1 || keys[0] !== v) return null
    const deg = mono[v]
    if (deg > 2) return null
    maxDeg = Math.max(maxDeg, deg)
    map.set(deg, (map.get(deg) || 0) + rNum(r))
  }
  return { degree: maxDeg, coeffs: [map.get(0) || 0, map.get(1) || 0, map.get(2) || 0] }
}

function dedupeNums(arr: number[]): number[] {
  const sorted = [...arr].sort((a, b) => a - b)
  const out: number[] = []
  for (const x of sorted) {
    if (!out.length || Math.abs(x - out[out.length - 1]) > 1e-7) out.push(Math.abs(x) < 1e-10 ? 0 : x)
  }
  return out
}

export function solveEquation(raw: string): EquationSolution {
  const rel = parseRelation(raw)
  if (!rel || rel.op !== '=') return { kind: 'unsupported', roots: [], excludedByDomain: [] }
  const vars = [...new Set([...collectVars(rel.left), ...collectVars(rel.right)])]
  if (vars.length > 1) return { kind: 'unsupported', roots: [], excludedByDomain: [] }
  const v = vars[0] || 'x'

  const rfL = astToRatFunc(rel.left)
  const rfR = astToRatFunc(rel.right)
  if (!rfL || !rfR) return { kind: 'unsupported', roots: [], excludedByDomain: [], variable: v }

  const numDiff = polyAdd(polyMul(rfL.num, rfR.den), polyMul(rfR.num, rfL.den), -1)
  const uni = extractUniPoly(numDiff, v)
  if (!uni) return { kind: 'unsupported', roots: [], excludedByDomain: [], variable: v }

  const [c, b, a] = uni.coeffs
  let rawRoots: number[] = []
  if (Math.abs(a) < 1e-10) {
    if (Math.abs(b) < 1e-10) {
      return { kind: Math.abs(c) < 1e-10 ? 'all' : 'none', roots: [], excludedByDomain: [], variable: v }
    }
    rawRoots = [-c / b]
  } else {
    const D = b * b - 4 * a * c
    if (D < -1e-10) rawRoots = []
    else if (Math.abs(D) <= 1e-10) rawRoots = [-b / (2 * a)]
    else rawRoots = [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)]
  }

  const domL = extractDomain(rel.left)
  const domR = extractDomain(rel.right)
  const dom: DomainConstraints = {
    denominators: [...domL.denominators, ...domR.denominators],
    radicands: [...domL.radicands, ...domR.radicands]
  }

  const validRoots: number[] = []
  const excluded: number[] = []
  for (const r of dedupeNums(rawRoots)) {
    if (pointInDomain(dom, { [v]: r })) validRoots.push(r)
    else excluded.push(r)
  }
  return { kind: 'finite', roots: validRoots, excludedByDomain: excluded, variable: v }
}

export interface IntervalPiece {
  lo: number // -Infinity allowed
  hi: number // +Infinity allowed
  loClosed: boolean
  hiClosed: boolean
}

export interface InequalitySolution {
  kind: 'intervals' | 'unsupported'
  intervals: IntervalPiece[]
  variable?: string
}

export function solveInequality(raw: string): InequalitySolution {
  const rel = parseRelation(raw)
  if (!rel || rel.op === '=') return { kind: 'unsupported', intervals: [] }
  const vars = [...new Set([...collectVars(rel.left), ...collectVars(rel.right)])]
  if (vars.length !== 1) return { kind: 'unsupported', intervals: [] }
  const v = vars[0]
  const rfL = astToRatFunc(rel.left)
  const rfR = astToRatFunc(rel.right)
  if (!rfL || !rfR) return { kind: 'unsupported', intervals: [] }

  // Require constant denominator for linear/quadratic inequalities
  if (rfL.den.size > 1 || rfR.den.size > 1 || (rfL.den.size === 1 && !rfL.den.has('')) || (rfR.den.size === 1 && !rfR.den.has(''))) {
    return { kind: 'unsupported', intervals: [], variable: v }
  }
  const diff = polyAdd(polyMul(rfL.num, rfR.den), polyMul(rfR.num, rfL.den), -1)
  const denSign = rNum(rfL.den.get('') || rat(1)) * rNum(rfR.den.get('') || rat(1))
  const uni = extractUniPoly(diff, v)
  if (!uni) return { kind: 'unsupported', intervals: [], variable: v }

  const mult = denSign < 0 ? -1 : 1
  const [c0, b0, a0] = uni.coeffs.map(x => x * mult)
  // Normalize to f(x) > 0 or >= 0
  const flip = rel.op === '<' || rel.op === '<='
  const strict = rel.op === '<' || rel.op === '>'
  const a = flip ? -a0 : a0
  const b = flip ? -b0 : b0
  const c = flip ? -c0 : c0

  const evalF = (x: number) => a * x * x + b * x + c
  const crit: number[] = []
  if (Math.abs(a) < 1e-10) {
    if (Math.abs(b) >= 1e-10) crit.push(-c / b)
  } else {
    const D = b * b - 4 * a * c
    if (D >= -1e-10) {
      const sd = Math.sqrt(Math.max(0, D))
      crit.push((-b - sd) / (2 * a), (-b + sd) / (2 * a))
    }
  }
  const pts = dedupeNums(crit)
  const bounds = [-Infinity, ...pts, Infinity]
  const intervals: IntervalPiece[] = []

  for (let i = 0; i < bounds.length - 1; i++) {
    const lo = bounds[i], hi = bounds[i + 1]
    const mid = lo === -Infinity && hi === Infinity ? 0 : lo === -Infinity ? hi - 1 : hi === Infinity ? lo + 1 : (lo + hi) / 2
    if (evalF(mid) > 1e-10) {
      intervals.push({ lo, hi, loClosed: !strict && lo !== -Infinity, hiClosed: !strict && hi !== Infinity })
    }
  }
  // If non-strict and isolated root where f(r) == 0 not covered by adjacent intervals
  if (!strict) {
    for (const r of pts) {
      const covered = intervals.some(iv => (r > iv.lo - 1e-7 && r < iv.hi + 1e-7))
      if (!covered && Math.abs(evalF(r)) < 1e-8) {
        intervals.push({ lo: r, hi: r, loClosed: true, hiClosed: true })
      }
    }
  }
  intervals.sort((x, y) => x.lo - y.lo)
  // Merge touching closed intervals
  const merged: IntervalPiece[] = []
  for (const iv of intervals) {
    const last = merged.at(-1)
    if (last && Math.abs(last.hi - iv.lo) < 1e-7 && (last.hiClosed || iv.loClosed)) {
      last.hi = iv.hi
      last.hiClosed = iv.hiClosed
    } else merged.push({ ...iv })
  }
  return { kind: 'intervals', intervals: merged, variable: v }
}

function sameNumberSet(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false
  return a.every((v, i) => Math.abs(v - b[i]) < 1e-6)
}

function sameIntervalSet(a: IntervalPiece[], b: IntervalPiece[]): boolean {
  if (a.length !== b.length) return false
  return a.every((iv, i) => {
    const o = b[i]
    const loOk = (iv.lo === -Infinity && o.lo === -Infinity) || Math.abs(iv.lo - o.lo) < 1e-6
    const hiOk = (iv.hi === Infinity && o.hi === Infinity) || Math.abs(iv.hi - o.hi) < 1e-6
    return loOk && hiOk && iv.loClosed === o.loClosed && iv.hiClosed === o.hiClosed
  })
}

// ── Step-by-Step Verification & Misconception Detection ─────────────────────

export interface StepCheckResult {
  ok: boolean
  status: 'valid' | 'error' | 'warning' | 'unsupported'
  errorCategory?: MathErrorCategory
  message: string
  guidingQuestion?: string
  highlight?: string
}

/**
 * Проверяет переход от строки prevRaw к строке nextRaw.
 * Распознаёт конкретные школьные ошибки:
 * - раскрытие скобок: 3(x + 2) = 15 -> 3x + 2 = 15
 * - потеря отрицательного корня: x^2 = 9 -> x = 3
 * - не развёрнут знак неравенства: -2x > 6 -> x > -3
 * - перенос слагаемого без смены знака
 * - деление на переменную (потеря x = 0)
 * - ошибка формулы (a+b)^2 = a^2 + b^2
 * - появление постороннего корня (нарушение ОДЗ)
 */
export function verifyStep(prevRaw: string, nextRaw: string): StepCheckResult {
  const prev = normalizeMathString(prevRaw)
  const next = normalizeMathString(nextRaw)
  if (!next) return { ok: false, status: 'error', message: 'Строка пустая.' }

  try {
    const prevRel = parseRelation(prev)
    const nextRel = next.includes(';') ? null : parseRelation(next)

    // Case 1: Equation -> Equation (or multiple roots "x = 3; x = -3")
    if (prevRel?.op === '=') {
      // Allow writing final answer list like "x = 3; x = -3" or "-3; 3"
      if (next.includes(';')) {
        const parts = next.split(';').map(p => p.trim()).filter(Boolean)
        const sPrev = solveEquation(prev)
        if (sPrev.kind === 'finite') {
          const parsedRoots: number[] = []
          for (const part of parts) {
            const sub = parseRelation(part)
            if (sub?.op === '=') {
              const sSub = solveEquation(part)
              if (sSub.kind === 'finite') parsedRoots.push(...sSub.roots)
            } else {
              parsedRoots.push(evalMathExpr(part))
            }
          }
          const uniq = dedupeNums(parsedRoots)
          if (sameNumberSet(sPrev.roots, uniq)) {
            return { ok: true, status: 'valid', message: 'Верно! Найдены все корни уравнения.' }
          }
          if (uniq.length < sPrev.roots.length && uniq.every(r => sPrev.roots.some(pr => Math.abs(pr - r) < 1e-6))) {
            return {
              ok: false, status: 'error', errorCategory: 'Потеря корней',
              message: 'Часть корней потеряна.',
              guidingQuestion: 'Проверь, есть ли ещё значения переменной, обращающие уравнение в верное равенство?'
            }
          }
          if (uniq.some(r => sPrev.excludedByDomain.some(ex => Math.abs(ex - r) < 1e-6))) {
            return {
              ok: false, status: 'error', errorCategory: 'Посторонние корни',
              message: 'Среди записанных ответов есть посторонний корень, не входящий в ОДЗ!',
              guidingQuestion: 'Подставь каждый корень в исходный знаменатель или под корень — не обращается ли знаменатель в ноль?'
            }
          }
          return {
            ok: false, status: 'error', errorCategory: 'Арифметика',
            message: 'Множество корней не совпадает с исходным уравнением.',
            guidingQuestion: 'Подставь найденные числа в исходное уравнение — обе части должны стать равны.'
          }
        }
      }

      if (!nextRel || nextRel.op !== '=') {
        return {
          ok: false, status: 'error', errorCategory: 'Оформление',
          message: 'После уравнения ожидается равносильное уравнение со знаком «=».',
          guidingQuestion: 'Сохраняй обе части равенства при преобразованиях.'
        }
      }

      const sPrev = solveEquation(prev)
      const sNext = solveEquation(next)

      if (sPrev.kind === 'unsupported' || sNext.kind === 'unsupported') {
        return {
          ok: false, status: 'unsupported',
          message: 'Это преобразование выходит за пределы локальной автоматической проверки. Проверь шаг подстановкой или сверь с эталоном.'
        }
      }

      if (sPrev.kind === sNext.kind && sameNumberSet(sPrev.roots, sNext.roots)) {
        return { ok: true, status: 'valid', message: 'Равносильный переход — множество корней сохранено.' }
      }

      // ── Specific Misconception Diagnostics for Equations ──

      // 1) Distributive law error: e.g. 3(x + 2) = 15 -> 3x + 2 = 15
      const compactPrev = prev.replace(/\s+/g, '')
      if (/\d\*?\(/.test(compactPrev) && !nextRaw.includes('(')) {
        const mDist = compactPrev.match(/(-?\d+)\*?\(([a-z])([+-]\d+)\)/)
        if (mDist) {
          const k = Number(mDist[1]), v = mDist[2], c = Number(mDist[3])
          const buggy = compactPrev.replace(mDist[0], `${k}*${v}${c >= 0 ? '+' : ''}${c}`)
          try {
            const sBuggy = solveEquation(buggy)
            if (sBuggy.kind === sNext.kind && sameNumberSet(sBuggy.roots, sNext.roots)) {
              return {
                ok: false, status: 'error', errorCategory: 'Раскрытие скобок',
                highlight: mDist[0],
                message: `Ошибка распределительного закона при раскрытии ${mDist[0]}: множитель ${k} умножен только на ${v}, а на ${c} — нет!`,
                guidingQuestion: `Чему равно ${k} · (${c})? Умножь число перед скобкой на каждое слагаемое внутри.`
              }
            }
          } catch {}
        }
      }

      // 2) Lost negative root: e.g., x^2 = 9 -> x = 3
      if (sPrev.roots.length === 2 && sNext.roots.length === 1) {
        const [r1, r2] = sPrev.roots
        const kept = sNext.roots[0]
        if (Math.abs(r1 + r2) < 1e-6 && (Math.abs(kept - r2) < 1e-6 || Math.abs(kept - r1) < 1e-6)) {
          return {
            ok: false, status: 'error', errorCategory: 'Потеря корней',
            highlight: nextRaw,
            message: `Потерян второй (отрицательный) корень! Уравнение имело два корня, а в новой строке остался только ${kept}.`,
            guidingQuestion: `Какое ещё число при возведении в квадрат даёт то же значение, что и ${kept}?`
          }
        }
        // Lost zero root (divided by x): e.g., x^2 = 3x -> x = 3
        if ((Math.abs(r1) < 1e-6 || Math.abs(r2) < 1e-6) && Math.abs(kept) > 1e-6 && sPrev.roots.some(r => Math.abs(r - kept) < 1e-6)) {
          return {
            ok: false, status: 'error', errorCategory: 'Потеря корней',
            highlight: nextRaw,
            message: 'Потерян корень x = 0! Нельзя делить обе части уравнения на переменную, которая может равняться нулю.',
            guidingQuestion: 'Вместо деления перенеси всё в левую часть и вынеси общий множитель за скобки.'
          }
        }
      }

      // 3) Extraneous root introduced (domain violated)
      if (sNext.roots.some(r => sPrev.excludedByDomain.some(ex => Math.abs(ex - r) < 1e-6))) {
        return {
          ok: false, status: 'error', errorCategory: 'ОДЗ',
          message: 'Появился посторонний корень, который обращает исходный знаменатель в ноль.',
          guidingQuestion: 'Запиши условие ОДЗ до умножения на знаменатель и исключи запрещённые значения.'
        }
      }

      // 4) Sign error when moving term across '=': check if flipping sign of constant term matches
      if (sPrev.roots.length === 1 && sNext.roots.length === 1 && Math.abs(sPrev.roots[0] + sNext.roots[0]) < 1e-6) {
        return {
          ok: false, status: 'error', errorCategory: 'Знак',
          message: 'Ответ отличается только знаком — проверь знаки при переносе слагаемых или делении.',
          guidingQuestion: 'При переносе слагаемого через знак «=» его знак меняется на противоположный. Проверь каждый минус!'
        }
      }

      // Generic sign-on-move check: ax + b = c -> ax = c + b
      const mLin = prev.match(/^(-?\d*)\*?([a-z])([+-]\d+)=(-?\d+)$/)
      if (mLin) {
        const aCoef = mLin[1] === '' ? 1 : mLin[1] === '-' ? -1 : Number(mLin[1])
        const bConst = Number(mLin[3])
        const cConst = Number(mLin[4])
        const wrongRoot = (cConst + bConst) / aCoef
        if (sNext.roots.length === 1 && Math.abs(sNext.roots[0] - wrongRoot) < 1e-6) {
          return {
            ok: false, status: 'error', errorCategory: 'Знак',
            highlight: mLin[3],
            message: `При переносе слагаемого ${mLin[3]} в правую часть знак не был изменён на противоположный.`,
            guidingQuestion: `Если вычесть ${bConst} из обеих частей весов, что окажется справа?`
          }
        }
      }

      return {
        ok: false, status: 'error', errorCategory: 'Преобразование выражений',
        message: 'Этот шаг не равносилен предыдущей строке — корни уравнения изменились.',
        guidingQuestion: 'Проверь: было ли выполнено одно и то же действие с обеими частями равенства?'
      }
    }

    // Case 2: Inequality -> Inequality
    if (prevRel) {
      if (!nextRel || nextRel.op === '=') {
        return {
          ok: false, status: 'error', errorCategory: 'Направление неравенства',
          message: 'Для неравенства на следующем шаге также должно быть записано неравенство (или интервал).',
          guidingQuestion: 'Сохрани знак сравнения (<, >, ≤, ≥) при преобразовании.'
        }
      }
      const sPrev = solveInequality(prev)
      const sNext = solveInequality(next)
      if (sPrev.kind === 'unsupported' || sNext.kind === 'unsupported') {
        return { ok: false, status: 'unsupported', message: 'Неравенство вне границ локальной проверки — сверь шаги с эталоном.' }
      }
      if (sameIntervalSet(sPrev.intervals, sNext.intervals)) {
        return { ok: true, status: 'valid', message: 'Верный равносильный переход для неравенства!' }
      }

      // Check flipped inequality sign error: -2x > 6 -> x > -3
      const oppositeOp: Record<string, RelationOp> = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' }
      const flippedNext = `${nextRel.leftRaw}${oppositeOp[nextRel.op]}${nextRel.rightRaw}`
      const sFlipped = solveInequality(flippedNext)
      if (sFlipped.kind === 'intervals' && sameIntervalSet(sPrev.intervals, sFlipped.intervals)) {
        return {
          ok: false, status: 'error', errorCategory: 'Направление неравенства',
          highlight: nextRel.op,
          message: 'Ошибка направления знака неравенства! При делении или умножении на отрицательное число знак неравенства должен развернуться.',
          guidingQuestion: `Подумай: 2 < 4, а если умножить обе части на −1, что больше: −2 или −4? Каким должен стать знак «${nextRel.op}»?`
        }
      }

      return {
        ok: false, status: 'error', errorCategory: 'Преобразование выражений',
        message: 'Множество решений неравенства изменилось.',
        guidingQuestion: 'Проверь знаки при переносе слагаемых и знак множителя перед x.'
      }
    }

    // Case 3: Pure Expression -> Pure Expression (algebraic simplification)
    if (!prevRel && !nextRel) {
      const eq = areExpressionsEquivalent(prev, next)
      if (eq.equivalent) {
        return {
          ok: true,
          status: eq.domainChanged ? 'warning' : 'valid',
          message: eq.domainChanged
            ? 'Алгебраически эквивалентно, но обрати внимание: при сокращении могла измениться ОДЗ!'
            : 'Тождественно верное преобразование!'
        }
      }

      // Detect (a+b)^2 -> a^2 + b^2
      if (/\([^)]+[+-][^)]+\)\^2/.test(prev) && !next.includes('*') && /\^2/.test(next)) {
        return {
          ok: false, status: 'error', errorCategory: 'Неправильная формула',
          highlight: nextRaw,
          message: 'Похоже, пропущено удвоенное произведение 2ab в формуле квадрата суммы/разности!',
          guidingQuestion: 'Вспомни геометрический квадрат со стороной (a + b): помимо a² и b², какие два прямоугольника внутри него ещё есть?'
        }
      }

      // Detect distributive error in expression: 3(x + 2) -> 3x + 2
      if (/\d\*?\([^)]+\)/.test(prev) && !next.includes('(')) {
        return {
          ok: false, status: 'error', errorCategory: 'Раскрытие скобок',
          message: 'Выражение не тождественно исходному — проверь раскрытие скобок и знаки.',
          guidingQuestion: 'Умножен ли множитель перед скобкой на каждое слагаемое внутри?'
        }
      }

      return {
        ok: false, status: 'error', errorCategory: 'Преобразование выражений',
        message: 'Новое выражение не равно исходному при произвольных значениях переменных.',
        guidingQuestion: 'Подставь x = 2 в обе строки: совпадают ли полученные числа?'
      }
    }

    return { ok: false, status: 'unsupported', message: 'Смешанный формат строк — проверь переход вручную.' }
  } catch (e) {
    return { ok: false, status: 'error', errorCategory: 'Оформление', message: (e as Error).message }
  }
}

export function verifyStepSequence(initial: string, lines: string[]): StepCheckResult[] {
  const results: StepCheckResult[] = []
  let prev = initial
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const res = verifyStep(prev, trimmed)
    results.push(res)
    if (res.ok) prev = trimmed
  }
  return results
}

// ── Final Answer Checker for Math Tasks ─────────────────────────────────────

function parseIntervalString(raw: string): IntervalPiece[] | null {
  const s = normalizeMathString(raw).replace(/\s+/g, '')
  const pieces = s.split(/[U∪]/).filter(Boolean)
  if (!pieces.length) return null
  const out: IntervalPiece[] = []
  for (const p of pieces) {
    const m = p.match(/^([(\[])([^;]+);([^)\]]+)([)\]])$/)
    if (!m) return null
    const parseBound = (t: string) => t === '-inf' ? -Infinity : (t === '+inf' || t === 'inf') ? Infinity : evalMathExpr(t)
    const lo = parseBound(m[2])
    const hi = parseBound(m[3])
    out.push({ lo, hi, loClosed: m[1] === '[', hiClosed: m[4] === ']' })
  }
  return out.sort((a, b) => a.lo - b.lo)
}

export interface MathAnswerCheck {
  ok: boolean
  error?: MathErrorCategory
  reason?: string
}

export function checkMathAnswer(rawInput: string, task: MathTask): MathAnswerCheck {
  const raw = rawInput.trim()
  if (!raw) throw Error('Введи ответ')

  // Check known targeted distractors first for rich diagnostic feedback
  if (task.wrong) {
    for (const w of task.wrong) {
      if (normalizeMathString(raw) === normalizeMathString(w.value)) {
        return { ok: false, error: w.error, reason: w.reason }
      }
      if (task.answerType === 'number') {
        try {
          if (Math.abs(evalMathExpr(raw) - evalMathExpr(w.value)) <= task.tolerance + 1e-9) {
            return { ok: false, error: w.error, reason: w.reason }
          }
        } catch {}
      }
    }
  }

  if (task.answerType === 'choice' || task.answerType === 'sequence') {
    const clean = raw.replace(/\s+/g, '').replaceAll(',', '').replaceAll(';', '')
    const expected = task.answer.replace(/\s+/g, '')
    if (clean === expected) return { ok: true }
    return { ok: false, error: 'Понимание условия', reason: 'Проверь порядок цифр и внимательно перечитай условие.' }
  }

  if (task.answerType === 'roots') {
    // Accept "-3; 5", "5; -3", "x = -3; x = 5", "-3 5"
    const cleaned = normalizeMathString(raw).replace(/x\s*=\s*/gi, '')
    const tokens = cleaned.split(/[;|\s]+/).filter(Boolean)
    const nums = dedupeNums(tokens.map(t => evalMathExpr(t)))
    const expected = dedupeNums(
      task.expectedSolutions || normalizeMathString(task.answer).split(/[;|\s]+/).filter(Boolean).map(t => evalMathExpr(t))
    )
    if (sameNumberSet(nums, expected)) return { ok: true }
    if (nums.length < expected.length && nums.every(n => expected.some(e => Math.abs(e - n) <= 1e-6))) {
      return { ok: false, error: 'Потеря корней', reason: `Найден не весь набор корней (записано ${nums.length} из ${expected.length}). Проверь второй корень!` }
    }
    if (nums.length === expected.length && nums.every((n, i) => Math.abs(n + expected[expected.length - 1 - i]) < 1e-6)) {
      return { ok: false, error: 'Знак', reason: 'Корни противоположны по знаку — проверь формулу x = (−b ± √D)/(2a) или знаки при переносе.' }
    }
    return { ok: false, error: 'Арифметика', reason: 'Подставь свои корни в исходное уравнение — равенство не выполняется.' }
  }

  if (task.answerType === 'interval') {
    // Allow either interval notation "(-inf; 3]" or inequality "x <= 3"
    const userIvs = parseIntervalString(raw) || (() => {
      const s = solveInequality(raw)
      return s.kind === 'intervals' ? s.intervals : null
    })()
    const targetIvs = parseIntervalString(task.answer) || (() => {
      const s = solveInequality(task.answer)
      return s.kind === 'intervals' ? s.intervals : null
    })()
    if (!userIvs) throw Error('Запиши промежуток, например (-∞; 3] или неравенство x <= 3')
    if (targetIvs && sameIntervalSet(userIvs, targetIvs)) return { ok: true }
    // Check if sign was flipped
    if (targetIvs && userIvs.length === 1 && targetIvs.length === 1 && Math.abs(userIvs[0].lo - targetIvs[0].hi) < 1e-6) {
      return { ok: false, error: 'Направление неравенства', reason: 'Промежуток направлен в противоположную сторону — проверь разворот знака при делении на отрицательное число.' }
    }
    return { ok: false, error: 'Направление неравенства', reason: 'Проверь граничные точки (выколотые/закрашенные) и знак на каждом интервале.' }
  }

  if (task.answerType === 'expression') {
    const res = areExpressionsEquivalent(raw, task.answer)
    if (res.equivalent) return { ok: true }
    return { ok: false, error: 'Преобразование выражений', reason: 'Выражение не эквивалентно эталонному. Проверь раскрытие скобок и приведение подобных.' }
  }

  // Default: numeric answer (supports exact fractions like "3/4" or decimals "0,75")
  const userVal = evalMathExpr(raw)
  const targetVal = task.numericAnswer ?? evalMathExpr(task.answer)
  if (Math.abs(userVal - targetVal) <= task.tolerance + 1e-9) {
    return { ok: true }
  }
  if (Math.abs(userVal + targetVal) <= task.tolerance + 1e-9 && targetVal !== 0) {
    return { ok: false, error: 'Знак', reason: 'Ответ отличается только знаком! Проверь минусы в расчёте.' }
  }
  return { ok: false, error: 'Арифметика', reason: 'Проверь вычисления по шагам.' }
}
