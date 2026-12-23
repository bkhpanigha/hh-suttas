import { expect, test } from "@playwright/test";
import { servePageWithDelayedBody } from "./helpers/delayed-body-page";

test("applies saved dark mode before body content renders to avoid screen flashing", async ({
  baseURL,
  page,
  request,
}) => {
  if (!baseURL) throw new Error("Expected a configured preview URL");

  const pagePath = "/";
  const pageResponse = await request.get(pagePath);
  expect(pageResponse.ok()).toBe(true);

  await page.addInitScript(() => {
    localStorage.setItem("theme", "dark");
  });

  const delayedBodyPage = await servePageWithDelayedBody(
    baseURL,
    pagePath,
    await pageResponse.text(),
  );

  try {
    await page.goto(delayedBodyPage.url, { waitUntil: "commit" });
    await page.waitForFunction(
      () => document.body && getComputedStyle(document.documentElement).colorScheme !== "normal",
    );

    const frame = await page.evaluate(
      () =>
        new Promise((resolve) => {
          requestAnimationFrame(() => {
            resolve({
              colorScheme: getComputedStyle(document.documentElement).colorScheme,
              readyState: document.readyState,
              bodyElements: document.body.childElementCount,
            });
          });
        }),
    );
    expect(frame).toEqual({ colorScheme: "dark", readyState: "loading", bodyElements: 0 });

    delayedBodyPage.releaseBody();
    await expect(page.getByRole("main")).toBeVisible();
  } finally {
    await delayedBodyPage.close();
  }
});

test("initializes saved settings on initial page load", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("theme", "dark");
    localStorage.setItem("paliToggle", "show");
    localStorage.setItem("sideBySide", "true");
    localStorage.setItem("isLeftSidebarHidden", "true");
  });

  await page.goto("/");

  await expect(page.getByRole("checkbox", { name: "Dark mode" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Show Pali" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Show side by side" })).toBeChecked();
  await expect(page.getByRole("button", { name: "Toggle navigation sidebar" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});
