import { expect, test, type Page } from "@playwright/test";
import { paper } from "../src/examPaper";

const route = "/#exam";
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const fits = async (page: Page) =>
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);

test("Полный пробник на смартфоне, восстановление и проверка", async ({
  page,
}) => {
  test.setTimeout(75000);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(route);
  await button(page, "Начать пробник").click();
  await page.getByText("Черновик · не оценивается").click();
  await page
    .getByLabel("Черновик", { exact: true })
    .fill("Сначала сопоставить единицы");
  await button(page, "Отметить").click();
  await button(page, "Пропустить").click();
  await button(page, "Назад").click();
  await page.reload();
  await expect(button(page, "Снять метку")).toBeVisible();
  await expect(page.getByLabel("Черновик", { exact: true })).toHaveValue(
    "Сначала сопоставить единицы",
  );
  for (const [i, q] of paper(1).entries()) {
    await fits(page);
    if (i < 16)
      await page.locator(".ex label input").fill(i === 0 ? "351" : q.key);
    else {
      const areas = page.locator(".ex label textarea");
      for (let j = 0; j < (await areas.count()); j++)
        await areas.nth(j).fill([q.prompt, q.solution, q.solution, q.key][j]);
    }
    if (i < 21) await button(page, "Далее").click();
  }
  await button(page, "Завершить пробник").click();
  await button(page, "Вернуться").click();
  await button(page, "Завершить пробник").click();
  await button(page, "Сдать ответы").click();
  for (let j = 17; j <= 22; j++) {
    await expect(page.locator(".ex-grid [aria-current]")).toHaveAttribute(
      "aria-label",
      "Задание " + j,
    );
    await page.locator(".ex-rubric").last().click();
    if (j < 22) await button(page, "Следующее на проверку").click();
  }
  await button(page, "Сохранить результат").click();
  await expect(page.locator(".ex-status")).toContainText("38 / 39");
  await page.reload();
  await button(page, "Последний разбор").click();
  await expect(page.locator(".ex-status")).toContainText("38 / 39");
  await expect(page.locator(".ex-grid button").first()).toContainText("1/2");
  await button(page, "Задание 17").click();
  await expect(page.locator(".ex-rubric").last()).toBeDisabled();
  await fits(page);
});

test("Истечение времени блокирует редактирование ответов", async ({ page }) => {
  await page.clock.install();
  await page.goto(route);
  await button(page, "Начать пробник").click();
  await expect(page.getByRole("timer")).toHaveText(/^(03:00:00|02:59:59)$/);
  await page.clock.fastForward(180 * 60 * 1000 + 1500);
  await expect(page.getByText("Самопроверка", { exact: true })).toBeVisible();
  await expect(page.locator(".ex label input")).toHaveCount(0);
  await button(page, "Сохранить результат").click();
  await expect(page.locator(".ex-status")).toContainText("0 / 39");
});
test("Самопроверка показаний и журнал реальных работ", async ({ page }) => {
  await page.goto(route);
  await button(page, "Тренажёр и журнал").click();
  await expect(page.locator(".ex-scale")).toHaveCount(2);
  await button(page, "Сверить с эталоном").click();
  await expect(page.locator(".ex-solution")).toContainText("10 Ом");
  await page.locator(".ex select").selectOption("3");
  await page.getByLabel("Название опыта и приборы").fill("Сила упругости");
  await page.getByLabel("Измерения с погрешностями").fill("F = (2 ± 0,1) Н");
  await button(page, "Сохранить опыт").click();
  await page.reload();
  await button(page, "Тренажёр и журнал").click();
  await page.getByText(/· Сила упругости/).click();
  await expect(page.getByText(/F = \(2 ± 0,1\)/)).toBeVisible();
});
