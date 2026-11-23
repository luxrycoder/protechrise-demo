import { expect, test } from "@playwright/test";

test.describe("smoke journey (#10)", () => {
  test("home -> track card -> track page -> FAQ with zero console or page errors", async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    // 1. Home page
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // 2. Click a track card linking to /tracks/<slug>
    const trackLink = page.locator('a[href^="/tracks/"]').first();
    await expect(trackLink).toBeVisible();
    const href = await trackLink.getAttribute("href");
    expect(href).toMatch(/^\/tracks\/[a-z0-9-]+$/);
    await trackLink.click();

    // 3. Track detail page
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // 4. Navigate to FAQ
    const faqLink = page.getByRole("link", { name: /faq/i }).first();
    await expect(faqLink).toBeVisible();
    await faqLink.click();

    await expect(page).toHaveURL(/\/faq$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    expect(consoleErrors, `Unexpected console errors: ${consoleErrors.join("; ")}`).toEqual([]);
    expect(pageErrors, `Unexpected page errors: ${pageErrors.join("; ")}`).toEqual([]);
  });
});
