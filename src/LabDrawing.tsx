import { Fragment, type ReactNode } from "react";
import { flight, network, period, rad, type Model } from "./physics";

export function fmt(n: number) {
  if (Math.abs(n) < 1e-12) return "0";
  return (
    Math.abs(n) >= 1e5 || Math.abs(n) < 0.001
      ? n.toExponential(2)
      : String(+n.toPrecision(5))
  ).replace(".", ",");
}
const ink = "var(--text)",
  lilac = "var(--accent)",
  cyan = "var(--cyan)",
  gold = "var(--lab-gold)",
  dark = "var(--bg)",
  muted = "var(--muted)";
const { cos, sin, atan2, min, max, PI, sign } = Math;
function path(d: string, c = cyan, dash = false, w = 2) {
  return (
    <path
      d={d}
      fill="none"
      stroke={c}
      strokeWidth={w}
      strokeDasharray={dash ? "4 5" : undefined}
      strokeLinejoin="round"
    />
  );
}
function line(
  x: number,
  y: number,
  a: number,
  b: number,
  c = cyan,
  dash = false,
  w = 2,
) {
  return path("M" + x + " " + y + " L" + a + " " + b, c, dash, w);
}
function arrow(x: number, y: number, a: number, b: number, c = gold) {
  if (Math.hypot(a - x, b - y) < 0.2) return null;
  return (
    <>
      {line(x, y, a, b, c)}
      <path
        transform={
          "translate(" +
          a +
          " " +
          b +
          ") rotate(" +
          atan2(b - y, a - x) / rad +
          ")"
        }
        d="M0 0 L-8 -4 L-7 0 L-8 4 Z"
        fill={c}
      />
    </>
  );
}
function dot(x: number, y: number, r = 5, c = cyan, b = "none") {
  return <circle cx={x} cy={y} r={r} fill={c} stroke={b} strokeWidth={2} />;
}
function box(x: number, y: number, w: number, h: number, c = lilac, r = 3) {
  return <rect x={x} y={y} width={w} height={h} fill={c} rx={r} />;
}
function txt(x: number, y: number, s: ReactNode, c = ink) {
  return (
    <text x={x} y={y} textAnchor="middle" style={{ fill: c }}>
      {s}
    </text>
  );
}
function repeat(n: number, cb: (i: number) => ReactNode) {
  return Array.from({ length: n }, (_, i) => (
    <Fragment key={i}>{cb(i)}</Fragment>
  ));
}

