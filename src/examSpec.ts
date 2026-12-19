/** ОГЭ по физике. Первоисточник и ограничения см. EXAM_SPEC.md. */
export type ExamResult = {
  at: number;
  mock?: import('./core/controlEvidence').MockStamp;
  scores: number[];
  included?: number[];
  answered?: number[];
  total: number;
  seconds: number;
  variant?: number;
  version?: string;
};
type Level = "Б" | "П" | "В";
type Format =
  | "соответствие"
  | "выбор"
  | "текст"
  | "число"
  | "пара"
  | "опыт"
  | "объяснение"
  | "расчёт";
const all = [1, 2, 3, 4];
const classical = [1, 2, 3];
const numeric = [3, 4, 6];
const rules = {
  exact: "Ответ должен полностью совпадать с эталоном.",
  ordered:
    "Все позиции верны — 2 балла. Одна замена — 1 балл. Пропуск или лишний знак — 0.",
  pair: "Два верных номера в любом порядке — 2. Один верный при одной замене или одном пропуске — 1. Лишние знаки — 0.",
  lab: "Нужны схема, формула, измерения с единицами и погрешностями, результат. Без верных прямых измерений — 0.",
  text: "Дай вывод и подкрепи его физическим рассуждением с опорой на данные текста.",
  qualitative:
    "Сформулируй ответ и объясни его, назвав законы или явления и проследив причинную связь.",
  calc: "Запиши краткое условие в СИ, все необходимые законы, преобразования, вычисления и ответ с единицей.",
};
function task(
  n: number,
  title: string,
  format: Format,
  topics: number[],
  skills: number[],
  level: Level,
  max: number,
  minutes: number,
) {
  return {
    n,
    title,
    format,
    topics,
    skills,
    level,
    max,
    minutes,
    rules:
      max === 1
        ? rules.exact
        : format === "пара"
          ? rules.pair
          : n === 17
            ? rules.lab
            : n === 18
              ? rules.text
              : n === 19
                ? rules.qualitative
                : n > 19
                  ? rules.calc
                  : rules.ordered,
  };
}
export const examSpec = {
  version: "2027.1",
  year: 2027,
  minutes: 180,
  max: 39,
  source:
    "https://doc.fipi.ru/oge/demoversii-specifikacii-kodifikatory/2027/fi_9_2027.zip",
  sections: [
    { name: "Механика", min: 8, max: 12 },
    { name: "Тепловые явления", min: 5, max: 9 },
    { name: "Электромагнитные явления", min: 8, max: 12 },
    { name: "Квантовые явления", min: 1, max: 2 },
  ],
  tasks: [
    task(1, "Величины и единицы", "соответствие", all, [3, 4], "Б", 2, 2),
    task(
      2,
      "Принципы действия приборов",
      "соответствие",
      all,
      [4, 9],
      "Б",
      2,
      2,
    ),
    task(3, "Признаки явления", "выбор", all, [2], "Б", 1, 2),
    task(4, "Свойства явления", "текст", all, [2], "Б", 2, 10),
    task(5, "Объяснение процесса", "выбор", all, [7], "Б", 1, 6),
    task(6, "Расчёт по механике", "число", [1], numeric, "Б", 1, 4),
    task(7, "Расчёт по механике", "число", [1], numeric, "Б", 1, 4),
    task(8, "Тепловые явления", "число", [2], numeric, "Б", 1, 4),
    task(9, "Электромагнитные явления", "число", [3], numeric, "Б", 1, 4),
    task(10, "Электромагнитные явления", "число", [3], numeric, "Б", 1, 4),
    task(11, "Квантовые явления", "число", [4], numeric, "Б", 1, 4),
    task(12, "Изменения величин", "соответствие", [1, 2], [3], "Б", 2, 5),
    task(13, "Изменения величин", "соответствие", [3, 4], [3], "Б", 2, 5),
    task(14, "Анализ данных", "пара", all, [3], "П", 2, 5),
    task(15, "Постановка опыта", "выбор", classical, [5], "Б", 1, 2),
    task(16, "Выводы из опыта", "пара", classical, [5], "П", 2, 5),
    task(17, "Лабораторная работа", "опыт", [1, 3], [5], "В", 3, 30),
    task(18, "Задача по тексту", "объяснение", all, [11], "П", 2, 15),
    task(
      19,
      "Качественная задача",
      "объяснение",
      classical,
      [7, 10],
      "П",
      2,
      12,
    ),
    task(20, "Расчётная задача", "расчёт", classical, [8], "П", 3, 15),
    task(21, "Расчётная задача", "расчёт", classical, [8], "В", 3, 20),
    task(22, "Комбинированная задача", "расчёт", classical, [8], "В", 3, 20),
  ],
  kits: [
    "1 · Весы, мензурка, стакан, динамометр и цилиндры",
    "2 · Штатив, пружины, брусок, грузы, динамометр и линейка",
    "3 · Источник, резисторы, ключ, реостат, провода, амперметр и вольтметр",
    "4 · Линзы, осветитель, экран, оптическая скамья и линейка",
    "6 · Рычаг, грузы, штатив, линейка, динамометр и блоки",
  ],
};

export function scoreShort(
  t: (typeof examSpec.tasks)[number],
  response: string,
  key: string,
) {
  const answer = response.trim().replace(",", ".");
  if (t.format === "число") {
    // Avoid rounding or accepting expressions, exponent notation or infinities.
    const decimal = (v: string) =>
      v
        .replace(/^(-?)0+(?=\d)/, "$1")
        .replace(/(\.\d*?)0+$/, "$1")
        .replace(/\.$/, "")
        .replace(/^-0$/, "0");
    return /^-?\d+(\.\d+)?$/.test(answer) &&
      decimal(answer) === decimal(key.replace(",", "."))
      ? t.max
      : 0;
  }
  if (!/^\d+$/.test(answer) || answer.length > key.length) return 0;
  if (t.format === "пара")
    return [...new Set(answer)].filter((k) => key.includes(k)).length;
  if (answer.length !== key.length) return 0;
  const errors = [...key].filter((c, i) => c !== answer[i]).length;
  return Math.max(0, t.max - errors);
}

/** Only compare explicit numbers in the reference units, never grade a proof. */
export function compareResult(response: string, key: string) {
  const parts = (x: string) =>
    x
      .trim()
      .replaceAll("−", "-")
      .split(/\s+и\s+|;\s*|,\s+(?=\d)/)
      .map((s) =>
        s.trim().match(/^(-?\d+(?:[,.]\d+)?)\s*([а-яА-ЯёЁ²·/%]+)?$/u),
      );
  const actual = parts(response),
    expected = parts(key);
  if (
    actual.length !== expected.length ||
    [...actual, ...expected].some((m) => !m)
  )
    return null;
  const sameUnits = actual.every((a, i) => a![2] === expected[i]![2]);
  if (!sameUnits)
    return "Проверь единицы и порядок величин. Автосверка работает только в единицах эталона.";
  const sameValues = actual.every(
    (a, i) =>
      Number(a![1].replace(",", ".")) ===
      Number(expected[i]![1].replace(",", ".")),
  );
  return sameValues
    ? "Числа и единицы совпали. Проверь обоснование отдельно."
    : "Числа отличаются от эталона. Проверь подстановку и округление.";
}
