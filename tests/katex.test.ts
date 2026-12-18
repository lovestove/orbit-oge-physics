import test from 'node:test'
import assert from 'node:assert/strict'
import { MATH_TOPICS } from '../src/subjects/mathematics/curriculum'
import { mathExamSpec } from '../src/subjects/mathematics/examSpec'
import { topics as PHYSICS_TOPICS } from '../src/content'
import { renderLatex, normalizeFormulaToLatex, splitMixedMath, formulaToLatex } from '../src/core/katex'

test('all 53 math topic formulas render cleanly in KaTeX with zero error spans', () => {
  assert.equal(MATH_TOPICS.length, 53)
  for (const t of MATH_TOPICS) {
    const tex = formulaToLatex(t.formula)
    assert.ok(tex.length > 0, `empty tex for ${t.id}`)
    const html = renderLatex(tex, true)
    assert.ok(html.includes('katex'), `missing katex class for ${t.id}`)
    assert.ok(!html.includes('katex-error'), `katex-error for ${t.id}: ${tex}`)
  }
})

test('all 80 physics topic formulas render cleanly in KaTeX with zero error spans', () => {
  assert.equal(PHYSICS_TOPICS.length, 80)
  for (const t of PHYSICS_TOPICS) {
    const tex = formulaToLatex(t.formula)
    assert.ok(tex.length > 0, `empty tex for ${t.id}`)
    const html = renderLatex(tex, true)
    assert.ok(html.includes('katex'), `missing katex class for ${t.id}`)
    assert.ok(!html.includes('katex-error'), `katex-error for ${t.id}: ${tex}`)
  }
})

test('all FIPI math reference sheet lines render cleanly', () => {
  for (const sec of mathExamSpec.referenceSheet) {
    for (const line of sec.items) {
      const segs = splitMixedMath(line)
      assert.ok(segs.length > 0)
      for (const s of segs) {
        if (s.type === 'math') {
          const html = renderLatex(s.value, false)
          assert.ok(!html.includes('katex-error'), `katex-error in FIPI "${line}" -> ${s.value}`)
        }
      }
    }
  }
})

test('Review Focus 1: non-math slashes and dates stay plain text', () => {
  for (const prose of [
    'Скорость 60 км/ч на трассе',
    'Ускорение 5 м/с² или 5 м/с',
    'Можно использовать и/или оба метода',
    'Задание № 1/2 не является дробью',
    'Дата 18.12.2026 года',
    'Цена 120 руб./кг в магазине'
  ]) {
    const segs = splitMixedMath(prose)
    const mathSegs = segs.filter(s => s.type === 'math')
    assert.equal(
      mathSegs.some(s => s.value.includes('\\frac{км') || s.value.includes('\\frac{и') || s.value.includes('\\frac{18')),
      false,
      `bad fraction conversion in "${prose}": ${JSON.stringify(segs)}`
    )
  }
})

test('Review Focus 2: Unicode sub/superscripts, combining marks, braces, vectors, roots', () => {
  const cases = [
    'P(Ā) = 1 − P(A)',
    'x̄ = (x₁ + … + xₙ)/n',
    'bₙ = b₁ · qⁿ⁻¹',
    '{ a₁x + b₁y = c₁; a₂x + b₂y = c₂ }',
    '√3/3',
    'vₓ = v₀ₓ + aₓt',
    'ΣF⃗ = ma⃗',
    'a^2 + b^2 = c^2',
    'sqrt(x + 1) <= 5'
  ]
  for (const raw of cases) {
    const tex = formulaToLatex(raw)
    const html = renderLatex(tex, false)
    assert.ok(!html.includes('katex-error'), `katex-error for "${raw}" -> "${tex}"`)
  }
  assert.ok(normalizeFormulaToLatex('a^2 + b^2 = c^2').includes('a^{2}'))
  assert.ok(normalizeFormulaToLatex('sqrt(x + 1) <= 5').includes('\\sqrt{x + 1}'))
  assert.ok(normalizeFormulaToLatex('sqrt(x + 1) <= 5').includes('\\le'))
})

test('Review Focus 3: invalid or incomplete user input never throws', () => {
  for (const bad of ['', '   ', '3x + (', '()/()', 'sqrt(', 'a^{', '\\frac{', 'x + \\invalidcmd']) {
    assert.doesNotThrow(() => {
      const tex = normalizeFormulaToLatex(bad)
      const html = renderLatex(tex, false)
      assert.equal(typeof html, 'string')
    }, `threw on "${bad}"`)
  }
})

test('explicit $...$ and $$...$$ markers are parsed with display flag', () => {
  const segs = splitMixedMath('Формула: $x^2 + 1 = 0$, а также $$\\frac{a}{b} = c$$ готово.')
  assert.equal(segs.length, 5)
  assert.deepEqual(segs[0], { type: 'text', value: 'Формула: ' })
  assert.equal(segs[1].type, 'math')
  assert.equal(segs[1].explicit, true)
  assert.equal(segs[1].display, false)
  assert.equal(segs[3].type, 'math')
  assert.equal(segs[3].display, true)
})
