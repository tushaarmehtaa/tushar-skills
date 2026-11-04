import { expect, test } from "@playwright/test";

test("long queries reflow and empty search has a working recovery", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?group=grow&q=" + "a".repeat(160));
  await expect(page.getByRole("searchbox")).toHaveValue("a".repeat(160));
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByText("Nothing matches that.")).toBeVisible();
  await page.getByRole("button", { name: "Clear search", exact: true }).click();
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(page.getByRole("tab", { name: /^grow\s*11$/i })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".v-row")).toHaveCount(11);
});

test("search results stay close to the search box", async ({ page }) => {
  for (const [width, height] of [
    [390, 844],
    [768, 844],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.keyboard.press("/");
    await page.getByRole("searchbox").fill("supabase");
    await expect(page.locator(".v-row").first()).toContainText("supabase");
    await expect(page.locator(".v-row").first()).toBeInViewport({ ratio: 1 });
  }
});

test("mobile installer is inline, one tap, and appears before the run", async ({ page }) => {
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/supabase");
    const installer = page.getByRole("region", { name: "Install /supabase" });
    const copy = installer.getByRole("button", { name: "Copy install command" });
    await copy.scrollIntoViewIfNeeded();
    await expect(copy).toBeInViewport();
    const layout = await page.evaluate(() => {
      const box = document.querySelector(".install")!;
      return {
        installer: box.getBoundingClientRect().bottom,
        output: document.getElementById("run-h")!.getBoundingClientRect().top,
        position: getComputedStyle(box).position,
      };
    });
    expect(layout.position).toBe("static");
    expect(layout.installer).toBeLessThanOrEqual(layout.output);
  }
});

test("package detail anchor opens and source reader switches files and modes", async ({ page }) => {
  await page.goto("/ai-product-development#package-details");
  await expect(page.locator("#package-details")).toHaveAttribute("open", "");
  await expect(page.locator("#package-details summary")).toBeFocused();
  await page.goto("/ai-product-development");
  await expect(page.locator(".clamp")).toHaveAttribute("data-open", "false");
  await page.getByRole("button", { name: "Read the full skill", exact: true }).click();
  await expect(page.locator(".clamp")).toHaveAttribute("data-open", "true");
  await expect(page.locator(".reader-sidebar")).toBeVisible();
  const fileLinks = page.getByRole("navigation", { name: "Package files", exact: true }).getByRole("link");
  expect(await fileLinks.count()).toBeGreaterThan(1);
  await fileLinks.nth(1).click();
  const filename = await fileLinks.nth(1).textContent();
  await expect(page.locator(".reader-file:visible")).toHaveCount(1);
  await expect(page.locator(".reader-filename")).toContainText(filename!);
  await page.getByRole("button", { name: "Raw", exact: true }).click();
  await expect(page.locator(".reader-raw")).toBeVisible();
  await expect(page.locator(".reader-file:visible .prose")).not.toBeVisible();
  await page.reload();
  await expect(page.locator(".clamp")).toHaveAttribute("data-open", "true");
  await expect(page.locator(".reader-filename")).toContainText(filename!);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("combobox", { name: "Package file" })).toBeVisible();
  await page.getByRole("combobox", { name: "Package file" }).selectOption({ label: "SKILL.md" });
  await expect(page.locator(".reader-filename")).toContainText("SKILL.md");
  await page.locator(".reader-mobile-files summary").click();
  await page.locator(".reader-mobile-files nav a").first().click();
  await expect(page.locator(".reader-mobile-files details")).not.toHaveAttribute("open", "");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("a hash inside the clamped reader opens it on load", async ({ page }) => {
  await page.goto("/ai-product-development");
  const anchor = await page.locator(".reader-file").nth(1).getAttribute("id");
  await page.goto(`/ai-product-development#${anchor}`);
  await expect(page.locator(".clamp")).toHaveAttribute("data-open", "true");
  const target = page.locator(`[id="${anchor}"]`);
  await expect(target).toBeVisible();
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
});

test("package links reveal hidden reference files", async ({ page }) => {
  await page.goto("/ai-product-development");
  await page.getByRole("button", { name: "Read the full skill", exact: true }).click();
  // The first link that opens another file, not a heading inside this one.
  const href = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLAnchorElement>('.reader-file:not([hidden]) .prose a[href^="#package-file-"]')]
      .map((a) => a.getAttribute("href")!)
      .find((h) => document.getElementById(h.slice(1))?.classList.contains("reader-file")),
  );
  expect(href).toBeTruthy();
  await page.locator(`.reader-file:visible .prose a[href="${href}"]`).first().click();
  const target = page.locator(`[id="${href!.slice(1)}"]`);
  await expect(target).toBeVisible();
  await expect(target).toBeFocused();
});

test("every in-page link on a skill page has a target", async ({ page }) => {
  await page.goto("/ai-product-development");
  const missing = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
      .map((a) => decodeURIComponent(a.getAttribute("href")!.slice(1)))
      .filter((id) => id && !document.getElementById(id)),
  );
  expect(missing).toEqual([]);
});

test("previous and next skill links walk the library", async ({ page }) => {
  await page.goto("/supabase");
  const next = page.locator(".nextrow a").last();
  await expect(next).toContainText("/auth-implementation");
  await next.click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("/auth-implementation");
  await page.locator(".nextrow a").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("/supabase");
});
test("search and every group are on screen at 390px without scrolling sideways", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const search = page.getByRole("searchbox", { name: "Search skills" });
  await search.scrollIntoViewIfNeeded();
  const box = await search.boundingBox();
  expect(box!.width).toBeGreaterThan(200);
  expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  for (const tab of await page.getByRole("tab", { name: /^(all|shape|build|ship|grow)\s*\d+$/i }).all()) {
    await expect(tab).toBeInViewport({ ratio: 1 });
  }
  await search.fill("deploy");
  await expect(page.locator(".v-row").first()).toContainText("deploy-check");
});