type Scene = { l: Model; v: number[] };
function Network({ v: [u, a, b, c, pair, outer] }: Scene) {
  const { resistance } = network(u, a, b, c, pair, outer);
  const x = outer ? 180 : 137;
  const resistor = (x: number, y: number, r: number, j: number) => (
    <>
      {box(x - 34, y - 11, 68, 22, lilac)}
      {txt(x, y + 4, "R" + j + " · " + fmt(r) + " Ω", dark)}
    </>
  );
  return (
    <>
      {txt(180, 17, "Rобщ = " + fmt(resistance) + " Ом", lilac)}
      {path("M174 152 H25 V43 H335 V152 H186")}
      {path("M174 136 V168 M186 144 V160", gold, false, 3)}
      {txt(161, 140, "+", gold)}
      {txt(199, 140, "−", gold)}
      {txt(180, 181, fmt(u) + " В", gold)}
      {pair ? (
        <>
          {path("M" + (x - 53) + " 43 v35 h106 v-35")}
          {dot(x - 53, 43, 3)}
          {dot(x + 53, 43, 3)}
          {resistor(x, 43, a, 1)}
          {resistor(x, 78, b, 2)}
        </>
      ) : (
        <>
          {resistor(x - 46, 43, a, 1)}
          {resistor(x + 46, 43, b, 2)}
        </>
      )}
      {outer ? (
        <>
          {path("M51 43 V116 H309 V43")}
          {dot(51, 43, 3)}
          {dot(309, 43, 3)}
          {resistor(180, 116, c, 3)}
        </>
      ) : (
        resistor(267, 43, c, 3)
      )}
      {u > 0 && arrow(110, 152, 70, 152, cyan)}
    </>
  );
}
function Circuit({ l, v }: Scene) {
  const [u, r, s] = l.id === "joule" ? v.slice(1) : v;
  const parallel = l.id === "parallel";
  const series = l.id === "series" || l.id === "ammeter";
  const i = parallel ? u / r + u / s : u / (series ? r + s : r);
  const u1 = series ? i * r : u;
  const center = series ? 155 : 210;
  const resistor = (
    x: number,
    y: number,
    name: string,
    r: number,
    current: number,
  ) => (
    <>
      {box(x - 25, y - 9, 50, 18, lilac, 2)}
      {txt(x, y + 4, name, dark)}
      {txt(x, y - 16, fmt(r) + " Ом", lilac)}
      {parallel &&
        txt(x + 54, y + (name === "R₁" ? 20 : -9), fmt(current) + " А", ink)}
    </>
  );
  return (
    <>
      {path("M37 94 V77 H319 V158 H37 V120")}
      {path("M18 94 H56 M26 120 H48", gold, false, 3)}
      {txt(14, 87, "+", gold)}
      {txt(17, 130, "−", gold)}
      {txt(37, 111, fmt(u) + " В")}
      {dot(87, 77, 14, dark, cyan)}
      {txt(87, 81, "A", cyan)}
      {txt(66, 53, fmt(i) + " А", cyan)}
      {path("M" + (center - 40) + " 77 V23 H" + (center + 40) + " V77", gold)}
      {dot(center, 23, 14, dark, gold)}
      {txt(center, 27, "V", gold)}
      {txt(center + 76, 27, fmt(u1) + " В", gold)}
      {parallel && path("M144 77 V131 H303 V77")}
      {parallel && resistor(center, 131, "R₂", s, u / s)}
      {series && resistor(265, 77, "R₂", s, i)}
      {series && txt(265, 105, fmt(i * s) + " В", gold)}
      {resistor(center, 77, "R₁", r, u / r)}
      {dot(center - 40, 77, 3, gold)}
      {dot(center + 40, 77, 3, gold)}
      {parallel && (
        <>
          {dot(144, 77, 3)}
          {dot(303, 77, 3)}
        </>
      )}
      {i > 0 && arrow(124, 158, 81, 158, cyan)}
      {txt(
        210,
        177,
        "Rобщ = " +
          fmt(series ? r + s : parallel ? (r * s) / (r + s) : r) +
          " Ом",
        muted,
      )}
    </>
  );
}
function Electric({ l, v }: Scene) {
  const [x, b, c] = v;
  if (l.id === "network") return <Network l={l} v={v} />;
  if (l.id === "wire") {
    const w = 6 * x,
      h = 35 * Math.sqrt(b);
    return (
      <>
        {box(180 - w / 2, 88 - h / 2, w, h, gold)}
        {dot(180 + w / 2, 88, h / 2, dark, gold)}
        {line(180 - w / 2, 141, 180 + w / 2, 141, muted)}
        {txt(180, 162, "ℓ = " + fmt(x) + " м")}
        {txt(180, 28, "S = " + fmt(b) + " мм²", gold)}
      </>
    );
  }
  if (l.id === "current")
    return (
      <>
        {box(20, 52, 320, 78, "var(--line)", 10)}
        {repeat(24, (i) =>
          dot(
            39 + ((12.5 + 37.5 * (i % 8) - ((b * x * 15) % 300) + 300) % 300),
            68 + Math.floor(i / 8) * 23,
            4,
            cyan,
          ),
        )}
        {b !== 0 && arrow(65, 31, 155, 31, gold)}
        {txt(238, 35, "I = " + fmt(b) + " А", gold)}
        {b !== 0 && arrow(155, 155, 65, 155, cyan)}
        {txt(239, 159, "Электроны", cyan)}
      </>
    );
  if (l.id === "field" || l.id === "charge") {
    const left = 174 - 4 * x,
      right = 186 + 4 * x,
      field = l.id === "field";
    const d = sign(b * (field ? 1 : c));
    function charge(a: number, q: number) {
      const col = q > 0 ? gold : q === 0 ? muted : cyan;
      return (
        <>
          {dot(a, 87, 9, col)}
          {txt(a, 91, q === 0 ? "0" : q > 0 ? "+" : "−", dark)}
        </>
      );
    }
    return (
      <>
        {line(left, 131, right, 131, muted, true)}
        {txt(180, 153, fmt(x) + " см")}
        {charge(left, b)}
        {field ? dot(right, 87, 3, ink) : charge(right, c)}
        {arrow(right, 68, right + 38 * d, 68, cyan)}
        {!field && arrow(left, 48, left - 38 * d, 48, lilac)}
        {txt(
          180,
          21,
          field
            ? "Направление поля"
            : d < 0
              ? "Притяжение"
              : d > 0
                ? "Отталкивание"
                : "Сила равна нулю",
        )}
      </>
    );
  }
  return <Circuit l={l} v={v} />;
}

