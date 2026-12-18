import test from "node:test";
import assert from "node:assert/strict";
import { compareResult, examSpec as spec, scoreShort } from "../src/examSpec";
import { paper, labQuestion } from "../src/examPaper";

test("План ОГЭ-2027, задания, уровни и баллы", () => {
  const ts = spec.tasks;
  assert.equal(spec.minutes, 180);
  assert.equal(ts.length, 22);
  assert.deepEqual(
    ts.map((t) => t.max),
    [2, 2, 1, 2, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 1, 2, 3, 2, 2, 3, 3, 3],
  );
  assert.deepEqual(
    ["Б", "П", "В"].map((l) => ts.filter((t) => t.level === l).length),
    [14, 5, 3],
  );
  assert.equal(
    ts.reduce((a, t) => a + t.max, 0),
    39,
  );
  assert.equal(
    ts.reduce((a, t) => a + t.minutes, 0),
    180,
  );
  assert.equal(spec.max, 39);
  ts.forEach((t, i) => assert.equal(t.n, i + 1));
});
test("Частичный балл с сохранением порядка и без него", () => {
  const ordered = (s: string) => scoreShort(spec.tasks[3], s, "3521");
  assert.equal(ordered("3521"), 2);
  assert.equal(ordered("3524"), 1);
  assert.equal(ordered("352"), 0);
  assert.equal(ordered("35211"), 0);
  assert.equal(ordered("3512"), 0);
  const pair = (s: string) => scoreShort(spec.tasks[13], s, "24");
  assert.equal(pair("42"), 2);
  assert.equal(pair("4"), 1);
  assert.equal(pair("23"), 1);
  assert.equal(pair("24a"), 0);
  assert.equal(pair("242"), 0);
  assert.equal(pair(""), 0);
});
test("Числа, единицы и точность ввода", () => {
  const numeric = (s: string) => scoreShort(spec.tasks[7], s, "0.3");
  assert.equal(numeric("0,30"), 1);
  assert.equal(numeric(" 00.30 "), 1);
  assert.equal(numeric("0.3000000000000000001"), 0);
  assert.equal(numeric("0,3 кг"), 0);
  assert.equal(numeric("3e-1"), 0);
  assert.equal(scoreShort(spec.tasks[7], "", "0"), 0);
});
test("Автосверка развёрнутого ответа ограничивается явным числом и единицей", () => {
  assert.match(compareResult("12,00 Вт", "12 Вт")!, /совпали/);
  assert.match(compareResult("0,2 и 3 м\/с", "0,2 и 3.0 м\/с")!, /совпали/);
  assert.match(compareResult("1 кВт", "1000 Вт")!, /единицы/);
  assert.match(compareResult("20 Н", "2 Н")!, /отличаются/);
  assert.equal(compareResult("ответом будет 5 Вт", "5 Вт"), null);
});
test("Контрольные измерения не повторяют тренажёр, перестановка сохраняет смысл", () => {
  assert.equal(
    new Set(Array.from({ length: 15 }, (_, i) => paper(i + 1)[18].prompt)).size,
    15,
  );
  assert.throws(() => paper(0));
  assert.throws(() => paper(16));
  for (let i = 0; i < 3; i++) {
    const sets = Array.from({ length: 5 }, (_, j) => paper(3 * j + i + 1));
    const readings = [labQuestion(i), ...sets.map((p) => p[16])];
    assert.equal(
      new Set(readings.map((q) => JSON.stringify(q.reading))).size,
      6,
    );
    const solutions = (questions: ReturnType<typeof paper>) =>
      questions
        .filter((q) => q.options)
        .map((q) => [...q.key].map((c) => q.options![Number(c) - 1]));
    sets.forEach((p) => assert.deepEqual(solutions(p), solutions(sets[0])));
  }
});
test("15 вариантов, валидные ключи, показания приборов и независимая сверка расчётов", () => {
  for (let variant = 1; variant <= 15; variant++) {
    const p = paper(variant);
    assert.equal(p.length, 22);
    assert.deepEqual(p, paper(variant));
    const k = Math.floor((variant - 1) / 3) + 2,
      i = (variant - 1) % 3;
    const answers = [
      [
        (k * 4 * 4) / 2,
        10 * k,
        (4200 * k * 10) / 1000,
        (10 * k) / 20,
        Number((1 / (k / 10)).toFixed(2)),
        52 + k - 26,
      ],
      [
        (20 * k) / 40,
        (k * 50) / 1000 / 50e-6,
        (330 * k) / 10,
        3 * k,
        (6 * k) / 6,
        (4 * k) / 4,
      ],
      [2 * k, k / 0.05, 30 * k, k * 3, 1 / (2 / (2 * k)), 220 + k - 4],
    ][i];
    assert.deepEqual(
      p.slice(5, 11).map((q) => +q.key),
      answers.map((x) => +x.toFixed(5)),
    );
    const lengths = [3, 2, 1, 4, 1, 0, 0, 0, 0, 0, 0, 2, 2, 2, 1, 2];
    for (const [j, q] of p.entries()) {
      assert.ok(q.solution.length > 15);
      if (j < 16) {
        assert.equal(
          scoreShort(spec.tasks[j], q.key, q.key),
          spec.tasks[j].max,
        );
        if (q.options) {
          assert.equal(q.key.length, lengths[j]);
          assert.ok(
            q.key.split("").every((c) => +c >= 1 && +c <= q.options!.length),
          );
        }
      }
    }
    const [x, y] = p[16].reading!.map(([, m, s, v]) => (m * v) / s);
    assert.ok(
      Math.abs(
        +p[16].key.split(" ")[0].replace(",", ".") -
          [x / y, x / (y / 100), (x * y) / 100][i],
      ) < 1e-10,
    );
    assert.equal(
      parseFloat(p[21].key),
      [(4200 * (k / 10) * 60) / (0.7 * 600), 80, (4200 * k * 0.2 * 40) / 420][
        i
      ],
    );
  }
});
