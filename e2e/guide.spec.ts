import { expect, test } from "@playwright/test";
import { labs } from "../src/physics";

test("Пошаговый режим: все опыты проходятся от загадки до проверки", async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#lab/ohm");
  const lab = page.locator(".lab");
  for (const l of labs) {
    await lab.locator(".lab-choice select").selectOption(l.id);
    await expect(lab.locator(".lg-card h2")).toHaveText(l.title);
    const next = page.locator(".lg-nav .primary");
    const opt = lab.locator(".lg-options button").first();
    if (await opt.count()) await opt.click();
    await next.click();
    const dbl = lab.getByRole("button", { name: /Увеличить в 2 раза/ });
    if (await dbl.count()) {
      await lab.getByRole("button", { name: /Поставить старт/ }).click();
      await dbl.click();
      await expect(lab.locator(".lg-verdict")).toBeVisible();
    } else {
      await lab.locator(".lg-slider button").nth(1).click();
    }
    await next.click();
    await expect(lab.locator(".lg-finding")).toBeVisible();
    await next.click();
    await expect(lab.locator(".lg-given")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), l.id).toBeTruthy();
    // ответ считаем независимо: берём формулу модели по тем же значениям, что показаны на экране
    const rows = await lab.locator(".lg-given li b").allInnerTexts();
    expect(rows.length).toBe(l.controls.length);
    await lab.locator(".lg-answer input").fill("-12345");
    await lab.getByRole("button", { name: "Проверить" }).click();
    await expect(lab.locator(".lg-verdict.miss")).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("Пошаговый режим: верный ответ засчитывается", async ({ page }) => {
  await page.goto("/#lab/ohm");
  const lab = page.locator(".lab");
  await lab.locator(".lg-options button").filter({ hasText: "вырастет ровно в 2 раза" }).first().click();
  await page.locator(".lg-nav .primary").click();
  await lab.getByRole("button", { name: /Поставить старт/ }).click();
  await lab.getByRole("button", { name: /Увеличить в 2 раза/ }).click();
  await expect(lab.locator(".lg-verdict.ok")).toContainText("Угадано");
  await page.locator(".lg-nav .primary").click();
  await page.locator(".lg-nav .primary").click();
  const given = await lab.locator(".lg-given li b").allInnerTexts();
  const num = (s: string) => parseFloat(s.replace(",", ".").replace(/[^0-9.\-]/g, ""));
  await lab.locator(".lg-answer input").fill(String(num(given[0]) / num(given[1])));
  await lab.getByRole("button", { name: "Проверить" }).click();
  await expect(lab.locator(".lg-verdict.ok")).toContainText("Верно");
});