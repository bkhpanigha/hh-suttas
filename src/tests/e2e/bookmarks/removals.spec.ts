import { expect, test } from "@playwright/test";
import { group, openBookmarks, passage, savedGroups } from "./helpers";

test("removing a bookmark's only label moves it to Unlabelled", async ({ page }) => {
  await openBookmarks(page, { unlabeled: [], Study: [passage] });
  await page.getByRole("button", { name: "Remove", exact: true }).click();

  await expect(group(page, "Unlabelled").getByRole("article")).toBeVisible();
  expect(await savedGroups(page)).toEqual({ unlabeled: [passage] });
});

test("removing a label keeps shared bookmarks in their other labels", async ({ page }) => {
  await openBookmarks(page, { unlabeled: [], Study: [passage, "dn2:1.2"], Reading: [passage] });
  await page
    .locator(".bookmark-group-row")
    .filter({ has: group(page, "Study") })
    .getByRole("button", { name: "Remove", exact: true })
    .click();

  await expect
    .poll(() => savedGroups(page))
    .toEqual({ unlabeled: ["dn2:1.2"], Reading: [passage] });
});

test("one Undo restores a removed label and its subsequently removed bookmark", async ({
  page,
}) => {
  await openBookmarks(page, { unlabeled: [], Study: [passage] });
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await page.getByRole("button", { name: "Remove bookmark from Unlabelled" }).click();
  await page.getByRole("region", { name: "No bookmarks yet" }).waitFor();
  await page.getByRole("button", { name: "Undo" }).click();

  await expect(group(page, "Study").locator("[data-bookmark-group-count]")).toHaveText("1");
  await expect(group(page, "Unlabelled").locator("[data-bookmark-group-count]")).toHaveText("0");
});

test("one Undo restores consecutive bookmark removals", async ({ page }) => {
  const groups = { unlabeled: [passage, "dn2:1.2"] };
  await openBookmarks(page, groups);
  const remove = page.getByRole("button", { name: "Remove bookmark from Unlabelled" });
  await remove.first().click();
  await remove.nth(1).waitFor({ state: "hidden" });
  await remove.click();
  await page.getByRole("region", { name: "No bookmarks yet" }).waitFor();
  await page.getByRole("button", { name: "Undo" }).click();

  await expect(remove).toHaveCount(2);
  expect(await savedGroups(page)).toEqual(groups);
});
