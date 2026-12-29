import { expect, test } from "@playwright/test";
import { group, openBookmarks, passage, savedGroups } from "./helpers";

test("creating a label saves a new empty group", async ({ page }) => {
  await page.goto("/bookmarks");
  await page.getByRole("button", { name: "Create label" }).click();
  const input = page.getByRole("textbox", { name: "Label name" });
  await input.fill("Study");
  await input.press("Enter");

  await expect(group(page, "Study")).toBeVisible();
  expect((await savedGroups(page)).Study).toEqual([]);
});

test("renaming a label preserves its bookmarks", async ({ page }) => {
  await openBookmarks(page, { unlabeled: [], Study: [passage] });
  await page.getByRole("button", { name: "Rename" }).click();
  const input = page.getByRole("textbox", { name: "Label name" });
  await input.fill("Reading");
  await input.press("Enter");

  await expect(group(page, "Reading")).toBeVisible();
  expect(await savedGroups(page)).toEqual({ unlabeled: [], Reading: [passage] });
});
