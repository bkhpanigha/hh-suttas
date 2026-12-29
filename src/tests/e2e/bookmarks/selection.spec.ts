import { expect, test, type Page } from "@playwright/test";
import { bookmarkSelection, savedGroups } from "./helpers";

const id = "dn10:1.11.1";

async function openReader(page: Page, study: string[] = []) {
  await page.goto("/suttas/dn10");
  await page.evaluate(
    (entries) =>
      localStorage.setItem(
        "bookmarksData",
        JSON.stringify({
          bookmarks: { unlabeled: [], Study: entries, Reading: [] },
        }),
      ),
    study,
  );
}

test("saving a passage adds it to Unlabelled", async ({ page }) => {
  await openReader(page);
  await bookmarkSelection(page, id);

  expect((await savedGroups(page)).unlabeled).toEqual([id]);
});

test("saving an existing bookmark preserves its labels without duplicating it", async ({
  page,
}) => {
  await openReader(page, [id]);
  await bookmarkSelection(page, id);

  expect(await savedGroups(page)).toEqual({ unlabeled: [], Study: [id], Reading: [] });
});

test("confirming labels in the reader assigns both labels", async ({ page }) => {
  await openReader(page);
  await bookmarkSelection(page, id);
  await page.getByRole("button", { name: "Choose labels" }).click();
  const picker = page.getByRole("dialog", { name: "Choose labels" });
  await picker.getByRole("checkbox", { name: "Study" }).check();
  await picker.getByRole("checkbox", { name: "Reading" }).check();
  await picker.getByRole("button", { name: "Confirm" }).click();

  expect(await savedGroups(page)).toEqual({ unlabeled: [], Study: [id], Reading: [id] });
});

test("Cancel discards changes in the reader label picker", async ({ page }) => {
  await openReader(page, [id]);
  await bookmarkSelection(page, id);
  const choose = page.getByRole("button", { name: "Choose labels" });
  await choose.click();
  const picker = page.getByRole("dialog", { name: "Choose labels" });
  const study = picker.getByRole("checkbox", { name: "Study" });
  await study.uncheck();
  await picker.getByRole("button", { name: "Cancel" }).click();
  await choose.click();

  await expect(study).toBeChecked();
});

test("reopening a selection saved in the reader highlights the entire range", async ({ page }) => {
  await page.goto("/suttas/dn10");
  await bookmarkSelection(page, id, "dn10:1.28.7");
  await page.goto("/bookmarks");
  await page.getByRole("link", { name: "Open", exact: true }).click();

  await expect(page).toHaveURL(/\/suttas\/dn10#dn10:1\.11\.1_dn10:1\.28\.7$/);
  for (const segment of [id, "dn10:1.12.1-1.27", "dn10:1.28.7"]) {
    await expect(page.locator(`#sutta [id="${segment}"]`)).toHaveClass(/linked-passage/);
  }
});
