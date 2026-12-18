import { expect, test } from "@playwright/test";
test("Режим «Свободно» на широком экране: подпись над схемой не сжимается", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/#lab/float");
  await page.getByRole("button", { name: "Свободно" }).click();
  const cue = page.locator(".lab-touch-cue");
  expect((await cue.boundingBox())!.width).toBeGreaterThan(150);
  expect((await page.locator(".lab-diagram").boundingBox())!.height).toBeGreaterThan(150);
});