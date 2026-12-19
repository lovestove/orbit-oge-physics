import {extraLab} from './trainingLab17'
import {extraPhysicsBank} from './physicsTransferDrills'
import {CoveragePanel} from './core/CoveragePanel'
import { holdoutForms } from './holdoutPhysics'
import { beginMock } from './core/startMock'
import { ControlChooser, MockComparison } from './core/ControlPanel'
import { subjectBank, OPEN_BANK, exposureLabel, completeMock, countControlByDefault, type MockStamp } from './core/controlEvidence'
import { physicsGrade, physicsThresholds, referenceScale } from './core/grades'
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  FlaskConical,
  ListChecks,
  Flag,
  Play,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  LayoutGrid,
} from "lucide-react";
import {
  compareResult,
  examSpec,
  type ExamResult,
  scoreShort,
} from "./examSpec";
import { type Question, labQuestion, paper } from "./examPaper";
import { get, notifyExtrasChanged, recordBankAttempt,selfScoreBank } from "./store";
import "./exam.css";
import { MathText } from "./core/MathText";

type Spec = typeof examSpec;
type Props = {
  onFinish: (r: ExamResult) => void;
  results: ExamResult[];
  spec: Spec;
  initialView?: string;
};

function ogeGrade(score: number) {
  const grade = physicsGrade(score);
  return { grade, cls: "g" + grade };
}
const draftKey = "orbit.exam.v1",
  journalKey = "orbit.lab17.v1";
interface Draft {
  mock?: MockStamp;
  fullAttempt?:boolean;
  version: string;
  variant: number;
  started: number;
  stopped?: number;
  saved?: number;
  index: number;
  marks: number[];
  answers: string[][];
  notes: string[];
  scores: (number | null)[];
}
const fields = (n: number) =>
  n < 17
    ? ["Ответ"]
    : n === 17
      ? [
          "Схема установки или её описание",
          "Формула",
          "Измерения с погрешностями",
          "Результат с единицей",
        ]
      : n < 20
        ? ["Ответ", "Обоснование"]
        : [
            "Дано и перевод в СИ",
            "Законы и формулы",
            "Преобразования и расчёт",
            "Ответ с единицей",
          ];
const empty = (xs: string[]) => !xs.some((x) => x.trim());
const read = (key: string) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
};
function validDraft(d: Draft, spec: Spec): d is Draft {
  const rows = (a: unknown) =>
    Array.isArray(a) && a.length === spec.tasks.length;
  return (
    d?.version === spec.version &&
    Number.isInteger(d.variant) &&
    d.variant >= 1 &&
    d.variant <= 15 &&
    Number.isSafeInteger(d.started) &&
    (!d.stopped || Number.isSafeInteger(d.stopped)) &&
    Number.isInteger(d.index) &&
    d.index >= 0 &&
    d.index < spec.tasks.length &&
    Array.isArray(d.marks) &&
    rows(d.answers) &&
    d.answers.every(
      (a, i) =>
        Array.isArray(a) &&
        a.length === fields(i + 1).length &&
        a.every((x) => typeof x === "string"),
    ) &&
    rows(d.notes) &&
    d.notes.every((x) => typeof x === "string") &&
    rows(d.scores) &&
    d.scores.every(
      (x, i) =>
        x === null || (Number.isInteger(x) && x >= 0 && x <= spec.tasks[i].max),
    )
  );
}
function questionsFor(d:Draft,spec:Spec):Question[] {
  if(d.mock?.source!=='holdout')return paper(d.variant,spec)
  const form=holdoutForms.find(f=>f.id===d.mock!.formId)
  if(!form)throw Error('Не найдена версия контрольной работы')
  return form.questions
}
function makeDraft(spec: Spec, variant: number, mock:MockStamp): Draft {
  return {
    variant, mock,
    version: spec.version,
    started:mock.openedAt,
    index: 0,
    marks: [],
    answers: spec.tasks.map((t) => fields(t.n).map(() => "")),
    notes: spec.tasks.map(() => ""),
    scores: spec.tasks.map(() => null),
  };
}
const replace = <T,>(a: T[], i: number, value: T) =>
  a.map((x, j) => (i === j ? value : x));
