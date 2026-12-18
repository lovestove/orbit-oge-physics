# Brilliant Redesign & Universal KaTeX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the entire Mathematics interactive section (and apply the matching Brilliant visual system + KaTeX to Physics) using crisp Brilliant-style stepped UI, 16 unique geometry canvases, 9 guided visual math models, and offline-bundled KaTeX everywhere formulas appear.

**Architecture:** A shared offline KaTeX engine (`src/core/katex.ts`, `src/core/formulaTex.ts`, `src/core/MathText.tsx`) powers both subjects without mutating existing curriculum/generator files. A global stylesheet (`src/brilliant.css`) and primitive kit (`src/core/BrilliantUI.tsx`) deliver Brilliant's crisp white/dark surfaces, 3D bottom-lip buttons/tiles, color-coded variable tokens, progress bars, and feedback drawers across Math and Physics.

**Tech Stack:** React 19, TypeScript 7, Vite 8, KaTeX (bundled locally via npm + Service Worker `scripts/cache.mjs`), `tsx --test`, Playwright E2E.

**Spec:** `docs/superpowers/specs/2026-12-18-brilliant-math-katex-design.md`

## Global Constraints

- Bundle `katex` locally via npm (no CDN); `scripts/cache.mjs` caches all `dist/` assets for offline PWA use.
- Zero horizontal overflow at `320px` width across every Math and Physics route (wrap wide `.katex-display` with `overflow-x: auto; max-width: 100%`).
- Preserve all existing unit tests and E2E selectors:
  - Physics `e2e/lab.spec.ts`: `.lab .lab-equation strong` must keep exact plain-text values (`"I = 2 А"`, etc., no duplicated MathML `textContent`).
  - Physics `e2e/guide.spec.ts`: `.lg-card h2`, `.lg-nav .primary`, `.lg-options button`, `.lg-verdict`, `.lg-finding`, `.lg-given li b` (parseable via `parseFloat`).
  - Physics `e2e/learning.spec.ts`: on `#lesson/ohm`, `Решить самостоятельно` and `Провести опыт` stay immediately visible/clickable without stepping through 7 screens.
  - Physics `e2e/exam.spec.ts`: `.ex-status`, `.ex-grid`, `.ex-rubric`, `.ex-scale`, `.ex-solution` and exact button labels.
  - Math `e2e/multisubject.spec.ts`: `#lesson/quadratic-eq` shows `h1` `/Квадратные уравнения/`, visible `/Почему это работает/`, clickable `/Решить самостоятельно/`; `#lab/geometry` has heading `Теорема Пифагора`, button `Показать строгое доказательство`, text `/Ч\.т\.д\./`; `#lab/functions` has `/Прямая y = m/`; `#proofs` has `/Граф фактов/`; `#fluency` has `/Тренажёр вычислительной беглости/`; `#exam` has `/Симулятор ОГЭ по математике 2027/`, button `Справочник ФИПИ`, text `/Калькулятор на ОГЭ по математике запрещён/`.
- Do not modify `src/subjects/mathematics/cas.ts`, `generators.ts`, `model.ts`, `src/core/planner.ts`, or unrelated uncommitted files (`practical.ts`, `examPaper.ts`, docs).

## Review Focus

1. Non-math slashes/units in Russian prose (`км/ч`, `м/с`, `и/или`, `№ 1/2`, dates `18.12.2026`, `руб./кг`) must not be converted into KaTeX fractions.
2. Combining diacritics, overbars, and Unicode subscripts/superscripts (`P(Ā)`, `x̄`, `bₙ = b₁ · qⁿ⁻¹`, `v₀ₓ`, `x²`, `√3/3`, `{ a₁x + b₁y = c₁; a₂x + b₂y = c₂ }`) must render via KaTeX without errors or raw ASCII remnants.
3. Invalid or incomplete user typing in `MathEditor` (e.g. `3x + (`, `()/()`, `sqrt(`) must never crash `renderLatex` or the React tree.
4. Long display formulas (like quadratic root formula or trigonometric table) on `320px` screens must scroll inside `.katex-display` wrapper without widening `documentElement.scrollWidth`.
5. Dark mode (`data-theme="dark"`) must keep high-contrast KaTeX ink, SVG labels, and Brilliant card borders/lips legible on both Math and Physics.

---

### Task 1: Local KaTeX Engine, Curated Overrides, and Unit Tests

**Files:**
- Modify: `package.json` (install `katex`, `@types/katex`)
- Create: `src/core/formulaTex.ts`
- Create: `src/core/katex.ts`
- Create: `src/core/MathText.tsx`
- Create: `tests/katex.test.ts`

**Interfaces:**
- Produces:
  - `FORMULA_TEX_OVERRIDES: Record<string, string>`
  - `renderLatex(tex: string, displayMode?: boolean, htmlOnly?: boolean): string`
  - `normalizeFormulaToLatex(raw: string): string`
  - `splitMixedMath(text: string): Array<{ type: 'text' | 'math'; value: string; display?: boolean; explicit?: boolean }>`
  - `Math` component: `({ tex, display, color, htmlOnly, className }: MathProps) => JSX.Element`
  - `MathText` component: `({ text, className }: { text: string; className?: string }) => JSX.Element`
  - `MathFormula` component: `({ raw, display, chips, className }: MathFormulaProps) => JSX.Element`

