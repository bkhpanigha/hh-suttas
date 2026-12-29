import { expect, test } from "@playwright/test";
import { openBookmarks } from "./helpers";

test("a range ending at an untranslated segment displays its English text", async ({ page }) => {
  await openBookmarks(page, { unlabeled: ["dn10:1.1.1_dn10:1.2.3"] });
  await expect(page.getByRole("article")).toContainText("Then he addressed a certain student");
});

test("an untranslated single segment displays its Pāli text", async ({ page }) => {
  await openBookmarks(page, { unlabeled: ["dn10:1.2.3"] });
  await expect(page.getByRole("article")).toContainText("subho māṇavo");
});

test("a legacy grouped AN bookmark opens the correct page and highlights its individual segment", async ({
  page,
}) => {
  await openBookmarks(page, { unlabeled: ["an1.51:1.1"] });
  await page.getByRole("article").getByRole("link", { name: "Open", exact: true }).click();

  await expect(page).toHaveURL(/\/suttas\/an1\.51-60#an1\.51:1\.1$/);
  await expect(page.locator('[id="an1.51:1.1"]')).toHaveClass(/linked-passage/);
});
