import { expect, test, type Page } from "@playwright/test";

async function openLegacyLink(
  page: Page,
  baseURL: string | undefined,
  legacyHref: string,
  expectedHref: string,
) {
  if (!baseURL) throw new Error("Expected a configured preview URL");

  await page.goto(legacyHref);
  await expect(page).toHaveURL(new URL(expectedHref, baseURL).toString());
}

test("forwards a legacy sutta link to the article", async ({ baseURL, page }) => {
  await openLegacyLink(page, baseURL, "/?q=dn10", "/suttas/dn10");
  await expect(page.locator("#sutta")).toBeVisible();
});

test("removes spaces from legacy sutta references", async ({ baseURL, page }) => {
  await openLegacyLink(page, baseURL, "/?q=mn%202", "/suttas/mn2");
});

test("lowercases uppercase legacy sutta references", async ({ baseURL, page }) => {
  await openLegacyLink(page, baseURL, "/?q=MN25", "/suttas/mn25");
});

test("forwards a legacy comment link to the comment", async ({ baseURL, page }) => {
  await openLegacyLink(page, baseURL, "/?q=dn10#comment1", "/suttas/dn10#comment1");
  await expect(page.locator("#comment1")).toBeInViewport();
});

test("highlights a single passage from a legacy link", async ({ baseURL, page }) => {
  const passageId = "dn10:1.11.1";
  await openLegacyLink(page, baseURL, `/?q=dn10#${passageId}`, `/suttas/dn10#${passageId}`);

  await expect(page.locator(`#sutta [id="${passageId}"]`)).toHaveClass(/linked-passage/);
});

test("highlights a passage range from a legacy link", async ({ baseURL, page }) => {
  const startId = "dn10:1.11.1";
  const middleId = "dn10:1.12.1-1.27";
  const endId = "dn10:1.28.7";
  const passageRange = `${startId}_${endId}`;

  await openLegacyLink(page, baseURL, `/?q=dn10#${passageRange}`, `/suttas/dn10#${passageRange}`);

  for (const passageId of [startId, middleId, endId]) {
    await expect(page.locator(`#sutta [id="${passageId}"]`)).toHaveClass(/linked-passage/);
  }
});

test("normalizes a hyphen-delimited legacy passage range", async ({ baseURL, page }) => {
  const startId = "an11.9:2.3";
  const middleId = "an11.9:2.10";
  const endId = "an11.9:2.17";
  const legacyRange = `${startId}-${endId}`;
  const normalizedRange = `${startId}_${endId}`;

  await openLegacyLink(
    page,
    baseURL,
    `/?q=an11.9#${legacyRange}`,
    `/suttas/an11.9#${normalizedRange}`,
  );

  for (const passageId of [startId, middleId, endId]) {
    await expect(page.locator(`#sutta [id="${passageId}"]`)).toHaveClass(/linked-passage/);
  }
});

test("forwards a legacy passage link without highlighting", async ({ baseURL, page }) => {
  const passageId = "dn10:2.5.1";
  const fragment = `#${passageId}~no-highlight`;

  await openLegacyLink(page, baseURL, `/?q=dn10${fragment}`, `/suttas/dn10${fragment}`);

  await expect(page.locator(`#sutta [id="${passageId}"]`)).toBeInViewport();
  await expect(page.locator("#sutta .linked-passage")).toHaveCount(0);
});

test("forwards a legacy passage range without highlighting", async ({ baseURL, page }) => {
  const startId = "dn10:1.11.1";
  const endId = "dn10:1.28.7";
  const fragment = `#${startId}_${endId}~no-highlight`;

  await openLegacyLink(page, baseURL, `/?q=dn10${fragment}`, `/suttas/dn10${fragment}`);

  await expect(page.locator(`#sutta [id="${startId}"]`)).toBeInViewport();
  await expect(page.locator(`#sutta [id="${endId}"]`)).toBeAttached();
  await expect(page.locator("#sutta .linked-passage")).toHaveCount(0);
});

test("preserves extra query parameters when forwarding legacy links", async ({ baseURL, page }) => {
  await openLegacyLink(
    page,
    baseURL,
    "/?q=dn10&source=legacy#comment1",
    "/suttas/dn10?source=legacy#comment1",
  );
});
