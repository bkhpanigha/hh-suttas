import { expect, test } from "@playwright/test";

type SettingsTestWindow = Window & { pageShowPersisted?: boolean[] };

test("theme controls match the changed theme after browser Back", async ({ page }, testInfo) => {
  const expectsBFCache = testInfo.project.name === "chromium-bfcache-enabled";

  await page.addInitScript(() => {
    const testWindow = window as SettingsTestWindow;
    testWindow.pageShowPersisted = [];
    window.addEventListener("pageshow", ({ persisted }) => {
      testWindow.pageShowPersisted?.push(persisted);
    });
  });

  await page.goto("/");
  const libraryTimeOrigin = await page.evaluate(() => performance.timeOrigin);
  const themeToggles = page.locator('[data-reader-settings] input[name="theme"]');
  await expect(themeToggles).toHaveCount(2);
  for (const toggle of await themeToggles.all()) {
    await expect(toggle).not.toBeChecked();
  }

  await page.locator('a[href="/suttas/mn2"]').first().press("Enter");
  await expect(page).toHaveURL(/\/suttas\/mn2$/);
  await page.waitForLoadState();

  const suttaThemeToggle = page.locator("#theme-sidebar");
  await expect(suttaThemeToggle).not.toBeChecked();
  await suttaThemeToggle.press("Space");
  await expect(suttaThemeToggle).toBeChecked();

  await page.goBack({ waitUntil: "commit" });
  await expect(page).toHaveURL(/\/$/);
  for (const toggle of await themeToggles.all()) {
    await expect(toggle).toBeChecked();
  }
  await expect
    .poll(() => page.evaluate(() => (window as SettingsTestWindow).pageShowPersisted))
    .toEqual(expectsBFCache ? [false, true] : [false]);

  const restoredTimeOrigin = await page.evaluate(() => performance.timeOrigin);
  expect(restoredTimeOrigin === libraryTimeOrigin).toBe(expectsBFCache);
});