function Mechanics({ l, v }: Scene) {
  const [t, b, c, d] = v;
  const y = l.calc(...v);
  const a = t * rad;
  switch (l.id) {
    case "speed":
    case "accel": {
      const acc = l.id === "speed" ? 0 : c;
      const x = l.id === "speed" ? 44 + y * 5 : 126 + y * 1.9;
      const vel = b + acc * t;
      return (
        <>
          {arrow(12, 125, 344, 125, muted)}
          {txt(338, 147, "x")}
          {txt(l.id === "speed" ? 44 : 126, 147, "0")}
          {box(x - 12, 101, 24, 24)}
          {arrow(x, 85, x + vel * 2.4, 85, cyan)}
          {arrow(x, 59, x + acc * 8, 59, gold)}
          {txt(95, 25, "v = " + fmt(vel) + " м/с", cyan)}
          {txt(254, 25, "a = " + fmt(acc) + " м/с²", gold)}
        </>
      );
    }
    case "energy":
    case "fall": {
      const energy = l.id === "energy";
      const h = energy ? 20 : b,
        z = energy ? t : y;
      const x = energy ? 82 : 180,
        pos = 149 - (110 * z) / h;
      return (
        <>
          {line(x - 53, 158, x + 53, 158, muted)}
          {line(x - 25, 39, x - 25, 149, muted, true)}
          {dot(x, pos, 9)}
          {txt(x, 23, "H = " + fmt(h) + " м")}
          {energy ? (
            <>
              {box(164, 43, (150 * z) / h, 20, cyan)}
              {box(164, 104, 150 * (1 - z / h), 20)}
              {txt(235, 82, "Eп = " + fmt(z * b * 10) + " Дж", cyan)}
              {txt(235, 143, "Eк = " + fmt(y) + " Дж", lilac)}
            </>
          ) : (
            <>
              {txt(268, 94, "h = " + fmt(y) + " м")}
              {z !== 0 &&
                arrow(x + 18, pos, x + 18, min(157, pos + 2 * t * 10))}
            </>
          )}
        </>
      );
    }
    case "throw": {
      const f = flight(t, b, c),
        duration = (b * sin(c * rad)) / 5;
      const xy = (s: number) => {
        const p = flight(s, b, c);
        return [28 + p.x * 4.8, 159 - p.h * 4.5];
      };
      const [x, h] = xy(t);
      return (
        <>
          {line(18, 159, 342, 159, muted)}
          {path(
            Array.from(
              { length: 51 },
              (_, i) => (i ? "L" : "M") + xy((i * duration) / 50).join(" "),
            ).join(" "),
            lilac,
            true,
          )}
          {dot(x, h, 6)}
          {txt(180, 20, "x = " + fmt(f.x) + " м")}
          {t < duration &&
            arrow(
              x,
              h,
              x + 1.3 * b * cos(c * rad),
              h - 1.3 * (b * sin(c * rad) - 10 * t),
            )}
        </>
      );
    }
    case "force": {
      const x = 180 + c * 10 * cos(a),
        z = 145 - c * 10 * sin(a);
      return (
        <>
          {arrow(180, 145, x, z, lilac)}
          {arrow(x, z, x + b * 10, z, cyan)}
          {arrow(180, 145, x + b * 10, z)}
          {txt(80, 24, "F₁", cyan)}
          {txt(180, 24, "F₂", lilac)}
          {txt(280, 24, "Сумма", gold)}
        </>
      );
    }
    case "incline":
      return (
        <>
          <g transform={"translate(116 44) rotate(" + t + ")"}>
            {line(-22, 0, 130, 0, muted, false, 4)}
            {box(42, -24, 30, 24)}
            {arrow(57, -12, 57 - 40 * b * cos(a), -12, cyan)}
            {arrow(57, -12, 57 + 36 * sin(a), -12)}
          </g>
          {txt(261, 38, "Составляющая mg", gold)}
          {txt(263, 64, "Трение", cyan)}
          {txt(250, 158, fmt(t) + "°")}
        </>
      );
    case "friction":
    case "momentum": {
      const friction = l.id === "friction";
      return (
        <>
          {line(25, 121, 335, 121, muted)}
          {box(151, 75, 58, 46)}
          {txt(180, 103, fmt(b) + " кг", dark)}
          {arrow(180, 56, 180 + (friction ? -y : y) * 1.35, 56, cyan)}
          {txt(180, 28, friction ? "Сила трения" : "Импульс", cyan)}
        </>
      );
    }
    case "crash": {
      const x = 24 + 5 * (min(10, t * b) + (max(0, t * b - 10) * c) / (c + d));
      const s = max(x + 24, 98);
      return (
        <>
          {line(14, 120, 348, 120, muted)}
          {box(x - 12, 96, 24, 24)}
          {box(s - 12, 96, 24, 24, cyan)}
          {arrow(x, 81, x + 4 * y, 81, lilac)}
          {txt(180, 34, t * b >= 10 ? "Движутся вместе" : "До столкновения")}
          {txt(180, 153, "p = " + fmt(b * c) + " кг·м/с")}
        </>
      );
    }
    case "lever": {
      const left = 180 - b * 70,
        right = 180 + t * 70;
      return (
        <>
          {box(29, 70, 302, 8, muted)}
          {path("M162 108 L180 78 L198 108 Z")}
          {dot(left, 74, 4, gold)}
          {dot(right, 74, 4, gold)}
          {arrow(left, 74, left, 129)}
          {arrow(right, 74, right, 129)}
          {txt(90, 49, "ℓ₁ = " + fmt(b) + " м")}
          {txt(270, 49, "ℓ₂ = " + fmt(t) + " м")}
          {txt(90, 156, "F₁ = " + fmt(c) + " Н", gold)}
          {txt(270, 156, "F₂ = " + fmt(y) + " Н", gold)}
        </>
      );
    }
    case "pulley": {
      const moving = b === 2;
      const x = moving ? 177 : 147;
      return (
        <>
          {line(89, 22, 275, 22, muted, false, 4)}
          {dot(177, moving ? 98 : 57, 30, "var(--line)", lilac)}
          {moving
            ? path("M147 22 V98 A30 30 0 0 0 207 98 V51")
            : path("M147 135 V57 A30 30 0 0 1 207 57 V100")}
          {line(177, moving ? 98 : 22, 177, moving ? 136 : 57, muted)}
          {box(x - 23, 134, 46, 27)}
          {txt(x, 152, fmt(t) + " кг", dark)}
          {arrow(207, moving ? 51 : 100, 207, moving ? 28 : 145)}
          {txt(264, 89, fmt(y) + " Н", gold)}
        </>
      );
    }
    case "spring": {
      const len = 120 + 11 * t;
      return (
        <>
          {line(39, 33, 39, 150, muted, false, 6)}
          {path(
            "M39 89 " +
              Array.from(
                { length: 25 },
                (_, i) =>
                  "L" +
                  (44 + (i * len) / 24) +
                  " " +
                  (i === 24 ? 89 : i % 2 ? 108 : 70),
              ).join(" "),
          )}
          {box(44 + len, 69, 31, 40)}
          {arrow(44 + len, 122, 44 + len - t * 10, 122)}
          {txt(180, 44, "x = " + fmt(t) + " см")}
        </>
      );
    }
    case "pendulum": {
      const x = 180 + 65 * b * sin(y * rad),
        p = 18 + 65 * b * cos(y * rad);
      return (
        <>
          {line(180, 18, 180, 160, muted, true)}
          {line(180, 18, x, p)}
          {dot(180, 18, 4, ink)}
          {dot(x, p, 10, lilac)}
          {txt(79, 100, "T = " + fmt(period(b)) + " с")}
        </>
      );
    }
    case "wave":
      return (
        <>
          {txt(180, 28, "λ = " + fmt(340 / b) + " м")}
          {repeat(60, (i) =>
            repeat(4, (j) =>
              dot(
                18 +
                  i * 5.45 -
                  4 * c * sin(2 * PI * b * ((i * 0.025) / 340 - t / 1000)),
                65 + j * 15,
                2,
                cyan,
              ),
            ),
          )}
          {arrow(40, 144, 320, 144)}
          {txt(180, 167, "Направление волны", gold)}
        </>
      );
    default:
      return null;
  }
}

