import type { Page } from "@playwright/test";

export const passage = "dn2:1.1";

export async function openBookmarks(page: Page, bookmarks: Record<string, string[]>) {
  await page.goto("/bookmarks");
  await page.evaluate((groups) => {
    localStorage.setItem("bookmarksData", JSON.stringify({ bookmarks: groups }));
  }, bookmarks);
  await page.reload();
}

export function savedGroups(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("bookmarksData")!).bookmarks);
}

export function group(page: Page, name: string) {
  return page.locator("[data-bookmark-group]").filter({
    has: page.getByText(name, { exact: true }).and(page.locator("[data-bookmark-group-name]")),
  });
}

export async function bookmarkSelection(page: Page, first: string, last = first) {
  const start = page.locator(`[id="${first}"] .eng-lang .passage-text`);
  await start.scrollIntoViewIfNeeded();
  await start.evaluate((element, endId) => {
    const end = document.getElementById(endId)!.querySelector(".eng-lang .passage-text")!;
    const range = document.createRange();
    range.setStart(element, 0);
    range.setEnd(end, end.childNodes.length);
    const selection = window.getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
  }, last);
  await page.getByRole("button", { name: "Bookmark", exact: true }).click();
}
