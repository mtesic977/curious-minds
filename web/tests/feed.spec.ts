import { expect, test } from "@playwright/test";

test("loads the lesson feed and filters a category", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", {
    name: "A day on Venus is longer than its year.",
  })).toBeVisible();

  await page.getByRole("button", { name: "Nature", exact: true }).click();
  await expect(page.getByRole("button", { name: "Nature", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page.getByRole("heading", {
    name: "Trees can share carbon through fungal networks.",
  })).toBeVisible();
});

test("persists a saved lesson through a reload", async ({ page }) => {
  await page.goto("/");

  const firstSave = page.getByRole("button", { name: "Save lesson" }).first();
  await firstSave.click();
  await expect(page.getByRole("button", { name: "Remove from saved lessons" })).toHaveCount(1);

  await page.reload();
  await expect(page.getByRole("button", { name: "Remove from saved lessons" })).toHaveCount(1);
});

test("shows saved lessons in a dedicated view", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Save lesson" }).first().click();
  await expect(page.getByRole("button", { name: "1 saved lesson" })).toBeVisible();

  await page.getByRole("button", { name: "1 saved lesson" }).click();
  await expect(page).toHaveURL(/\?view=saved$/);
  await expect(page.locator("article")).toHaveCount(1);

  await page.getByRole("button", { name: "Remove from saved lessons" }).click();
  await expect(page.getByRole("heading", { name: "No saved lessons yet" })).toBeVisible();
});

test("combines search, category, and liked filters", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Like lesson" }).first().click();
  await expect(page.getByRole("button", { name: "Unlike lesson" })).toHaveCount(1);

  await page.getByRole("button", { name: "Science", exact: true }).click();
  await page.getByRole("searchbox", { name: "Search lessons" }).fill("Venus");
  await page.getByRole("button", { name: "1 liked lesson" }).click();

  await expect(page).toHaveURL(/view=liked/);
  await expect(page).toHaveURL(/category=Science/);
  await expect(page).toHaveURL(/q=Venus/);
  await expect(page.locator("article")).toHaveCount(1);

  await page.reload();
  await expect(page.getByRole("searchbox", { name: "Search lessons" })).toHaveValue("Venus");
  await expect(page.locator("article")).toHaveCount(1);
});

test("does not overflow horizontally on a phone", async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith("mobile"));
  await page.goto("/");

  const dimensions = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
  }));

  expect(dimensions.documentWidth).toBeLessThanOrEqual(dimensions.viewportWidth);
  expect(dimensions.bodyWidth).toBeLessThanOrEqual(dimensions.viewportWidth);
  await expect(page.getByRole("button", { name: "Sign in with GitHub" })).toBeVisible();
});
