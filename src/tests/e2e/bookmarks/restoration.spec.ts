import { expect, test } from "@playwright/test";
import { bookmarkSelection, openBookmarks } from "./helpers";

test("Back shows the bookmark added in the reader", async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    window.addEventListener("pageshow", (event) => {
      document.documentElement.dataset.restored = String(event.persisted);
    });
  });
  await openBookmarks(page, { unlabeled: ["dn10:1.11.1"] });
  await page.getByRole("link", { name: "Open", exact: true }).click();
  await bookmarkSelection(page, "dn10:1.11.2");
  await page.goBack({ waitUntil: "commit" });

  await expect(page).toHaveURL(/\/bookmarks$/);
  const cached = testInfo.project.name === "chromium-bfcache-enabled";
  await expect(page.locator("html")).toHaveAttribute("data-restored", String(cached));
  await expect(page.locator('article a[href="/suttas/dn10#dn10:1.11.2"]').first()).toBeVisible();
});
