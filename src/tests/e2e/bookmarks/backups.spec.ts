import { expect, test, type Page } from "@playwright/test";
import { openBookmarks, passage, savedGroups } from "./helpers";

const original = { unlabeled: [passage], Reading: ["dn2:1.3"] };
const backup = JSON.stringify({ bookmarks: { unlabeled: ["dn2:1.2"], Study: [passage] } });

async function importFile(page: Page, contents: string) {
  await page.locator("[data-bookmark-file]").setInputFiles({
    name: "bookmarks.json",
    mimeType: "application/json",
    buffer: Buffer.from(contents),
  });
}

test("import merges new passages and labels into the existing collection", async ({ page }) => {
  await openBookmarks(page, original);
  await importFile(page, backup);

  await expect
    .poll(() => savedGroups(page))
    .toEqual({
      unlabeled: ["dn2:1.2"],
      Study: [passage],
      Reading: ["dn2:1.3"],
    });
});

test("Undo restores the collection from before an import", async ({ page }) => {
  await openBookmarks(page, original);
  await importFile(page, backup);
  await page.getByRole("button", { name: "Undo" }).click();

  await expect(page.locator("[data-bookmark-group-name]")).toHaveText(["Unlabelled", "Reading"]);
  expect(await savedGroups(page)).toEqual(original);
});

async function expectImportRejected(page: Page) {
  await expect(page.locator("[data-snackbar-message]")).toContainText("Couldn’t import");
  expect(await savedGroups(page)).toEqual(original);
}

test("import rejects malformed JSON without changing saved bookmarks", async ({ page }) => {
  await openBookmarks(page, original);
  await importFile(page, "{broken");

  await expectImportRejected(page);
});

test("import rejects missing bookmark groups and preserves saved bookmarks", async ({ page }) => {
  await openBookmarks(page, original);
  await importFile(page, "{}");

  await expectImportRejected(page);
});

test("an exported backup restores ranges and label memberships in an empty library", async ({
  page,
}) => {
  const groups = {
    unlabeled: ["dn10:1.1.1_dn10:1.2.3"],
    Study: [passage],
    Reading: [passage],
    Later: [],
  };
  await openBookmarks(page, groups);
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export" }).click();
  const download = await downloading;

  await page.evaluate(() => localStorage.removeItem("bookmarksData"));
  await page.reload();
  const chooserPromise = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Import" }).click();
  const chooser = await chooserPromise;
  await chooser.setFiles(await download.path());

  await expect(page.getByRole("article").first()).toBeVisible();
  expect(await savedGroups(page)).toEqual(groups);
});
