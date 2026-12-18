import { test } from "node:test";
import assert from "node:assert/strict";
import { labs, flight, period, network } from "../src/physics";
import { observations } from "../src/observations";

function value(id: string, ...args: number[]) {
  const model = labs.find((l) => l.id === id);
  assert.ok(model, id);
  return model.calc(...args);
}
function close(a: number, b: number) {
  assert.ok(Math.abs(a - b) < 1e-8 * Math.max(1, Math.abs(b)), a + " ≠ " + b);
}
test("Области определения всех управляемых параметров", () => {
  assert.equal(new Set(labs.map((l) => l.id)).size, labs.length);
  for (const l of labs) {
    assert.ok(observations[l.id], l.id);
    const start = l.controls.map((c) => c[3]);
    assert.ok(Number.isFinite(l.calc(...start)), l.id);
    for (const [i, [, min, max, init, step]] of l.controls.entries()) {
      assert.ok(step > 0 && max > min && init >= min && init <= max, l.id);
      close(Math.round((init - min) / step), (init - min) / step);
      close(Math.round((max - min) / step), (max - min) / step);
      for (let n = 0; n <= Math.round((max - min) / step); n++) {
        const params = [...start];
        params[i] = min + step * n;
        const result = l.calc(...params);
        if (l.id === "lens" && params[0] === params[1])
          assert.equal(result, Infinity);
        else assert.ok(Number.isFinite(result), l.id + " " + params);
      }
    }
  }
});
test("Токи, напряжения и энергия согласованы в разных цепях", () => {
  for (const u of [0, 0.5, 12, 24])
    for (const r of [1, 3, 8, 30])
      for (const s of [1, 2, 9, 30]) {
        const i = value("ohm", u, r);
        close(i * r, u);
        close(value("series", u, r, s) * r, value("ammeter", u, r, s));
        close(value("ammeter", u, r, s) + value("ammeter", u, s, r), u);
        close(value("parallel", u, r, s), i + value("ohm", u, s));
        close(value("power", u, r), i * i * r);
        close(value("joule", 30, u, r), value("current", 30, i) * u);
      }
  close(value("wire", 10, 0.5, 0.017), 0.34);
  close(value("charge", 10, 1, -1), -0.9);
  close(value("field", 10, 1), 900);
});
test("Конструктор. Баланс токов, напряжений и мощностей", () => {
  for (const pair of [0, 1])
    for (const outer of [0, 1])
      for (const u of [0, 0.5, 12, 24]) {
        const {
          amps: [i, j, k],
          volts: [a, b, c],
          current,
        } = network(u, 6, 12, 4, pair, outer);
        const total = pair ? i + j : i;
        const voltage = pair ? a : a + b;
        if (pair) close(a, b);
        else close(i, j);
        if (outer) {
          close(current, total + k);
          close(voltage, u);
          close(c, u);
        } else {
          close(current, k);
          close(current, total);
          close(voltage + c, u);
        }
        close(current * u, i * a + j * b + k * c);
      }
});
test("Механика, энергия и импульс", () => {
  close(value("speed", 4, 6), 24);
  close(value("accel", 4, 4, -2), 0);
  close(value("fall", 5, 5), 0);
  close(value("throw", 2, 20, 90), 20);
  close(flight(5, 20, 60).x, flight(5, 20, 30).x);
  close(value("force", 90, 3, 4), 5);
  close(value("force", 180, 7, 7), 0);
  close(value("incline", 45, 1), 0);
  close(value("friction", 0.5, 3), 15);
  close(value("momentum", -5, 2), -10);
  close(value("crash", 2, 10, 3, 2), 6);
  close(value("energy", 15, 2), 100);
  close(value("lever", 0.5, 1, 10), 20);
  close(value("pulley", 4, 2), 20);
  close(value("spring", 4, 100), 4);
  close(value("pendulum", period(1), 1, 7), 7);
  close(value("wave", 1, 500, 0.5), -0.5);
});
test("Тепловые процессы, давление, передача энергии", () => {
  close(value("pressure", 1, 1000), 10);
  close(value("vessels", 10, 800), 8);
  close(value("archimedes", 2, 1000), 20);
  close(value("float", 1500, 1000), 100);
  close(value("float", 600, 1000), 60);
  close(value("press", 12, 4, 12), 36);
  close(value("molecules", 400, 28) / value("molecules", 100, 28), 2);
  close(value("balance", 1, 80, 1), 50);
  close(value("heat", 20, 0.5), 42);
  close(value("transfer", 10, 80, 10), 20 + 60 / Math.E);
  for (const id of ["freeze", "melt"]) close(value(id, 165), 500);
  close(value("evaporation", 1225), 500);
  close(value("boil", 1150), 500);
});
test("Оптика, магнитное поле, распад и реактивное движение", () => {
  close(value("reflection", 45), 45);
  close(value("refraction", 30, 1, 1), 30);
  assert.ok(Number.isNaN(value("refraction", 60, 1.5, 1)));
  close(value("lens", 20, 10), 20);
  close(value("lens", 5, 10), -10);
  close(value("mirror", 12), 12);
  close(value("magnet", 10, 2), 4);
  close(value("induction", 4, 0.5, 100), -0.8);
  close(value("decay", 18, 6), 128);
  close(value("rocket", 5, 3), 3 * Math.log(2));
});