- [ ] **Step 1: Install `katex` and `@types/katex`**
  Run: `npm install katex && npm install -D @types/katex`
  Expected: `katex` in `dependencies`, `@types/katex` in `devDependencies`.
- [ ] **Step 2: Write `tests/katex.test.ts` covering all 53 math formulas, all 80 physics formulas, all FIPI referenceSheet lines, Review Focus cases 1–3, and explicit `$...$`/`$$...$$`.**
- [ ] **Step 3: Run `npx tsx --test tests/katex.test.ts` to verify failure before implementation.**
- [ ] **Step 4: Implement `src/core/formulaTex.ts`, `src/core/katex.ts`, and `src/core/MathText.tsx`.**
- [ ] **Step 5: Run `npx tsx --test tests/katex.test.ts` and confirm 100% pass.**

---

### Task 2: Brilliant Design System CSS & Reusable UI Primitives

**Files:**
- Create: `src/brilliant.css`
- Create: `src/core/BrilliantUI.tsx`
- Modify: `src/main.tsx` (import `katex/dist/katex.min.css` and `./brilliant.css` after `./yandex.css`)

**Interfaces:**
- Produces:
  - `BrilliantProgressBar({ current, total, label? })`
  - `BrilliantChoiceGrid({ options, selected, correct?, revealed?, onSelect, disabled? })`
  - `BrilliantFeedbackBanner({ ok, title, summary, why?, onNext?, nextLabel? })`
  - `BrilliantStepCard({ badge, badgeTone?, title?, children })`
  - `BrilliantFormulaChip({ symbolTex, label, meaning, color })`
- CSS tokens in `src/brilliant.css` for both `:root` (light) and `:root[data-theme="dark"]`, tactile 3D buttons/tiles, dot-grid `.br-canvas`, `.katex-scroll` 320px overflow protection, `.br-feedback-sheet`, dark-mode SVG/KaTeX legibility.

- [ ] **Step 1: Create `src/brilliant.css` covering global Brilliant Light & Dark themes, 3D buttons, cards, quiz tiles, dot canvas, KaTeX overflow/sizing, and responsive `320px` rules.**
- [ ] **Step 2: Create `src/core/BrilliantUI.tsx`.**
- [ ] **Step 3: Import `katex/dist/katex.min.css` and `./brilliant.css` in `src/main.tsx`.**
- [ ] **Step 4: Run `npx tsc --noEmit`.**

---

### Task 3: Formula Anatomy (All 53 Math Topics) & KaTeX `MathEditor`

**Files:**
- Create: `src/subjects/mathematics/formulaAnatomy.ts`
- Modify: `src/subjects/mathematics/components/MathEditor.tsx`

**Interfaces:**
- Produces:
  - `FormulaSymbolNote = { tex: string; label: string; color: 'blue' | 'green' | 'amber' | 'purple' | 'coral' }`
  - `MATH_FORMULA_ANATOMY: Record<string, FormulaSymbolNote[]>` (all 53 topic IDs covered)
  - `getFormulaAnatomy(topicId: string): FormulaSymbolNote[]`
- Upgrades `MathPretty` to live KaTeX preview (handles incomplete user drafts safely without throwing), renders keypad buttons with KaTeX glyphs, and styles CAS steps in Brilliant green/coral feedback cards.

- [ ] **Step 1: Create `src/subjects/mathematics/formulaAnatomy.ts` for all 53 math topic IDs.**
- [ ] **Step 2: Upgrade `MathEditor.tsx` with KaTeX live preview, KaTeX tactile keypad, and Brilliant CAS step feedback cards.**
- [ ] **Step 3: Run `npx tsc --noEmit`.**

---

### Task 4: `VisualMathLab` — All 9 Models as Brilliant Micro-Lessons

**Files:**
- Modify: `src/subjects/mathematics/components/VisualMathLab.tsx`

Each of the 9 models (`fractions`, `negatives`, `percents`, `balance`, `short-mult`, `quadratic`, `inequalities`, `progressions`, `probability`) gets:
- Crisp dot-grid Brilliant canvas + color-coded SVG synced with KaTeX formula chips.
- Guided 3-step micro-flow («Идея» → «Попробуй руками» → «Угадай и проверь») with tactile buttons and instant plain-Russian feedback.
- Smooth animations (tilting balance scale, Gauss staircase pairing, sign flip arrows, fraction area overlay, probability frequency convergence chart).

- [ ] **Step 1: Rebuild `VisualMathLab.tsx` with all 9 guided Brilliant interactive models and KaTeX.**
- [ ] **Step 2: Run `npx tsc --noEmit`.**

---

### Task 5: `GeometryLab` — All 16 Unique Interactive Theorem Canvases