function Fluids({ l, v }: Scene) {
  const [x, b, c] = v,
    y = l.calc(...v);
  const tank = path("M68 30 V158 H292 V30", ink);
  const fluid = (x: number, t: number, w: number, h: number, color = cyan) => (
    <g opacity=".28">{box(x, t, w, h, color, 0)}</g>
  );
  const water = (
    <>
      {tank}
      {fluid(69, 63, 222, 94)}
      {line(69, 63, 291, 63)}
    </>
  );
  switch (l.id) {
    case "pressure":
      return (
        <>
          {water}
          {line(155, 63, 155, 63 + 9 * x, gold)}
          {dot(155, 63 + 9 * x, 4, gold)}
          {txt(224, 102, fmt(x) + " м", gold)}
          {txt(180, 33, "ρ = " + b + " кг/м³")}
        </>
      );
    case "vessels":
      return (
        <>
          {path("M88 22 V160 H272 V22 M148 22 V133 H212 V22", ink)}
          {fluid(89, 111, 58, 48)}
          {fluid(213, 111 - 3 * y, 58, 48 + 3 * y)}
          {fluid(147, 134, 66, 25)}
          {fluid(89, 111 - 3 * x, 58, 3 * x, gold)}
          {line(87, 111, 273, 111, ink, true)}
          {txt(118, 23, fmt(x) + " см", gold)}
          {txt(242, 23, fmt(y) + " см", cyan)}
          {txt(118, 129, "Вода")}
          {txt(49, 94, "Масло", gold)}
        </>
      );
    case "archimedes":
    case "float": {
      const f = l.id === "float";
      const top = f && x > b ? 96 : 63 - 60 * (1 - (f ? y / 100 : x / 10));
      return (
        <>
          {tank}
          {box(150, top, 60, 60)}
          {fluid(69, 63, 222, 94)}
          {line(69, 63, 291, 63)}
          {f ? (
            txt(
              180,
              26,
              x > b
                ? "Тонет"
                : x === b
                  ? "Безразличное равновесие"
                  : "Плавает на поверхности",
            )
          ) : (
            <>
              {arrow(233, 141, 233, 141 - y * 0.7)}
              {txt(258, 56, "Fа", gold)}
            </>
          )}
        </>
      );
    }
    case "press": {
      const a = 13 + 4 * Math.sqrt(b),
        w = 26 + 11 * Math.sqrt(c);
      return (
        <>
          {path(
            "M52 43 V157 H" +
              (173 + w) +
              " V43 M" +
              (52 + a) +
              " 43 V125 H173 V43",
            ink,
          )}
          {fluid(53, 84, a - 2, 72)}
          {fluid(52 + a - 1, 126, 122 - a, 30)}
          {fluid(174, 84, w - 2, 72)}
          {box(52, 76, a, 8, muted)}
          {box(173, 76, w, 8, muted)}
          {x > 0 && arrow(52 + a / 2, 37, 52 + a / 2, 74)}
          {x > 0 && arrow(173 + w / 2, 74, 173 + w / 2, 37)}
          {txt(65, 24, fmt(x) + " Н")}
          {txt(226, 24, fmt(y) + " Н")}
        </>
      );
    }
    case "molecules":
      return (
        <>
          {box(40, 32, 280, 125, "var(--line)")}
          {repeat(24, (i) => {
            const a = 53 + 43 * (i % 6),
              p = 49 + 30 * Math.floor(i / 6);
            const angle = i * 27;
            const size = 3 + 17 * Math.sqrt(y / 2800);
            return (
              <>
                {arrow(a, p, a + size * cos(angle), p + size * sin(angle))}
                {dot(a, p, 4)}
              </>
            );
          })}
        </>
      );
  }
}
function Heat({ l, v }: Scene) {
  const [x, b, c] = v,
    y = l.calc(...v);
  const glass = (a: number, t: number, w: number, h: number) => (
    <>
      {path("M" + a + " 33 v100 h" + w + " v-100", ink)}
      <g opacity={0.7}>
        {box(
          a + 1,
          132 - h,
          w - 2,
          h,
          "color-mix(in srgb, " + gold + " " + t + "%, " + cyan + ")",
          0,
        )}
      </g>
      {txt(a + w / 2, 155, fmt(t) + " °C")}
    </>
  );
  if (l.id === "balance")
    return (
      <>
        {glass(24, b, 68, x * 38)}
        {glass(122, 20, 68, c * 38)}
        {glass(223, y, 116, ((x + c) * 38 * 68) / 116)}
        {txt(107, 83, "+")}
        {txt(206, 83, "=")}
      </>
    );
  if (l.id === "transfer" || l.id === "heat") {
    const temp = l.id === "heat" ? 20 + x : y;
    return (
      <>
        {glass(109, temp, 108, l.id === "heat" ? b * 40 : 78)}
        {box(241, 34, 8, 94, "var(--line)")}
        {box(241, 128 - temp * 0.92, 8, temp * 0.92, gold)}
        {dot(245, 128, 8, gold)}
        {txt(180, 22, l.id === "heat" ? "Нагревание" : "Охлаждение")}
      </>
    );
  }
  const freeze = l.id === "freeze",
    phase = freeze ? "Лёд" : l.id === "melt" ? "Вода" : "Пар";
  const original = freeze ? "Вода" : l.id === "melt" ? "Лёд" : "Вода";
  return (
    <>
      {txt(
        180,
        34,
        phase === "Пар" ? (l.id === "boil" ? "100 °C" : "20 °C") : "0 °C",
      )}
      {repeat(100, (i) =>
        box(
          62 + (i % 20) * 12,
          55 + Math.floor(i / 20) * 14,
          9,
          10,
          i < Math.round(y / 10) ? gold : cyan,
        ),
      )}
      {txt(97, 151, original + " · " + fmt(1000 - y) + " г", cyan)}
      {txt(254, 151, phase + " · " + fmt(y) + " г", gold)}
    </>
  );
}