const clock = (s: number) =>
  [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
function rubric(n: number) {
  if (n === 17)
    return [
      "Нет верных прямых измерений с погрешностями и единицами",
      "Измерения верны, из схемы, формулы и итога верно не более одного пункта",
      "Измерения верны, ошибка или пропуск в одном из остальных пунктов",
      "Схема, формула, измерения и итог верны",
    ];
  if (n < 20)
    return [
      n === 18
        ? "Неверный ответ или ответ без обоснования"
        : "Ответ неверен или нет решения",
      n === 18
        ? "Верный ответ с неполным физическим обоснованием или верное рассуждение без вывода"
        : "Верный ответ без полного обоснования или верное рассуждение без вывода",
      "Верный вывод с полным обоснованием без ошибок",
    ];
  return [
    "Не хватает верных исходных формул",
    "Использована хотя бы половина нужных формул или одна из всех формул ошибочна",
    "Верные законы и ход решения, но ошибка в данных, СИ, алгебре, счёте или решение осталось в общем виде",
    "Есть краткое условие, законы, верные расчёты и ответ с единицами",
  ];
}

function Scales({ q }: { q: Question }) {
  return q.reading?.map(([unit, max, steps, pointer]) => (
    <svg
      viewBox="0 0 320 80"
      role="img"
      aria-label={`Шкала в ${unit}, от 0 до ${max}, ${steps} делений, стрелка на делении ${pointer} от нуля`}
      key={unit}
      className="ex-scale"
    >
      <text x="8" y="18" fill="currentColor">
        {unit}
      </text>
      <path d="M24 31H296" stroke="currentColor" />
      {Array.from({ length: steps + 1 }, (_, i) => {
        const x = 24 + (272 * i) / steps,
          major = i % (steps === 30 ? 10 : steps / 5) === 0;
        return (
          <g key={i}>
            <path d={`M${x} 31v${major ? 17 : 8}`} stroke="currentColor" />
            {major && (
              <text
                x={x}
                y="66"
                fill="currentColor"
                fontSize="13"
                textAnchor="middle"
              >
                {Number(((max * i) / steps).toFixed(3)).toLocaleString("ru")}
              </text>
            )}
          </g>
        );
      })}
      <path
        transform={`translate(${24 + (272 * pointer) / steps},0)`}
        fill="var(--cyan)"
        d="M-4 6H4V18H7L0 31L-7 18H-4Z"
      />
    </svg>
  ));
}

function Plot({ table }: { table: string[][] }) {
  const [xs, ys] = table.map((row) => row.slice(1).map(Number));
  const x = (v: number) => 40 + (238 * v) / Math.max(...xs),
    y = (v: number) => 154 - (122 * v) / Math.max(...ys);
  const points = xs.map((a, i) => x(a) + "," + y(ys[i])).join(" ");
  return (
    <svg
      className="ex-scale"
      viewBox="0 0 330 210"
      role="img"
      aria-label="График зависимости по данным таблицы"
    >
      <g fontSize="12" fill="currentColor">
        {xs.map((a) => (
          <g key={a}>
            <path stroke="var(--line)" d={`M${x(a)} 32V154`} />
            <text textAnchor="middle" x={x(a)} y="173">
              {a}
            </text>
          </g>
        ))}
        {Array.from(new Set(ys)).map((b) => (
          <g key={b}>
            <path stroke="var(--line)" d={`M40 ${y(b)}H278`} />
            <text x="28" textAnchor="end" y={y(b) + 3}>
              {b}
            </text>
          </g>
        ))}
        <path
          stroke="currentColor"
          fill="none"
          d="M40 23V154H304m-6 -4 6 4-6 4M36 29l4 -6 4 6"
        />
        <text x="7" y="16">
          {table[1][0]}
        </text>
        <text x="300" y="195" textAnchor="end">
          {table[0][0]}
        </text>
      </g>
      <polyline
        points={points}
        fill="none"
        stroke="var(--cyan)"
        strokeWidth="2.5"
      />
      {xs.map((a, i) => (
        <circle key={a} cx={x(a)} cy={y(ys[i])} r={4} fill="var(--cyan)" />
      ))}
    </svg>
  );
}

function Diagram({ q }: { q: Question }) {
  if (!q.reading || 'family' in q) return null;
  return (
    <svg
      className="ex-scale"
      viewBox="0 0 300 168"
      role="img"
      aria-label="Схема установки для разбора опыта"
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      >
        {q.topic === "ohm" ? (
          <>
            <path d="M128 26H38V61M38 99V117H154M234 117H259V26H212M179 26H140M128 11V41M140 19V33M179 26L205 12" />
            <circle cx="38" cy="80" r="19" />
            <rect x="154" y="107" width="80" height="20" />
            <path stroke="var(--cyan)" d="M139 117V67H175M213 67H245V117" />
            <circle cx="194" cy="67" r="19" stroke="var(--cyan)" />
            {[139, 245].map((a) => (
              <circle key={a} cx={a} cy="117" r="3" fill="currentColor" />
            ))}
            <g fill="currentColor" stroke="none" textAnchor="middle">
              <text x="38" y="86">
                A
              </text>
              <text x="194" y="73">
                V
              </text>
              <text x="194" y="149">
                R
              </text>
            </g>
          </>
        ) : q.topic === "spring" ? (
          <>
            <path d="M28 16H237M66 16V26l-10 4 20 8-20 8 20 8-10 4v8M155 16V26l-10 9 20 18-20 18 20 18-10 9v15" />
            <rect x="138" y="113" width="34" height="32" />
            <path strokeDasharray="4 4" d="M66 66H244M155 113H244" />
            <path
              stroke="var(--cyan)"
              d="M224 66V113M219 71l5 -5 5 5M219 108l5 5 5 -5"
            />
            <text fill="currentColor" stroke="none" x="236" y="95">
              x
            </text>
          </>
        ) : (
          <>
            <path d="M26 71H275M91 71L80 90H102Z" />
            <path
              stroke="var(--cyan)"
              d="M239 71V138m-5 -6 5 6 5 -6M91 40H239M96 35l-5 5 5 5M234 35l5 5 -5 5"
            />
            <path strokeDasharray="4 4" d="M91 71V31M239 71V31" />
            <g fill="currentColor" stroke="none">
              <text x="161" y="30">
                l
              </text>
              <text x="250" y="129">
                F
              </text>
              <text x="84" y="110">
                O
              </text>
            </g>
          </>
        )}
      </g>
    </svg>
  );
}

function Prompt({ q }: { q: Question }) {
  return (
    <>
      <p className="ex-prompt">{q.prompt}</p>
      {q.table?.length === 2 && q.table.every(row=>row.length>1&&row.slice(1).every(v=>v.trim()!==''&&Number.isFinite(Number(v)))) && <Plot table={q.table} />}
      {q.table && (
        <table>
          <tbody>
            {q.table.map((row) => (
              <tr key={row[0]}>
                {row.map((x, i) =>
                  i === 0 ? <th key={i}>{x}</th> : <td key={i}>{x}</td>,
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {q.options && (
        <ol>
          {q.options.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ol>
      )}
      <Scales q={q} />
    </>
  );
}

function Inputs({
  q,
  n,
  answers,
  change,
}: {
  q?: Question;
  n: number;
  answers: string[];
  change: (a: string[]) => void;
}) {
  const pair = n === 14 || n === 16;
  return (
    <>
      {n <= 16 && (
        <p className="ex-meta">
          {pair
            ? "Введи два номера подряд в любом порядке."
            : q?.options
              ? `Введи ${q.key.length === 1 ? "номер ответа" : q.key.length + " цифры подряд по порядку букв"}.`
              : "Запиши только число."}
        </p>
      )}
      {n === 17 && q && (
        <p className="ex-meta">
          На экзамене опыт выполняют на реальной установке. Здесь используй
          шкалы, сделай рисунок на бумаге и опиши его.
        </p>
      )}
      {fields(n).map((label, j) => (
        <label key={label}>
          {label}
          {q?.unit ? " · " + q.unit : ""}
          {n < 17 ? (
            <input
              autoComplete="off"
              inputMode={q?.options ? "numeric" : "decimal"}
              value={answers[j]}
              maxLength={32}
              onChange={(e) => change([e.target.value])}
            />
          ) : (
            <textarea
              value={answers[j]}
              rows={j === 0 || j === answers.length - 1 ? 2 : 3}
              maxLength={3000}
              onChange={(e) => change(replace(answers, j, e.target.value))}
            />
          )}
        </label>
      ))}
    </>
  );
}

function Solution({
  n,
  q,
  answers,
}: {
  n: number;
  q: Question;
  answers: string[];
}) {
  const comparison =
    n === 17 || n >= 20 ? compareResult(answers[3], q.key) : null;
  return (
    <>
      <h3>Твоё решение</h3>
      {empty(answers) ? (
        <p>Пропущено</p>
      ) : (
        answers.map((x, i) => (
          <p className="ex-prompt" key={i}>
            <b>{fields(n)[i]} · </b>
            {x || "—"}
          </p>
        ))
      )}
      <div className="ex-solution">
        <b>
          Эталон · {q.key.replace(".", ",")} {q.unit}
        </b>
        <Diagram q={q} />
        {'checkpoints' in q&&Array.isArray(q.checkpoints)&&<ul>{q.checkpoints.map((c:string)=><li key={c}>{c}</li>)}</ul>}
        <p><MathText text={q.solution} /></p>
      </div>
      {comparison && <p>{comparison}</p>}
      {n === 17 &&
        !empty(answers) &&
        !/(±|\+\s*[\/]?\s*[-−]|погреш)/iu.test(answers[2]) && (
          <p>
            Проверь запись обеих погрешностей. В поле измерений не нашёл знака
            ±.
          </p>
        )}
      {n >= 17 && !empty(answers) && answers.some((x) => !x.trim()) && (
        <p>
          В бланке остались пустые поля. Убедись, что все требуемые части есть в
          решении.
        </p>
      )}
    </>
  );
}

function Reference({ spec }: { spec: Spec }) {
  return (
    <details>
      <summary>Справочные данные и оборудование</summary>
      <p>
        Для задач этого варианта используй g = 10 м/с², ρ воды = 1000 кг/м³, c
        воды = 4200 Дж/(кг·°C), λ льда = 330 000 Дж/кг. Нормальное атмосферное
        давление ≈ 100 000 Па.
      </p>
      <p>
        1 кВт·ч = 3,6 МДж · 1 л = 10⁻³ м³ · 1 см³ = 10⁻⁶ м³ · 1 г = 10⁻³ кг · 1
        ч = 3600 с
      </p>
      <p>
        Разрешены линейка и непрограммируемый калькулятор. Для №17 предусмотрены
        комплекты
      </p>
      <ul>
        {spec.kits.map((k) => (
          <li key={k}>{k}</li>
        ))}
      </ul>
    </details>
  );
}

type Note = { at: number; title: string; body: string[] };
function Lab({ back, spec }: { back: () => void; spec: Spec }) {
  const [index, setIndex] = useState(0),[sample,setSample]=useState(0);
  const [answers, setAnswers] = useState(fields(17).map(() => ""));
  const [shown, show] = useState(false);
  const [real, setReal] = useState("");
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState<Note[]>(() => {
    const data = read(journalKey);
    return Array.isArray(data)
      ? data.filter(
          (n) =>
            Number.isFinite(n?.at) &&
            typeof n.title === "string" &&
            Array.isArray(n.body) &&
            n.body.every((x: unknown) => typeof x === "string"),
        )
      : [];
  });
  const q = index === 3 ? undefined : index>=4?extraLab(index,sample):labQuestion(index,sample);
  const save = () => {
    const next = [
      { at: Date.now(), title: real.trim(), body: answers },
      ...notes,
    ];
    try {
      localStorage.setItem(journalKey, JSON.stringify(next));
      notifyExtrasChanged();
      setNotes(next);
      setAnswers(fields(17).map(() => ""));
      setReal("");
      setMessage("Запись добавлена в журнал.");
    } catch {
      setMessage("Сохранение не удалось. Проверь свободное место.");
    }
  };
  return (
    <section className="ex panel">
      <button onClick={back}>
        <ChevronLeft size={17} /> Пробники
      </button>
      <h2>Эксперимент №17</h2>
      <label>
        Режим
        <select
          value={index}
          onChange={(e) => {
            setIndex(Number(e.target.value));setSample(0);
            show(false);
            setAnswers(fields(17).map(() => ""));
            setMessage("");
          }}
        >
          {[
            "Сопротивление",
            "Жёсткость пружины",
            "Момент силы",
            "Записать реальный опыт",
            "Набор 1 · выталкивающая сила",
            "Набор 4 · оптическое увеличение",
            "Набор 3 · исследование зависимости",
          ].map((t, i) => (
            <option key={i} value={i}>
              {t}
            </option>
          ))}
        </select>
      </label>
      {!q ? (
        <>
          <p>
            Для работы с учителем в школьном кабинете. Перенеси в журнал свои
            измерения и вывод.
          </p>
          <Reference spec={spec} />
          <label>
            Название опыта и приборы
            <input
              maxLength={200}
              value={real}
              onChange={(e) => setReal(e.target.value)}
            />
          </label>
        </>
      ) : (
        <Prompt q={q} />
      )}
      {q&&<button type="button" onClick={()=>{setSample(v=>(v+1)%5);show(false);setAnswers(fields(17).map(()=>''))}}>Другие учебные измерения</button>}
      <Inputs q={q} n={17} answers={answers} change={setAnswers} />
      {!q ? (
        <>
          <button
            className="primary"
            disabled={!real.trim() || !answers[2].trim()}
            onClick={save}
          >
            Сохранить опыт
          </button>
          <p role="status">{message}</p>
        </>
      ) : (
        <>
          <button className="primary" onClick={() => show(!shown)}>
            {shown ? "Скрыть эталон" : "Сверить с эталоном"}
          </button>
          {shown && (
            <>
              <Solution n={17} q={q} answers={answers} />
              <ol start={0}>
                {rubric(17).map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
            </>
          )}
        </>
      )}
      <h3>Журнал опытов · {notes.length}</h3>
      {notes.map((x) => (
        <details key={x.at}>
          <summary>
            {new Date(x.at).toLocaleDateString("ru")} · {x.title}
          </summary>
          {x.body.map((text, i) => (
            <p className="ex-prompt" key={i}>
              {fields(17)[i]} · {text}
            </p>
          ))}
        </details>
      ))}
    </section>
  );
}

function ExamTaskBank({ spec, initialNumber = 1 }: { spec: Spec; initialNumber?: number }) {
  const [partFilter, setPart] = useState<"all" | "1" | "2">("all");
  const [secFilter, setSec] = useState<number>(0);
  const [taskIdx, setTaskIdx] = useState(initialNumber - 1);
  const [variant, setVariant] = useState(1);
  const [answers, setAnswers] = useState<string[]>(() =>
    fields(initialNumber).map(() => ""),
  );
  const [checked, setChecked] = useState<null | {
    score?: number;
    max: number;
    shown: boolean;
  }>(null);

  const visibleTasks = spec.tasks.filter((t) => {
    if (partFilter === "1" && t.n > 16) return false;
    if (partFilter === "2" && t.n <= 16) return false;
    if (secFilter && !t.topics.includes(secFilter)) return false;
    return true;
  });

  const activeTask =
    visibleTasks.find((t) => t.n === taskIdx + 1) ||
    visibleTasks[0] ||
    spec.tasks[0];
  const n = activeTask.n;
  const additions=extraPhysicsBank[n]||[],extra=variant>=1000?additions[variant-1000]:undefined
  const q:Question = extra||paper(variant>=1000?1:variant, spec)[n - 1];
  const bankVersion=extra?spec.version+'.bank2':spec.version
  const savedAnswer=get().bankAttempts?.find(x=>x.n===n&&x.variant===variant&&x.version===bankVersion)
  useEffect(()=>{setAnswers(fields(n).map(()=>""));setChecked(null);setVariant(v=>v>=1000?1:v)},[n]);
  const form = "АБВ"[(variant - 1) % 3];
  const setNum = Math.floor((variant - 1) / 3) + 1;

  const pickTask = (nextN: number) => {
    setTaskIdx(nextN - 1);if(variant>=1000)setVariant(1);
    setAnswers(fields(nextN).map(() => ""));
    setChecked(null);
  };
  const pickVariant = (v: number) => {
    const clamped = v>=1000&&additions[v-1000]?v:Math.max(1, Math.min(15, v));
    setVariant(clamped);
    setAnswers(fields(n).map(() => ""));
    setChecked(null);
  };

  const checkAnswer = () => {
    if (n <= 16) {
      const score = scoreShort(activeTask, answers[0] || "", q.key);
      recordBankAttempt('physics', { at:Date.now(), n, variant, version:extra?spec.version+'.bank2':spec.version, pts:score, max:activeTask.max, response:(answers[0] || '').trim().slice(0,1200), expected:q.key });
      setChecked({ score, max: activeTask.max, shown: true });
    } else {
      const response=answers.map(x=>x.trim()).filter(Boolean).join('\n').slice(0,1200)
      recordBankAttempt('physics',{at:Date.now(),n,variant,version:bankVersion,pts:0,max:activeTask.max,response,expected:q.key,assessment:response?'awaiting_self':'seen'})
      setChecked({ max: activeTask.max, shown: true });
    }
  };

  return (
    <div className="stack">
      <section className="panel stack" style={{ gap: 12 }}>
        <div className="row">
          <div>
            <h2 style={{ margin: 0 }}>Банк заданий по № 1–22</h2>
            <p>Это задания авторов ORBIT, не копия банка ФИПИ. <a href="#fipi">Оригиналы ФИПИ и мои отметки</a> · <a href={subjectBank.physics} target="_blank" rel="noreferrer">Открыть официальный банк ФИПИ · физика</a> · <a href={OPEN_BANK} target="_blank" rel="noreferrer">Все предметы</a>.</p>
            <small>
              Авторские тренировочные задания по формату ОГЭ. Числовые версии не равны новым типам задач. Контрольные работы сюда не входят.
            </small>
          </div>
          <div className="flex">
            {(
              [
                ["all", "Все (22)"],
                ["1", "Часть 1 (№1–16)"],
                ["2", "Часть 2 (№17–22)"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={partFilter === k}
                onClick={() => setPart(k)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex">
          {(
            [
              [0, "Все разделы"],
              [1, "Механика"],
              [2, "Тепло"],
              [3, "Электромагнетизм"],
              [4, "Кванты"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="topic-chip"
              aria-pressed={secFilter === id}
              onClick={() => setSec(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <div className="task-bank-layout">
        <aside className="task-line-list" aria-label="Номера заданий ОГЭ">
          {visibleTasks.map((t) => (
            <button
              key={t.n}
              type="button"
              className={`task-line-btn ${t.n === n ? "is-active" : ""}`}
              onClick={() => pickTask(t.n)}
            >
              <span className="task-line-num">{t.n}</span>
              <span className="task-line-copy">
                <b>{t.title}</b>
                <small>
                  {{ Б: "Базовый", П: "Повыш.", В: "Высокий" }[t.level]} ·{" "}
                  {t.max} б.
                </small>
              </span>
            </button>
          ))}
        </aside>

        <section className="panel stack" style={{ margin: 0 }}>
          <div className="row">
            <div>
              <span className="pill-soft">
                №{n} ОГЭ ·{" "}
                {
                  { Б: "Базовый", П: "Повышенный", В: "Высокий" }[
                    activeTask.level
                  ]
                }{" "}
                · до {activeTask.max} б.
              </span>
              <h2 style={{ margin: "6px 0 0" }}>{activeTask.title}</h2>
            </div>
            <a href={`#lesson/${q.topic}`} className="btn">
              <BookOpen size={15} /> Теория темы
            </a>
          </div>

          <div className="stack" style={{ gap: 6 }}>
            <div className="row">
              <small>
                {extra?'Дополнительное семейство · задача '+(variant-999):'Вариант №'+variant+' · Форма '+form+' · Набор '+setNum}
              </small>
              <div className="flex">
                <button
                  type="button"
                  disabled={variant <= 1||!!extra}
                  onClick={() => pickVariant(variant - 1)}
                >
                  <ChevronLeft size={15} /> Предыдущий
                </button>
                <button
                  type="button"
                  disabled={variant >= 15}
                  onClick={() => pickVariant(variant + 1)}
                >
                  Следующий <ChevronRight size={15} />
                </button>
              </div>
            </div>
            <div className="bank-variant-strip" role="group" aria-label="Номер варианта">
              {Array.from({ length: 15 }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-pressed={variant === idx + 1}
                  onClick={() => pickVariant(idx + 1)}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {!!additions.length&&<div className="stack" style={{gap:6}}><b>Дополнительные семейства для №{n}</b><small>Новые постановки, а не замена чисел. В закрытый контроль не входят.</small><div className="flex">{additions.map((x,i)=><button type="button" key={x.family} aria-pressed={variant===1000+i} onClick={()=>pickVariant(1000+i)}>Новая постановка {i+1}</button>)}</div></div>}
          <div style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
            <Prompt q={q} />
            <p className="ex-meta">{activeTask.rules}</p>
          </div>

          <Inputs
            q={q}
            n={n}
            answers={answers}
            change={(a) => {
              setAnswers(a);
              setChecked(null);
            }}
          />

          <div className="flex">
            <button type="button" className="primary" onClick={checkAnswer}>
              {n <= 16 ? "Проверить ответ" : "Сверить с эталоном"}
            </button>
            <button
              type="button"
              onClick={() => pickVariant(variant<15?variant+1:!additions.length?1:variant===15?1000:variant-999<additions.length?variant+1:1)}
            >
              Другой вариант →
            </button>
          </div>

          {checked && (
            <div className="stack" style={{ gap: 10 }}>
              {n <= 16 && checked.score !== undefined && (
                <div
                  className={`bank-result ${checked.score === checked.max ? "is-ok" : checked.score > 0 ? "is-partial" : "is-wrong"}`}
                  role="status"
                >
                  <div className="flex" style={{ marginBottom: 4 }}>
                    {checked.score === checked.max ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      <AlertCircle size={18} />
                    )}
                    <strong>
                      {checked.score === checked.max
                        ? `Верно! ${checked.score} из ${checked.max} б.`
                        : checked.score > 0
                          ? `Частично верно: ${checked.score} из ${checked.max} б.`
                          : `Неверно: 0 из ${checked.max} б.`}
                    </strong>
                  </div>
                  <div>
                    Правильный ответ: <b>{q.key.replace(".", ",")}</b>
                    {q.unit ? ` ${q.unit}` : ""}
                  </div>
                </div>
              )}

              <div className="ex-solution" style={{ margin: 0 }}>
                <b>
                  Эталон · {q.key.replace(".", ",")} {q.unit}
                </b>
                <Diagram q={q} />
                <p>{q.solution}</p>
              </div>

              {n >= 17 && (
                <details open>
                  <summary>Учебная самопроверка по формату ФИПИ ({activeTask.max} б.)</summary>
                  {savedAnswer?.assessment==='awaiting_self'?<><p>Твой ответ до открытия эталона: {savedAnswer.response}</p><div className="flex">{Array.from({length:activeTask.max+1},(_,pts)=><button key={pts} onClick={()=>selfScoreBank('physics',n,variant,bankVersion,pts)}>Записать {pts} б.</button>)}</div></>:savedAnswer?.assessment==='self'?<p>Первичная самооценка сохранена: {savedAnswer.pts}/{savedAnswer.max} б.</p>:<small>Разбор открыт без ответа; это не оценивается как попытка.</small>}
                  <ol start={0}>
                    {(q.checkpoints||rubric(n)).map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ol>
                </details>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export function Exam({ onFinish, results, spec, initialView }: Props) {
  const bankRoute = /^bank(?:-(\d+))?$/.exec(initialView || "");
  const bankNumber = Math.max(1, Math.min(spec.tasks.length, Number(bankRoute?.[1]) || 1));
  const [d, setDraft] = useState<Draft | null>(() => {
    const stored = read(draftKey);
    return validDraft(stored, spec) ? stored : null;
  });
  const [home, setHome] = useState(!d || Boolean(d.saved));
  const [lab, setLab] = useState(initialView === "lab17");
  const [tab, setTab] = useState<"variants" | "bank">(
    bankRoute ? "bank" : "variants",
  );
  const [variant, setVariant] = useState((results.length % 15) + 1);
  const [now, setNow] = useState(Date.now);
  const [message, setMessage] = useState("");
  const [confirming, confirm] = useState(false);

  useEffect(() => {
    if (bankRoute) {
      setLab(false);
      setTab("bank");
      setHome(true);
    } else if (initialView === "lab17") {
      setLab(true);
    }
  }, [initialView]);

  const startVariant = (v: number, protectedIndex?:number, familiar=false) => {
    if(d&&!d.stopped&&home) return
    const form=protectedIndex===undefined?null:holdoutForms[protectedIndex]
    const mock=beginMock('physics',form?.id||'physics-practice-'+v,Boolean(form),familiar)
    const draft = makeDraft(spec, v, mock);
    setVariant(v);
    setNow(draft.started);
    persist(draft);
    setLab(false);
    setHome(false);
    confirm(false);
    window.scrollTo(0, 0);
  };

  const persist = (x: Draft) => {
    setDraft(x);
    try {
      localStorage.setItem(draftKey, JSON.stringify(x));
      notifyExtrasChanged();
      setMessage("");
    } catch {
      setMessage(
        "Не удаётся сохранить черновик. Проверь свободное место до закрытия страницы.",
      );
    }
  };
  const finish = (draft: Draft) => {
    const qs = questionsFor(draft,spec);
    const scores = draft.answers.map((a, i) =>
      i < 16 ? scoreShort(spec.tasks[i], a[0], qs[i].key) : empty(a) ? 0 : null,
    );
    const first = scores.indexOf(null);
    persist({
      ...draft,
      mock:completeMock(draft.mock,draft.fullAttempt??countControlByDefault(draft.answers.filter(a=>!empty(a)).length,spec.tasks.length,Date.now()-draft.started,spec.minutes*60000)),
      stopped: Math.min(Date.now(), draft.started + spec.minutes * 60000),
      scores,
      index: Math.max(0, first),
    });
    confirm(false);
    window.scrollTo(0, 0);
  };
  const running = d && !d.stopped;
  const remaining = d
    ? Math.max(
        0,
        Math.ceil(
          (d.started + spec.minutes * 60000 - Math.max(now, d.started)) / 1000,
        ),
      )
    : 0;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (d && running && !remaining) finish(d);
  }, [running, remaining]);
  const change = (patch: Partial<Draft>) => {
    if (!d) return;
    if (!d.stopped && Date.now() >= d.started + spec.minutes * 60000)
      return finish(d);
    persist({ ...d, ...patch });
  };
  const go = (index: number) => {
    change({ index });
    confirm(false);
    window.scrollTo(0, 0);
  };
  if (lab) return <Lab spec={spec} back={() => setLab(false)} />;
  if (!d || home)
    return (
      <div className="ex stack">
        <div className="row page-head">
          <div>
            <h1>Экзаменационный центр ОГЭ</h1>
            <p className="ex-meta" style={{ margin: "2px 0 0" }}>
              Физика {spec.year} · Спецификация {spec.version} · учебный банк №1–22 и отдельные контрольные работы
            </p>
          </div>
        </div>

        <div className="subtabs" role="tablist" aria-label="Разделы ОГЭ">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "variants"}
            className={tab === "variants" ? "is-active" : ""}
            onClick={() => setTab("variants")}
          >
            <LayoutGrid size={16} /> Варианты ОГЭ (15)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "bank"}
            className={tab === "bank" ? "is-active" : ""}
            onClick={() => setTab("bank")}
          >
            <ListChecks size={16} /> Задания по № 1–22
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={false}
            onClick={() => setLab(true)}
          >
            <FlaskConical size={16} /> Практикум №17
          </button>
        </div>

        {tab === "bank" ? (
          <ExamTaskBank spec={spec} initialNumber={bankNumber} />
        ) : (
          <>
            <ControlChooser forms={holdoutForms} exposures={get().controlExposures} results={results} disabled={!!d&&!d.stopped} start={(i,seen)=>startVariant(i+1,i,seen)} />
            <CoveragePanel extra={extraPhysicsBank} training={()=>Array.from({length:15},(_,i)=>paper(i+1,spec))} controls={holdoutForms.map(x=>x.questions)}/>
            <section className="panel" style={{ margin: 0 }}>
              <h2 style={{ margin: "0 0 6px" }}>Тренировочный пробный экзамен</h2>
              <div className="ex-spec-chips">
                <span className="ex-spec-chip">
                  <ListChecks size={16} /> {spec.tasks.length} задания
                </span>
                <span className="ex-spec-chip">
                  <Clock3 size={16} /> {spec.minutes} мин
                </span>
                <span className="ex-spec-chip">До {spec.max} баллов</span>
              </div>
              <div className="ex-grade-bar" aria-label="Ориентир по рекомендациям 2026 года">
                <span className="grade-pill g3">«3» от {physicsThresholds[3]} б.</span>
                <span className="grade-pill g4">«4» от {physicsThresholds[4]} б.</span>
                <span className="grade-pill g5">«5» от {physicsThresholds[5]} б.</span>
              </div>
              <p>
                Шкала отметок: <a href={referenceScale} target="_blank" rel="noreferrer">рекомендации на 2026 год</a>, для 2027 года это ориентир. Авторский вариант по структуре ФИПИ. Для №17 подготовь лист бумаги,
                для расчётов — калькулятор. После сдачи проверь №17–22 по эталонам.
              </p>
              <label>
                Вариант
                <select
                  value={variant}
                  onChange={(e) => setVariant(Number(e.target.value))}
                >
                  {Array.from({ length: 15 }, (_, j) => (
                    <option key={j} value={j + 1}>
                      №{j + 1} · Форма {"АБВ"[j % 3]} · Набор{" "}
                      {Math.floor(j / 3) + 1}
                      {results.some((x) => x.mock?.source!=='holdout' && x.variant === j + 1) ? " · пройден" : ""}
                    </option>
                  ))}
                </select>
              </label>
              <p className="ex-meta">
                Три формы (А, Б, В). В наборах одной формы меняются числа, часть
                заданий повторяется. Таймер идёт даже при закрытом приложении.
                {d
                  ? " Новый старт заменит подробный разбор. Баллы останутся в истории."
                  : ""}
              </p>
              <div className="ex-row" style={{ justifyContent: "flex-start" }}>
                <button
                  className="primary"
                  onClick={() => startVariant(variant)}
                >
                  Начать пробник
                </button>
                {d && (
                  <button onClick={() => setHome(false)}>
                    Последний разбор
                  </button>
                )}
                <button onClick={() => setLab(true)}>
                  <FlaskConical size={17} /> Тренажёр и журнал
                </button>
              </div>
            </section>

            <section className="stack" style={{ gap: 10 }}>
              <div className="row">
                <h3 style={{ margin: 0 }}>15 тренировочных вариантов ОГЭ</h3>
                <small>
                  Пройдено: {new Set(results.filter(r=>r.mock?.source!=='holdout').map((r) => r.variant)).size} из 15
                </small>
              </div>
              <div className="exam-variants-grid">
                {Array.from({ length: 15 }, (_, j) => {
                  const vNum = j + 1;
                  const form = "АБВ"[j % 3];
                  const setNum = Math.floor(j / 3) + 1;
                  const attempts = results.filter((r) => r.mock?.source!=='holdout' && r.variant === vNum);
                  const best = attempts.length
                    ? Math.max(...attempts.map((a) => a.total))
                    : null;
                  const gInfo = best !== null ? ogeGrade(best) : null;
                  return (
                    <div
                      key={vNum}
                      className={`variant-card ${variant === vNum ? "is-selected" : ""}`}
                    >
                      <div className="variant-card-head">
                        <strong>Вариант №{vNum}</strong>
                        {gInfo ? (
                          <span className={`grade-pill ${gInfo.cls}`}>
                            «{gInfo.grade}»
                          </span>
                        ) : (
                          <span className="ex-meta">Форма {form}</span>
                        )}
                      </div>
                      <small className="ex-meta">
                        Форма {form} · Набор {setNum}
                        {best !== null ? ` · Лучший: ${best}/${spec.max}` : ""}
                      </small>
                      <div className="variant-card-foot">
                        <button
                          type="button"
                          className="variant-start-btn"
                          onClick={() => startVariant(vNum)}
                        >
                          <Play size={14} /> {best !== null ? "Пройти снова" : "Открыть"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {results.length > 0 && (
              <section className="panel" style={{ margin: 0 }}>
                <h3>История пробников</h3>
                {[...results]
                  .sort((a, b) => b.at - a.at)
                  .map((r) => {
                    const gi = ogeGrade(r.total);
                    return (
                      <details key={r.at}>
                        <summary>
                          {new Date(r.at).toLocaleDateString("ru")} · {r.mock?.source==='holdout'?'Контроль':'Вариант'} №
                          {r.variant || "—"} · {r.total}/{spec.max} · оценка «
                          {gi.grade}»
                        </summary>
                        <p className="ex-meta">
                          С учётом самопроверки · {clock(r.seconds)}
                        </p>
                        <MockComparison result={r}/>
                        <div className="ex-grid">
                          {r.scores.map((s, j) => (
                            <span key={j}>
                              №{j + 1}
                              <br />
                              {s}/{spec.tasks[j].max}
                            </span>
                          ))}
                        </div>
                      </details>
                    );
                  })}
              </section>
            )}
          </>
        )}
      </div>
    );

  const i = d.index,
    n = i + 1,
    t = spec.tasks[i],
    q = questionsFor(d,spec)[i];
  const count = d.answers.filter((a) => !empty(a)).length;
  const review = Boolean(d.stopped),
    marked = d.marks.includes(i);
  const pending = d.scores.filter((x) => x === null).length;
  const total = d.scores.reduce<number>((s, x) => s + (x ?? 0), 0);
  const submit = () => {
    if (!d.stopped || pending || d.saved) return;
    const at = d.stopped;
    onFinish({
      at,
      variant: d.variant, mock:d.mock,
      total,
      scores: d.scores.map((x) => x ?? 0),
      included: spec.tasks.map(t => t.n),
      answered: spec.tasks.filter((t, i) => !empty(d.answers[i]) || (d.scores[i] ?? 0) > 0).map(t => t.n),
      seconds: Math.max(0, Math.floor((at - d.started) / 1000)),
      version: d.version,
    });
    change({ saved: Date.now(), index: 0 });
    window.scrollTo(0, 0);
  };

  return (
    <div className="ex">
      {message && <p role="alert">{message}</p>}
      {!review&&<small>{exposureLabel(d.mock)}</small>}
      <div className="ex-status">
        <b>{d.mock?.source==='holdout'?'Контроль':'Вариант'} №{d.variant}</b>
        {review ? (
          <b>
            {d.saved ? "Итог" : "Набрано"} · {total} / {spec.max}
          </b>
        ) : (
          <>
            <span>
              {count} / {spec.tasks.length}
            </span>
            <b role="timer">{clock(remaining)}</b>
          </>
        )}
      </div>
      {review && (
        <section className="panel">
          <h3>{d.saved ? "Результат сохранён" : "Самопроверка"}</h3>
          <p>
            {d.saved
              ? "Открой номер для разбора."
              : "Ответы зафиксированы. Сравни решения с эталонами."}{" "}
            №17–22 оцениваешь ты. Итог учебный.
          </p>
          {d.saved && <MockComparison result={{mock:d.mock,total,answered:spec.tasks.filter((_,j)=>!empty(d.answers[j])).map(t=>t.n)}}/>}
          {d.saved ? (
            <button onClick={() => setHome(true)}>К пробникам</button>
          ) : pending ? (
            <button onClick={() => go(d.scores.indexOf(null))}>
              Осталось проверить · {pending}
            </button>
          ) : (
            <button className="primary" onClick={submit}>
              Сохранить результат
            </button>
          )}
        </section>
      )}
      <nav className="ex-grid" aria-label="Номера заданий">
        {spec.tasks.map((a, j) => (
          <button
            key={j}
            aria-label={`Задание ${a.n}`}
            aria-current={i === j ? "step" : undefined}
            data-state={
              review
                ? d.scores[j] === null
                  ? "pending"
                  : d.scores[j] === a.max
                    ? "done"
                    : "partial"
                : !empty(d.answers[j])
                  ? "done"
                  : ""
            }
            onClick={() => go(j)}
          >
            {a.n}
            {!review && d.marks.includes(j) && <i />}
            {review && (
              <small>
                {d.scores[j] ?? "?"}/{a.max}
              </small>
            )}
          </button>
        ))}
      </nav>
      {!review && <Reference spec={spec} />}
      <section className="panel" key={i}>
        <div className="ex-row">
          <h3>
            №{n} · {t.title}
          </h3>
          {!review && (
            <button
              aria-pressed={marked}
              onClick={() =>
                change({
                  marks: marked
                    ? d.marks.filter((m) => m !== i)
                    : [...d.marks, i],
                })
              }
            >
              <Flag size={16} />
              {marked ? "Снять метку" : "Отметить"}
            </button>
          )}
        </div>
        <p className="ex-meta">
          {{ Б: "Базовый", П: "Повышенный", В: "Высокий" }[t.level]} · до{" "}
          {t.max} б. · ориентир {t.minutes} мин
        </p>
        <Prompt q={q} />
        <p className="ex-meta">{t.rules}</p>
        {review ? (
          <>
            <Solution n={n} q={q} answers={d.answers[i]} />
            {n >= 17 && !empty(d.answers[i]) && (
              <>
                <h3>
                  {d.saved
                    ? "Выбранный критерий"
                    : "Выбери подходящий критерий"}
                </h3>
                {rubric(n).map((text, j) => (
                  <button
                    key={j}
                    disabled={Boolean(d.saved)}
                    aria-pressed={d.scores[i] === j}
                    className="ex-rubric"
                    onClick={() => change({ scores: replace(d.scores, i, j) })}
                  >
                    <b>{j} б.</b>
                    {text}
                  </button>
                ))}
              </>
            )}
            {d.notes[i] && (
              <details>
                <summary>Черновик</summary>
                <p className="ex-prompt">{d.notes[i]}</p>
              </details>
            )}
            {pending > 0 && d.scores[i] !== null && (
              <button
                className="primary"
                onClick={() => go(d.scores.indexOf(null))}
              >
                Следующее на проверку
              </button>
            )}
            {!pending && !d.saved && (
              <button className="primary" onClick={submit}>
                Записать итог · {total} / {spec.max}
              </button>
            )}
          </>
        ) : (
          <>
            <Inputs
              n={n}
              q={q}
              answers={d.answers[i]}
              change={(a) => change({ answers: replace(d.answers, i, a) })}
            />
            <details>
              <summary>Черновик · не оценивается</summary>
              <textarea
                aria-label="Черновик"
                maxLength={4000}
                rows={4}
                value={d.notes[i]}
                onChange={(e) =>
                  change({ notes: replace(d.notes, i, e.target.value) })
                }
              />
            </details>
          </>
        )}
        <div className="ex-row">
          {i > 0 && (
            <button onClick={() => go(i - 1)}>
              <ChevronLeft size={17} /> Назад
            </button>
          )}
          {n < spec.tasks.length && (
            <button className="primary" onClick={() => go(i + 1)}>
              {review || !empty(d.answers[i]) ? "Далее" : "Пропустить"}{" "}
              <ChevronRight size={17} />
            </button>
          )}
        </div>
      </section>
      {!review && (
        <section className="panel">
          {confirming ? (
            <>
              <h3>Сдать ответы?</h3>
              {d.mock?.source==='holdout'&&d.mock.exposure==='first'&&<label><input type="checkbox" checked={d.fullAttempt??countControlByDefault(count,spec.tasks.length,now-d.started,spec.minutes*60000)} onChange={e=>change({fullAttempt:e.target.checked})}/> Это была полноценная самостоятельная попытка. Учесть в прогнозе даже пропуски.</label>}
              <p>
                Без ответа · {spec.tasks.length - count}. Отмечено ·{" "}
                {d.marks.length}. После сдачи редактирование закроется.
              </p>
              <div className="ex-row">
                <button onClick={() => confirm(false)}>Вернуться</button>
                <button className="primary" onClick={() => finish(d)}>
                  Сдать ответы
                </button>
              </div>
            </>
          ) : (
            <button onClick={() => confirm(true)}>Завершить пробник</button>
          )}
        </section>
      )}
    </div>
  );
}