**Files:**
- Create: `src/subjects/mathematics/components/GeometryFigures.tsx` (clean dedicated renderers for the 16 unique SVG theorems)
- Modify: `src/subjects/mathematics/components/GeometryLab.tsx`

All 16 theorems get unique, theorem-specific SVG figures with draggable handles, equality ticks, parallel arrows, angle arcs, right-angle squares, and live KaTeX readouts (`pythagoras`, `triangle-sum`, `congruence`, `similarity`, `isosceles`, `medians`, `bisectors`, `midline`, `trapezoid-midline`, `area-triangle`, `area-parallelogram`, `area-trapezoid`, `inscribed-angle`, `tangent-theorem`, `chord-theorem`, `similar-areas`). Keeps exact E2E strings (`Теорема Пифагора`, `Показать строгое доказательство`, `Ч.т.д.`).

- [ ] **Step 1: Create `GeometryFigures.tsx` with all 16 unique interactive SVG theorem renderers.**
- [ ] **Step 2: Upgrade `GeometryLab.tsx` to 3-step Brilliant discovery flow with KaTeX prediction options, live readout, and collapsible KaTeX proof steps.**
- [ ] **Step 3: Run `npx tsc --noEmit`.**

---

### Task 6: `FunctionLab`, `ProofTrainer` (with 3 Diagrams), `FluencyTrainer`

**Files:**
- Modify: `src/subjects/mathematics/components/FunctionLab.tsx`
- Modify: `src/subjects/mathematics/components/ProofTrainer.tsx`
- Modify: `src/subjects/mathematics/components/FluencyTrainer.tsx`

- `FunctionLab`: dot-grid canvas, color-synced KaTeX curve pills, plain-Russian explanations on sliders `a/b/c/k/m`, live hit counter for `Прямая y = m`, Brilliant challenge cards.
- `ProofTrainer`: 3 custom SVG diagrams (parallelogram diagonals, trapezoid butterfly, intersecting chords) highlighting active proof elements, KaTeX across all 5 modes (`build`, `order`, `justify`, `fill`, `flaw`), `BrilliantFeedbackBanner`.
- `FluencyTrainer`: huge centered KaTeX prompt, expandable mental-math trick cards, calm accuracy-gated sprint timer preserved.

- [ ] **Step 1: Upgrade `FunctionLab.tsx`.**
- [ ] **Step 2: Upgrade `ProofTrainer.tsx` with 3 custom SVG diagrams and KaTeX.**
- [ ] **Step 3: Upgrade `FluencyTrainer.tsx`.**
- [ ] **Step 4: Run `npx tsc --noEmit`.**

---

### Task 7: `MathPages` (53-Topic Stepped Brilliant Player + All Views) & `MathExam`

**Files:**
- Modify: `src/subjects/mathematics/components/MathPages.tsx`
- Modify: `src/subjects/mathematics/components/MathExam.tsx`

- `MathLearn`: 7-step Brilliant lesson player (`Идея` · `Интерактив` · `Почему это работает` · `Примеры` · `Проба` · `ОГЭ` · `Глубже`) with progress bar, quick-jump pills (keeping `Почему это работает` and `Решить самостоятельно` immediately visible on `#lesson/quadratic-eq`!), `Вся страница` toggle, color-coded `MATH_FORMULA_ANATOMY` chips, expandable step-by-step worked examples with KaTeX, scaffolded step with `BrilliantFeedbackBanner`.
- `MathSolve`, `MathBrowse`, `MathMapPage`, `MathReview`, `MathLabHub`, `MathAdminAudit`: KaTeX via `<MathText>`/`<Math>` + Brilliant cards/tabs/tiles.
- `MathExam` + `ReferenceSheetPanel`: KaTeX formulas in tasks, solutions, and FIPI official reference sheet; exact E2E headings/buttons preserved.

- [ ] **Step 1: Upgrade `MathPages.tsx`.**
- [ ] **Step 2: Upgrade `MathExam.tsx`.**
- [ ] **Step 3: Run `npx tsc --noEmit`.**

---

### Task 8: Physics KaTeX + Brilliant Polish & Full Verification

**Files:**
- Modify: `src/learn.tsx`
- Modify: `src/Lab.tsx`
- Modify: `src/LabGuide.tsx`
- Modify: `src/Exam.tsx`

- Apply `<MathText>`/`<Math>` in Physics `Learn`, `Solve`, `Browse` (formulas), `Lab.tsx` formula chip (keeping `.lab-equation strong` plain text!), `LabGuide.tsx` question/finding text (keeping `.lg-given li b` plain numeric text!), and `Exam.tsx` solutions/prompts.
- Verify everything:
  - `npm test` (all unit tests including new `tests/katex.test.ts`).
  - `npm run build` (`tsc --noEmit` + Vite + `sw.js` caching KaTeX `.woff2` fonts).
  - `npm run e2e` (all Playwright specs including `320px` overflow checks and offline PWA).
  - Live visual browser check (desktop + `390px` + `320px`, light + dark themes) inspecting screenshots to catch any visual/contrast/layout defect and polish it.