function Light({ l, v }: Scene) {
  const [x, b] = v,
    y = l.calc(...v);
  if (l.id === "mirror") {
    const a = 180 - 4 * x,
      z = 180 + 4 * x;
    return (
      <>
        {line(180, 17, 180, 157, ink, false, 4)}
        {arrow(a, 137, a, 50, cyan)}
        {line(z, 137, z, 50, lilac, true)}
        {line(a, 50, 180, 50)}
        {line(a, 50, 180, 97)}
        {arrow(180, 97, a, 144)}
        {line(180, 50, z, 50, lilac, true)}
        {line(180, 97, z, 50, lilac, true)}
        {txt(84, 171, "Предмет", cyan)}
        {txt(263, 171, "Изображение", lilac)}
      </>
    );
  }
  if (l.id === "lens") {
    const inf = !Number.isFinite(y);
    const scale = 145 / Math.max(12, x, inf ? 0 : Math.abs(y), b);
    const h = inf ? 30 : min(36, (57 * x) / Math.abs(y));
    const from = 180 - x * scale,
      fy = 95 - h,
      focus = 180 + b * scale,
      to = 180 + y * scale,
      end = 95 + (y * h) / x;
    const reach = inf || y < 0 ? min(160, (53 * x * scale) / h) : y * scale;
    return (
      <>
        {line(13, 95, 347, 95, muted, true)}
        {arrow(180, 95, 180, 20, ink)}
        {arrow(180, 95, 180, 162, ink)}
        {dot(focus, 95, 3, ink)}
        {dot(180 - b * scale, 95, 3, ink)}
        {txt(focus, 112, "F")}
        {txt(180 - b * scale, 112, "F")}
        {arrow(from, 95, from, fy, cyan)}
        {line(from, fy, 180, fy, cyan)}
        {line(from, fy, 180 + reach, 95 + (reach * h) / (scale * x), gold)}
        {line(180, fy, 180 + reach, fy + (reach * h) / (scale * b), cyan)}
        {y < 0 && (
          <>
            {line(180, fy, to, end, cyan, true)}
            {line(from, fy, to, end, gold, true)}
          </>
        )}
        {!inf && arrow(to, 95, to, end, lilac)}
        {txt(
          180,
          178,
          inf
            ? "Параллельный пучок"
            : y < 0
              ? "Мнимое · прямое"
              : "Действительное · перевёрнутое",
          lilac,
        )}
      </>
    );
  }
  const reflection = l.id === "reflection" || !Number.isFinite(y);
  const angle = (reflection ? x : y) * rad;
  return (
    <>
      {l.id === "refraction" && (
        <g opacity=".14">{box(0, 90, 360, 94, lilac, 0)}</g>
      )}
      {line(10, 90, 350, 90, ink)}
      {line(180, 4, 180, 180, muted, true)}
      {arrow(180 - 87 * sin(x * rad), 90 - 87 * cos(x * rad), 180, 90, cyan)}
      {arrow(
        180,
        90,
        180 + 87 * sin(angle),
        90 + (reflection ? -87 : 87) * cos(angle),
      )}
      {txt(58, 33, "α = " + fmt(x) + "°", cyan)}
      {txt(
        295,
        reflection ? 33 : 149,
        Number.isFinite(y) ? "β = " + fmt(y) + "°" : "Отражение",
        gold,
      )}
    </>
  );
}
function Other({ l, v }: Scene) {
  const [x, b] = v;
  const y = l.calc(...v);
  switch (l.id) {
    case "magnet":
      return (
        <>
          {b !== 0 &&
            repeat(3, (i) => {
              const r = 22 + 22 * i;
              return (
                <>
                  {dot(180, 91, r, "none", cyan)}
                  {arrow(
                    180 + 6 * sign(b),
                    91 - r,
                    180 - 6 * sign(b),
                    91 - r,
                    cyan,
                  )}
                </>
              );
            })}
          {dot(180, 91, 11, "none", gold)}
          {b > 0
            ? dot(180, 91, 4, gold)
            : b < 0
              ? path("M174 85 L186 97 M174 97 L186 85", gold)
              : null}
          {line(180, 91, 180 + 5 * x, 91, muted, true)}
          {dot(180 + 5 * x, 91, 5, lilac)}
          {txt(295, 45, "r = " + fmt(x) + " см", lilac)}
        </>
      );
    case "induction": {
      const a = Math.atan(y * 2);
      return (
        <>
          {path("M99 110 A81 81 0 0 1 261 110", ink)}
          {arrow(180, 110, 180 + 75 * sin(a), 110 - 75 * cos(a))}
          {txt(180, 22, 0)}
          {txt(89, 100, "−")}
          {txt(270, 100, "+")}
          {txt(180, 135, fmt(y) + " В", gold)}
          {txt(180, 163, "ΔΦ = " + fmt(x) + " мВб")}
        </>
      );
    }
    case "decay":
      return (
        <>
          {repeat(1024, (i) =>
            dot(
              38 + 4.5 * (i % 64),
              25 + 7.5 * Math.floor(i / 64),
              1.8,
              (i * 641) % 1024 < Math.round(y) ? cyan : "var(--line)",
            ),
          )}
          {txt(180, 166, "Цветом отмечены оставшиеся ядра", cyan)}
        </>
      );
    case "rocket":
      return (
        <>
          {arrow(42, 39, 42 + y * 22, 39)}
          {txt(237, 30, "Δv = " + fmt(y) + " км/с", gold)}
          {path("M100 62 H248 L303 89 L248 116 H100 Z", lilac)}
          {box(108, 69, (132 * (9 - x)) / 9, 40, cyan)}
          {path("M100 74 L76 65 V114 L100 104 Z", ink)}
          {arrow(72, 89, 72 - 12 * b, 89, cyan)}
          {txt(180, 151, "Масса ракеты " + fmt(10 - x) + " т")}
        </>
      );
  }
}
export function Diagram(
  props: Scene & { onInteract?: (fracX: number, fracY: number) => void },
) {
  const { l, onInteract } = props;
  const handle = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!onInteract) return;
    const box = e.currentTarget.getBoundingClientRect();
    const fx = Math.min(1, Math.max(0, (e.clientX - box.left) / Math.max(1, box.width)));
    const fy = Math.min(1, Math.max(0, (e.clientY - box.top) / Math.max(1, box.height)));
    onInteract(fx, fy);
  };
  return (
    <svg
      role="img"
      aria-label={"Схема опыта «" + l.title + "»"}
      viewBox="0 0 360 185"
      className={onInteract ? "lab-diagram is-interactive" : "lab-diagram"}
      onPointerDown={
        onInteract
          ? (e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              handle(e);
            }
          : undefined
      }
      onPointerMove={
        onInteract
          ? (e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) handle(e);
            }
          : undefined
      }
    >
      {l.group === "Электричество" ? (
        <Electric {...props} />
      ) : l.group === "Механика" || l.group === "Колебания и волны" ? (
        <Mechanics {...props} />
      ) : l.group === "Жидкости и газы" ? (
        <Fluids {...props} />
      ) : l.group === "Теплота" ? (
        <Heat {...props} />
      ) : l.group === "Оптика" ? (
        <Light {...props} />
      ) : (
        <Other {...props} />
      )}
    </svg>
  );
}
