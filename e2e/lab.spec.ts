import { expect, test } from "@playwright/test";
import { labs } from "../src/physics";

test("На смартфоне можно собрать цепь, сделать замер и открыть его после перезагрузки", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/#lab/ohm");
  await page.getByRole("button", { name: "Свободно" }).click();
  const lab = page.locator(".lab");
  const result = lab.locator(".lab-equation strong");
  await expect(result).toHaveText("I = 2 А");
  await lab.getByRole("slider").first().press("ArrowRight");
  await expect(result).toHaveText("I = 2,0833 А");
  await lab.getByRole("button", { name: "Сброс опыта" }).click();
  await lab.getByRole("button", { name: "Параллельно" }).click();
  await expect(result).toHaveText("I = 3 А");
  await lab.getByLabel("Наблюдение").fill("Сумма токов в ветвях");
  await lab.getByRole("button", { name: "Записать замер" }).click();
  await page.reload();
  await expect(page.getByText(/Сумма токов в ветвях/)).toContainText("I = 3 А");
  await lab.locator(".lab-choice select").selectOption("network");
  await expect(result).toHaveText("I = 1,5 А");
  await lab.locator(".lab-tools select").last().selectOption("1");
  await expect(result).toHaveText("I = 6 А");
  await expect(lab.locator(".lab-meters")).toContainText("3 А");
  await expect(page.locator("body")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});
test("Опыт в учебнике поддерживает паузу, увеличение и выбор точки на графике", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/#lesson/ohm");
  await page.getByText("Провести опыт", { exact: true }).click();
  const lab = page.locator(".lab");
  const slider = lab.getByRole("slider").first();
  await expect(slider).toHaveValue("12");
  await lab.getByRole("button", { name: "Пуск" }).click();
  await expect(slider).not.toHaveValue("12");
  await lab.getByRole("button", { name: "Пауза" }).click();
  await lab.getByRole("button", { name: "Увеличить схему" }).click();
  await expect(lab.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await lab.locator(".lab-chart").click({ position: { x: 8, y: 30 } });
  await expect(slider).toHaveValue("0");
});
test("Все схемы открываются на узком экране и допускают пошаговое изменение", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 320, height: 800 });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/#lab/ohm");
  await page.getByRole("button", { name: "Свободно" }).click();
  const lab = page.locator(".lab");
  for (const { id, title } of labs) {
    await lab.locator(".lab-choice select").selectOption(id);
    await expect(lab.locator("h3")).toHaveText(title);
    await expect(lab.locator(".lab-view > .lab-diagram")).toBeVisible();
    const before = await lab.getByRole("slider").first().inputValue();
    await lab.getByRole("button", { name: "Один шаг" }).click();
    await expect(lab.getByRole("slider").first()).not.toHaveValue(before);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      id,
    ).toBeLessThanOrEqual(320);
  }
  expect(errors).toEqual([]);
});
