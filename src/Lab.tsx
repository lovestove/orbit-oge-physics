import { useEffect, useRef, useState } from "react";
import {
  Pause,
  Play,
  RotateCcw,
  StepForward,
  ClipboardPlus,
  Maximize2,
  Sparkles,
  LayoutGrid,
  Minus,
  Plus,
  ChevronLeft,
  ChevronRight,
  Hand,
} from "lucide-react";
import { labs, network, type Model, type Control } from "./physics";
import { Diagram, fmt } from "./LabDrawing";
import { observations } from "./observations";
import "./lab.css";
import { LabGuide } from "./LabGuide";
import { Math as MathTex } from "./core/MathText";
import { formulaToLatex } from "./core/katex";
export { labs };
interface Props {
  id: string;
  onSelect: (id: string) => void;
  onRecord: (id: string, note: string) => void;
  embedded?: boolean;
}
let guidedPref = (() => { try { return localStorage.getItem("orbit-lab-guided") !== "0"; } catch { return true; } })();
const groups = [...new Set(labs.map((l) => l.group))];
const kinds = ["Последовательно", "Параллельно"];

export function Lab({ id, onSelect, onRecord, embedded }: Props) {
  const idx = Math.max(0, labs.findIndex((l) => l.id === id));
  const lab = labs[idx] ?? labs[0];
  const [groupFilter, setGroup] = useState("Все");
  const [showCatalog, setCatalog] = useState(false);
  const [guided, setGuidedState] = useState(guidedPref);
  const setGuided = (g: boolean) => { guidedPref = g; setGuidedState(g); try { localStorage.setItem("orbit-lab-guided", g ? "1" : "0"); } catch { /* приватный режим */ } };

  const visibleLabs =
    groupFilter === "Все"
      ? labs
      : labs.filter((l) => l.group === groupFilter);

  const prevLab = labs[(idx - 1 + labs.length) % labs.length];
  const nextLab = labs[(idx + 1) % labs.length];

  return (
    <section className="lab">
      {!embedded && (
        <div className="lab-top-controls">
          <div className="lab-choice-row">
            <label className="lab-choice">
              <span className="lab-choice-label">Опыт</span>
              <select value={lab.id} onChange={(e) => onSelect(e.target.value)}>
                {groups.map((group) => (
                  <optgroup key={group} label={group}>
                    {labs
                      .filter((l) => l.group === group)
                      .map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.title}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <div className="lab-nav-pills">
              <button
                type="button"
                className="icon-btn"
                aria-label="Предыдущий опыт"
                title={prevLab.title}
                onClick={() => onSelect(prevLab.id)}
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Следующий опыт"
                title={nextLab.title}
                onClick={() => onSelect(nextLab.id)}
              >
                <ChevronRight size={17} />
              </button>
              <button
                type="button"
                aria-pressed={showCatalog}
                onClick={() => setCatalog((s) => !s)}
              >
                <LayoutGrid size={15} /> Все {labs.length}
              </button>
            </div>
          </div>

          {showCatalog && (
            <div className="lab-catalog">
              <div className="lab-group-tabs" role="group" aria-label="Разделы опытов">
                {["Все", ...groups].map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={groupFilter === g}
                    onClick={() => setGroup(g)}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <div className="lab-catalog-grid">
                {visibleLabs.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className={`lab-cat-card ${l.id === lab.id ? "is-active" : ""}`}
                    onClick={() => {
                      onSelect(l.id);
                      setCatalog(false);
                    }}
                  >
                    <strong>{l.title}</strong>
                    <span className="katex-scroll"><MathTex tex={formulaToLatex(l.formula)} htmlOnly /></span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {!embedded && (
        <div className="lab-mode" role="group" aria-label="Режим опыта">
          <button type="button" aria-pressed={guided} onClick={() => setGuided(true)}>Пошагово</button>
          <button type="button" aria-pressed={!guided} onClick={() => setGuided(false)}>Свободно</button>
        </div>
      )}
      {!embedded && guided ? (
        <LabGuide key={lab.id} lab={lab} onRecord={onRecord} onNext={() => onSelect(nextLab.id)} />
      ) : (
        <Bench key={lab.id} lab={lab} onRecord={onRecord} />
      )}
    </section>
  );
}

export function snap(n: number, [, min, max, , step]: Control) {
  return +Math.min(
    max,
    Math.max(min, min + Math.round((n - min) / step) * step),
  ).toFixed(6);
}
function describe(l: Model, y: number) {
  return Number.isFinite(y)
    ? l.axis.replace(/, (.*)$/, " = " + fmt(y) + " $1")
    : l.id === "lens"
      ? "Лучи параллельны"
      : "Полное внутреннее отражение";
}
type SessionRow = { params: string[]; result: string; note: string };

function Bench({ lab, onRecord }: { lab: Model; onRecord: Props["onRecord"] }) {
  const [mode, setMode] = useState(lab.id);
  const l = labs.find((m) => m.id === mode)!;
  const isCircuit = ["series", "ohm", "parallel"].includes(lab.id);
  const initial = lab.controls.map((c) => c[3]);
  if (lab.id === "ohm") initial.push(12);
  const [v, change] = useState(initial);
  const [playing, run] = useState(false);
  const [slow, slower] = useState(false);
  const [note, setNote] = useState("");
  const zoom = useRef<HTMLDialogElement>(null);
  const [large, enlarge] = useState(false);
  const [saved, save] = useState(false);
  const [rows, setRows] = useState<SessionRow[]>([]);
  const first = l.controls[0];
  const [firstName, min, max, , step] = first;
  const set = (i: number, n: number) => {
    run(false);
    save(false);
    change((prev) =>
      prev.map((p, j) => (i === j ? snap(n, l.controls[i]) : p)),
    );
  };
  useEffect(() => {
    if (!playing) return;
    let clock = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const delta = Math.floor((now - clock) / (slow ? 320 : 80));
      if (!delta) return;
      clock += delta * (slow ? 320 : 80);
      change(([x, ...rest]) => [snap(x + delta * step, first), ...rest]);
    }, 40);
    return () => clearInterval(timer);
  }, [first, slow, playing, step]);
  useEffect(() => {
    if (v[0] >= max) run(false);
  }, [max, v]);
  const yVal = l.calc(...v);
  const result = describe(l, yVal);
  const reset = () => {
    run(false);
    change(initial);
    setMode(lab.id);
    save(false);
  };
  const record = () => {
    const data = l.controls
      .map(([name], i) =>
        l.id === "network" && i > 3
          ? name + " " + kinds[v[i]].toLowerCase()
          : name.replace(/, (.*)$/, " = " + fmt(v[i]) + " $1") +
            (name.includes(", ") ? "" : " = " + fmt(v[i])),
      )
      .join(" · ");
    onRecord(
      lab.id,
      [l.title, data, result, note.trim()].filter(Boolean).join(" — "),
    );
    setRows((prev) => [
      {
        params: l.controls.map((_, i) =>
          l.id === "network" && i > 3 ? kinds[v[i]] : fmt(v[i]),
        ),
        result,
        note: note.trim(),
      },
      ...prev,
    ]);
    save(true);
  };

  return (
    <div className="lab-bench">
      {/* Compact Experiment Title & Circuit Mode Switch */}
      <div className="lab-bench-head">
        <div className="lab-title-group">
          <span className="lab-group-badge">{l.group}</span>
          <h3>{l.title}</h3>
        </div>
        <div className="lab-head-right">
          {isCircuit && (
            <div className="lab-buttons" role="group" aria-label="Собрать цепь" style={{ margin: 0 }}>
              {["ohm", "series", "parallel"].map((m, i) => (
                <button
                  key={m}
                  aria-pressed={m === mode}
                  onClick={() => {
                    setMode(m);
                    save(false);
                  }}
                >
                  {["Один R", "Последовательно", "Параллельно"][i]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Experiment Stage FIRST — Hero Canvas + Tactile Explorer Deck */}
      <div className="lab-body">
        <div className="lab-view">
          <div className="lab-stage-bar">
            <span className="lab-touch-cue">
              <Hand size={13} /> Тяни по установке, чтобы менять «{firstName.split(",")[0]}»
            </span>
            <button
              type="button"
              className="lab-zoom"
              onClick={() => {
                run(false);
                enlarge(true);
                zoom.current?.showModal();
              }}
            >
              <Maximize2 size={14} />
              Увеличить схему
            </button>
          </div>
          <Diagram
            l={l}
            v={v}
            onInteract={(fx) => set(0, min + fx * (max - min))}
          />
          <dialog
            className="lab-popup"
            ref={zoom}
            onClose={() => enlarge(false)}
            aria-label={l.title}
          >
            <div>
              <strong>{l.title}</strong>{" "}
              <button onClick={() => zoom.current?.close()}>Закрыть</button>
            </div>
            <div className="lab-overflow" tabIndex={0}>
              {large && (
                <Diagram
                  l={l}
                  v={v}
                  onInteract={(fx) => set(0, min + fx * (max - min))}
                />
              )}
            </div>
            <p>{result}</p>
          </dialog>
          {l.id === "network" && <Readings v={v} />}
          <div className="lab-equation">
            <span className="katex-scroll"><MathTex tex={formulaToLatex(l.formula)} htmlOnly /></span>
            <strong>{result}</strong>
          </div>
          <div className="lab-chart-wrap">
            <div className="lab-chart-hint">
              <span>График опыта: нажми или тяни точку</span>
              <span>{fmt(v[0])} → {Number.isFinite(yVal) ? fmt(yVal) : "∞"}</span>
            </div>
            <Chart l={l} v={v} set={set} />
          </div>
        </div>

        {/* Explorer Control Deck */}
        <div className="lab-tools">
          <div className="lab-buttons lab-transport" style={{ margin: 0 }}>
            <button
              aria-label={playing ? "Пауза" : "Пуск"}
              title={playing ? "Пауза" : "Пуск"}
              className="primary"
              onClick={() => {
                if (v[0] >= max) set(0, min);
                run(!playing);
                save(false);
              }}
            >
              {playing ? <Pause /> : <Play />}
              {playing ? "Пауза" : "Пуск"}
            </button>
            <button
              title="Один шаг"
              aria-label="Один шаг"
              onClick={() => set(0, v[0] >= max ? min : v[0] + step)}
            >
              <StepForward /> Шаг
            </button>
            <button
              aria-label="Замедление"
              aria-pressed={slow}
              onClick={() => slower(!slow)}
            >
              ×¼
            </button>
            <button
              aria-label="Сброс опыта"
              title="Сброс опыта"
              onClick={reset}
            >
              <RotateCcw /> Сброс
            </button>
          </div>

          <div className="lab-sliders">
            {l.controls.map(([name, cMin, cMax, , cStep], i) =>
              l.id === "network" && i > 3 ? (
                <div key={name} className="lab-control-row">
                  <label>
                    {name}
                    <select value={v[i]} onChange={(e) => set(i, +e.target.value)}>
                      {kinds.map((k, j) => (
                        <option key={k} value={j}>
                          {k}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              ) : (
                <div key={name} className="lab-control-row">
                  <div className="lab-control-head">
                    <span>{name}</span>
                    <b>{fmt(v[i])}</b>
                  </div>
                  <div className="lab-control-slider-row">
                    <button
                      type="button"
                      className="lab-step-btn"
                      aria-label={`Уменьшить ${name}`}
                      disabled={v[i] <= cMin}
                      onClick={() => set(i, v[i] - cStep)}
                    >
                      <Minus size={14} />
                    </button>
                    <input
                      aria-label={name}
                      type="range"
                      min={cMin}
                      max={cMax}
                      step={cStep}
                      value={v[i]}
                      onChange={(e) => set(i, +e.target.value)}
                    />
                    <button
                      type="button"
                      className="lab-step-btn"
                      aria-label={`Увеличить ${name}`}
                      disabled={v[i] >= cMax}
                      onClick={() => set(i, v[i] + cStep)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <div className="lab-range-meta">
                    <span>{fmt(cMin)}</span>
                    <span>шаг {fmt(cStep)}</span>
                    <span>{fmt(cMax)}</span>
                  </div>
                </div>
              ),
            )}
          </div>

          <div className="lab-presets">
            <small>Сравнить {firstName.split(",")[0].toLowerCase()}:</small>
            <div className="lab-preset-row">
              <button type="button" onClick={() => set(0, min)}>Мин</button>
              <button type="button" onClick={() => set(0, v[0] / 2)}>×½</button>
              <button type="button" onClick={() => set(0, v[0] * 2)}>×2</button>
              <button type="button" onClick={() => set(0, max)}>Макс</button>
            </div>
          </div>

          {/* Explorer Spark / Research Question */}
          <div className="lab-goal">
            <Sparkles size={16} className="lab-goal-icon" />
            <div>
              <strong>Идея эксперимента</strong>
              <p>{l.experiment}</p>
            </div>
          </div>

          <p className="lab-limits">{l.limits}</p>
        </div>
      </div>

      {/* Field Notebook Record */}
      <div className="lab-record">
        <input
          aria-label="Наблюдение"
          placeholder="Запиши своё наблюдение (необязательно)..."
          value={note}
          maxLength={350}
          onChange={(e) => {
            setNote(e.target.value);
            save(false);
          }}
        />
        <button disabled={saved || playing} className={saved ? "" : "primary"} onClick={record}>
          <ClipboardPlus size={16} />
          {saved ? "Записано" : "Записать замер"}
        </button>
      </div>

      {rows.length > 0 && (
        <div className="lab-session-table">
          <table>
            <thead>
              <tr>
                {l.controls.map(([name]) => (
                  <th key={name}>{name}</th>
                ))}
                <th>Результат</th>
                <th>Наблюдение</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={idx}>
                  {row.params.map((p, j) => (
                    <td key={j}>{p}</td>
                  ))}
                  <td className="lab-res-cell">{row.result}</td>
                  <td>{row.note || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <details key={l.id} className="lab-observation">
        <summary>Почему так происходит?</summary>
        <p>{observations[l.id]}</p>
      </details>
    </div>
  );
}
function Readings({ v: [u, a, b, c, pair, outer] }: { v: number[] }) {
  const { amps, volts } = network(u, a, b, c, pair, outer);
  return (
    <div className="lab-meters">
      {amps.map((i, j) => (
        <div key={j}>
          <strong>R{j + 1}</strong>
          <div>{fmt(i)} А</div>
          <div>{fmt(volts[j])} В</div>
        </div>
      ))}
    </div>
  );
}
export function Chart({
  l,
  v,
  set,
}: {
  l: Model;
  v: number[];
  set: (i: number, x: number) => void;
}) {
  const [name, min, max, , step] = l.controls[0];
  const count = Math.round((max - min) / step);
  const points = Array.from({ length: count + 1 }, (_, i) =>
    l.calc(snap(min + i * step, l.controls[0]), ...v.slice(1)),
  );
  const valid = points.filter(Number.isFinite);
  const bottom = Math.min(0, ...valid),
    top = Math.max(0, ...valid) || (bottom ? 0 : 1);
  const Y = (y: number) => 86 - (60 * (y - bottom)) / (top - bottom);
  const X = (x: number) => 59 + (281 * (x - min)) / (max - min);
  const result = l.calc(...v);
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    set(
      0,
      min +
        ((((e.clientX - box.left) * 360) / box.width - 59) / 281) * (max - min),
    );
  };
  return (
    <svg
      role="img"
      aria-label={l.axis + " в зависимости от " + name}
      viewBox="0 0 360 121"
      className="lab-chart"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
      }}
    >
      <path
        d={
          "M59 24 V86 H340 M59 " +
          Y(0) +
          " H340 M59 26 H340 M59 56 H340 M129 24 V86 M200 24 V86 M270 24 V86"
        }
        fill="none"
        stroke="var(--line)"
        strokeDasharray="2 3"
      />
      <path d="M59 24 V86 H340" fill="none" stroke="var(--line-strong)" strokeWidth="1.2" />
      <text x={60} y={15}>
        {l.axis}
      </text>
      <text textAnchor="end" x={340} y={115}>
        {name}
      </text>
      <text textAnchor="end" x={53} y={30}>
        {fmt(top)}
      </text>
      <text textAnchor="end" x={53} y={90}>
        {fmt(bottom)}
      </text>
      <text x={59} y={101}>
        {fmt(min)}
      </text>
      <text textAnchor="end" x={340} y={101}>
        {fmt(max)}
      </text>
      <path
        fill="none"
        stroke="var(--cyan)"
        strokeWidth="2.6"
        strokeLinecap="round"
        d={points
          .map((y, i) =>
            Number.isFinite(y)
              ? (Number.isFinite(points[i - 1]) ? "L" : "M") +
                X(min + i * step) +
                " " +
                Y(y)
              : "",
          )
          .join(" ")}
      />
      <line
        x1={X(v[0])}
        x2={X(v[0])}
        y1="20"
        y2="87"
        stroke="var(--accent)"
        strokeDasharray="3 3"
      />
      {Number.isFinite(result) && (
        <>
          <circle fill="var(--accent)" opacity="0.22" cx={X(v[0])} cy={Y(result)} r={10} />
          <circle fill="var(--accent)" stroke="var(--panel)" strokeWidth="2" cx={X(v[0])} cy={Y(result)} r={5} />
        </>
      )}
    </svg>
  );
}
