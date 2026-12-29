import { expect, test, type Page } from "@playwright/test";
import { openBookmarks, passage, savedGroups } from "./helpers";

async function blockWrites(page: Page) {
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage full", "QuotaExceededError");
    };
  });
}

test("unreadable bookmark data is reported and preserved", async ({ page }) => {
  await page.goto("/bookmarks");
  await page.evaluate(() => localStorage.setItem("bookmarksData", "{broken"));
  await page.reload();

  await expect(page.getByRole("alert")).toHaveText("Failed to load bookmarks.");
  expect(await page.evaluate(() => localStorage.getItem("bookmarksData"))).toBe("{broken");
});

test("the label editor reports a failed save without creating the label", async ({ page }) => {
  await openBookmarks(page, { unlabeled: [] });
  await page.getByRole("button", { name: "Create label" }).click();
  const editor = page.getByRole("dialog", { name: "Label name" });
  await editor.getByRole("textbox").fill("Study");
  await blockWrites(page);
  await editor.getByRole("button", { name: "Confirm" }).click();

  await expect(editor.getByRole("alert")).toHaveText("Failed to save bookmarks.");
  expect(await savedGroups(page)).not.toHaveProperty("Study");
});

test("a failed label assignment reports the error and restores the previous selection", async ({
  page,
}) => {
  await openBookmarks(page, { unlabeled: [passage], Study: [] });
  const card = page.getByRole("article");
  const labels = card.getByText("Labels", { exact: true });
  await labels.click();
  const study = card.getByRole("checkbox", { name: "Study" });
  await study.check();
  await blockWrites(page);
  await card.getByRole("button", { name: "Confirm" }).click();

  await expect(page.locator("[data-snackbar-message]")).toHaveText("Failed to save bookmarks.");
  await labels.click();
  await expect(study).not.toBeChecked();
  expect(await savedGroups(page)).toEqual({ unlabeled: [passage], Study: [] });
});

test("resetting reader settings preserves bookmarks and labels", async ({ page }) => {
  const groups = { unlabeled: [passage], Study: ["dn2:1.2"] };
  await openBookmarks(page, groups);
  await page.locator("#reset-button").click();
  await page.waitForURL("/");

  expect(await savedGroups(page)).toEqual(groups);
});
