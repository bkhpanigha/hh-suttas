import { expect, test } from "@playwright/test";
import { group, openBookmarks, passage, savedGroups } from "./helpers";

test("confirming multiple labels moves the bookmark out of Unlabelled into both groups", async ({
  page,
}) => {
  await openBookmarks(page, { unlabeled: [passage], Study: [], Reading: [] });
  const card = page.getByRole("article");
  await card.getByText("Labels").click();
  await card.getByRole("checkbox", { name: "Study" }).check();
  await card.getByRole("checkbox", { name: "Reading" }).check();
  await card.getByRole("button", { name: "Confirm" }).click();

  await expect(group(page, "Unlabelled").locator("[data-bookmark-group-count]")).toHaveText("0");
  await expect(group(page, "Study").locator("[data-bookmark-group-count]")).toHaveText("1");
  await expect(group(page, "Reading").locator("[data-bookmark-group-count]")).toHaveText("1");
});

test("Cancel discards unconfirmed label changes", async ({ page }) => {
  const groups = { unlabeled: [], Study: [passage] };
  await openBookmarks(page, groups);
  const study = group(page, "Study");
  await study.locator(":scope > summary").click();
  await study.getByText("Labels", { exact: true }).click();
  await study.getByRole("checkbox").uncheck();
  await study.getByRole("button", { name: "Cancel" }).click();

  await study.getByText("Labels", { exact: true }).click();
  await expect(study.getByRole("checkbox")).toBeChecked();
  expect(await savedGroups(page)).toEqual(groups);
});

test("unchecking one of two labels keeps the bookmark only in the remaining group", async ({
  page,
}) => {
  await openBookmarks(page, { unlabeled: [], Study: [passage], Reading: [passage] });
  const study = group(page, "Study");
  await study.locator(":scope > summary").click();
  await study.getByText("Labels", { exact: true }).click();
  await study.getByRole("checkbox", { name: "Study" }).uncheck();
  await study.getByRole("button", { name: "Confirm" }).click();

  await expect
    .poll(() => savedGroups(page))
    .toEqual({ unlabeled: [], Study: [], Reading: [passage] });
});

test("unchecking the last label moves the bookmark back to Unlabelled", async ({ page }) => {
  await openBookmarks(page, { unlabeled: [], Study: [passage] });
  const study = group(page, "Study");
  await study.locator(":scope > summary").click();
  await study.getByText("Labels", { exact: true }).click();
  await study.getByRole("checkbox").uncheck();
  await study.getByRole("button", { name: "Confirm" }).click();

  await expect(group(page, "Unlabelled").getByRole("article")).toBeVisible();
  await expect(study.locator("[data-bookmark-group-count]")).toHaveText("0");
});

test("legacy bookmarks in both Unlabelled and a named group appear only in the named group", async ({
  page,
}) => {
  await openBookmarks(page, { Study: [passage], unlabeled: [passage] });
  await expect(group(page, "Unlabelled").locator("[data-bookmark-group-count]")).toHaveText("0");
  await expect(group(page, "Study").locator("[data-bookmark-group-count]")).toHaveText("1");
});
